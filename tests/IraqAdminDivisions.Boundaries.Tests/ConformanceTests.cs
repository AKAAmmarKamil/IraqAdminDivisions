using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;

namespace IraqAdminDivisions.Boundaries.Tests;

/// <summary>Keeps <c>conformance/*.json</c> equal to what the library answers; the JavaScript tests read the same files.</summary>
public class ConformanceTests
{
    private const string UpdateVariable = "UPDATE_CONFORMANCE";
    private const string SolutionFile = "IraqAdminDivisions.slnx";
    private const int SearchSampleStep = 5;
    private const int VertexSampleCount = 2_000;
    private const int WideSearchLimit = 100;
    private const double GridStep = 0.25;
    private const int GridRows = 35;
    private const int GridColumns = 41;
    private const double GridMinLatitude = 28.9;
    private const double GridMinLongitude = 38.7;

    // Inside and outside the 0.0005 degree snap distance.
    private static readonly double[] VertexOffsets = [0.0002, -0.0002, 0.0007, -0.0007];

    private static readonly string[] FixedQueries =
    [
        "البصرة", "البصره", "بصرة", "الْبَصْرَة", "Basra", "al-Basrah", "EL-BASRA", "بەسرە",
        "بغداد", "Baghdad", "bagdad", "الكرخ", "الرصافة", "Erbil", "Hawler", "هەولێر", "أربيل", "اربيل",
        "مركز", "Markaz", "  al Kut  ", "ال", "الا", "a", "", "   ", "-", "zzzzzz", "Sulaymaniyah", "سليمانية",
    ];

    private static readonly JsonSerializerOptions Options = new()
    {
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
    };

    [Fact]
    public void Core_MatchesConformanceFile() => AssertMatches("core.json", new Dictionary<string, IEnumerable<object?>>
    {
        ["divisions"] = AllCodes().Select(code => Describe(IraqDivisions.Find(code)!)),
        ["searches"] = Searches(),
        ["nearest"] = GridPoints().Select(point => (object)new object[]
        {
            point.Latitude,
            point.Longitude,
            IraqDivisions.Nearest(point.Latitude, point.Longitude, AdminLevel.Governorate).Code,
            IraqDivisions.Nearest(point.Latitude, point.Longitude, AdminLevel.District).Code,
            IraqDivisions.Nearest(point.Latitude, point.Longitude).Code,
        }),
    });

    [Fact]
    public void Boundaries_MatchConformanceFile()
    {
        var centres = IraqDivisions.All.Select(division => (division.Latitude, division.Longitude));
        AssertMatches("boundaries.json", new Dictionary<string, IEnumerable<object?>>
        {
            ["locate"] = GridPoints().Concat(centres).Concat(VertexPoints()).Select(point => (object)new object?[]
            {
                point.Latitude,
                point.Longitude,
                IraqBoundaries.Locate(point.Latitude, point.Longitude)?.Code,
            }),
        });
    }

    private static IEnumerable<string> AllCodes()
    {
        var path = Path.Combine(RepositoryRoot(), "data", "divisions.json");
        using var document = JsonDocument.Parse(File.ReadAllBytes(path));
        return document.RootElement.GetProperty("divisions").EnumerateArray()
            .Select(division => division.GetProperty("code").GetString()!)
            .Order(StringComparer.Ordinal)
            .ToArray();
    }

    private static object Describe(Division division) => new
    {
        division.Code,
        Level = LevelName(division.Level),
        ParentCode = division.Parent?.Code,
        division.Name,
        division.Address,
        division.Aliases,
        division.Latitude,
        division.Longitude,
        division.AreaSqKm,
        division.WikidataId,
        division.IsoCode,
        division.OchaCode,
        KurdishNameSource = division.KurdishNameSource.ToString().ToLowerInvariant(),
        division.KurdishNameDataset,
        division.IsDistrictCentre,
        division.IsDeprecated,
        division.ReplacedByCode,
        division.HasBoundary,
        division.CarvedFromCode,
        Governorate = division.Governorate.Code,
        District = division.District?.Code,
        Children = Codes(division.Children),
        Localities = Codes(division.Localities),
        CarvedOut = Codes(division.CarvedOut),
    };

    private static IEnumerable<object> Searches()
    {
        var queries = FixedQueries.ToList();
        foreach (var division in IraqDivisions.All.Where((_, index) => index % SearchSampleStep == 0))
        {
            var (ar, en, ku) = (division.Name.Ar, division.Name.En, division.Name.Ku);
            queries.AddRange([ar, en.ToUpperInvariant(), ku]);
            queries.AddRange([Misspell(ar), Misspell(en), en[..Math.Min(3, en.Length)]]);
        }

        foreach (var query in queries.Distinct(StringComparer.Ordinal))
        {
            yield return Search(query, 10, null);
        }

        foreach (var query in FixedQueries)
        {
            yield return Search(query, WideSearchLimit, null);
            yield return Search(query, 3, AdminLevel.District);
        }
    }

    private static object Search(string query, int limit, AdminLevel? level) => new
    {
        query,
        limit,
        level = level is null ? null : LevelName(level.Value),
        results = IraqDivisions.Search(query, limit, level).Select(result => $"{result.Division.Code}:{result.Score}"),
    };

    // Drops the middle character: one edit away from the name.
    private static string Misspell(string name) => name.Remove(name.Length / 2, 1);

    private static IEnumerable<(double Latitude, double Longitude)> GridPoints()
    {
        for (var row = 0; row < GridRows; row++)
        {
            for (var column = 0; column < GridColumns; column++)
            {
                yield return (Math.Round(GridMinLatitude + row * GridStep, 2), Math.Round(GridMinLongitude + column * GridStep, 2));
            }
        }
    }

    private static IEnumerable<(double Latitude, double Longitude)> VertexPoints()
    {
        var coordinates = BoundaryLoader.Load().Coordinates;
        var step = coordinates.Length / 2 / VertexSampleCount;
        for (var i = 0; i < VertexSampleCount; i++)
        {
            var vertex = i * step;
            yield return (
                Math.Round(coordinates[2 * vertex + 1] + VertexOffsets[i % VertexOffsets.Length], 6),
                Math.Round(coordinates[2 * vertex] + VertexOffsets[i / VertexOffsets.Length % VertexOffsets.Length], 6));
        }
    }

    private static IEnumerable<string> Codes(IReadOnlyList<Division> divisions) => divisions.Select(division => division.Code);

    private static string LevelName(AdminLevel level) => JsonNamingPolicy.CamelCase.ConvertName(level.ToString());

    // One entry per line, so a data refresh gives a readable diff.
    private static void AssertMatches(string fileName, Dictionary<string, IEnumerable<object?>> sections)
    {
        var builder = new StringBuilder("{\n");
        builder.AppendJoin(",\n", sections.Select(section =>
            $"\"{section.Key}\": [\n{string.Join(",\n", section.Value.Select(entry => JsonSerializer.Serialize(entry, Options)))}\n]"));
        var actual = builder.Append("\n}\n").ToString();

        var directory = Path.Combine(RepositoryRoot(), "conformance");
        var path = Path.Combine(directory, fileName);
        if (Environment.GetEnvironmentVariable(UpdateVariable) == "1")
        {
            Directory.CreateDirectory(directory);
            File.WriteAllText(path, actual);
            return;
        }

        var expected = File.Exists(path) ? File.ReadAllText(path).ReplaceLineEndings("\n") : "";
        Assert.True(expected == actual, $"conformance/{fileName} is out of date: run the tests with {UpdateVariable}=1 and review the diff.");
    }

    private static string RepositoryRoot()
    {
        var directory = new DirectoryInfo(AppContext.BaseDirectory);
        while (directory is not null && !File.Exists(Path.Combine(directory.FullName, SolutionFile)))
        {
            directory = directory.Parent;
        }

        return directory?.FullName ?? throw new InvalidOperationException($"{SolutionFile} was not found above the test folder.");
    }
}
