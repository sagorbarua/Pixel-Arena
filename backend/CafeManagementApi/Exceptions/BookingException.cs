namespace CafeManagementApi.Exceptions;

public sealed class BookingException : Exception
{
    public int StatusCode { get; }

    public BookingException(
        string message,
        int statusCode)
        : base(message)
    {
        StatusCode = statusCode;
    }
}