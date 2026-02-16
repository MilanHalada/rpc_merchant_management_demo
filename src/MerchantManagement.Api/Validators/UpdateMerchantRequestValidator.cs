using FluentValidation;
using MerchantManagement.Model.DTOs;
using MerchantManagement.Model.Enums;

namespace MerchantManagement.Api.Validators;

public class UpdateMerchantRequestValidator : AbstractValidator<UpdateMerchantRequest>
{
    public UpdateMerchantRequestValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required.")
            .MaximumLength(100).WithMessage("Name must not exceed 100 characters.");

        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required.")
            .EmailAddress().WithMessage("A valid email address is required.");

        RuleFor(x => x.Category)
            .NotEmpty().WithMessage("Category is required.")
            .Must(BeValidCategory).WithMessage("Category must be one of: Retail, Food, Services.");
    }

    private static bool BeValidCategory(string category)
    {
        return Enum.TryParse<MerchantCategory>(category, ignoreCase: true, out _);
    }
}
