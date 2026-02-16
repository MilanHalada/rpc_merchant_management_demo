using Bogus;
using MerchantManagement.Model.DTOs;
using MerchantManagement.Model.Enums;
using MerchantManagement.Persistence.Entities;
using MerchantManagement.Persistence.Repositories;

namespace MerchantManagement.Service;

public class MerchantService : IMerchantService
{
    private readonly IMerchantRepository _repository;

    public MerchantService(IMerchantRepository repository)
    {
        _repository = repository;
    }

    public async Task<PagedResult<MerchantDto>> GetMerchantsAsync(
        string? category, string? search, int page, int pageSize)
    {
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = 10;
        if (pageSize > 100) pageSize = 100;

        var (items, totalCount) = await _repository.GetAllAsync(category, search, page, pageSize);

        return new PagedResult<MerchantDto>
        {
            Items = items.Select(MapToDto).ToList(),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<MerchantDto?> GetMerchantByIdAsync(int id)
    {
        var entity = await _repository.GetByIdAsync(id);
        return entity == null ? null : MapToDto(entity);
    }

    public async Task<MerchantDto> CreateMerchantAsync(CreateMerchantRequest request)
    {
        ValidateCategory(request.Category);

        var existing = await _repository.GetByEmailAsync(request.Email);
        if (existing != null)
        {
            throw new InvalidOperationException($"A merchant with email '{request.Email}' already exists.");
        }

        var entity = new Merchant
        {
            Name = request.Name.Trim(),
            Email = request.Email.Trim().ToLower(),
            Category = request.Category
        };

        var created = await _repository.AddAsync(entity);
        return MapToDto(created);
    }

    public async Task<MerchantDto?> UpdateMerchantAsync(int id, UpdateMerchantRequest request)
    {
        ValidateCategory(request.Category);

        var entity = await _repository.GetByIdAsync(id);
        if (entity == null) return null;

        var existing = await _repository.GetByEmailAsync(request.Email);
        if (existing != null && existing.Id != id)
        {
            throw new InvalidOperationException($"A merchant with email '{request.Email}' already exists.");
        }

        entity.Name = request.Name.Trim();
        entity.Email = request.Email.Trim().ToLower();
        entity.Category = request.Category;

        await _repository.UpdateAsync(entity);
        return MapToDto(entity);
    }

    public async Task<bool> DeleteMerchantAsync(int id)
    {
        var entity = await _repository.GetByIdAsync(id);
        if (entity == null) return false;

        await _repository.SoftDeleteAsync(id);
        return true;
    }

    public async Task<int> SeedRandomMerchantsAsync(int count = 50)
    {
        if (count < 1) count = 1;
        if (count > 1000) count = 1000;

        var categories = Enum.GetNames<MerchantCategory>();

        var faker = new Faker<Merchant>()
            .RuleFor(m => m.Name, f => f.Company.CompanyName())
            .RuleFor(m => m.Email, (f, m) => f.Internet.Email(m.Name.Replace(" ", ".").ToLower()))
            .RuleFor(m => m.Category, f => f.PickRandom(categories));

        var merchants = faker.Generate(count);

        // Duplicate email fix
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var m in merchants)
        {
            var email = m.Email.ToLower();
            if (!seen.Add(email))
            {
                m.Email = $"{Guid.NewGuid():N}@{email.Split('@').Last()}";
            }
        }

        int created = 0;
        foreach (var merchant in merchants)
        {
            var existing = await _repository.GetByEmailAsync(merchant.Email);
            if (existing == null)
            {
                await _repository.AddAsync(merchant);
                created++;
            }
        }

        return created;
    }

    private static void ValidateCategory(string category)
    {
        if (!Enum.TryParse<MerchantCategory>(category, ignoreCase: true, out _))
        {
            var validCategories = string.Join(", ", Enum.GetNames<MerchantCategory>());
            throw new ArgumentException($"Invalid category '{category}'. Valid categories are: {validCategories}");
        }
    }

    private static MerchantDto MapToDto(Merchant entity)
    {
        return new MerchantDto
        {
            Id = entity.Id,
            Name = entity.Name,
            Email = entity.Email,
            Category = entity.Category,
            CreatedAt = entity.CreatedAt
        };
    }
}
