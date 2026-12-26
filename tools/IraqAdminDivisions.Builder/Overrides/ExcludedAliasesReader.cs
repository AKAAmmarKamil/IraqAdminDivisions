namespace IraqAdminDivisions.Builder.Overrides;

public sealed record ExcludedAlias(string Code, string Alias);

/// <summary>Source aliases that are not names (descriptions and the like). They only stop new aliases: a released alias is never removed.</summary>
public sealed class ExcludedAliasesReader
{
    private const char Separator = '\t';
    private const int ColumnCount = 3;

    public IReadOnlySet<ExcludedAlias> Read(string path, List<string> issues)
    {
        var excluded = new HashSet<ExcludedAlias>();
        if (!File.Exists(path))
        {
            issues.Add($"{Path.GetFileName(path)}: file not found");
            return excluded;
        }

        var lines = File.ReadAllLines(path);
        for (var i = 1; i < lines.Length; i++)
        {
            if (string.IsNullOrWhiteSpace(lines[i]))
                continue;

            var columns = lines[i].Split(Separator);
            if (columns.Length < ColumnCount || columns.Take(ColumnCount).Any(string.IsNullOrWhiteSpace))
                issues.Add($"{Path.GetFileName(path)} line {i + 1}: expected {ColumnCount} tab-separated columns");
            else
                excluded.Add(new ExcludedAlias(columns[0].Trim(), columns[1].Trim()));
        }

        return excluded;
    }
}
