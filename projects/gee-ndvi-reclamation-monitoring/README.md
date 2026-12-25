# Simple NDVI monitoring for mine reclamation areas

A small Google Earth Engine script to follow vegetation change year by year around a mining area.

The idea is practical and simple: if we can see, regularly and at low cost, where vegetation is decreasing and where it is coming back, it becomes a little easier to check whether disturbed land is being restored, and where more attention may still be needed. Used together with field checks, routine satellite monitoring like this can support better reclamation and a healthier environment around mining areas.

## What it does

- Uses Sentinel-2 surface reflectance (`COPERNICUS/S2_SR_HARMONIZED`) in Google Earth Engine
- Masks clouds using the SCL band
- Builds an annual median NDVI map for each year
- Shows a simple change map: last year minus first year
  - green = vegetation increase
  - brown = vegetation decrease
- Prints a chart of average NDVI in the study area, year by year

The example area is Hulu Tapin, South Kalimantan, Indonesia (approx. 115.10–115.25 E, 2.90–3.10 S; example years 2019–2024), the coal mining corridor from my earlier work on reclamation there. The start year is 2019 because Sentinel-2 surface reflectance in Earth Engine is available from 28 March 2017 and 2017–2018 coverage is not yet global. Change the area and years to use it elsewhere.

## How to run

### Option 1 — Earth Engine Code Editor (easiest)

1. Open https://code.earthengine.google.com
2. Paste the contents of [`ndvi_reclamation.js`](ndvi_reclamation.js)
3. Click **Run**
4. Change `roi`, `startYear`, and `endYear` at the top of the script for your own area

### Option 2 — Python

```bash
pip install earthengine-api
earthengine authenticate
python ndvi_reclamation.py
```

Replace `your-gee-project-id` in the script with your own Earth Engine project id first.

## Files

- `ndvi_reclamation.js` — Code Editor version, with map layers and chart
- `ndvi_reclamation.py` — Python version, prints mean NDVI by year

## Honest limitations

- NDVI shows greenness, not reclamation quality by itself. Young vegetation, crops, and weeds can also look green.
- Sentinel-2 surface reflectance in Earth Engine starts on 28 March 2017, and 2017–2018 coverage is not yet global, so earlier years can produce empty or partial composites.
- Annual median composites smooth out seasonal change and depend on how many clear images were available that year, especially in cloudy tropical areas.
- This is a first screening tool. It supports, but does not replace, field checks and permit-level assessment.

## Related work

- Prasetya, K.D.; Tsai, F. Deep Learning-Based Multitemporal Spatial Analytics for Assessing Reclamation Compliance of Coal Mining Permits in Kalimantan with Satellite Images. *Remote Sensing* **2025**, *17*, 3477. https://doi.org/10.3390/rs17203477

## Tools

Google Earth Engine · Sentinel-2 · JavaScript · Python

## Theory

Healthy leaves absorb red light for photosynthesis and strongly reflect
near-infrared, so NDVI = (NIR − Red) / (NIR + Red) rises as green cover
thickens and falls when land is cleared or bare. A single NDVI map only
shows greenness on one date; the *trajectory* is the useful signal for
reclamation: a disturbed patch that climbs year after year is recovering,
one that stays low is not — whatever a single green-looking image suggests.
Annual median composites reduce cloud and seasonal noise so years can be
compared like for like.

![Illustrative annual NDVI trajectories](figure_illustrative.svg)

*Figure: illustrative example with synthetic data, not measurements.
Replace with the real yearly chart and change map after running the
script in Earth Engine. This script has not yet been run there, so no
result is claimed.*

## How to read the output

- **Change map (last − first year):** green clusters = vegetation gain,
  brown = loss. Clusters matter; single pixels are usually noise, cloud
  edges, or a field boundary.
- **Yearly mean-NDVI chart:** look for direction over several years.
  A one-year jump is often rainfall or how many clear images that year had.
- **Recovering vs green:** crops and weeds also raise NDVI. Rising NDVI is
  a prompt to check *what* is growing, not proof of reclamation quality.

## Validation ideas

Compare a known actively mined patch (should stay low or fall) with a
known reclaimed/vegetated patch (should rise or stay high), check a few
sites against high-resolution imagery or field photos, and repeat with a
different cloud-mask strictness to see whether the story survives.

## Author

Koni Dwi Prasetya, PhD — remote sensing scientist.
Portfolio and CV: https://koni01.github.io · Contact: konilead@gmail.com
