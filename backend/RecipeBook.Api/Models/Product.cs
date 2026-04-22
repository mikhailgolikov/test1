namespace RecipeBook.Api.Models;

public class Product
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string PhotoPathsJson { get; set; } = "[]";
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

    public ICollection<DishProduct> DishUsages { get; set; } = new List<DishProduct>();
}
