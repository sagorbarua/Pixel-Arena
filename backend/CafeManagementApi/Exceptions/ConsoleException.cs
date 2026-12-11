namespace CafeManagementApi.Exceptions;

public sealed class ConsoleException : Exception
{
    public int StatusCode { get; }

    public ConsoleException(
        string message,
        int statusCode)
        : base(message)
    {
        StatusCode = statusCode;
    }
}