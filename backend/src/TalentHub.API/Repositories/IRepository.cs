namespace TalentHub.API.Repositories;

public interface IRepository<T> where T : class
{
    IQueryable<T> Query();
    IQueryable<T> AsNoTracking();
    ValueTask<T?> FindAsync(Guid id, CancellationToken ct = default);
    void Add(T entity);
    void AddRange(IEnumerable<T> entities);
    void Update(T entity);
    void Remove(T entity);
    void RemoveRange(IEnumerable<T> entities);
}
