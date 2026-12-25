# Sentinel-1 SAR flood screening with Google Earth Engine

A small, practical workflow for a first look at flooding with radar
satellite imagery. Optical images are often blocked by cloud during
flood events; Sentinel-1 SAR sees through cloud, day and night.
Open water usually appears dark in SAR, so comparing VV backscatter
before and during/after an event can highlight newly flooded areas.

The point is modest and useful: a repeatable, low-cost screening
layer that helps people decide where to look more closely, ask
better questions earlier, and check conditions on the ground.

## What it does

- Builds median Sentinel-1 IW VV composites for a "before" period
  and an "after" (flood) period in Google Earth Engine.
- Marks likely open water with a VV threshold (default -17 dB, a
  common starting point that must be checked locally).
- Maps newly flooded areas: water after, not water before.
- Shows the backscatter change layer as supporting evidence.
- Estimates the screening area in hectares.

Example settings use an approximate Barito floodplain region in
South Kalimantan and example 2023-2024 periods. Replace the region,
dates, and threshold with your own area and event.

## Files

- `sar_flood_screening.js` - paste into the Earth Engine Code Editor
- `sar_flood_screening.py` - Python version (`earthengine-api`)

## Honest limits

- This is screening, not an official flood map or damage assessment.
- Smooth surfaces other than water (for example some bare or paved
  ground) can also appear dark in SAR.
- Wind-roughened water, vegetation in floodwater, and radar shadow
  or layover can hide or imitate flooding.
- A median composite smooths short events; for a specific flood
  peak, use individual acquisitions around the event date.
- Always compare with local reports and field information before
  using the area number for decisions.

## Related work

This sits alongside my mine-reclamation monitoring work with
Sentinel-1 and Sentinel-2 in Kalimantan: the same habit of regular,
explainable satellite checks in support of better land and
environmental decisions.

## Theory

Sentinel-1 sends radar pulses and records how much energy bounces back.
Calm open water acts like a mirror tilted away from the satellite: most
energy reflects forward, little returns, so flooded areas appear dark
(low VV backscatter, in dB). Rough land, vegetation and buildings scatter
energy back in many directions and appear brighter. Comparing a
before-event composite with a during/after composite, and marking pixels
that cross a water threshold (default −17 dB) only in the second, screens
for *newly* flooded ground — through cloud, day and night, when optical
images are often useless.

![Illustrative VV backscatter before and after flooding](figure_illustrative.svg)

*Figure: illustrative example with synthetic data, not measurements.
Replace with the real backscatter histogram and flood layer after running
the script in Earth Engine. This script has not yet been run there, so no
result is claimed.*

## How to read the output

- **Newly flooded layer:** water after, not water before. Treat it as
  "look here first", not as an official flood extent.
- **Backscatter change layer:** strong darkening supports the flood
  reading; weak change near the threshold is where errors concentrate.
- **Area in hectares:** a screening estimate that moves with the
  threshold. Report it with the threshold and dates, never alone.

## Validation ideas

Check permanent water (river/lake: dark in both periods, so excluded),
known dry high ground (should stay bright), and a locally reported flooded
village or road (should appear). Then vary the threshold by ±2 dB: a real
flood pattern should shrink or grow smoothly, not vanish.

## Author

Koni Dwi Prasetya, PhD — remote sensing scientist.
Portfolio and CV: https://koni01.github.io · Contact: konilead@gmail.com
