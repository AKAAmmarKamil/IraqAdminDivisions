# Build report

Generated: 2026-12-26 16:36:16Z  
Status: OK

## Counts per level

| Level | Rows | Expected |
|---|---|---|
| Governorate | 18 | 18 |
| District | 101 | 101 |
| SubDistrict | 294 | 294 |
| Total | 413 | 413 |

## Wikidata match rate

| Level | Matched | Ambiguous | Unmatched | Rate |
|---|---|---|---|---|
| Governorate | 18 | 0 | 0 | 100.0% |
| District | 93 | 1 | 7 | 92.1% |
| SubDistrict | 244 | 4 | 46 | 83.0% |
| Total | 355 | 5 | 53 | 86.0% |

## Kurdish name coverage

Kurdish names with an administrative-type prefix stripped: 140

| Level | Wikidata | Dataset | Transliterated | Manual | With Kurdish name | Total | Coverage |
|---|---|---|---|---|---|---|---|
| Governorate | 18 | 0 | 0 | 1 | 19 | 19 | 100.0% |
| District | 61 | 83 | 30 | 1 | 175 | 175 | 100.0% |
| SubDistrict | 60 | 64 | 317 | 1 | 442 | 442 | 100.0% |
| Total | 139 | 147 | 347 | 3 | 636 | 636 | 100.0% |

Transliteration entries ignored because Wikidata or a correction already supplies the name: 50

## Kurdish dataset calibration

A dataset is trusted only with at least 80.0% exact agreement with our Wikidata names beyond governorate level (over at least 20 rows) and at least 98.0% pure Sorani names. Details: reports/kurdish-crosscheck.md

| Dataset | Licence | Commit | Rows | Matched | Compared with Wikidata | Exact | Near | Exact beyond governorates | Pure Sorani | Trusted |
|---|---|---|---|---|---|---|---|---|---|---|
| karam-fikre/iraqi-data | MIT | 4b80dab | 635 | 379 | 141 | 86 | 15 | 71 of 123 (57.7%) | 99.4% | no |
| Iraqi-Open-Source/official-iraqi-governorates | MIT | bd1f03c | 179 | 132 | 67 | 45 | 15 | 31 of 49 (63.3%) | 98.9% | no |
| aryzonedev/iraq-cities | CC-BY-4.0 | ce066af | 199 | 165 | 64 | 47 | 7 | 32 of 46 (69.6%) | 99.5% | no |

Agreement with Wikidata per level (exact / near / compared):

| Dataset | Governorate | District | SubDistrict |
|---|---|---|---|
| karam-fikre/iraqi-data | 15 / 3 / 18 | 44 / 1 / 47 | 27 / 11 / 76 |
| Iraqi-Open-Source/official-iraqi-governorates | 14 / 3 / 18 | 29 / 8 / 42 | 2 / 4 / 7 |
| aryzonedev/iraq-cities | 15 / 3 / 18 | 32 / 4 / 39 | 0 / 0 / 7 |

Transliterated rows resolved by datasets:

| Dataset | Confirmed (kept our text) | Replaced (ours kept as alias) |
|---|---|---|
| karam-fikre/iraqi-data | 0 | 0 |
| Iraqi-Open-Source/official-iraqi-governorates | 0 | 0 |
| aryzonedev/iraq-cities | 0 | 0 |
| Total | 0 | 0 |

Transliterated rows with no trusted dataset name: 270

## ISO 3166-2 codes

| Code | English | ISO 3166-2 | Wikidata |
|---|---|---|---|
| IQG01 | Al-Anbar | IQ-AN | Q187334 |
| IQG02 | Al-Basrah | IQ-BA | Q193551 |
| IQG03 | Al-Muthanna | IQ-MU | Q212761 |
| IQG04 | Al-Najaf | IQ-NA | Q192882 |
| IQG05 | Al-Qadissiya | IQ-QA | Q62987 |
| IQG06 | Al-Sulaymaniyah | IQ-SU | Q213182 |
| IQG07 | Babil | IQ-BB | Q59202 |
| IQG08 | Baghdad | IQ-BG | Q191075 |
| IQG09 | Duhok | IQ-DA | Q189541 |
| IQG10 | Diyala | IQ-DI | Q217075 |
| IQG11 | Erbil | IQ-AR | Q213189 |
| IQG12 | Kerbala | IQ-KA | Q214104 |
| IQG13 | Kirkuk | IQ-KI | Q193268 |
| IQG14 | Maysan | IQ-MA | Q213170 |
| IQG15 | Ninewa | IQ-NI | Q189352 |
| IQG16 | Salah Al-Din | IQ-SD | Q190131 |
| IQG17 | Thi Qar | IQ-DQ | Q215649 |
| IQG18 | Wassit | IQ-WA | Q189747 |
| IQG19 | Halabja |  | Q15631321 |


## Rejected name-only candidates (0)

None.

## Unmatched rows (53)

| Code | Level | Arabic | English | Detail |
|---|---|---|---|---|
| IQG01Q02N01 | SubDistrict | الكرابلة | Al-Karabla | no Wikidata item with a matching name at this level |
| IQG01Q03N02 | SubDistrict | الرحالية | Al-Rahhaliya | no Wikidata item with a matching name at this level |
| IQG01Q04 | District | الرطبة | Al-Rutba | name matched but rejected: Q4119693 (Ar Rutba District: 97.5 km, parent consistent) |
| IQG01Q04N02 | SubDistrict | الوليد | Al-Walid | name matched but rejected: Q4704943 (Al-Walid Subdistrict: 38.6 km, parent consistent) |
| IQG02Q04N01 | SubDistrict | الهوير | Al-Howweir | no Wikidata item with a matching name at this level |
| IQG02Q04N03 | SubDistrict | طلحة | Talha | no Wikidata item with a matching name at this level |
| IQG02Q06 | District | الزبير | Al-Zubair | name matched but rejected: Q4703378 (Al-Zubair District: 98.0 km, parent consistent) |
| IQG03Q03 | District | السلمان | Al-Salman | name matched but rejected: Q4703177 (Al-Salman District: 82.9 km, parent consistent) |
| IQG04Q03N02 | SubDistrict | الشبكة | Al-Shabaka | name matched but rejected: Q12247059 (Al-Shabaka Subdistrict: 33.1 km, parent consistent) |
| IQG05Q01N02 | SubDistrict | الفوار | Al-Fawwar | no Wikidata item with a matching name at this level |
| IQG06Q01N03 | SubDistrict | سرجنار | Sarchnar | no Wikidata item with a matching name at this level |
| IQG06Q02N01 | SubDistrict | ئاغجة لةر | Agjalare | no Wikidata item with a matching name at this level |
| IQG06Q04N01 | SubDistrict | جنارين | Gnareen | no Wikidata item with a matching name at this level |
| IQG06Q05N02 | SubDistrict | خورمال | Khourmal | name matched but rejected: Q132800613 (Khormal Subdistrict: no coordinates, parent inconsistent) |
| IQG06Q05N04 | SubDistrict | شهرزور | Shahrazur | no Wikidata item with a matching name at this level |
| IQG06Q06N03 | SubDistrict | تيلاكو | Tilako | no Wikidata item with a matching name at this level |
| IQG06Q08N03 | SubDistrict | مركز بشدر | Markaz Pshdar | no Wikidata item with a matching name at this level |
| IQG06Q09 | District | رانية | Rania | name matched but rejected: Q7293005 (Ranya District: 82.9 km, parent consistent) |
| IQG06Q09N01 | SubDistrict | ميركه | Mirka | no Wikidata item with a matching name at this level |
| IQG06Q09N03 | SubDistrict | بتوانه | Bitwana | no Wikidata item with a matching name at this level |
| IQG06Q10N02 | SubDistrict | مركز شهربازار | Markaz Sharbazher | no Wikidata item with a matching name at this level |
| IQG06Q10N03 | SubDistrict | سويل | Siwail | no Wikidata item with a matching name at this level |
| IQG07Q03N03 | SubDistrict | المشروع | Al-Mashroo | no Wikidata item with a matching name at this level |
| IQG08Q02N05 | SubDistrict | التاجي | Al-Taji | no Wikidata item with a matching name at this level |
| IQG08Q07 | District | الثورة | Al-Thawra | no Wikidata item with a matching name at this level |
| IQG09Q01N01 | SubDistrict | برواري بالا | Barwari Bala | no Wikidata item with a matching name at this level |
| IQG09Q01N03 | SubDistrict | نروة ريكان | Nerwa Rekan | no Wikidata item with a matching name at this level |
| IQG09Q02N01 | SubDistrict | الدوسكي | Al-Duski | no Wikidata item with a matching name at this level |
| IQG09Q03N04 | SubDistrict | سندي | Sindi | no Wikidata item with a matching name at this level |
| IQG10Q01N01 | SubDistrict | العظيم | Al-Atheem | no Wikidata item with a matching name at this level |
| IQG10Q01N05 | SubDistrict | قلعة انصاب | Qalaa't Ansab | no Wikidata item with a matching name at this level |
| IQG10Q05N05 | SubDistrict | قرة تو | Qaratu | no Wikidata item with a matching name at this level |
| IQG10Q06N02 | SubDistrict | مركز كفري | Markaz Kifri | name matched but rejected: Q126710441 (Kifry District Center: no coordinates, parent inconsistent) |
| IQG11Q01 | District | الزيبار | Al-Zibar | no Wikidata item with a matching name at this level |
| IQG11Q01N02 | SubDistrict | مزوري بالا | Mazouri Bala | no Wikidata item with a matching name at this level |
| IQG11Q03N02 | SubDistrict | سورش | Shorsh | no Wikidata item with a matching name at this level |
| IQG11Q04N03 | SubDistrict | ديبكة | Dibaga | no Wikidata item with a matching name at this level |
| IQG11Q05N03 | SubDistrict | بالك | Balak | no Wikidata item with a matching name at this level |
| IQG11Q05N04 | SubDistrict | خليفان | Khailfan | name matched but rejected: Q132800614 (Khalifan Subdistrict: no coordinates, parent inconsistent) |
| IQG11Q05N05 | SubDistrict | ميركة سور | Mergasur | no Wikidata item with a matching name at this level |
| IQG11Q05N06 | SubDistrict | برادوست | Bradost | no Wikidata item with a matching name at this level |
| IQG11Q05N07 | SubDistrict | الحج عمران | Haji Omaran | no Wikidata item with a matching name at this level |
| IQG11Q06N01 | SubDistrict | خوشناو | Khoshnaw | no Wikidata item with a matching name at this level |
| IQG15Q01N01 | SubDistrict | بردرش | Bardarash | name matched but rejected: Q142179539 (Bardarash District Center: no coordinates, parent inconsistent) |
| IQG15Q05N04 | SubDistrict | المحمداث | Al-Muhamadath | no Wikidata item with a matching name at this level |
| IQG15Q06N02 | SubDistrict | قسروك | Qasruk | name matched but rejected: Q120422396 (Qasrouk Subdistrict: 56.9 km, parent inconsistent) |
| IQG15Q06N03 | SubDistrict | ئةتريش | Atreesh | name matched but rejected: Q126707272 (Atreesh Subdistrict: no coordinates, parent inconsistent) |
| IQG16Q01N01 | SubDistrict | حمرين | Hamreen | name matched but rejected: Q1573999 (Hamrin: 128.4 km, parent consistent) |
| IQG16Q01N02 | SubDistrict | ابو دلف | Abu Dalf | no Wikidata item with a matching name at this level |
| IQG16Q04N02 | SubDistrict | الاسحاقي | Al-Esshaqi | name matched but rejected: Q6080026 (Al-Eshaki Subdistrict: 37.8 km, parent consistent) |
| IQG16Q05N04 | SubDistrict | دجلة | Dijla | name matched but rejected: Q114409738 (Dijla Subdistrict: 43.0 km, parent consistent) |
| IQG16Q06N01 | SubDistrict | ام القرى | Um Al-Qura | no Wikidata item with a matching name at this level |
| IQG17Q02 | District | الرفاعي | Al-Rifai | name matched but rejected: Q4703133 (Al-Rifa'i District: 255.4 km, parent consistent) |

## Ambiguous matches (5)

| Code | Level | Arabic | English | Detail |
|---|---|---|---|---|
| IQG01Q07N04 | SubDistrict | مركز هيت | Markaz Heet | 2 candidates: Q12190882 (Al-Forat Subdistrict: no coordinates, parent consistent); Q142304545 (Heet District Center: no coordinates, parent consistent) |
| IQG07Q01N02 | SubDistrict | الشوملي | Al-Shomaly | 2 candidates: Q12247117 (Nile Subdistrict: no coordinates, parent consistent); Q142304577 (Al-Shomaly Subdistrict: no coordinates, parent consistent) |
| IQG07Q02N01 | SubDistrict | الكفل | Al-Kifil | 2 candidates: Q12247117 (Nile Subdistrict: no coordinates, parent consistent); Q142304585 (Al-Kifl Subdistrict: no coordinates, parent consistent) |
| IQG10Q03 | District | مندلي | Baladruz | 2 candidates: Q4849762 (Balad Ruz District: 36.5 km, parent consistent); Q124309398 (Mandali district: no coordinates, parent consistent) |
| IQG10Q05N02 | SubDistrict | مركز خانقين | Markaz Khanaqin | 2 candidates: Q61390516 (Khanaqeen Subdistrict: no coordinates, parent consistent); Q142304517 (Khanaqin District Center: no coordinates, parent consistent) |

## Rejected Wikidata Kurdish labels (0)

None.

## Applied corrections (6)

| Code | Field | Replaced | New | Reason |
|---|---|---|---|---|
| IQG06Q01N01 | ku | ناوەندی قەزای بازیان | بازیان | Wikidata ckb label is the district-centre item (ناوەندی قەزای بازیان), not the sub-district name |
| IQG06Q02N01 | ar | ئاغجة لةر | آغجلر | OCHA v01 Arabic field holds old Kurdish-in-Arabic typing (ئاغجة لةر) |
| IQG10Q03 | ar | مندلي | بلدروز | OCHA v01 gives the district the Arabic name of its sub-district Mandali; English is Baladruz and its centre is Markaz Baladruz |
| IQG15Q06N03 | ar | ئةتريش | أتروش | OCHA v01 Arabic field holds old Kurdish-in-Arabic typing (ئةتريش) |
| IQG17Q04N02 | ar | مركزالناصرية | مركز الناصرية | OCHA v01 is missing the space between the two words |
| IQG17Q04N03 | ar | سيد خليل | سيد دخيل | OCHA v01 Arabic reads Sayid Khalil while the English and the real sub-district are Sayid Dakhil |

## Polygons

Douglas-Peucker tolerance: 0.0001 degrees, coordinates rounded to 5 decimals

| File | Size |
|---|---|
| data/boundaries.json | 0.73 MB (760,269 bytes) |
| data/exports/divisions.geojson | 1.44 MB (1,514,041 bytes) |

### OCHA centre point inside its own simplified polygon

| Level | Inside | Checked | Rate |
|---|---|---|---|
| Governorate | 19 | 19 | 100.0% |
| District | 101 | 101 | 100.0% |
| SubDistrict | 294 | 294 | 100.0% |
| Total | 414 | 414 | 100.0% |

Misses (0):

None.

### Sub-district polygon box outside its governorate box (1 of 294)

| Code | English | Governorate |
|---|---|---|
| IQG09Q04N03 | Dercar | IQG09 |

## Validation failures (0)

None.
