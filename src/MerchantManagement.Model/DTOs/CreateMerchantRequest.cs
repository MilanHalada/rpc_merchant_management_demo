namespace MerchantManagement.Model.DTOs;

public class CreateMerchantRequest
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
}
