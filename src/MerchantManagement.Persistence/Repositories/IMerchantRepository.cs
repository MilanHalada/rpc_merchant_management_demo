using MerchantManagement.Persistence.Entities;

namespace MerchantManagement.Persistence.Repositories;

public interface IMerchantRepository
{
    Task<(List<Merchant> Items, int TotalCount)> GetAllAsync(string? category, string? search, int page, int pageSize);
    Task<Merchant?> GetByIdAsync(int id);
    Task<Merchant?> GetByEmailAsync(string email);
    Task<Merchant> AddAsync(Merchant entity);
    Task UpdateAsync(Merchant entity);
    Task SoftDeleteAsync(int id);
}
