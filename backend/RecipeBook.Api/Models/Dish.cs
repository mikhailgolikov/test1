namespace RecipeBook.Api.Models;

public class Dish
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string PhotoPathsJson { get; set; } = "[]";
    public double CaloriesPerPortion { get; set; }
    public double ProteinPerPortion { get; set; }
    public double FatPerPortion { get; set; }
    public double CarbsPerPortion { get; set; }
    public double ServingSizeGrams { get; set; }
    public DishCategory Category { get; set; }
    public bool IsVegan { get; set; }
    public bool IsGlutenFree { get; set; }
    public bool IsSugarFree { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    public ICollection<DishProduct> Ingredients { get; set; } = new List<DishProduct>();
}
