using MerchantManagement.Persistence.Entities;
using Microsoft.EntityFrameworkCore;

namespace MerchantManagement.Persistence.Repositories;

public class MerchantRepository : IMerchantRepository
{
    private readonly AppDbContext _context;

    public MerchantRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<(List<Merchant> Items, int TotalCount)> GetAllAsync(
        string? category, string? search, int page, int pageSize)
    {
        var query = _context.Merchants.AsQueryable();

        if (!string.IsNullOrWhiteSpace(category))
        {
            query = query.Where(m => m.Category == category);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var searchLower = search.ToLower();
            query = query.Where(m => m.Name.ToLower().Contains(searchLower));
        }

        var totalCount = await query.CountAsync();

        var items = await query
            .OrderByDescending(m => m.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<Merchant?> GetByIdAsync(int id)
    {
        return await _context.Merchants.FindAsync(id);
    }

    public async Task<Merchant?> GetByEmailAsync(string email)
    {
        return await _context.Merchants
            .FirstOrDefaultAsync(m => m.Email.ToLower() == email.ToLower());
    }

    public async Task<Merchant> AddAsync(Merchant entity)
    {
        _context.Merchants.Add(entity);
        await _context.SaveChangesAsync();
        return entity;
    }

    public async Task UpdateAsync(Merchant entity)
    {
        _context.Merchants.Update(entity);
        await _context.SaveChangesAsync();
    }

    public async Task SoftDeleteAsync(int id)
    {
        var entity = await _context.Merchants.FindAsync(id);
        if (entity != null)
        {
            entity.IsDeleted = true;
            await _context.SaveChangesAsync();
        }
    }
}
