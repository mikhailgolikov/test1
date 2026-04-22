using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using RecipeBook.Api.Data;

var builder = WebApplication.CreateBuilder(args);

var webRoot = Path.Combine(builder.Environment.ContentRootPath, "wwwroot");
Directory.CreateDirectory(webRoot);
Directory.CreateDirectory(Path.Combine(webRoot, "uploads"));

if (builder.Environment.IsEnvironment("Testing"))
{
    builder.Services.AddDbContext<RecipeDbContext>(options =>
        options.UseInMemoryDatabase("RecipeBookTests"));
}
else
{
    builder.Services.AddDbContext<RecipeDbContext>(options =>
        options.UseSqlite(builder.Configuration.GetConnectionString("Default")));
}

builder.Services.AddControllers()
    .AddJsonOptions(o =>
    {
        o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

builder.Services.AddOpenApi();

builder.Services.AddCors(o =>
{
    o.AddDefaultPolicy(p =>
        p.WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
            .AllowAnyHeader()
            .AllowAnyMethod());
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<RecipeDbContext>();
    if (db.Database.IsRelational())
        await db.Database.MigrateAsync();
    else
        await db.Database.EnsureCreatedAsync();
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors();
app.UseHttpsRedirection();
app.UseAuthorization();
app.UseStaticFiles();
app.MapControllers();

app.Run();

public partial class Program;
