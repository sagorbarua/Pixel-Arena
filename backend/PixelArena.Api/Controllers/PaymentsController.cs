using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PixelArena.Api.Contracts;
using PixelArena.Api.Infrastructure;
using PixelArena.Api.Models;
using PixelArena.Api.Services;
using System.Text.Encodings.Web;
namespace PixelArena.Api.Controllers;
[ApiController,Route("api/payments"),Authorize(Policy="Complete")]
public class PaymentsController(PaymentService service,IConfiguration c,IWebHostEnvironment env):ControllerBase {
    [HttpPost("create"),Authorize(Policy="Customer")] public Task<PaymentDto> Create(CreatePaymentRequest r)=>service.Create(r.BookingId,User.UserId());
    [HttpGet("my"),Authorize(Policy="Customer")] public async Task<object> Mine()=>(await service.Query().Where(x=>x.Booking.UserId==User.UserId()).OrderByDescending(x=>x.CreatedAt).ToListAsync()).Select(x=>x.Map());
    [HttpGet("{id:int}")] public async Task<PaymentDto> Get(int id) {
        var p=await service.Find(id);if(!User.Admin()&&p.Booking.UserId!=User.UserId())throw new ApiException(404,"Payment not found.");return p.Map();
    }
    [AllowAnonymous,HttpGet("callback")] public async Task<IActionResult> Callback([FromQuery] string paymentID,[FromQuery] string status) {
        if(c["Bkash:Mode"]=="Mock"&&(!env.IsDevelopment()||!paymentID.StartsWith("MOCK-")))throw new ApiException(404,"Not found.");
        var p=await service.Callback(paymentID,status);
        var url=c["Bkash:FrontendResultUrl"]??"http://localhost:5173/payment-result";
        return Redirect($"{url}?paymentId={p.PaymentId}&status={p.Status}");
    }
    [AllowAnonymous,HttpGet("mock-checkout/{gatewayId}")] public IActionResult MockCheckout(string gatewayId) {
        if(!env.IsDevelopment()||c["Bkash:Mode"]!="Mock"||!gatewayId.StartsWith("MOCK-"))throw new ApiException(404,"Not found.");
        var id=HtmlEncoder.Default.Encode(gatewayId);
        return Content($"<!doctype html><html><body><h1>Pixel Arena mock payment (no money)</h1><p>Select a test outcome:</p><a href='/api/payments/callback?paymentID={id}&status=success'>Success</a> | <a href='/api/payments/callback?paymentID={id}&status=failure'>Failure</a> | <a href='/api/payments/callback?paymentID={id}&status=cancel'>Cancel</a></body></html>","text/html");
    }
    public record CreatePaymentRequest([System.ComponentModel.DataAnnotations.Range(1,int.MaxValue)] int BookingId);
}
[ApiController,Route("api/invoices"),Authorize(Policy="Complete")]
public class InvoicesController(PaymentService service,InvoiceService invoices):ControllerBase {
    [HttpGet("{paymentId:int}/download")] public async Task<IActionResult> Download(int paymentId) {
        var p=await service.Find(paymentId);
        if(!User.Admin()&&p.Booking.UserId!=User.UserId())throw new ApiException(404,"Invoice not found.");
        return File(invoices.Render(p),"application/pdf",p.Invoice!.Number+".pdf");
    }
}
