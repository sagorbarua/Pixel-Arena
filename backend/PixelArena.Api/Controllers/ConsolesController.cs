using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PixelArena.Api.Contracts;
using PixelArena.Api.Data;
using PixelArena.Api.Infrastructure;
using PixelArena.Api.Models;
using PixelArena.Api.Services;
namespace PixelArena.Api.Controllers;
[ApiController,Route("api/consoles"),Authorize(Policy="Complete")]
public class ConsolesController(ApplicationDbContext db,BookingService bookings):ControllerBase {
    [HttpGet] public async Task<IEnumerable<ConsoleDto>> List()=>(await db.Consoles.OrderBy(x=>x.ConsoleId).ToListAsync()).Select(x=>x.Map());
    [HttpGet("{id:int}")] public async Task<ConsoleDto> Get(int id)=>(await Find(id)).Map();
    [HttpGet("{id:int}/slots")] public Task<object> Slots(int id,[FromQuery] DateOnly date,[FromQuery] int durationHours=1)=>bookings.Slots(id,date,durationHours);
    [HttpPost,Authorize(Policy="Admin")] public async Task<IActionResult> Create(ConsoleRequest r) {
        var x=new ConsoleStation {Name=r.Name.Trim(),ConsoleType=r.ConsoleType,Status=r.Status,MaintenanceReason=r.MaintenanceReason};
        db.Consoles.Add(x);await db.SaveChangesAsync();return CreatedAtAction(nameof(Get),new{id=x.ConsoleId},x.Map());
    }
    [HttpPut("{id:int}"),Authorize(Policy="Admin")] public async Task<ConsoleDto> Edit(int id,ConsoleRequest r) {
        await BookingService.Gate.WaitAsync();
        try { var x=await Find(id);x.Name=r.Name.Trim();x.ConsoleType=r.ConsoleType;x.Status=r.Status;x.MaintenanceReason=r.MaintenanceReason;await db.SaveChangesAsync();return x.Map(); }
        finally {BookingService.Gate.Release();}
    }
    [HttpDelete("{id:int}"),Authorize(Policy="Admin")] public async Task<IActionResult> Delete(int id) {
        await BookingService.Gate.WaitAsync();
        try {var x=await Find(id);if(await db.Bookings.AnyAsync(b=>b.ConsoleId==id))throw new ApiException(409,"Console has booking history; mark unavailable instead.");db.Consoles.Remove(x);await db.SaveChangesAsync();return NoContent();}
        finally {BookingService.Gate.Release();}
    }
    private async Task<ConsoleStation> Find(int id)=>await db.Consoles.FindAsync(id)??throw new ApiException(404,"Console not found.");
}
[ApiController,Route("api/pricing"),Authorize(Policy="Complete")]
public class PricingController(ApplicationDbContext db,BookingService service):ControllerBase {
    [HttpGet] public async Task<object> List()=>await db.PricingRules.OrderBy(x=>x.NumberOfPlayers).Select(x=>new {x.NumberOfPlayers,x.HourlyRate}).ToListAsync();
    [HttpPost("quote")] public Task<object> Quote(PriceRequest r)=>service.Quote(r);
    [HttpPut("{players:int}"),Authorize(Policy="Admin")] public async Task<object> Update(int players,RateRequest r) {
        var x=await db.PricingRules.FindAsync(players)??throw new ApiException(404,"Pricing rule not found.");x.HourlyRate=r.HourlyRate;await db.SaveChangesAsync();return new{x.NumberOfPlayers,x.HourlyRate};
    }
}
