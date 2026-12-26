using System.Text.Json;
using System.Text.Json.Serialization;
using IraqAdminDivisions.Builder.Models;

namespace IraqAdminDivisions.Builder.Output;

public sealed class JsonDivisionsReader
{
    private static readonly JsonSerializerOptions Options = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        Converters = { new JsonStringEnumConverter() }
    };

    public DivisionsDocument Read(string path) =>
        JsonSerializer.Deserialize<DivisionsDocument>(File.ReadAllText(path), Options)
        ?? throw new InvalidDataException($"{path} is empty.");
}
