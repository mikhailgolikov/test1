using Microsoft.AspNetCore.Mvc;

namespace RecipeBook.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FilesController : ControllerBase
{
    private readonly IWebHostEnvironment _env;
    private static readonly string[] Allowed = [".jpg", ".jpeg", ".png", ".gif", ".webp"];

    public FilesController(IWebHostEnvironment env) => _env = env;

    [HttpPost("upload")]
    [RequestSizeLimit(20_000_000)]
    public async Task<IActionResult> Upload([FromForm] IFormFile file)
    {
        if (file is null || file.Length == 0) return BadRequest(new { error = "Файл не передан." });

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!Allowed.Contains(ext)) return BadRequest(new { error = "Допустимы только изображения (jpg, png, gif, webp)." });

        var uploads = Path.Combine(_env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot"), "uploads");
        Directory.CreateDirectory(uploads);
        var name = $"{Guid.NewGuid():N}{ext}";
        var full = Path.Combine(uploads, name);
        await using (var fs = System.IO.File.Create(full))
        {
            await file.CopyToAsync(fs);
        }

        var path = $"/uploads/{name}";
        return Ok(new { path });
    }
}
