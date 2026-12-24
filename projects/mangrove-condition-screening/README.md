# Mangrove Condition Screening — Mahakam Delta

Mangrove reports usually give one number: hectares. That hides a
second story — the mangrove that remains may be thickening and
recovering, or thinning and drying. This Google Earth Engine script
screens for both over the Mahakam Delta, East Kalimantan.

## What it does

- Annual Sentinel-2 median composites, 2019–2024, cloud-masked with
  the Scene Classification Layer.
- NDVI (greenness) and NDMI (canopy moisture) for each year.
- A simple, explainable "likely mangrove" screening mask for the
  latest year: NDVI > 0.35, NDMI > 0.05, and within 300 m of water.
- Per-pixel linear NDMI trend inside that mask: blue where canopy
  moisture is rising, red where it is falling.
- Screening area in hectares and a yearly mean-NDMI chart.

## Why this helps

Coastal communities depend on mangroves for fish nurseries, shoreline
protection, and carbon storage. A repeatable yearly screen helps
prioritise where to protect, where to replant, and where to check on
the ground first — before loss becomes obvious.

## Run it

Open https://code.earthengine.google.com, paste
`mangrove_condition.js`, click Run.

## Honest limits

- The mask is a screening rule, not an official mangrove map. Other
  coastal vegetation can pass it; turbid water and tidal stage shift
  the water edge between images.
- NDMI trend over six annual medians is sensitive to a single cloudy
  or dry year; treat strong colours as prompts to inspect, not proof.
- The study rectangle is approximate. For reporting, use an official
  delta/coastal boundary and field or high-resolution validation.
- Prepared and reviewed, but not yet run in Earth Engine; no results
  are claimed here.

## Author

Koni Dwi Prasetya, PhD — remote sensing scientist.
Portfolio and CV: https://koni01.github.io · Contact: konilead@gmail.com
