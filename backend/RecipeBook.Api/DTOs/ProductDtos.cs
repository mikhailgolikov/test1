using RecipeBook.Api.Models;

namespace RecipeBook.Api.DTOs;

public class ProductResponse
{
    public Guid Id { get; set; }
    public string Name { get; set; } = "";
    public List<string> PhotoPaths { get; set; } = [];
    public double CaloriesPer100g { get; set; }
    public double ProteinPer100g { get; set; }
    public double FatPer100g { get; set; }
    public double CarbsPer100g { get; set; }
    public string? Composition { get; set; }
    public ProductCategory Category { get; set; }
    public CookingNeed CookingNeed { get; set; }
    public bool IsVegan { get; set; }
    public bool IsGlutenFree { get; set; }
    public bool IsSugarFree { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class ProductCreateUpdateRequest
{
    public string Name { get; set; } = "";
    public List<string> PhotoPaths { get; set; } = [];
    public double CaloriesPer100g { get; set; }
    public double ProteinPer100g { get; set; }
    public double FatPer100g { get; set; }
    public double CarbsPer100g { get; set; }
    public string? Composition { get; set; }
    public ProductCategory Category { get; set; }
    public CookingNeed CookingNeed { get; set; }
    public bool IsVegan { get; set; }
    public bool IsGlutenFree { get; set; }
    public bool IsSugarFree { get; set; }
}
