"""
Simple NDVI monitoring for mine reclamation areas
Google Earth Engine — Python version

Purpose:
    Follow vegetation change year by year around a mining area,
    as a simple first check on whether disturbed land is recovering.
    This is a monitoring aid, not a replacement for field checks.

Setup:
    pip install earthengine-api
    earthengine authenticate

Then change ROI, START_YEAR, and END_YEAR below to your own area.
"""

import ee

ee.Initialize(project="your-gee-project-id")  # replace with your project id

# Example area: Hulu Tapin, South Kalimantan, Indonesia
ROI = ee.Geometry.Rectangle([115.10, -3.10, 115.25, -2.90])
# Note: Sentinel-2 SR in Earth Engine starts 28 Mar 2017 and
# 2017-2018 coverage is not yet global, so 2019 is a safer start.
START_YEAR = 2019
END_YEAR = 2024


def mask_clouds(image):
    """Mask cloud, cloud shadow, and cirrus using the SCL band."""
    scl = image.select("SCL")
    clear = scl.neq(3).And(scl.neq(8)).And(scl.neq(9)).And(scl.neq(10))
    return image.updateMask(clear)


def add_ndvi(image):
    """NDVI = (NIR - Red) / (NIR + Red)."""
    ndvi = image.normalizedDifference(["B8", "B4"]).rename("NDVI")
    return image.addBands(ndvi)


sentinel2 = (
    ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
    .filterBounds(ROI)
    .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", 40))
    .map(mask_clouds)
    .map(add_ndvi)
)

# Annual median NDVI and its mean over the study area
for year in range(START_YEAR, END_YEAR + 1):
    annual = (
        sentinel2.filter(ee.Filter.calendarRange(year, year, "year"))
        .select("NDVI")
        .median()
        .clip(ROI)
    )
    mean_ndvi = annual.reduceRegion(
        reducer=ee.Reducer.mean(), geometry=ROI, scale=30, maxPixels=1e9
    ).get("NDVI")
    print(year, "mean NDVI:", mean_ndvi.getInfo())
