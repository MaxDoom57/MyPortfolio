---
title: 'Clean Architecture + CQRS in .NET 8: how I structure a multi-tenant ERP API'
description: 'The project layout, MediatR pipeline, tenant isolation and permission checks I use for a multi-tenant ERP Web API on .NET 8, with code you can copy.'
published: 2026-12-06
tags: ['.NET 8', 'ASP.NET Core', 'Clean Architecture', 'CQRS', 'MediatR', 'EF Core']
---

ERP systems grow sideways. You start with inventory, then production, then procurement with its GRNs, FGRNs and purchase orders, and every module brings its own rules. If the structure is wrong, each new module costs more than the last.

This post shows the structure I use for a **multi-tenant ERP Web API on .NET 8**. It's the pattern behind the [Multi-Tenant ERP Platform API](/projects/multi-tenant-erp-api) case study. Client-specific details are left out; the architecture is what matters.

## TL;DR

- **Four projects:** `Domain`, `Application`, `Infrastructure`, `Api`. Dependencies point inwards only.
- **Every write is a command** sent through MediatR. Validation, permissions and logging are **pipeline behaviours**, so no handler can skip them.
- **The tenant is resolved once per request** and enforced by an **EF Core global query filter**, so a handler can't forget it.
- **Permissions are checked per command, not per screen**, so every client of the API gets the same rules.

## 1. The solution layout

```text
Erp.sln
├─ src/
│  ├─ Erp.Domain/          // entities, value objects, domain rules - no dependencies
│  ├─ Erp.Application/     // commands, queries, handlers, validators, interfaces
│  ├─ Erp.Infrastructure/  // EF Core DbContext, repositories, external services
│  └─ Erp.Api/             // ASP.NET Core endpoints, auth, DI composition
└─ tests/
```

The rule is simple: `Domain` references nothing, `Application` references `Domain`, and `Infrastructure` and `Api` sit on the outside. Business rules never know about HTTP or SQL Server.

## 2. Commands carry intent, and permissions too

Each use case is a small record. I attach the permission it requires directly to the request, so the requirement sits right next to the code that needs it:

```csharp
public interface IRequirePermission
{
    string Permission { get; }
}

public sealed record CreateGoodsReceivedNoteCommand(
    Guid PurchaseOrderId,
    IReadOnlyList<GrnLineDto> Lines) : IRequest<Guid>, IRequirePermission
{
    public string Permission => Permissions.Procurement.CreateGrn;
}
```

## 3. One pipeline, applied to every request

MediatR pipeline behaviours run around every handler. Validation is the first:

```csharp
public sealed class ValidationBehavior<TRequest, TResponse>(
    IEnumerable<IValidator<TRequest>> validators)
    : IPipelineBehavior<TRequest, TResponse> where TRequest : notnull
{
    public async Task<TResponse> Handle(TRequest request,
        RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        if (!validators.Any()) return await next();

        var context = new ValidationContext<TRequest>(request);
        var failures = (await Task.WhenAll(validators.Select(v => v.ValidateAsync(context, ct))))
            .SelectMany(r => r.Errors)
            .Where(f => f is not null)
            .ToList();

        if (failures.Count != 0) throw new ValidationException(failures);
        return await next();
    }
}
```

The permission check is the second:

```csharp
public sealed class PermissionBehavior<TRequest, TResponse>(ICurrentUser user)
    : IPipelineBehavior<TRequest, TResponse> where TRequest : notnull
{
    public Task<TResponse> Handle(TRequest request,
        RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        if (request is IRequirePermission p && !user.HasPermission(p.Permission))
            throw new ForbiddenAccessException(p.Permission);

        return next();
    }
}
```

Both are registered once:

```csharp
services.AddMediatR(cfg =>
{
    cfg.RegisterServicesFromAssembly(typeof(ApplicationAssembly).Assembly);
    cfg.AddOpenBehavior(typeof(PermissionBehavior<,>));
    cfg.AddOpenBehavior(typeof(ValidationBehavior<,>));
});
services.AddValidatorsFromAssembly(typeof(ApplicationAssembly).Assembly);
```

Now **no handler can skip validation or authorisation**, whether it's called from a controller, a background job or a test.

## 4. Tenant isolation that a handler can’t forget

The tenant comes from the authenticated user's claims and is exposed through a small service. Every tenant-owned entity implements `ITenantOwned`, and the `DbContext` applies a global filter:

```csharp
public sealed class ErpDbContext(DbContextOptions<ErpDbContext> options, ITenantContext tenant)
    : DbContext(options)
{
    // Read per query: EF Core parameterises DbContext members used in query filters.
    private Guid CurrentTenantId => tenant.TenantId;

    protected override void OnModelCreating(ModelBuilder b)
    {
        var apply = GetType().GetMethod(nameof(ApplyTenantFilter),
            BindingFlags.NonPublic | BindingFlags.Instance)!;

        foreach (var type in b.Model.GetEntityTypes()
                     .Where(t => typeof(ITenantOwned).IsAssignableFrom(t.ClrType)))
        {
            apply.MakeGenericMethod(type.ClrType).Invoke(this, [b]);
        }
    }

    private void ApplyTenantFilter<T>(ModelBuilder b) where T : class, ITenantOwned =>
        b.Entity<T>().HasQueryFilter(e => e.TenantId == CurrentTenantId);

    public override Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        foreach (var e in ChangeTracker.Entries<ITenantOwned>().Where(e => e.State == EntityState.Added))
            e.Entity.TenantId = CurrentTenantId;

        return base.SaveChangesAsync(ct);
    }
}
```

Reads are filtered automatically, and writes are stamped automatically. Handlers stay focused on the business rule.

## 5. Thin endpoints

With the rules in the pipeline, an endpoint only translates HTTP into a command:

```csharp
app.MapPost("/api/procurement/grns", async (CreateGoodsReceivedNoteCommand cmd, ISender sender) =>
        Results.Created($"/api/procurement/grns/{await sender.Send(cmd)}", null))
   .RequireAuthorization();
```

## What this buys you

- **New modules are cheap.** Production, procurement and inventory all follow the same shape.
- **Rules live in one place.** Validation and permissions can't drift between screens or clients.
- **Tenants are safe by default.** Isolation is enforced by infrastructure, not by developer discipline.
- **Testing is straightforward.** Handlers are plain classes with injected interfaces.

If you're building a multi-tenant system on .NET and want a second pair of eyes on the architecture, [get in touch](/contact).
