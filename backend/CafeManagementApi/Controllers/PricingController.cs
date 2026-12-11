using CafeManagementApi.DTOs;
using CafeManagementApi.Exceptions;
using CafeManagementApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CafeManagementApi.Controllers;

[ApiController]
[Route("api/pricing")]
[Authorize]
public sealed class PricingController : ControllerBase
{
    private readonly PricingService _pricingService;

    public PricingController(PricingService pricingService)
    {
        _pricingService = pricingService;
    }

    [HttpGet]
    public async Task<
        ActionResult<IReadOnlyList<PricingResponseDto>>>
        GetAll(CancellationToken cancellationToken)
    {
        var prices = await _pricingService
            .GetAllAsync(cancellationToken);

        return Ok(prices);
    }

    [HttpGet("{numberOfPlayers:int}")]
    public async Task<ActionResult<PricingResponseDto>>
        GetPrice(
            int numberOfPlayers,
            CancellationToken cancellationToken)
    {
        try
        {
            var rate = await _pricingService
                .GetHourlyRateAsync(
                    numberOfPlayers,
                    cancellationToken);

            return Ok(new PricingResponseDto(
                numberOfPlayers,
                rate));
        }
        catch (BookingException exception)
        {
            return Problem(
                detail: exception.Message,
                statusCode: exception.StatusCode);
        }
    }
}