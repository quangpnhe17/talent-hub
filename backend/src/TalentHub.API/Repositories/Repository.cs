using Microsoft.EntityFrameworkCore;
using TalentHub.API.Data;

namespace TalentHub.API.Repositories;

public class Repository<T> : IRepository<T> where T : class
{
    protected readonly AppDbContext Context;
    protected readonly DbSet<T> Set;

    public Repository(AppDbContext context)
    {
        Context = context;
        Set = context.Set<T>();
    }

    public IQueryable<T> Query() => Set.AsQueryable();
    public IQueryable<T> AsNoTracking() => Set.AsNoTracking();
    public ValueTask<T?> FindAsync(Guid id, CancellationToken ct = default) => Set.FindAsync([id], ct);
    public void Add(T entity) => Set.Add(entity);
    public void AddRange(IEnumerable<T> entities) => Set.AddRange(entities);
    public void Update(T entity) => Set.Update(entity);
    public void Remove(T entity) => Set.Remove(entity);
    public void RemoveRange(IEnumerable<T> entities) => Set.RemoveRange(entities);
}
