using MerchantManagement.Model.DTOs;

namespace MerchantManagement.Service;

public interface IMerchantService
{
    Task<PagedResult<MerchantDto>> GetMerchantsAsync(string? category, string? search, int page, int pageSize);
    Task<MerchantDto?> GetMerchantByIdAsync(int id);
    Task<MerchantDto> CreateMerchantAsync(CreateMerchantRequest request);
    Task<MerchantDto?> UpdateMerchantAsync(int id, UpdateMerchantRequest request);
    Task<bool> DeleteMerchantAsync(int id);
    Task<int> SeedRandomMerchantsAsync(int count = 50);
}
