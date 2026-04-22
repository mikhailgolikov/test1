using System.Text.Json;

namespace RecipeBook.Api.Services;

public static class JsonListHelper
{
    private static readonly JsonSerializerOptions Options = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };

    public static List<string> Deserialize(string json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new List<string>();
        try
        {
            var list = JsonSerializer.Deserialize<List<string>>(json, Options);
            return list ?? new List<string>();
        }
        catch
        {
            return new List<string>();
        }
    }

    public static string Serialize(IReadOnlyList<string> paths) =>
        JsonSerializer.Serialize(paths.ToList(), Options);
}
