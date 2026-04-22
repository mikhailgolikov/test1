using RecipeBook.Api.Models;

namespace RecipeBook.Api.Services;

public static class NutritionCalculator
{
    public static (double Calories, double Protein, double Fat, double Carbs) SumFromComposition(
        IReadOnlyList<(Product Product, double Grams)> lines)
    {
        double c = 0, p = 0, f = 0, cb = 0;
        foreach (var (product, grams) in lines)
        {
            var k = grams / 100.0;
            c += product.CaloriesPer100g * k;
            p += product.ProteinPer100g * k;
            f += product.FatPer100g * k;
            cb += product.CarbsPer100g * k;
        }

        return (c, p, f, cb);
    }

    public static bool IsBjuSumPer100gValid(double protein, double fat, double carbs) =>
        protein + fat + carbs <= 100.0 + 1e-6;

    public static bool IsDishBjuPer100gValid(double proteinPortion, double fatPortion, double carbPortion, double servingGrams)
    {
        if (servingGrams <= 0) return false;
        var p = proteinPortion / servingGrams * 100.0;
        var f = fatPortion / servingGrams * 100.0;
        var c = carbPortion / servingGrams * 100.0;
        return IsBjuSumPer100gValid(p, f, c);
    }
}
