using FUpload_backend;
using Microsoft.EntityFrameworkCore;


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
