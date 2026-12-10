namespace CafeManagementApi.Security;

public static class AuthConstants
{
    public const string AdminRole = "Admin";
    public const string CustomerRole = "Customer";

    public const string TokenPurposeClaim = "token_purpose";

    public const string AccessTokenPurpose = "access";
    public const string ProfileTokenPurpose = "profile_completion";

    public const string CompleteProfilePolicy = "CompleteProfile";
}
