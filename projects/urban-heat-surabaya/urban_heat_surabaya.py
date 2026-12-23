"""Urban Heat and Greening Priority — Surabaya (Python / Earth Engine).

Prints headline numbers from the same workflow as urban_heat_surabaya.js:
median dry-season land surface temperature, the hot-quartile threshold,
and the screening area where heat and low vegetation overlap.

Setup:
    pip install earthengine-api
    earthengine authenticate
    python urban_heat_surabaya.py --project YOUR_EE_PROJECT
"""

import argparse

import ee

AOI = ee.Geometry.Rectangle([112.62, -7.38, 112.83, -7.18])
START = "2023-05-01"
END = "2025-10-31"


def prepare(img):
    qa = img.select("QA_PIXEL")
    clear = (
        qa.bitwiseAnd(1 << 3).eq(0)  # cloud
        .And(qa.bitwiseAnd(1 << 4).eq(0))  # cloud shadow
        .And(qa.bitwiseAnd(1 << 5).eq(0))  # snow
    )
    lst_c = (
        img.select("ST_B10")
        .multiply(0.00341802)
        .add(149.0)
        .subtract(273.15)
        .rename("LST_C")
    )
    ndvi = img.normalizedDifference(["SR_B5", "SR_B4"]).rename("NDVI")
    return lst_c.addBands(ndvi).updateMask(clear)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", required=True, help="Your Earth Engine Cloud project")
    args = parser.parse_args()
    ee.Initialize(project=args.project)

    collection = (
        ee.ImageCollection("LANDSAT/LC08/C02/T1_L2")
        .merge(ee.ImageCollection("LANDSAT/LC09/C02/T1_L2"))
        .filterBounds(AOI)
        .filterDate(START, END)
        .filter(ee.Filter.calendarRange(5, 10, "month"))  # dry-season months
        .map(prepare)
    )
    composite = collection.median().clip(AOI)
    lst = composite.select("LST_C")
    ndvi = composite.select("NDVI")

    lst_median = lst.reduceRegion(
        reducer=ee.Reducer.median(), geometry=AOI, scale=100, maxPixels=1e9
    ).getNumber("LST_C")
    anomaly = lst.subtract(ee.Image.constant(lst_median)).rename("heat_anomaly_C")
    hot = anomaly.reduceRegion(
        reducer=ee.Reducer.percentile([75]), geometry=AOI, scale=100, maxPixels=1e9
    ).getNumber("heat_anomaly_C")
    priority = (
        anomaly.gt(ee.Image.constant(hot)).And(ndvi.lt(0.25)).selfMask()
        .rename("greening_priority")
    )
    priority_ha = (
        priority.multiply(ee.Image.pixelArea())
        .divide(10000)
        .reduceRegion(reducer=ee.Reducer.sum(), geometry=AOI, scale=30, maxPixels=1e9)
        .getNumber("greening_priority")
    )

    print(f"Study area: Surabaya (approximate), dry seasons {START} to {END}")
    print(f"Median land surface temperature: {lst_median.getInfo():.1f} °C")
    print(f"Hot threshold (75th percentile anomaly): +{hot.getInfo():.1f} °C vs median")
    print(f"Greening-priority area (hot + NDVI < 0.25): {priority_ha.getInfo():,.0f} ha")
    print("Screening estimate only — LST is surface, not air, temperature.")


if __name__ == "__main__":
    main()
