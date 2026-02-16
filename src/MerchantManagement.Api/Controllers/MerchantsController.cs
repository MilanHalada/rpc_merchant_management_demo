using MerchantManagement.Model.DTOs;
using MerchantManagement.Service;
using Microsoft.AspNetCore.Mvc;

namespace MerchantManagement.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MerchantsController : ControllerBase
{
    private readonly IMerchantService _merchantService;

    public MerchantsController(IMerchantService merchantService)
    {
        _merchantService = merchantService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<MerchantDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<MerchantDto>>> GetAll(
        [FromQuery] string? category = null,
        [FromQuery] string? search = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var result = await _merchantService.GetMerchantsAsync(category, search, page, pageSize);
        return Ok(result);
    }

    [HttpGet("{id}")]
    [ProducesResponseType(typeof(MerchantDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<MerchantDto>> GetById(int id)
    {
        var merchant = await _merchantService.GetMerchantByIdAsync(id);
        if (merchant == null) return NotFound();
        return Ok(merchant);
    }

    [HttpPost]
    [ProducesResponseType(typeof(MerchantDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<MerchantDto>> Create([FromBody] CreateMerchantRequest request)
    {
        var merchant = await _merchantService.CreateMerchantAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = merchant.Id }, merchant);
    }

    [HttpPut("{id}")]
    [ProducesResponseType(typeof(MerchantDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<MerchantDto>> Update(int id, [FromBody] UpdateMerchantRequest request)
    {
        var merchant = await _merchantService.UpdateMerchantAsync(id, request);
        if (merchant == null) return NotFound();
        return Ok(merchant);
    }

    [HttpPost("seed")]
    [ProducesResponseType(typeof(SeedResult), StatusCodes.Status200OK)]
    public async Task<ActionResult<SeedResult>> Seed([FromQuery] int count = 50)
    {
        var created = await _merchantService.SeedRandomMerchantsAsync(count);
        return Ok(new SeedResult { Created = created, Requested = count });
    }

    [HttpDelete("{id}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult> Delete(int id)
    {
        var result = await _merchantService.DeleteMerchantAsync(id);
        if (!result) return NotFound();
        return NoContent();
    }
}
