namespace CafeManagementApi.Exceptions;

public sealed class AuthException : Exception
{
    public int StatusCode { get; }

    public AuthException(
        string message,
        int statusCode)
        : base(message)
    {
        StatusCode = statusCode;
    }
}