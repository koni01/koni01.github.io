# Spectral Index Explorer for Reclamation Areas

A small, interactive Google Earth Engine app for regular environmental
check-ins over a reclamation landscape. Pick a spectral index, see its
median map, and follow its monthly mean through time — no downloads,
no preprocessing on your own computer.

Example area: Hulu Tapin, South Kalimantan, 2019–2024 (approximate
rectangle; replace it with your own permit or study-area polygon).

## Why this helps

Reclamation is a slow process, and a single image rarely tells the
story. Watching a few simple indices month by month makes it easier to
notice, early and cheaply:

- **NDVI** — is vegetation cover coming back and staying?
- **NDMI** — is the canopy holding moisture, or drying and stressing?
- **BSI** — how much bare soil is still exposed?
- **NDWI** — where is open water collecting, for example in mined-out pits?
- **NBR** — did something burn or get freshly disturbed?

Together they give a calm, repeatable first look that can guide where
to check on the ground.

## Files

- `spectral_index_explorer.js` — interactive app for the Earth Engine
  Code Editor: index selector, median map, and monthly time-series chart.
- `spectral_index_explorer.py` — Python version that prints the monthly
  mean of one index as a small CSV-style table.

## How to run

**Code Editor (easiest):** open https://code.earthengine.google.com,
paste `spectral_index_explorer.js` into a new script, and click Run.

**Python:**

```bash
pip install earthengine-api
earthengine authenticate
python spectral_index_explorer.py --project YOUR_EE_PROJECT --index NDVI
```

## Method in brief

- Data: Sentinel-2 surface reflectance (`COPERNICUS/S2_SR_HARMONIZED`).
- Scenes filtered to under 40% cloudy pixels; remaining clouds and
  cloud shadows masked with the Scene Classification Layer (SCL).
- One median composite per month per index; the chart shows the mean
  of that composite over the area of interest at 30 m.
- Index formulas use the standard Sentinel-2 band pairs
  (NDVI B8/B4, NDMI B8/B11, NDWI B3/B8, NBR B8A/B12, and the published
  bare-soil index expression with B11/B4/B8/B2).

## Honest limits

- This is a screening aid, not a compliance verdict. Index changes can
  come from seasonality, rainfall, haze, or sensor geometry, not only
  from reclamation work.
- Monthly medians smooth over short events; a brief fire or flood can
  disappear between composites.
- The example rectangle is approximate and mixes mining, reclamation,
  and surrounding land. For permit-level reading, use the real permit
  boundary and check field conditions.
- The script has been prepared and reviewed but should be run in your
  own Earth Engine account; no results are claimed here.

## Inspiration and credit

The app structure — an index selector with a map and a time-series
chart in Earth Engine — was inspired by the public
[Spectral Indexes Multitemporal (GEE App)](https://github.com/jerojast/SpectralIndexes)
by jerojast (MIT License). This implementation was written
independently for reclamation monitoring, with its own index set,
example area, and explanations.

## Theory

Each index is a normalised difference (or published expression) that
isolates one surface property: NDVI contrasts near-infrared with red
to measure greenness; NDMI contrasts near-infrared with
shortwave-infrared to sense canopy water; BSI rises over exposed
soil; NDWI rises over open water; NBR drops after burning or fresh
disturbance. No single index tells the whole story — reading them
together separates, for example, "green but dry" (NDVI up, NDMI
down) from "genuinely recovering" (both up, BSI down).

![Illustrative seasonal rhythm of NDVI, NDMI and BSI](figure_illustrative.svg)

*Figure: illustrative example with synthetic data showing a typical
seasonal rhythm. Not a Tapin measurement; the app itself draws the
real monthly chart when run.*

## How to read the output

- **Median map:** where the chosen property is strongest/weakest over
  the whole period. Switch indices and watch the same place change
  meaning.
- **Monthly chart:** seasonal waves are normal. Worry about level
  shifts that persist across the same months in later years.
- **Together:** recovery looks like NDVI and NDMI rising while BSI
  falls; degradation is the reverse; a one-month spike is usually
  weather or cloud-mask residue.

## Validation ideas

Pick a known reclaimed block, an active pit, and intact vegetation;
their index signatures should differ in the expected directions. If
they do not, revisit the area boundary and cloud masking before
interpreting anything else.

## Author

Koni Dwi Prasetya — remote sensing scientist.
Portfolio and CV: https://koni01.github.io · Code: https://github.com/koni01
