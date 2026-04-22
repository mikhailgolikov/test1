using RecipeBook.Api.Models;
using RecipeBook.Api.Services;

namespace RecipeBook.Api.Tests;

/// <summary>
/// Юнит-тесты автоматического расчёта калорийности порции блюда по формуле ТЗ:
/// Калорийность порции = Σ (калорийность продукта на 100 г × количество продукта в порции / 100).
/// Тест-дизайн: эквивалентное разбиение (классы входных данных) и анализ граничных значений.
/// </summary>
public class NutritionCalculatorCaloriesTests
{
    private static Product ProductWithCalories(double caloriesPer100g) => new()
    {
        Id = Guid.Empty,
        Name = "test",
        PhotoPathsJson = "[]",
        CaloriesPer100g = caloriesPer100g,
        ProteinPer100g = 0,
        FatPer100g = 0,
        CarbsPer100g = 0,
        Category = ProductCategory.Vegetables,
        CookingNeed = CookingNeed.ReadyToEat,
        CreatedAt = DateTime.UtcNow
    };

    private static double CaloriesOnly(IReadOnlyList<(Product Product, double Grams)> lines) =>
        NutritionCalculator.SumFromComposition(lines).Calories;

    #region Эквивалентное разбиение

    /// <summary>
    /// Класс эквивалентности 1: ровно один продукт в составе (типичный сценарий).
    /// </summary>
    [Theory]
    [InlineData(50, 200, 100)] // 200 ккал/100 г × 50 г / 100 = 100 ккал
    [InlineData(100, 150, 150)] // ровно 100 г — коэффициент 1
    [InlineData(25, 400, 100)]
    public void EP_SingleIngredient_CaloriesMatchFormula(double grams, double kcalPer100, double expected)
    {
        var lines = new List<(Product, double)> { (ProductWithCalories(kcalPer100), grams) };
        Assert.Equal(expected, CaloriesOnly(lines), precision: 9);
    }

    /// <summary>
    /// Класс эквивалентности 2: несколько продуктов — сумма вкладов (независимые классы по количеству).
    /// </summary>
    [Fact]
    public void EP_MultipleIngredients_CaloriesAreSumOfParts()
    {
        var a = ProductWithCalories(100); // 100 ккал/100 г
        var b = ProductWithCalories(200); // 200 ккал/100 г
        var lines = new List<(Product, double)>
        {
            (a, 30), // 100 * 30/100 = 30
            (b, 20)  // 200 * 20/100 = 40
        };
        Assert.Equal(70, CaloriesOnly(lines), precision: 9);
    }

    /// <summary>
    /// Класс эквивалентности 3: нулевая калорийность продукта на 100 г (допустимо по ТЗ: минимум 0).
    /// </summary>
    [Fact]
    public void EP_ZeroCaloriesPer100g_ResultIsZero()
    {
        var lines = new List<(Product, double)> { (ProductWithCalories(0), 200) };
        Assert.Equal(0, CaloriesOnly(lines), precision: 9);
    }

    /// <summary>
    /// Класс эквивалентности 4: пустой состав — граничный случай для функции суммирования (ожидаем 0).
    /// </summary>
    [Fact]
    public void EP_EmptyComposition_CaloriesIsZero()
    {
        var lines = Array.Empty<(Product, double)>();
        Assert.Equal(0, CaloriesOnly(lines), precision: 9);
    }

    #endregion

    #region Анализ граничных значений

    /// <summary>
    /// Граница по количеству продукта: минимально положительное значение (&gt; 0 по ТЗ для порции ингредиента).
    /// </summary>
    [Theory]
    [InlineData(0.0001, 1000, 0.001)] // 1000 * 0.0001 / 100
    [InlineData(0.001, 100, 0.001)]
    public void BVA_GramsMinimalPositive_CaloriesScaleLinearly(double grams, double kcalPer100, double expected)
    {
        var lines = new List<(Product, double)> { (ProductWithCalories(kcalPer100), grams) };
        Assert.Equal(expected, CaloriesOnly(lines), precision: 12);
    }

    /// <summary>
    /// Граница по калорийности на 100 г: 0 (нижняя граница допустимого диапазона).
    /// </summary>
    [Fact]
    public void BVA_CaloriesPer100g_LowerBoundaryZero()
    {
        var lines = new List<(Product, double)> { (ProductWithCalories(0), 100) };
        Assert.Equal(0, CaloriesOnly(lines), precision: 9);
    }

    /// <summary>
    /// Граница «ровно 100 г» продукта при ненулевой калорийности — проверка коэффициента k = граммы/100.
    /// </summary>
    [Theory]
    [InlineData(100, 1)]    // 1 ккал/100 г × 100 г
    [InlineData(100, 333.3)] // масштаб
    public void BVA_Exactly100Grams_EqualsCaloriesPer100g(double grams, double kcalPer100)
    {
        var lines = new List<(Product, double)> { (ProductWithCalories(kcalPer100), grams) };
        Assert.Equal(kcalPer100, CaloriesOnly(lines), precision: 6);
    }

    /// <summary>
    /// Верхняя граница по «разумному» масштабу: большое количество граммов при фиксированной плотности калорий.
    /// </summary>
    [Fact]
    public void BVA_LargeGrams_LinearGrowth()
    {
        var lines = new List<(Product, double)> { (ProductWithCalories(50), 10_000) };
        // 50 * 10000 / 100 = 5000
        Assert.Equal(5000, CaloriesOnly(lines), precision: 6);
    }

    #endregion
}
