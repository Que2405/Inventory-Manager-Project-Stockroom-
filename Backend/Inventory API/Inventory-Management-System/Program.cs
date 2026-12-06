using Inventory_Management_System.Data;
using Microsoft.EntityFrameworkCore;

static string FindFrontendDirectory()
{
    foreach (var startPath in new[] { AppContext.BaseDirectory, Directory.GetCurrentDirectory() })
    {
        var directory = new DirectoryInfo(startPath);

        while (directory is not null)
        {
            var frontendDirectory = Path.Combine(directory.FullName, "Frontend");
            if (Directory.Exists(frontendDirectory))
            {
                return frontendDirectory;
            }

            directory = directory.Parent;
        }
    }

    throw new DirectoryNotFoundException("Could not find the repository's Frontend directory.");
}

var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    WebRootPath = FindFrontendDirectory()
});

builder.Services.AddControllers();
builder.Services.AddDbContext<AppDbContext>(o =>
    o.UseSqlServer(builder.Configuration.GetConnectionString("Default")));
builder.Services.AddOpenApi();

var app = builder.Build();

// Serve the frontend
app.UseDefaultFiles();
app.UseStaticFiles();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();