using RecipeBook.Api.Models;

namespace RecipeBook.Api.DTOs;

public class DishIngredientResponse
{
    public Guid ProductId { get; set; }
    public string ProductName { get; set; } = "";
    public double AmountGrams { get; set; }
}

public class DishResponse
{
    public Guid Id { get; set; }
    public string Name { get; set; } = "";
    public List<string> PhotoPaths { get; set; } = [];
    public double CaloriesPerPortion { get; set; }
    public double ProteinPerPortion { get; set; }
    public double FatPerPortion { get; set; }
    public double CarbsPerPortion { get; set; }
    public double ServingSizeGrams { get; set; }
    public DishCategory Category { get; set; }
    public bool IsVegan { get; set; }
    public bool IsGlutenFree { get; set; }
    public bool IsSugarFree { get; set; }
    public List<DishIngredientResponse> Ingredients { get; set; } = [];
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class DishIngredientInput
{
    public Guid ProductId { get; set; }
    public double AmountGrams { get; set; }
}

public class DishCreateUpdateRequest
{
    public string Name { get; set; } = "";
    public List<string> PhotoPaths { get; set; } = [];
    public double CaloriesPerPortion { get; set; }
    public double ProteinPerPortion { get; set; }
    public double FatPerPortion { get; set; }
    public double CarbsPerPortion { get; set; }
    public double ServingSizeGrams { get; set; }
    public DishCategory Category { get; set; }
    public bool IsVegan { get; set; }
    public bool IsGlutenFree { get; set; }
    public bool IsSugarFree { get; set; }
    public List<DishIngredientInput> Ingredients { get; set; } = [];
}

public class NutritionPreviewRequest
{
    public List<DishIngredientInput> Ingredients { get; set; } = [];
}

public class NutritionPreviewResponse
{
    public double CaloriesPerPortion { get; set; }
    public double ProteinPerPortion { get; set; }
    public double FatPerPortion { get; set; }
    public double CarbsPerPortion { get; set; }
    public bool CanSetVegan { get; set; }
    public bool CanSetGlutenFree { get; set; }
    public bool CanSetSugarFree { get; set; }
}
