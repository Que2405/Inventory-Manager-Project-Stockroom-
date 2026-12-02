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

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Serve the frontend
app.UseDefaultFiles();
app.UseStaticFiles();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
