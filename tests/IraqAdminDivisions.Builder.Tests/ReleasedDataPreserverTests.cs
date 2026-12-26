using IraqAdminDivisions.Builder.Merge;
using IraqAdminDivisions.Builder.Models;
using IraqAdminDivisions.Builder.Overrides;

namespace IraqAdminDivisions.Builder.Tests;

public sealed class ReleasedDataPreserverTests
{
    private const string Code = "IQG08Q06";

    [Fact]
    public void Keeps_released_aliases_and_adds_new_ones()
    {
        var result = Preserve(Division(aliases: ["Rusafa"]), Division(aliases: ["Rasafa"]));

        Assert.Equal(["Rusafa", "Rasafa"], result.Aliases);
        Assert.Equal("Al-Risafa", result.Name.En);
    }

    [Fact]
    public void Keeps_the_released_Kurdish_name_and_its_source()
    {
        var old = Division(ku: "ڕەسافە", source: KurdishNameSources.Dataset, dataset: "owner/repo");

        var result = Preserve(old, Division(ku: "ڕوسافە", source: KurdishNameSources.Wikidata));

        Assert.Equal("ڕەسافە", result.Name.Ku);
        Assert.Equal(KurdishNameSources.Dataset, result.KurdishNameSource);
        Assert.Equal("owner/repo", result.KurdishNameDataset);
    }

    [Theory]
    [InlineData(Code, null)]
    [InlineData("IQG08Q06N99", Code)]
    public void A_correction_changes_the_Kurdish_name_and_the_old_one_stays_searchable(string code, string? ochaCode)
    {
        var correction = new Correction(Code, OverrideFields.Kurdish, "ڕوسافە", "reason", 2);
        var released = Division(ku: "ڕەسافە") with { Code = code, OchaCode = ochaCode };
        var built = Division(ku: "ڕوسافە", source: KurdishNameSources.Manual) with { Code = code, OchaCode = ochaCode };

        var result = Preserve(released, built, [correction]);

        Assert.Equal("ڕوسافە", result.Name.Ku);
        Assert.Equal(KurdishNameSources.Manual, result.KurdishNameSource);
        Assert.Contains("ڕەسافە", result.Aliases);
    }

    [Fact]
    public void A_changed_English_name_keeps_the_old_one_as_an_alias()
    {
        var result = Preserve(Division(en: "Al-Rusafa"), Division(en: "Al-Risafa"));

        Assert.Equal(["Al-Rusafa"], result.Aliases);
    }

    [Fact]
    public void An_id_is_never_dropped_to_null_but_can_change()
    {
        var kept = Preserve(Division(wikidataId: "Q1"), Division(wikidataId: null));
        var changed = Preserve(Division(wikidataId: "Q1"), Division(wikidataId: "Q2"));

        Assert.Equal("Q1", kept.WikidataId);
        Assert.Equal("Q2", changed.WikidataId);
    }

    [Fact]
    public void Excluded_alias_is_not_added()
    {
        var result = Preserve(Division(), Division(aliases: ["junk"]), excluded: [new(Code, "junk")]);

        Assert.Empty(result.Aliases);
    }

    [Fact]
    public void Exclusion_never_removes_a_released_alias()
    {
        var result = Preserve(Division(aliases: ["junk"]), Division(), excluded: [new(Code, "junk")]);

        Assert.Equal(["junk"], result.Aliases);
    }

    [Fact]
    public void A_missing_released_code_and_an_unknown_excluded_code_are_issues()
    {
        var preserver = new ReleasedDataPreserver(
            Document(Division()), [], new HashSet<ExcludedAlias> { new("IQG99", "x") });

        var result = preserver.Preserve([]);

        Assert.Equal(2, result.Issues.Count);
        Assert.Contains(result.Issues, issue => issue.Contains(Code));
        Assert.Contains(result.Issues, issue => issue.Contains("IQG99"));
    }

    [Fact]
    public void A_released_source_that_the_build_no_longer_lists_is_kept()
    {
        var document = Document(Division()) with { Sources = [new("A", "1", "u", "l"), new("B", "1", "u", "l")] };
        var preserver = new ReleasedDataPreserver(document, [], new HashSet<ExcludedAlias>());

        var sources = preserver.PreserveSources([new("A", "2", "u", "l")]);

        Assert.Equal(["A 2", "B 1"], sources.Select(source => $"{source.Name} {source.Version}"));
    }

    private static Division Preserve(
        Division released, Division built, Correction[]? corrections = null, ExcludedAlias[]? excluded = null) =>
        new ReleasedDataPreserver(Document(released), corrections ?? [], (excluded ?? []).ToHashSet())
            .Preserve([built]).Divisions.Single();

    private static DivisionsDocument Document(params Division[] divisions) => new(1, "1.1.0", "", [], divisions);

    private static Division Division(
        string en = "Al-Risafa",
        string? ku = "ڕەسافە",
        string[]? aliases = null,
        string? wikidataId = null,
        string? source = KurdishNameSources.Wikidata,
        string? dataset = null) =>
        new(Code, AdminLevel.District, "IQG08", new DivisionName("الرصافة", en, ku), aliases ?? [],
            new DivisionCenter(33, 44), 1, wikidataId, IsoCode: null, source, dataset, IsDistrictCentre: false);
}
