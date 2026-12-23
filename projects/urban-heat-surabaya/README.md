# Urban Heat and Greening Priority — Surabaya

Where in the city does the surface get hottest, and where would more
trees help most? This small Google Earth Engine workflow maps land
surface temperature and vegetation for Surabaya, East Java, and
highlights where heat and low vegetation overlap — simple, explainable
candidates for planting and other cooling measures.

## Why this helps

Cities warm unevenly. Dense, paved, treeless neighbourhoods can run
several degrees hotter at the surface than greener districts nearby,
and the people living there feel it first. A repeatable satellite
check like this gives planners and communities a calm starting map:
these are the places to look first when deciding where shade and
green space would do the most good.

## Files

- `urban_heat_surabaya.js` — Earth Engine Code Editor script: LST map,
  NDVI map, heat-anomaly map, greening-priority layer, headline
  numbers, and a temperature-vs-vegetation scatter chart.
- `urban_heat_surabaya.py` — Python version printing the headline
  numbers (median LST, hot threshold, priority area).

## How to run

**Code Editor (easiest):** open https://code.earthengine.google.com,
paste `urban_heat_surabaya.js` into a new script, and click Run.

**Python:**

```bash
pip install earthengine-api
earthengine authenticate
python urban_heat_surabaya.py --project YOUR_EE_PROJECT
```

## Method in brief

- Data: Landsat 8 and 9 Collection 2 Level-2, dry-season months
  (May–October) 2023–2025, median composite.
- Clouds and cloud shadows masked with the QA_PIXEL band.
- Land surface temperature from the ST_B10 band using the published
  Collection 2 scale factor and offset, converted to °C.
- NDVI from SR_B5/SR_B4.
- Heat anomaly: each pixel's LST minus the study-area median.
- Greening priority: pixels in the hottest quartile of anomaly
  **and** with NDVI below 0.25. Thresholds come from the scene itself,
  so the result is a relative screening map, not an absolute standard.

## Honest limits

- Land surface temperature is the temperature of roofs, roads, and
  soil seen from above — not the air temperature people breathe.
  The two are related, but they are not the same number.
- Landsat's thermal band is natively coarser (100 m) than the 30 m
  output grid, so fine detail is smoothed.
- The study rectangle is approximate, not Surabaya's official
  boundary; swap in the real boundary for reporting.
- A median composite hides heatwave days. For event analysis, use
  individual scenes.
- Prepared and reviewed, but run it in your own Earth Engine account;
  no results are claimed here until then.

## Inspiration and credit

The project shape — urban heat mapping plus a vegetation-based
priority assessment with Landsat and Earth Engine — was inspired by
the public [Indore Urban Heat Analysis](https://github.com/Saloni1771/Indore-Urban-Heat-Analysis)
project (MIT License). This implementation was written independently
for Surabaya, with its own thresholds, period, and explanations.

## Author

Koni Dwi Prasetya — remote sensing scientist.
Portfolio and CV: https://koni01.github.io · Code: https://github.com/koni01
