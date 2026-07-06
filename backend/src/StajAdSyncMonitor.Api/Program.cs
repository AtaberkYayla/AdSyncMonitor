using Asp.Versioning;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using StajAdSyncMonitor.Data;
using StajAdSyncMonitor.Data.Repositories;


var builder = WebApplication.CreateBuilder(args);

// -----------------------------------------------------------------------------
// Services
// -----------------------------------------------------------------------------
builder.Services.AddDbContext<AdSyncDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("AdSyncDb")));
builder.Services.AddScoped<IADUserRepository, ADUserRepository>();
// MVC controllers (for future endpoints under Controllers/)
builder.Services.AddControllers();

// API versioning: enables URLs like /api/v1/... via URL segment
builder.Services.AddApiVersioning(options =>
{
    options.DefaultApiVersion = new ApiVersion(1, 0);
    options.AssumeDefaultVersionWhenUnspecified = true;
    options.ReportApiVersions = true;
    options.ApiVersionReader = new UrlSegmentApiVersionReader();
})
.AddApiExplorer(options =>
{
    // Formats the version as "v1", "v2" etc. in generated URLs
    options.GroupNameFormat = "'v'VVV";
    options.SubstituteApiVersionInUrl = true;
});


// .NET 10 built-in OpenAPI document generation
builder.Services.AddOpenApi();

// CORS: allow the frontend dev origin to call the API
const string DevCorsPolicy = "AllowFrontendDev";
builder.Services.AddCors(options =>
{
    options.AddPolicy(DevCorsPolicy, policy =>
    {
        policy.WithOrigins("http://localhost:5173") // Vite default dev port
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// -----------------------------------------------------------------------------
// HTTP request pipeline
// -----------------------------------------------------------------------------

if (app.Environment.IsDevelopment())
{
    // Serve OpenAPI spec at /openapi/v1.json
    app.MapOpenApi();

    // Serve Scalar UI at /scalar/v1 (modern alternative to Swagger UI)
    app.MapScalarApiReference();
}

app.UseHttpsRedirection();
app.UseCors(DevCorsPolicy);
app.UseAuthorization();


// -----------------------------------------------------------------------------
// Endpoints
// -----------------------------------------------------------------------------

// Health check endpoint - confirms the API is up and reachable
app.MapGet("/api/v1/health", () => new
{
    status = "ok",
    timestamp = DateTime.UtcNow,
    service = "StajAdSyncMonitor.Api"
});

app.MapControllers();

app.Run();