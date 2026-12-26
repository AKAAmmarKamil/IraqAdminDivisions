using IraqAdminDivisions.Builder.Models;
using IraqAdminDivisions.Builder.Overrides;

namespace IraqAdminDivisions.Builder.Merge;

public sealed record PreservationResult(IReadOnlyList<Division> Divisions, IReadOnlyList<string> Issues);

/// <summary>
/// Keeps what is already published when the sources change: no code disappears, every released name and alias stays
/// searchable, the released Kurdish name stays unless corrections.tsv changes it, and an id is never dropped to null.
/// </summary>
public sealed class ReleasedDataPreserver(
    DivisionsDocument released,
    IReadOnlyList<Correction> corrections,
    IReadOnlySet<ExcludedAlias> excludedAliases)
{
    private readonly Dictionary<string, Division> _releasedByCode =
        released.Divisions.ToDictionary(division => division.Code, StringComparer.Ordinal);

    private readonly HashSet<string> _correctedKurdishCodes = corrections
        .Where(correction => correction.Field == OverrideFields.Kurdish)
        .Select(correction => correction.Code)
        .ToHashSet(StringComparer.Ordinal);

    public PreservationResult Preserve(IReadOnlyList<Division> divisions)
    {
        var codes = divisions.Select(division => division.Code).ToHashSet(StringComparer.Ordinal);
        var issues = _releasedByCode.Keys
            .Where(code => !codes.Contains(code))
            .Select(code => $"released code {code} is missing from the new data")
            .Concat(excludedAliases
                .Where(excluded => !codes.Contains(excluded.Code))
                .Select(excluded => $"excluded alias: code {excluded.Code} does not exist"))
            .Order(StringComparer.Ordinal)
            .ToList();

        return new PreservationResult(divisions.Select(Preserve).ToList(), issues);
    }

    /// <summary>The new sources plus any released one the build no longer lists, so kept data stays attributed.</summary>
    public IReadOnlyList<DataSource> PreserveSources(IReadOnlyList<DataSource> sources) =>
        [.. sources, .. released.Sources.Where(old => sources.All(source => source.Name != old.Name))];

    private Division Preserve(Division division)
    {
        var newAliases = division.Aliases.Where(alias => !excludedAliases.Contains(new ExcludedAlias(division.Code, alias)));
        if (!_releasedByCode.TryGetValue(division.Code, out var old))
            return division with { Aliases = newAliases.ToList() };

        var keepKurdish = old.Name.Ku is not null && !IsKurdishCorrected(division);
        var name = keepKurdish ? division.Name with { Ku = old.Name.Ku } : division.Name;

        // A name that changed (by a correction or a source) stays searchable as an alias.
        var formerNames = new[] { old.Name.Ar, old.Name.En, old.Name.Ku }
            .OfType<string>()
            .Where(former => former != name.Ku);
        var aliases = old.Aliases
            .Concat(formerNames)
            .Concat(newAliases)
            .Where(alias => alias != name.Ar && alias != name.En)
            .Distinct(StringComparer.Ordinal)
            .ToList();

        return division with
        {
            Name = name,
            Aliases = aliases,
            WikidataId = division.WikidataId ?? old.WikidataId,
            IsoCode = division.IsoCode ?? old.IsoCode,
            KurdishNameSource = keepKurdish ? old.KurdishNameSource : division.KurdishNameSource,
            KurdishNameDataset = keepKurdish ? old.KurdishNameDataset : division.KurdishNameDataset
        };
    }

    // corrections.tsv is keyed by the OCHA code, which a moved division no longer carries as its code.
    private bool IsKurdishCorrected(Division division) =>
        _correctedKurdishCodes.Contains(division.Code)
        || (division.OchaCode is not null && _correctedKurdishCodes.Contains(division.OchaCode));
}
