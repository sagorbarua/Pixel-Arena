using System.Net.Http.Json;
using System.Text.Json;
using System.Globalization;
using PixelArena.Api.Infrastructure;
using PixelArena.Api.Models;
namespace PixelArena.Api.Services;
public record Checkout(string PaymentId,string Url);
public record Verification(bool Success,string? TrxId,decimal Amount,string? MerchantInvoice,string Status);
public interface IPaymentGateway {
    Task<Checkout> Create(Payment p);
    Task<Verification> Verify(Payment p,bool execute);
    Task<string> Refund(Payment p);
}
public class MockGateway(IConfiguration c):IPaymentGateway {
    public Task<Checkout> Create(Payment p) {
        var id="MOCK-"+Guid.NewGuid().ToString("N");
        return Task.FromResult(new Checkout(id,$"{c["Bkash:PublicApiUrl"]}/api/payments/mock-checkout/{id}"));
    }
    public Task<Verification> Verify(Payment p,bool execute)=>Task.FromResult(new Verification(execute,execute?"MOCKTRX-"+p.PaymentId:null,p.Amount,"PA-"+p.PaymentId,execute?"Completed":"Pending"));
    public Task<string> Refund(Payment p)=>Task.FromResult("MOCKREF-"+p.PaymentId);
}
public class BkashGateway(HttpClient http,IConfiguration c):IPaymentGateway {
    private string Get(string key)=>!string.IsNullOrWhiteSpace(c["Bkash:"+key])?c["Bkash:"+key]!:throw new ApiException(503,"bKash sandbox configuration is incomplete.");
    private async Task<JsonElement> Post(string route,object body,string? token=null) {
        var baseUrl=Get("BaseUrl").TrimEnd('/');
        // Sandbox only; never forward credentials to a production or arbitrary host.
        if(!Uri.TryCreate(baseUrl,UriKind.Absolute,out var uri)||uri.Scheme!="https"||uri.Host!="tokenized.sandbox.bka.sh")throw new ApiException(503,"Only the bKash tokenized sandbox host is allowed.");
        using var req=new HttpRequestMessage(HttpMethod.Post,baseUrl+"/"+route) {Content=JsonContent.Create(body)};
        req.Headers.TryAddWithoutValidation("Accept","application/json");
        if(token is null){req.Headers.TryAddWithoutValidation("username",Get("Username"));req.Headers.TryAddWithoutValidation("password",Get("Password"));}
        else {req.Headers.TryAddWithoutValidation("Authorization",token);req.Headers.TryAddWithoutValidation("X-App-Key",Get("AppKey"));}
        using var response=await http.SendAsync(req);
        if(!response.IsSuccessStatusCode)throw new ApiException(502,"bKash sandbox returned an HTTP error.");
        using var doc=JsonDocument.Parse(await response.Content.ReadAsStringAsync());return doc.RootElement.Clone();
    }
    private static string? Str(JsonElement json,string key)=>json.TryGetProperty(key,out var x)?x.ToString():null;
    private async Task<string> Token() {
        var r=await Post("token/grant",new{app_key=Get("AppKey"),app_secret=Get("AppSecret")});
        return Str(r,"id_token")??throw new ApiException(502,"bKash sandbox token grant failed.");
    }
    public async Task<Checkout> Create(Payment p) {
        var t=await Token();
        var r=await Post("create",new{mode="0011",payerReference=p.Booking.UserId.ToString(),callbackURL=Get("PublicApiUrl").TrimEnd('/')+"/api/payments/callback",amount=p.Amount.ToString("0.00",CultureInfo.InvariantCulture),currency="BDT",intent="sale",merchantInvoiceNumber="PA-"+p.PaymentId},t);
        var id=Str(r,"paymentID");var url=Str(r,"bkashURL");
        if(Str(r,"statusCode")!="0000"||string.IsNullOrWhiteSpace(id)||!Uri.TryCreate(url,UriKind.Absolute,out var checkout)||checkout.Scheme!="https"||!(checkout.Host=="bkash.com"||checkout.Host.EndsWith(".bkash.com",StringComparison.Ordinal)||checkout.Host=="bka.sh"||checkout.Host.EndsWith(".bka.sh",StringComparison.Ordinal)))throw new ApiException(502,"bKash payment creation failed or returned an invalid checkout URL.");
        return new Checkout(id,url!);
    }
    public async Task<Verification> Verify(Payment p,bool execute) {
        var t=await Token();
        var query=await Post("payment/status",new{paymentID=p.GatewayPaymentId},t);
        if(execute && Str(query,"transactionStatus")!="Completed") {
            // Regardless of Execute result, Query again before accepting money.
            await Post("execute",new{paymentID=p.GatewayPaymentId},t);
            query=await Post("payment/status",new{paymentID=p.GatewayPaymentId},t);
        }
        var status=Str(query,"transactionStatus")??"Unknown";
        var amount=decimal.TryParse(Str(query,"amount"),NumberStyles.Number,CultureInfo.InvariantCulture,out var value)?value:0;
        var valid=Str(query,"statusCode")=="0000"&&status=="Completed"&&Str(query,"paymentID")==p.GatewayPaymentId&&Str(query,"currency")=="BDT";
        return new Verification(valid,Str(query,"trxID"),amount,Str(query,"merchantInvoiceNumber"),status);
    }
    public async Task<string> Refund(Payment p) {
        var t=await Token();
        var r=await Post("payment/refund",new{paymentID=p.GatewayPaymentId,trxID=p.TrxId,amount=p.Amount.ToString("0.00",CultureInfo.InvariantCulture),sku="PixelArena",reason="Booking cancellation"},t);
        if(Str(r,"statusCode")!="0000"||string.IsNullOrWhiteSpace(Str(r,"refundTrxID")))throw new ApiException(502,"bKash refund not confirmed.");
        return Str(r,"refundTrxID")!;
    }
}
