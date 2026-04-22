using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RecipeBook.Api.Data;
using RecipeBook.Api.DTOs;
using RecipeBook.Api.Models;
using RecipeBook.Api.Services;

namespace RecipeBook.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly RecipeDbContext _db;

    public ProductsController(RecipeDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<List<ProductResponse>>> GetAll(
        [FromQuery] string? q,
        [FromQuery] ProductCategory? category,
        [FromQuery] CookingNeed? cookingNeed,
        [FromQuery] bool? vegan,
        [FromQuery] bool? glutenFree,
        [FromQuery] bool? sugarFree,
        [FromQuery] string sortBy = "name",
        [FromQuery] string sortDir = "asc")
    {
        IQueryable<Product> query = _db.Products.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim();
            query = query.Where(p => p.Name.ToLower().Contains(term.ToLower()));
        }

        if (category.HasValue) query = query.Where(p => p.Category == category.Value);
        if (cookingNeed.HasValue) query = query.Where(p => p.CookingNeed == cookingNeed.Value);
        if (vegan == true) query = query.Where(p => p.IsVegan);
        if (glutenFree == true) query = query.Where(p => p.IsGlutenFree);
        if (sugarFree == true) query = query.Where(p => p.IsSugarFree);

        var asc = !string.Equals(sortDir, "desc", StringComparison.OrdinalIgnoreCase);
        query = (sortBy.ToLowerInvariant()) switch
        {
            "calories" => asc
                ? query.OrderBy(p => p.CaloriesPer100g)
                : query.OrderByDescending(p => p.CaloriesPer100g),
            "protein" => asc ? query.OrderBy(p => p.ProteinPer100g) : query.OrderByDescending(p => p.ProteinPer100g),
            "fat" => asc ? query.OrderBy(p => p.FatPer100g) : query.OrderByDescending(p => p.FatPer100g),
            "carbs" => asc ? query.OrderBy(p => p.CarbsPer100g) : query.OrderByDescending(p => p.CarbsPer100g),
            _ => asc ? query.OrderBy(p => p.Name) : query.OrderByDescending(p => p.Name)
        };

        var list = await query.ToListAsync();
        return list.Select(p => EntityMappers.ToResponse(p, JsonListHelper.Deserialize(p.PhotoPathsJson))).ToList();
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ProductResponse>> GetById(Guid id)
    {
        var p = await _db.Products.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
        if (p is null) return NotFound();
        return EntityMappers.ToResponse(p, JsonListHelper.Deserialize(p.PhotoPathsJson));
    }

    [HttpPost]
    public async Task<ActionResult<ProductResponse>> Create([FromBody] ProductCreateUpdateRequest dto)
    {
        var err = ValidateProduct(dto, isCreate: true);
        if (err is not null) return BadRequest(new { error = err });

        var paths = NormalizePhotoPaths(dto.PhotoPaths);
        var entity = new Product
        {
            Id = Guid.NewGuid(),
            Name = dto.Name.Trim(),
            PhotoPathsJson = JsonListHelper.Serialize(paths),
            CaloriesPer100g = dto.CaloriesPer100g,
            ProteinPer100g = dto.ProteinPer100g,
            FatPer100g = dto.FatPer100g,
            CarbsPer100g = dto.CarbsPer100g,
            Composition = string.IsNullOrWhiteSpace(dto.Composition) ? null : dto.Composition.Trim(),
            Category = dto.Category,
            CookingNeed = dto.CookingNeed,
            IsVegan = dto.IsVegan,
            IsGlutenFree = dto.IsGlutenFree,
            IsSugarFree = dto.IsSugarFree,
            CreatedAt = DateTime.UtcNow
        };

        _db.Products.Add(entity);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = entity.Id },
            EntityMappers.ToResponse(entity, paths));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ProductResponse>> Update(Guid id, [FromBody] ProductCreateUpdateRequest dto)
    {
        var err = ValidateProduct(dto, isCreate: false);
        if (err is not null) return BadRequest(new { error = err });

        var entity = await _db.Products.FirstOrDefaultAsync(p => p.Id == id);
        if (entity is null) return NotFound();

        var paths = NormalizePhotoPaths(dto.PhotoPaths);
        entity.Name = dto.Name.Trim();
        entity.PhotoPathsJson = JsonListHelper.Serialize(paths);
        entity.CaloriesPer100g = dto.CaloriesPer100g;
        entity.ProteinPer100g = dto.ProteinPer100g;
        entity.FatPer100g = dto.FatPer100g;
        entity.CarbsPer100g = dto.CarbsPer100g;
        entity.Composition = string.IsNullOrWhiteSpace(dto.Composition) ? null : dto.Composition.Trim();
        entity.Category = dto.Category;
        entity.CookingNeed = dto.CookingNeed;
        entity.IsVegan = dto.IsVegan;
        entity.IsGlutenFree = dto.IsGlutenFree;
        entity.IsSugarFree = dto.IsSugarFree;
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return EntityMappers.ToResponse(entity, paths);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var entity = await _db.Products.FirstOrDefaultAsync(p => p.Id == id);
        if (entity is null) return NotFound();

        var usages = await _db.DishProducts.AsNoTracking()
            .Where(dp => dp.ProductId == id)
            .Join(_db.Dishes, dp => dp.DishId, d => d.Id, (_, d) => d.Name)
            .Distinct()
            .ToListAsync();

        if (usages.Count > 0)
        {
            return Conflict(new
            {
                error = "Нельзя удалить продукт: он используется в блюдах.",
                dishes = usages
            });
        }

        _db.Products.Remove(entity);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private static string? ValidateProduct(ProductCreateUpdateRequest dto, bool isCreate)
    {
        if (string.IsNullOrWhiteSpace(dto.Name) || dto.Name.Trim().Length < 2)
            return "Название обязательно, минимум 2 символа.";

        if (dto.CaloriesPer100g < 0) return "Калорийность не может быть отрицательной.";
        if (dto.ProteinPer100g < 0 || dto.ProteinPer100g > 100) return "Белки вне допустимого диапазона.";
        if (dto.FatPer100g < 0 || dto.FatPer100g > 100) return "Жиры вне допустимого диапазона.";
        if (dto.CarbsPer100g < 0 || dto.CarbsPer100g > 100) return "Углеводы вне допустимого диапазона.";
        if (!NutritionCalculator.IsBjuSumPer100gValid(dto.ProteinPer100g, dto.FatPer100g, dto.CarbsPer100g))
            return "Сумма БЖУ на 100 г не может превышать 100.";

        var paths = dto.PhotoPaths ?? [];
        if (paths.Count > 5) return "Не более 5 фотографий.";

        return null;
    }

    private static List<string> NormalizePhotoPaths(List<string>? paths)
    {
        if (paths is null || paths.Count == 0) return [];
        return paths.Where(p => !string.IsNullOrWhiteSpace(p)).Select(p => p.Trim()).Take(5).ToList();
    }
}
