using System.Globalization;
using RecipeBook.Api.Models;

namespace RecipeBook.Api.Services;

/// <summary>
/// Removes the leftmost macro from the title (case-insensitive). Category from the form/API takes precedence; this only cleans the stored name.
/// </summary>
public static class DishMacroParser
{
    private static readonly (string Token, DishCategory Category)[] Macros =
    [
        ("!десерт", DishCategory.Dessert),
        ("!первое", DishCategory.FirstCourse),
        ("!второе", DishCategory.SecondCourse),
        ("!напиток", DishCategory.Drink),
        ("!салат", DishCategory.Salad),
        ("!суп", DishCategory.Soup),
        ("!перекус", DishCategory.Snack)
    ];

    public static string StripFirstMacro(string name)
    {
        if (string.IsNullOrEmpty(name)) return name;

        var compare = CultureInfo.InvariantCulture.CompareInfo;
        var bestIndex = int.MaxValue;
        string? bestToken = null;

        foreach (var (token, _) in Macros)
        {
            var idx = compare.IndexOf(name, token, CompareOptions.IgnoreCase);
            if (idx >= 0 && idx < bestIndex)
            {
                bestIndex = idx;
                bestToken = token;
            }
        }

        if (bestToken is null) return name.Trim();

        var removed = name.Remove(bestIndex, bestToken.Length);
        return CollapseSpaces(removed).Trim();
    }

    /// <summary>
    /// First macro in left-to-right order (lowest index wins).
    /// </summary>
    public static DishCategory? GetMacroCategoryIfAny(string name)
    {
        if (string.IsNullOrEmpty(name)) return null;

        var compare = CultureInfo.InvariantCulture.CompareInfo;
        var bestIndex = int.MaxValue;
        DishCategory? bestCat = null;

        foreach (var (token, cat) in Macros)
        {
            var idx = compare.IndexOf(name, token, CompareOptions.IgnoreCase);
            if (idx >= 0 && idx < bestIndex)
            {
                bestIndex = idx;
                bestCat = cat;
            }
        }

        return bestCat;
    }

    private static string CollapseSpaces(string s)
    {
        while (s.Contains("  ", StringComparison.Ordinal))
            s = s.Replace("  ", " ", StringComparison.Ordinal);
        return s;
    }
}
