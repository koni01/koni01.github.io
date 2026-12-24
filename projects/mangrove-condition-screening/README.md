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

## Theory

Healthy mangrove canopy is green (high NDVI) and moist (high NDMI,
because leaf water absorbs shortwave-infrared). When mangrove is cut,
drained, or stressed, canopy thins: NDVI falls and NDMI usually falls
faster, because remaining leaves hold less water. Tracking the NDMI
trend inside a likely-mangrove mask therefore separates three
stories that a single area number hides: recovering (rising NDMI),
stable (flat), and thinning (falling NDMI) — each needing a different
response, from protection to hydrological repair to replanting.

![Illustrative NDMI trends for three mangrove patches](figure_illustrative.svg)

*Figure: illustrative example with synthetic data. Not a Mahakam
measurement; replace with the real yearly chart and trend map after
running the script.*

## How to read the output

- **Likely-mangrove mask:** a screening extent, useful for targeting
  field checks. Expect some other coastal vegetation inside it.
- **Trend map (blue → red):** blue = canopy moisture rising over
  2019–2024, red = falling. Clusters matter more than single pixels.
- **Yearly NDMI chart:** look for direction over several years, not
  one-year jumps, which are often rainfall or cloud artefacts.

## Validation ideas

Overlay known aquaculture ponds and cleared areas (should fall
outside the mask or trend red), check intact reserve mangrove
(should trend flat/blue), and compare a few sites with
high-resolution imagery or field photos before reporting change.

## Author

Koni Dwi Prasetya, PhD — remote sensing scientist.
Portfolio and CV: https://koni01.github.io · Contact: konilead@gmail.com
