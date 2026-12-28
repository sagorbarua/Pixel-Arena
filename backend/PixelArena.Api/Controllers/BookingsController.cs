using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PixelArena.Api.Contracts;
using PixelArena.Api.Infrastructure;
using PixelArena.Api.Services;
namespace PixelArena.Api.Controllers;
[ApiController,Route("api/bookings"),Authorize(Policy="Complete")]
public class BookingsController(BookingService service,PaymentService payments):ControllerBase {
    [HttpPost,Authorize(Policy="Customer")] public async Task<IActionResult> Create(CreateBookingRequest r) {
        var b=await service.Create(User.UserId(),r);return CreatedAtAction(nameof(Get),new{id=b.BookingId},b);
    }
    [HttpGet("my"),Authorize(Policy="Customer")] public async Task<object> Mine()=>(await service.Query().Where(x=>x.UserId==User.UserId()).OrderByDescending(x=>x.StartTime).ToListAsync()).Select(x=>x.Map());
    [HttpGet("{id:int}")] public async Task<BookingDto> Get(int id) {
        var b=await service.Find(id);if(!User.Admin()&&b.UserId!=User.UserId())throw new ApiException(404,"Booking not found.");return b.Map();
    }
    [HttpPost("{id:int}/cancel")] public Task<BookingDto> Cancel(int id)=>payments.Cancel(id,User.UserId(),User.Admin());
    [HttpPost("{id:int}/end"),Authorize(Policy="Admin")] public Task<BookingDto> End(int id)=>service.End(id);
}
