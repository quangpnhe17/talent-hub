using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using TalentHub.API.Data;
using TalentHub.API.Middleware;
using TalentHub.API.Models;
using TalentHub.API.Repositories;
using TalentHub.API.Services;

var builder = WebApplication.CreateBuilder(args);

// Use the environment value first so each deployment can choose its database.
var connStr = Environment.GetEnvironmentVariable("TALENTHUB_DB_CONNECTION")
    ?? builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Database connection string is not configured.");

var isDemoDatabase = Demo2026Seeder.IsDemoDatabase(connStr);
var demoDate = builder.Environment.IsDevelopment() && isDemoDatabase
    ? Environment.GetEnvironmentVariable("DEMO_DATE") ?? "2026-12-14"
    : Environment.GetEnvironmentVariable("DEMO_DATE");
var demoCommand = args.Contains("--seed-demo") || args.Contains("--reset-demo");
builder.Services.AddSingleton<IClock>(_ => demoCommand ? new Demo2026Clock() : new SystemClock(demoDate));

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(connStr, sql => sql.EnableRetryOnFailure(3)));

// Repository & Unit of Work Layer (DI)
builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
builder.Services.AddScoped<IEmployeeRepository, EmployeeRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();
builder.Services.AddScoped<IProjectRepository, ProjectRepository>();
builder.Services.AddScoped<IProjectAssignmentRepository, ProjectAssignmentRepository>();
builder.Services.AddScoped<IProjectHeadAssignmentRepository, ProjectHeadAssignmentRepository>();
builder.Services.AddScoped<IMentorAssignmentRepository, MentorAssignmentRepository>();
builder.Services.AddScoped<IMentorProfileRepository, MentorProfileRepository>();
builder.Services.AddScoped<IDevelopmentGoalRepository, DevelopmentGoalRepository>();
builder.Services.AddScoped<IGoalUpdateRepository, GoalUpdateRepository>();
builder.Services.AddScoped<IEvidenceRepository, EvidenceRepository>();
builder.Services.AddScoped<IFeedbackRepository, FeedbackRepository>();
builder.Services.AddScoped<IAssessmentCycleRepository, AssessmentCycleRepository>();
builder.Services.AddScoped<IAssessmentTemplateRepository, AssessmentTemplateRepository>();
builder.Services.AddScoped<IAssessmentCriterionRepository, AssessmentCriterionRepository>();
builder.Services.AddScoped<ICycleParticipantRepository, CycleParticipantRepository>();
builder.Services.AddScoped<IAssessmentTaskRepository, AssessmentTaskRepository>();
builder.Services.AddScoped<IAssessmentResponseRepository, AssessmentResponseRepository>();
builder.Services.AddScoped<IAssessmentScoreRepository, AssessmentScoreRepository>();
builder.Services.AddScoped<IAssessmentResultRepository, AssessmentResultRepository>();
builder.Services.AddScoped<ICalibrationLogRepository, CalibrationLogRepository>();
builder.Services.AddScoped<IDevelopmentPlanRepository, DevelopmentPlanRepository>();
builder.Services.AddScoped<IDevelopmentPlanItemRepository, DevelopmentPlanItemRepository>();
builder.Services.AddScoped<IAuditLogRepository, AuditLogRepository>();
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();

var storageRoot = Environment.GetEnvironmentVariable("STORAGE_ROOT_PATH")
    ?? builder.Configuration["Storage:RootPath"]
    ?? "./storage/evidences";
builder.Services.AddSingleton<IFileStorage>(_ => new LocalFileStorage(storageRoot));

// Application Services Layer (DI)
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUser, HttpCurrentUser>();
builder.Services.AddScoped<IAuditService, AuditService>();
builder.Services.AddSingleton<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddSingleton<LoginRateLimiter>();
if (builder.Environment.IsDevelopment() && isDemoDatabase)
{
    builder.Services.AddScoped(sp => new AuthService(
        sp.GetRequiredService<IUnitOfWork>(),
        new Demo2026AuthClock(sp.GetRequiredService<IClock>()),
        sp.GetRequiredService<IPasswordHasher<User>>(),
        sp.GetRequiredService<IAuditService>(),
        sp.GetRequiredService<LoginRateLimiter>(),
        sp.GetRequiredService<IConfiguration>()));
}
else
{
    builder.Services.AddScoped<AuthService>();
}
builder.Services.AddScoped<EmployeeService>();
builder.Services.AddScoped<ProjectService>();
builder.Services.AddScoped<MentoringService>();
builder.Services.AddScoped<MentorProfileService>();
builder.Services.AddScoped<GoalService>();
builder.Services.AddScoped<CycleService>();
builder.Services.AddScoped<ResultService>();
builder.Services.AddScoped<IdpService>();
builder.Services.AddScoped<ReportingService>();

// JWT Authentication
var jwtKey = Environment.GetEnvironmentVariable("JWT_SIGNING_KEY")
    ?? builder.Configuration["Jwt:SigningKey"]
    ?? throw new InvalidOperationException("JWT signing key is not configured.");
var jwtIssuer = Environment.GetEnvironmentVariable("JWT_ISSUER")
    ?? builder.Configuration["Jwt:Issuer"] ?? "TalentHub.API";
var jwtAudience = Environment.GetEnvironmentVariable("JWT_AUDIENCE")
    ?? builder.Configuration["Jwt:Audience"] ?? "TalentHub.Web";

JwtSecurityTokenHandler.DefaultInboundClaimTypeMap.Clear();

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtAudience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromSeconds(15),
            NameClaimType = "sub"
        };

        // Check whether the account is active and the token is still valid.
        options.Events = new JwtBearerEvents
        {
            OnTokenValidated = async ctx =>
            {
                var sub = ctx.Principal?.FindFirst("sub")?.Value;
                var verStr = ctx.Principal?.FindFirst("token_ver")?.Value;
                if (!Guid.TryParse(sub, out var userId) || !int.TryParse(verStr, out var tokenVer))
                {
                    ctx.Fail("Invalid token claims.");
                    return;
                }

                var uow = ctx.HttpContext.RequestServices.GetRequiredService<IUnitOfWork>();
                var user = await uow.Users
                    .AsNoTracking()
                    .Include(u => u.Employee)
                    .FirstOrDefaultAsync(u => u.Id == userId);

                if (user is null || !user.Active || user.Employee.Status != EmployeeStatus.Active || user.TokenVersion != tokenVer)
                {
                    ctx.Fail("Account is inactive or token has been revoked.");
                    return;
                }

                // Read the latest roles so role changes apply right away.
                if (ctx.Principal?.Identity is ClaimsIdentity identity)
                {
                    var existingRole = identity.FindFirst("roles_mask");
                    if (existingRole is not null) identity.RemoveClaim(existingRole);
                    identity.AddClaim(new Claim("roles_mask", user.RolesMask.ToString()));
                }
            }
        };
    });

builder.Services.AddAuthorization();

// CORS
var allowedOriginsRaw = Environment.GetEnvironmentVariable("ALLOWED_ORIGINS")
    ?? builder.Configuration["AllowedOrigins"]
    ?? "http://localhost:5173";
var allowedOrigins = allowedOriginsRaw
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

builder.Services.AddCors(options =>
{
    options.AddPolicy("TalentHubCors", policy =>
    {
        policy.WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials()
            .WithExposedHeaders("ETag", "Location", "X-Correlation-Id", "Content-Disposition");
    });
});

builder.Services.AddControllers()
    .AddJsonOptions(opts =>
    {
        opts.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
        opts.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

// Find controller and health endpoints for the OpenAPI document.
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "PeopleCore API", Version = "v1" });

    // Swagger UI adds the Bearer prefix when it sends the token.
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "Enter the access token returned by POST /api/v1/auth/login.",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT"
    });
    options.OperationFilter<BearerSecurityOperationFilter>();
});

if (demoCommand)
{
    builder.Services.AddScoped<Demo2026Actor>();
    builder.Services.AddScoped<ICurrentUser>(sp => sp.GetRequiredService<Demo2026Actor>());
}

var app = builder.Build();

// Explicit one-shot migration CLI mode
if (args.Contains("--migrate-only"))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.MigrateAsync();
    Console.WriteLine("TalentHub database migration completed.");
    return;
}

// Explicit commands for the isolated DEV8 dataset.
if (args.Contains("--seed-demo") || args.Contains("--reset-demo"))
{
    if (!app.Environment.IsDevelopment() || !isDemoDatabase)
        throw new InvalidOperationException("Demo commands require Development and database PeopleCoreDemo2026.");

    var reset = args.Contains("--reset-demo");
    if (reset && !args.Contains("--confirm-reset=PeopleCoreDemo2026"))
        throw new InvalidOperationException("Reset requires --confirm-reset=PeopleCoreDemo2026.");

    using var scope = app.Services.CreateScope();
    await Demo2026Seeder.RunAsync(
        scope.ServiceProvider,
        Environment.GetEnvironmentVariable("DEMO_PASSWORD"), reset);
    return;
}

if (args.Contains("--import-dataset-2026"))
{
    if (!app.Environment.IsDevelopment() || !isDemoDatabase)
        throw new InvalidOperationException("Dataset import requires Development and database PeopleCoreDemo2026.");

    var dirArg = args.FirstOrDefault(a => a.StartsWith("--dataset-dir=", StringComparison.OrdinalIgnoreCase));
    var datasetDir = dirArg is not null
        ? dirArg["--dataset-dir=".Length..]
        : Path.Combine(Directory.GetCurrentDirectory(), "TalentHub_Data_2026");

    using var scope = app.Services.CreateScope();
    await CuratedDataset2026Importer.RunAsync(scope.ServiceProvider, datasetDir);
    return;
}

// Apply pending migrations when the API starts in Development.
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    if (db.Database.IsRelational())
        await db.Database.MigrateAsync();
}

app.UseMiddleware<ExceptionHandlingMiddleware>();

// Serve the OpenAPI document and Swagger UI in Development.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
        options.SwaggerEndpoint("./v1/swagger.json", "PeopleCore API v1"));
}

app.UseCors("TalentHubCors");
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/health/live", () => Results.Ok(new { status = "live" }));
app.MapGet("/health/ready", async (AppDbContext db) =>
{
    try
    {
        var canConnect = await db.Database.CanConnectAsync();
        return canConnect
            ? Results.Ok(new { status = "ready" })
            : Results.StatusCode(StatusCodes.Status503ServiceUnavailable);
    }
    catch
    {
        return Results.StatusCode(StatusCodes.Status503ServiceUnavailable);
    }
});

app.MapControllers();

app.Run();

public partial class Program { }



