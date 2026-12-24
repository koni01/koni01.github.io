# Night Lights and City Growth — Greater Jakarta

Cities announce their growth at night. This Google Earth Engine
script uses VIIRS night-time lights annual composites (2014, 2019,
2024) to follow how Greater Jakarta's lit footprint expands and
brightens — a simple, repeatable proxy for urbanisation that needs no
field survey to update.

## What it does

- Annual VIIRS DNB radiance composites for 2014, 2019, and 2024.
- Brightening map: 2024 minus 2014 radiance.
- Newly lit areas: pixels crossing a "clearly lit" threshold
  (5 nW/cm²/sr) that were below it in 2014.
- Lit area in hectares and mean radiance for each year, printed to
  the console.

## Why this helps

Night lights give planners, researchers, and communities a calm,
comparable view of where urban growth is actually happening —
including informal growth that official maps update slowly. Paired
with land-cover or population data, it helps ask better questions
about infrastructure, energy access, and where green space is being
squeezed.

## Run it

Open https://code.earthengine.google.com, paste
`night_lights_growth.js`, click Run.

## Honest limits

- Brightness is not population, income, or built-up area. Brighter
  LED street lighting, industry, and gas flares can brighten a pixel
  without anyone new living there.
- VIIRS pixels are coarse (~500 m) and light blooms beyond its source,
  so edges are fuzzy; small settlements can be missed or exaggerated.
- The study rectangle is approximate, not an official Jabodetabek
  boundary.
- Prepared and reviewed, but not yet run in Earth Engine; no results
  are claimed here.

## Theory

VIIRS Day/Night Band measures upward radiance at night. Settlements,
roads, industry, and ports emit light; forests, farmland, and water
mostly do not. Annual composites average out clouds, moonlight, and
one-off events, leaving a stable picture of the lit footprint.
Growth in lit area and brightness over a decade is therefore a
useful proxy for urban expansion and intensification — a proxy, not
a direct measure of population or built-up land.

![Illustrative growth of lit area over a decade](figure_illustrative.svg)

*Figure: illustrative example with synthetic data. Not a Jakarta
measurement; replace with the real lit-area numbers the script
prints after running.*

## How to read the output

- **Night-lights maps:** bright cores are dense urban/industrial
  areas; the interesting change is usually at the fringe.
- **Brightening map:** red where 2024 is brighter than 2014. Check
  whether new brightness follows roads and housing, or a single
  industrial site.
- **Newly lit layer:** pixels crossing the lit threshold since 2014 —
  candidate new development to verify against land-cover maps.
- **Lit-area numbers:** compare years with the same threshold;
  changing the threshold changes the hectares.

## Validation ideas

Compare newly lit clusters with Sentinel-2 built-up change and with
known new towns, toll roads, or industrial estates. Areas that
brighten without built-up change often signal lighting upgrades,
which is itself useful information for energy planning.

## Author

Koni Dwi Prasetya, PhD — remote sensing scientist.
Portfolio and CV: https://koni01.github.io · Contact: konilead@gmail.com
