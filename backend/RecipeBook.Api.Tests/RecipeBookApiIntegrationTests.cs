using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using RecipeBook.Api.DTOs;
using RecipeBook.Api.Models;

namespace RecipeBook.Api.Tests;

public class RecipeBookApiIntegrationTests : IClassFixture<ApiWebApplicationFactory>
{
    private readonly HttpClient _client;
    private static readonly JsonSerializerOptions Json = new()
    {
        PropertyNameCaseInsensitive = true,
        Converters = { new JsonStringEnumConverter() }
    };

    public RecipeBookApiIntegrationTests(ApiWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task Product_crud_and_delete_blocked_when_used_in_dish()
    {
        var p = new ProductCreateUpdateRequest
        {
            Name = "Тестовый продукт",
            PhotoPaths = [],
            CaloriesPer100g = 100,
            ProteinPer100g = 10,
            FatPer100g = 10,
            CarbsPer100g = 10,
            Composition = null,
            Category = ProductCategory.Vegetables,
            CookingNeed = CookingNeed.ReadyToEat
        };

        var createResp = await _client.PostAsJsonAsync("/api/products", p);
        Assert.Equal(HttpStatusCode.Created, createResp.StatusCode);
        var created = JsonSerializer.Deserialize<ProductResponse>(await createResp.Content.ReadAsStringAsync(), Json);
        Assert.NotNull(created);

        var dish = new DishCreateUpdateRequest
        {
            Name = "Блюдо",
            PhotoPaths = [],
            CaloriesPerPortion = 50,
            ProteinPerPortion = 5,
            FatPerPortion = 5,
            CarbsPerPortion = 5,
            ServingSizeGrams = 100,
            Category = DishCategory.Salad,
            Ingredients =
            [
                new DishIngredientInput { ProductId = created!.Id, AmountGrams = 50 }
            ]
        };

        var dishResp = await _client.PostAsJsonAsync("/api/dishes", dish);
        Assert.Equal(HttpStatusCode.Created, dishResp.StatusCode);

        var del = await _client.DeleteAsync($"/api/products/{created.Id}");
        Assert.Equal(HttpStatusCode.Conflict, del.StatusCode);
    }

    [Fact]
    public async Task Preview_nutrition_sums_from_composition()
    {
        var p = new ProductCreateUpdateRequest
        {
            Name = "Яблоко",
            PhotoPaths = [],
            CaloriesPer100g = 50,
            ProteinPer100g = 0,
            FatPer100g = 0,
            CarbsPer100g = 10,
            Category = ProductCategory.Vegetables,
            CookingNeed = CookingNeed.ReadyToEat
        };
        var createResp = await _client.PostAsJsonAsync("/api/products", p);
        var created = JsonSerializer.Deserialize<ProductResponse>(await createResp.Content.ReadAsStringAsync(), Json);
        Assert.NotNull(created);

        var prev = await _client.PostAsJsonAsync("/api/dishes/preview-nutrition",
            new NutritionPreviewRequest
            {
                Ingredients = [new DishIngredientInput { ProductId = created!.Id, AmountGrams = 200 }]
            });
        var body = JsonSerializer.Deserialize<NutritionPreviewResponse>(await prev.Content.ReadAsStringAsync(), Json);
        Assert.NotNull(body);
        Assert.Equal(100, body!.CaloriesPerPortion, 5);
        Assert.Equal(20, body.CarbsPerPortion, 5);
    }
}
