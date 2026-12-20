using FUpload_backend;
using Microsoft.EntityFrameworkCore;
using Amazon.Runtime;
using Amazon.S3;


var builder = WebApplication.CreateBuilder(args);



var dataDirectory = builder.Configuration["RAILWAY_VOLUME_MOUNT_PATH"]
    ?? builder.Environment.ContentRootPath;

Directory.CreateDirectory(dataDirectory);

var dbPath = Path.Combine(dataDirectory, "FUpload.db");




// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseSqlite($"Data Source={dbPath}");
});

builder.Services.AddSingleton<IAmazonS3>(_ =>
{
    var accessKey = builder.Configuration["AWS_ACCESS_KEY_ID"]
        ?? throw new InvalidOperationException("AWS access key is missing");

    var secretKey = builder.Configuration["AWS_SECRET_ACCESS_KEY"]
        ?? throw new InvalidOperationException("AWS secret key is missing");

    var endpoint = builder.Configuration["AWS_ENDPOINT_URL"]
        ?? throw new InvalidOperationException("AWS endpoint is missing");

    var region = builder.Configuration["AWS_DEFAULT_REGION"] ?? "auto";

    var config = new AmazonS3Config
    {
        ServiceURL = endpoint,
        AuthenticationRegion = region,
        ForcePathStyle = false
    };

    return new AmazonS3Client(
        new BasicAWSCredentials(accessKey, secretKey),
        config
    );
});


builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactDev", policy =>
    {
        policy.WithOrigins("http://localhost:4000",
    "https://fupload-iota.vercel.app")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});


var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();
}

app.UseCors("ReactDev");

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
