using RecipeBook.Api.DTOs;
using RecipeBook.Api.Models;

namespace RecipeBook.Api.Services;

public static class EntityMappers
{
    public static ProductResponse ToResponse(Product p, List<string> photos) => new()
    {
        Id = p.Id,
        Name = p.Name,
        PhotoPaths = photos,
        CaloriesPer100g = p.CaloriesPer100g,
        ProteinPer100g = p.ProteinPer100g,
        FatPer100g = p.FatPer100g,
        CarbsPer100g = p.CarbsPer100g,
        Composition = p.Composition,
        Category = p.Category,
        CookingNeed = p.CookingNeed,
        IsVegan = p.IsVegan,
        IsGlutenFree = p.IsGlutenFree,
        IsSugarFree = p.IsSugarFree,
        CreatedAt = p.CreatedAt,
        UpdatedAt = p.UpdatedAt
    };

    public static DishResponse ToResponse(Dish d, List<DishIngredientResponse> ingredients, List<string> photos) => new()
    {
        Id = d.Id,
        Name = d.Name,
        PhotoPaths = photos,
        CaloriesPerPortion = d.CaloriesPerPortion,
        ProteinPerPortion = d.ProteinPerPortion,
        FatPerPortion = d.FatPerPortion,
        CarbsPerPortion = d.CarbsPerPortion,
        ServingSizeGrams = d.ServingSizeGrams,
        Category = d.Category,
        IsVegan = d.IsVegan,
        IsGlutenFree = d.IsGlutenFree,
        IsSugarFree = d.IsSugarFree,
        Ingredients = ingredients,
        CreatedAt = d.CreatedAt,
        UpdatedAt = d.UpdatedAt
    };
}
