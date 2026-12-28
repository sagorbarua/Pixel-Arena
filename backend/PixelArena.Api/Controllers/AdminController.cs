using System.Globalization;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PixelArena.Api.Infrastructure;
using PixelArena.Api.Models;
using PixelArena.Api.Services;
namespace PixelArena.Api.Controllers;
[ApiController,Route("api/admin"),Authorize(Roles="Admin",Policy="Admin")]
public class AdminController(AdminService service,BookingService worker):ControllerBase {
    [HttpGet("dashboard")] public Task<object> Dashboard()=>service.Dashboard();
    [HttpGet("bookings")] public Task<List<PixelArena.Api.Contracts.BookingDto>> Bookings(BookingStatus? status,int? consoleId,int? userId,DateTimeOffset? from,DateTimeOffset? to)=>service.Bookings(status,consoleId,userId,from,to);
    [HttpGet("payments")] public Task<List<PixelArena.Api.Contracts.PaymentDto>> Payments(int? userId,DateTimeOffset? from,DateTimeOffset? to)=>service.Payments(userId,from,to);
    [HttpGet("users")] public async Task<object> Users(string? search,string sort="name",int page=1,int pageSize=20) {
        if(page<1||page>1000000||pageSize<1||pageSize>100)throw new ApiException(400,"Invalid pagination.");
        var list=await service.Users(search,sort);return new{page,pageSize,total=list.Count,items=list.Skip((page-1)*pageSize).Take(pageSize)};
    }
    [HttpGet("income")] public Task<List<IncomePoint>> Income(string group="daily",DateTimeOffset? from=null,DateTimeOffset? to=null)=>service.Income(group,from,to);
    [HttpGet("export/users")] public async Task<IActionResult> ExportUsers()=>Csv("users.csv",["Id","Name","Email","Phone","Hours","Spent"],(await service.Users(null,"name")).Select(x=>new object?[]{x.UserId,x.FullName,x.Email,x.Phone,x.TotalHoursPlayed,x.TotalAmountSpent}));
    [HttpGet("export/payments")] public async Task<IActionResult> ExportPayments(DateTimeOffset? from,DateTimeOffset? to,int? userId)=>Csv("payments.csv",["PaymentId","BookingId","Customer","Amount","TrxId","Status","Refund"],(await service.Payments(userId,from,to)).Select(x=>new object?[]{x.PaymentId,x.BookingId,x.CustomerName,x.Amount,x.TrxId,x.Status,x.RefundStatus}));
    [HttpGet("export/income")] public async Task<IActionResult> ExportIncome(string group="daily",DateTimeOffset? from=null,DateTimeOffset? to=null)=>Csv("income.csv",["Period","Income"],(await service.Income(group,from,to)).Select(x=>new object?[]{x.Period,x.Income}));
    [HttpPost("maintenance/sweep")] public async Task<object> Sweep()=>new{updated=await worker.Sweep()};
    private FileContentResult Csv(string name,string[] header,IEnumerable<object?[]> records) {
        static string Esc(object? value) {
            var s=Convert.ToString(value,CultureInfo.InvariantCulture)??"";
            if(value is string && s.TrimStart().Length>0 && "=+-@\t\r".Contains(s.TrimStart()[0]))s="'"+s;
            return "\""+s.Replace("\"","\"\"")+"\"";
        }
        var result=new StringBuilder();result.AppendLine(string.Join(",",header.Select(Esc)));
        foreach(var row in records)result.AppendLine(string.Join(",",row.Select(Esc)));
        return File(Encoding.UTF8.GetBytes(result.ToString()),"text/csv; charset=utf-8",name);
    }
}
