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

## Author

Koni Dwi Prasetya, PhD — remote sensing scientist.
Portfolio and CV: https://koni01.github.io · Contact: konilead@gmail.com
