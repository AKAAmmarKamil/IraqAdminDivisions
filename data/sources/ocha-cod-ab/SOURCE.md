# OCHA COD-AB Iraq (v01)

Source: https://data.humdata.org/dataset/cod-ab-irq

The builder reads these files and does not download OCHA data.

| File | Edition |
|---|---|
| `irq_admin_boundaries.xlsx` | Edition published before 2026-12-18, taken from the Internet Archive capture of 2026-08-14 |
| `irq_admin_boundaries.geojson.zip` | Edition published on HDX 2026-12-18 |

The 2026-12-18 edition keeps the same units and names. It moves the P-codes to the `adm*_srcid` columns
(`adm*_pcode` became `IRQ.001...`) and its workbook drops `center_lat`, `center_lon` and `adm*_ref_name`,
which the builder needs. That is why the workbook is the earlier edition.

To move to a newer edition: replace the files, run the builder, and review `reports/build-report.md`
and the `data/` diff.
