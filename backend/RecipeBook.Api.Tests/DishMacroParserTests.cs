using RecipeBook.Api.Models;
using RecipeBook.Api.Services;

namespace RecipeBook.Api.Tests;

public class DishMacroParserTests
{
    [Fact]
    public void StripFirstMacro_removes_leftmost_macro()
    {
        var s = DishMacroParser.StripFirstMacro("Суп !суп вкусный");
        Assert.Equal("Суп вкусный", s);
    }

    [Fact]
    public void GetMacroCategory_returns_first_in_string_order()
    {
        var c = DishMacroParser.GetMacroCategoryIfAny("!салат !десерт");
        Assert.Equal(DishCategory.Salad, c);
    }
}
