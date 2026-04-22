using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RecipeBook.Api.Data;
using RecipeBook.Api.DTOs;
using RecipeBook.Api.Models;
using RecipeBook.Api.Services;

namespace RecipeBook.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DishesController : ControllerBase
{
    private readonly RecipeDbContext _db;

    public DishesController(RecipeDbContext db) => _db = db;

    [HttpPost("preview-nutrition")]
    public async Task<ActionResult<NutritionPreviewResponse>> PreviewNutrition([FromBody] NutritionPreviewRequest dto)
    {
        if (dto.Ingredients is null || dto.Ingredients.Count < 1)
            return BadRequest(new { error = "Состав должен содержать минимум один продукт." });

        var ids = dto.Ingredients.Select(i => i.ProductId).Distinct().ToList();
        if (ids.Count != dto.Ingredients.Count)
            return BadRequest(new { error = "Продукт в составе не должен повторяться." });

        foreach (var line in dto.Ingredients)
            if (line.AmountGrams <= 0)
                return BadRequest(new { error = "Количество продукта должно быть больше 0." });

        var products = await _db.Products.AsNoTracking().Where(p => ids.Contains(p.Id)).ToListAsync();
        if (products.Count != ids.Count) return BadRequest(new { error = "Не все продукты найдены." });

        var map = products.ToDictionary(p => p.Id);
        var lines = dto.Ingredients.Select(i => (map[i.ProductId], i.AmountGrams)).ToList();
        var (c, p, f, cb) = NutritionCalculator.SumFromComposition(lines);

        var canV = products.TrueForAll(x => x.IsVegan);
        var canG = products.TrueForAll(x => x.IsGlutenFree);
        var canS = products.TrueForAll(x => x.IsSugarFree);

        return new NutritionPreviewResponse
        {
            CaloriesPerPortion = c,
            ProteinPerPortion = p,
            FatPerPortion = f,
            CarbsPerPortion = cb,
            CanSetVegan = canV,
            CanSetGlutenFree = canG,
            CanSetSugarFree = canS
        };
    }

    [HttpGet]
    public async Task<ActionResult<List<DishResponse>>> GetAll(
        [FromQuery] string? q,
        [FromQuery] DishCategory? category,
        [FromQuery] bool? vegan,
        [FromQuery] bool? glutenFree,
        [FromQuery] bool? sugarFree)
    {
        IQueryable<Dish> query = _db.Dishes.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim();
            query = query.Where(d => d.Name.ToLower().Contains(term.ToLower()));
        }

        if (category.HasValue) query = query.Where(d => d.Category == category.Value);
        if (vegan == true) query = query.Where(d => d.IsVegan);
        if (glutenFree == true) query = query.Where(d => d.IsGlutenFree);
        if (sugarFree == true) query = query.Where(d => d.IsSugarFree);

        var list = await query.OrderBy(d => d.Name).ToListAsync();
        var result = new List<DishResponse>();
        foreach (var d in list)
        {
            result.Add(await BuildResponseAsync(d.Id, d));
        }

        return result;
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<DishResponse>> GetById(Guid id)
    {
        var d = await _db.Dishes.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
        if (d is null) return NotFound();
        return await BuildResponseAsync(id, d);
    }

    [HttpPost]
    public async Task<ActionResult<DishResponse>> Create([FromBody] DishCreateUpdateRequest dto)
    {
        var err = await ValidateDishAsync(dto);
        if (err is not null) return BadRequest(new { error = err });

        var cleanedName = DishMacroParser.StripFirstMacro(dto.Name.Trim());
        if (string.IsNullOrWhiteSpace(cleanedName) || cleanedName.Length < 2)
            return BadRequest(new { error = "После удаления макроса название должно содержать минимум 2 символа." });

        var paths = NormalizePhotoPaths(dto.PhotoPaths);
        var (flags, _) = await ComputeFlagsAndLinesAsync(dto);

        var dish = new Dish
        {
            Id = Guid.NewGuid(),
            Name = cleanedName,
            PhotoPathsJson = JsonListHelper.Serialize(paths),
            CaloriesPerPortion = dto.CaloriesPerPortion,
            ProteinPerPortion = dto.ProteinPerPortion,
            FatPerPortion = dto.FatPerPortion,
            CarbsPerPortion = dto.CarbsPerPortion,
            ServingSizeGrams = dto.ServingSizeGrams,
            Category = dto.Category,
            IsVegan = flags.v,
            IsGlutenFree = flags.g,
            IsSugarFree = flags.s,
            CreatedAt = DateTime.UtcNow
        };

        _db.Dishes.Add(dish);

        foreach (var line in dto.Ingredients)
        {
            _db.DishProducts.Add(new DishProduct
            {
                Id = Guid.NewGuid(),
                DishId = dish.Id,
                ProductId = line.ProductId,
                AmountGrams = line.AmountGrams
            });
        }

        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = dish.Id }, await BuildResponseAsync(dish.Id, dish));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<DishResponse>> Update(Guid id, [FromBody] DishCreateUpdateRequest dto)
    {
        var err = await ValidateDishAsync(dto);
        if (err is not null) return BadRequest(new { error = err });

        var dish = await _db.Dishes.Include(d => d.Ingredients).FirstOrDefaultAsync(d => d.Id == id);
        if (dish is null) return NotFound();

        var cleanedName = DishMacroParser.StripFirstMacro(dto.Name.Trim());
        if (string.IsNullOrWhiteSpace(cleanedName) || cleanedName.Length < 2)
            return BadRequest(new { error = "После удаления макроса название должно содержать минимум 2 символа." });

        var paths = NormalizePhotoPaths(dto.PhotoPaths);
        var (flags, _) = await ComputeFlagsAndLinesAsync(dto);

        dish.Name = cleanedName;
        dish.PhotoPathsJson = JsonListHelper.Serialize(paths);
        dish.CaloriesPerPortion = dto.CaloriesPerPortion;
        dish.ProteinPerPortion = dto.ProteinPerPortion;
        dish.FatPerPortion = dto.FatPerPortion;
        dish.CarbsPerPortion = dto.CarbsPerPortion;
        dish.ServingSizeGrams = dto.ServingSizeGrams;
        dish.Category = dto.Category;
        dish.IsVegan = flags.v;
        dish.IsGlutenFree = flags.g;
        dish.IsSugarFree = flags.s;
        dish.UpdatedAt = DateTime.UtcNow;

        var existing = dish.Ingredients.ToList();
        _db.DishProducts.RemoveRange(existing);

        foreach (var line in dto.Ingredients)
        {
            _db.DishProducts.Add(new DishProduct
            {
                Id = Guid.NewGuid(),
                DishId = dish.Id,
                ProductId = line.ProductId,
                AmountGrams = line.AmountGrams
            });
        }

        await _db.SaveChangesAsync();
        return await BuildResponseAsync(id, dish);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var dish = await _db.Dishes.FirstOrDefaultAsync(d => d.Id == id);
        if (dish is null) return NotFound();
        _db.Dishes.Remove(dish);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private async Task<DishResponse> BuildResponseAsync(Guid id, Dish d)
    {
        var photos = JsonListHelper.Deserialize(d.PhotoPathsJson);
        var rows = await _db.DishProducts.AsNoTracking()
            .Where(dp => dp.DishId == id)
            .Join(_db.Products.AsNoTracking(), dp => dp.ProductId, p => p.Id, (dp, p) => new DishIngredientResponse
            {
                ProductId = dp.ProductId,
                ProductName = p.Name,
                AmountGrams = dp.AmountGrams
            })
            .ToListAsync();

        return EntityMappers.ToResponse(d, rows, photos);
    }

    private async Task<string?> ValidateDishAsync(DishCreateUpdateRequest dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name) || dto.Name.Trim().Length < 2)
            return "Название обязательно, минимум 2 символа.";

        if (dto.Ingredients is null || dto.Ingredients.Count < 1)
            return "Состав должен содержать минимум один продукт.";

        var ids = dto.Ingredients.Select(i => i.ProductId).ToList();
        if (ids.Count != ids.Distinct().Count())
            return "Продукт в составе не должен повторяться.";

        foreach (var line in dto.Ingredients)
            if (line.AmountGrams <= 0)
                return "Количество каждого продукта должно быть больше 0.";

        if (dto.ServingSizeGrams <= 0) return "Размер порции должен быть больше 0.";

        if (dto.CaloriesPerPortion < 0 || dto.ProteinPerPortion < 0 || dto.FatPerPortion < 0 || dto.CarbsPerPortion < 0)
            return "КБЖУ не могут быть отрицательными.";

        // По требованию: для блюда допускается любая сумма БЖУ/порция.
        // (Ограничение БЖУ<=100 применяется только к продуктам на 100 г.)

        var uniq = ids.Distinct().ToList();
        var found = await _db.Products.AsNoTracking().CountAsync(p => uniq.Contains(p.Id));
        if (found != uniq.Count) return "Не все продукты из состава найдены в системе.";

        var paths = dto.PhotoPaths ?? [];
        if (paths.Count > 5) return "Не более 5 фотографий.";

        return null;
    }

    private async Task<((bool v, bool g, bool s) flags, List<(Product p, double g)> lines)> ComputeFlagsAndLinesAsync(
        DishCreateUpdateRequest dto)
    {
        var ids = dto.Ingredients.Select(i => i.ProductId).Distinct().ToList();
        var products = await _db.Products.AsNoTracking().Where(p => ids.Contains(p.Id)).ToListAsync();
        var map = products.ToDictionary(p => p.Id);
        var lines = dto.Ingredients.Select(i => (map[i.ProductId], i.AmountGrams)).ToList();

        var canV = products.TrueForAll(x => x.IsVegan);
        var canG = products.TrueForAll(x => x.IsGlutenFree);
        var canS = products.TrueForAll(x => x.IsSugarFree);

        var v = dto.IsVegan && canV;
        var g = dto.IsGlutenFree && canG;
        var s = dto.IsSugarFree && canS;

        return ((v, g, s), lines);
    }

    private static List<string> NormalizePhotoPaths(List<string>? paths)
    {
        if (paths is null || paths.Count == 0) return [];
        return paths.Where(p => !string.IsNullOrWhiteSpace(p)).Select(p => p.Trim()).Take(5).ToList();
    }
}
