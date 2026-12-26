namespace IraqAdminDivisions.Builder.Models;

public static class BuildSettings
{
    public const int SchemaVersion = 1;
    public const string DataVersion = "1.1.0";
    public const string OchaSourceVersion = "v01";
    public const string UserAgent = "IraqAdminDivisionsBuilder/1.0 (open-source dataset builder; https://github.com/AKAAmmarKamil/IraqAdminDivisions)";
    public const string BoundariesSource = "OCHA COD-AB Iraq " + OchaSourceVersion;
    public const double BoundaryToleranceDegrees = 0.0001;
    public const string RefreshArgument = "--refresh";

    public static readonly IReadOnlyList<DataSource> Sources =
    [
        new("OCHA COD-AB Iraq", OchaSourceVersion, "https://data.humdata.org/dataset/cod-ab-irq", "CC BY-IGO"),
        new("Wikidata", null, "https://www.wikidata.org", "CC0"),
        new("Iraq 2024 census (COSIT), names and hierarchy of the units only", "2024-11-25", "https://cosit.gov.iq", "Facts; no population figures or third-party database content")
    ];

    /// <summary>Raw OCHA COD-AB v01 rows. The active counts after restructures are these plus every new division in restructures.json (Halabja adds the 19th governorate).</summary>
    public static readonly IReadOnlyDictionary<AdminLevel, int> ExpectedCounts = new Dictionary<AdminLevel, int>
    {
        [AdminLevel.Governorate] = 18,
        [AdminLevel.District] = 101,
        [AdminLevel.SubDistrict] = 294
    };

    public static readonly IReadOnlyDictionary<AdminLevel, double> MatchThresholdKm = new Dictionary<AdminLevel, double>
    {
        [AdminLevel.Governorate] = 60,
        [AdminLevel.District] = 25,
        [AdminLevel.SubDistrict] = 15
    };

    public const double MinLat = 29;
    public const double MaxLat = 37.5;
    public const double MinLng = 38.5;
    public const double MaxLng = 49;
}
