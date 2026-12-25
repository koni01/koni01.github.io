"""Sentinel-1 SAR surface-water / flood screening with Earth Engine.

Python version of sar_flood_screening.js. Compares Sentinel-1 VV
backscatter before and during/after a flood event; open water is
usually dark in SAR, so newly dark areas can highlight flooding even
under cloud cover.

Screening only, not an official flood map. Check thresholds against
local conditions and field information.

Usage:
    pip install earthengine-api
    earthengine authenticate
    python sar_flood_screening.py --project YOUR_GEE_PROJECT
"""

import argparse

import ee


def sentinel1_vv(roi, start, end):
    """Median Sentinel-1 IW VV composite (dB) for a period."""
    return (
        ee.ImageCollection("COPERNICUS/S1_GRD")
        .filterBounds(roi)
        .filterDate(start, end)
        .filter(ee.Filter.listContains("transmitterReceiverPolarisation", "VV"))
        .filter(ee.Filter.eq("instrumentMode", "IW"))
        .select("VV")
        .median()
        .clip(roi)
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", required=True, help="Earth Engine project ID")
    parser.add_argument("--threshold-db", type=float, default=-17.0,
                        help="VV threshold for likely open water (default -17 dB)")
    args = parser.parse_args()

    ee.Initialize(project=args.project)

    # Example region: Barito floodplain, South Kalimantan (approximate).
    roi = ee.Geometry.Rectangle([114.55, -3.45, 114.85, -3.15])

    # Example periods; replace with dates around a real event.
    before = sentinel1_vv(roi, "2023-08-01", "2023-09-30")
    after = sentinel1_vv(roi, "2024-01-01", "2024-02-15")

    water_before = before.lt(args.threshold_db)
    water_after = after.lt(args.threshold_db)
    newly_flooded = water_after.And(water_before.Not())

    area_ha = (
        newly_flooded.multiply(ee.Image.pixelArea())
        .reduceRegion(
            reducer=ee.Reducer.sum(),
            geometry=roi,
            scale=10,
            maxPixels=int(1e10),
        )
        .getNumber("VV")
        .divide(10000)
        .getInfo()
    )

    print(f"Newly flooded screening area: {area_ha:,.1f} ha")
    print("Screening estimate only - check against local reports before use.")


if __name__ == "__main__":
    main()
