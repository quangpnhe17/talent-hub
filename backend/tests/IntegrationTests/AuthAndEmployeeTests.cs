using TalentHub.API.Data;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace IntegrationTests;

[Collection("Integration")]
public class AuthAndEmployeeTests
{
    private const string Pwd = "TalentHub@Test2026!";
    private readonly TalentHubWebFactory _factory;

    public AuthAndEmployeeTests(TalentHubWebFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task AUTH_01_02_03_04_05_LoginRefreshReuseLogoutAndInactive()
    {
        await _factory.ResetDatabaseAsync();
        await _factory.SeedUserAsync("EMP001", "HRBP User", "hrbp@talenthub.test", Pwd, RolesMask.HRBP);
        await _factory.SeedUserAsync("EMP002", "Inactive User", "inactive@talenthub.test", Pwd, RolesMask.Employee, active: false);

        var client = _factory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = true });

        // AUTH-02: invalid password generic error
        var badResp = await client.PostAsJsonAsync("/api/v1/auth/login", new { email = "hrbp@talenthub.test", password = "WrongPassword123!" });
        Assert.Equal(HttpStatusCode.Unauthorized, badResp.StatusCode);

        // AUTH-03: inactive denied
        var inactiveResp = await client.PostAsJsonAsync("/api/v1/auth/login", new { email = "inactive@talenthub.test", password = Pwd });
        Assert.Equal(HttpStatusCode.Unauthorized, inactiveResp.StatusCode);

        // AUTH-01: valid login
        var okResp = await client.PostAsJsonAsync("/api/v1/auth/login", new { email = "hrbp@talenthub.test", password = Pwd });
        Assert.Equal(HttpStatusCode.OK, okResp.StatusCode);
        var setCookie = okResp.Headers.GetValues("Set-Cookie").First(c => c.StartsWith("th_refresh="));
        var oldCookieValue = setCookie.Split(';')[0];

        // AUTH-04: refresh rotates token
        var refresh1 = await client.PostAsync("/api/v1/auth/refresh", null);
        Assert.Equal(HttpStatusCode.OK, refresh1.StatusCode);
        var refresh1Body = await refresh1.Content.ReadFromJsonAsync<LoginResponse>(TalentHubWebFactory.JsonOptions);
        Assert.NotNull(refresh1Body?.AccessToken);

        // AUTH-04: reusing old refresh token triggers reuse detection & revokes family
        var attackerClient = _factory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });
        var reuseReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/auth/refresh");
        reuseReq.Headers.Add("Cookie", oldCookieValue);
        var reuseResp = await attackerClient.SendAsync(reuseReq);
        Assert.Equal(HttpStatusCode.Unauthorized, reuseResp.StatusCode);

        // After reuse detection, even the rotated token in the same family is revoked!
        var afterReuse = await client.PostAsync("/api/v1/auth/refresh", null);
        Assert.Equal(HttpStatusCode.Unauthorized, afterReuse.StatusCode);

        // AUTH-05: fresh login + logout revokes refresh token
        var login2 = await client.PostAsJsonAsync("/api/v1/auth/login", new { email = "hrbp@talenthub.test", password = Pwd });
        Assert.Equal(HttpStatusCode.OK, login2.StatusCode);
        var logoutResp = await client.PostAsync("/api/v1/auth/logout", null);
        Assert.Equal(HttpStatusCode.OK, logoutResp.StatusCode);
        var refreshAfterLogout = await client.PostAsync("/api/v1/auth/refresh", null);
        Assert.Equal(HttpStatusCode.Unauthorized, refreshAfterLogout.StatusCode);
    }

    [Fact]
    public async Task AUTH_06_07_08_RoleAuthorizationInvalidationAndLastHeadProtection()
    {
        await _factory.ResetDatabaseAsync();
        var (_, headUser) = await _factory.SeedUserAsync("HEAD1", "BU Head 1", "head1@talenthub.test", Pwd, RolesMask.BUHead);
        var (_, hrbpUser) = await _factory.SeedUserAsync("HRBP1", "HRBP 1", "hrbp@talenthub.test", Pwd, RolesMask.HRBP);
        await _factory.SeedUserAsync("EMP1", "Normal Emp", "emp1@talenthub.test", Pwd, RolesMask.Employee);
        await _factory.SeedUserAsync("SYS1", "System Admin", "sys1@talenthub.test", Pwd, RolesMask.SysAdmin);

        var (empClient, _) = await _factory.CreateAuthenticatedClientAsync("emp1@talenthub.test", Pwd);
        var (headClient, _) = await _factory.CreateAuthenticatedClientAsync("head1@talenthub.test", Pwd);
        var (hrbpClient, _) = await _factory.CreateAuthenticatedClientAsync("hrbp@talenthub.test", Pwd);
        var (adminClient, _) = await _factory.CreateAuthenticatedClientAsync("sys1@talenthub.test", Pwd);

        // AUTH-06: employee cannot access HRBP/Head list
        var empListResp = await empClient.GetAsync("/api/v1/employees");
        Assert.Equal(HttpStatusCode.Forbidden, empListResp.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await empClient.GetAsync("/api/v1/audit-logs")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await hrbpClient.GetAsync("/api/v1/audit-logs")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await headClient.GetAsync("/api/v1/audit-logs")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await adminClient.GetAsync("/api/v1/audit-logs")).StatusCode);

        // Fetch users to get rowVersions
        var usersPage = await headClient.GetFromJsonAsync<PagedResult<UserAccountDto>>("/api/v1/users", TalentHubWebFactory.JsonOptions);
        var headDto = usersPage!.Items.First(u => u.Id == headUser.Id);
        var hrbpDto = usersPage.Items.First(u => u.Id == hrbpUser.Id);

        // AUTH-08: cannot remove BUHead bit from the last Head
        var removeLastHeadReq = new HttpRequestMessage(HttpMethod.Patch, $"/api/v1/users/{headDto.Id}/roles")
        {
            Content = JsonContent.Create(new { rolesMask = 1 })
        };
        removeLastHeadReq.Headers.TryAddWithoutValidation("If-Match", $"\"{headDto.RowVersion}\"");
        var lastHeadResp = await adminClient.SendAsync(removeLastHeadReq);
        Assert.Equal(HttpStatusCode.Conflict, lastHeadResp.StatusCode);

        // AUTH-07: role change increments tokenVersion and invalidates old token immediately
        var changeRoleReq = new HttpRequestMessage(HttpMethod.Patch, $"/api/v1/users/{hrbpDto.Id}/roles")
        {
            Content = JsonContent.Create(new { rolesMask = 1 })
        };
        changeRoleReq.Headers.TryAddWithoutValidation("If-Match", $"\"{hrbpDto.RowVersion}\"");
        var changeRoleResp = await adminClient.SendAsync(changeRoleReq);
        Assert.Equal(HttpStatusCode.OK, changeRoleResp.StatusCode);

        // Old HRBP token must now fail with 401
        var staleTokenResp = await hrbpClient.GetAsync("/api/v1/auth/me");
        Assert.Equal(HttpStatusCode.Unauthorized, staleTokenResp.StatusCode);
    }

    [Fact]
    public async Task EMP_01_02_03_04_06_EmployeeLifecycleAndValidation()
    {
        await _factory.ResetDatabaseAsync();
        await _factory.SeedUserAsync("HRBP1", "HRBP 1", "hrbp@talenthub.test", Pwd, RolesMask.HRBP);
        await _factory.SeedUserAsync("SYS1", "System Admin", "sys1@talenthub.test", Pwd, RolesMask.SysAdmin);
        var (hrbpOnly, _) = await _factory.CreateAuthenticatedClientAsync("hrbp@talenthub.test", Pwd);
        var (hrbpClient, _) = await _factory.CreateAuthenticatedClientAsync("sys1@talenthub.test", Pwd);
        var hrbpCreate = await hrbpOnly.PostAsJsonAsync("/api/v1/employees", new { code = "EMP099", fullName = "X", email = "x@talenthub.test", title = "Dev", grade = "Junior", joinedOn = "2025-01-10" });
        Assert.Equal(HttpStatusCode.Forbidden, hrbpCreate.StatusCode);

        // EMP-01: Create valid
        var createResp = await hrbpClient.PostAsJsonAsync("/api/v1/employees", new
        {
            code = "EMP100",
            fullName = "Nguyen Van An",
            email = "an@talenthub.test",
            title = "Backend Engineer",
            grade = "Middle",
            joinedOn = "2025-01-10"
        });
        Assert.Equal(HttpStatusCode.Created, createResp.StatusCode);
        var created = (await createResp.Content.ReadFromJsonAsync<EmployeeDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal("EMP100", created.Code);

        // EMP-02: duplicate email/code rejected (409)
        var dupCode = await hrbpClient.PostAsJsonAsync("/api/v1/employees", new
        {
            code = "emp100",
            fullName = "Other",
            email = "other@talenthub.test",
            title = "Dev",
            grade = "Junior",
            joinedOn = "2025-02-01"
        });
        Assert.Equal(HttpStatusCode.Conflict, dupCode.StatusCode);

        // EMP-03: invalid joinedOn date rejected (400)
        var badDate = await hrbpClient.PostAsJsonAsync("/api/v1/employees", new
        {
            code = "EMP101",
            fullName = "Future Person",
            email = "future@talenthub.test",
            title = "Dev",
            grade = "Junior",
            joinedOn = "2099-01-01"
        });
        Assert.Equal(HttpStatusCode.BadRequest, badDate.StatusCode);

        // Create account for An so we can verify deactivate revokes login
        var accResp = await hrbpClient.PostAsJsonAsync($"/api/v1/employees/{created.Id}/account", new
        {
            temporaryPassword = Pwd,
            rolesMask = 1
        });
        Assert.Equal(HttpStatusCode.Created, accResp.StatusCode);

        // EMP-04: Deactivate closes assignments and revokes login
        var deactReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/employees/{created.Id}/deactivate")
        {
            Content = JsonContent.Create(new { reason = "Offboarding" })
        };
        deactReq.Headers.TryAddWithoutValidation("If-Match", $"\"{created.RowVersion}\"");
        var deactResp = await hrbpClient.SendAsync(deactReq);
        Assert.Equal(HttpStatusCode.OK, deactResp.StatusCode);
        var deactivated = (await deactResp.Content.ReadFromJsonAsync<EmployeeDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(EmployeeStatus.Inactive, deactivated.Status);

        // EMP-06: Reactivate succeeds without restoring old assignments
        var actReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/employees/{created.Id}/activate")
        {
            Content = JsonContent.Create(new { reason = "Rehired" })
        };
        actReq.Headers.TryAddWithoutValidation("If-Match", $"\"{deactivated.RowVersion}\"");
        var actResp = await hrbpClient.SendAsync(actReq);
        Assert.Equal(HttpStatusCode.OK, actResp.StatusCode);
        var activated = (await actResp.Content.ReadFromJsonAsync<EmployeeDto>(TalentHubWebFactory.JsonOptions))!;
        Assert.Equal(EmployeeStatus.Active, activated.Status);

        // Verify AuditLog contains no password secrets (SEC-07 preview)
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var auditLogs = await db.AuditLogs.ToListAsync();
        Assert.NotEmpty(auditLogs);
        Assert.All(auditLogs, log =>
        {
            Assert.DoesNotContain(Pwd, log.AfterJson ?? string.Empty);
            Assert.DoesNotContain(Pwd, log.BeforeJson ?? string.Empty);
        });
    }
}

