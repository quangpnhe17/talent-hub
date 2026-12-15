using System.Text.Json;

namespace IntegrationTests;

[Collection("Integration")]
public class SwaggerTests(TalentHubWebFactory factory)
{
    [Fact]
    public async Task SwaggerShowsBearerAuthForProtectedEndpoints()
    {
        using var client = factory.CreateClient();

        var ui = await client.GetStringAsync("/swagger/index.html");
        Assert.Contains("id=\"swagger-ui\"", ui);

        using var document = JsonDocument.Parse(await client.GetStringAsync("/swagger/v1/swagger.json"));
        var paths = document.RootElement.GetProperty("paths");
        var login = paths.GetProperty("/api/v1/auth/login").GetProperty("post");
        var me = paths.GetProperty("/api/v1/auth/me").GetProperty("get");

        Assert.False(login.TryGetProperty("security", out _));
        Assert.True(me.GetProperty("security")[0].TryGetProperty("Bearer", out _));
    }
}
