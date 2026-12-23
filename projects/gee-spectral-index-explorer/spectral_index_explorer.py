"""Spectral Index Explorer for Reclamation Areas (Python / Earth Engine).

Monthly Sentinel-2 spectral-index means over a reclamation landscape,
printed as a small table you can save or plot. Companion to the
interactive Code Editor app in spectral_index_explorer.js.

Example area: Hulu Tapin, South Kalimantan (approximate rectangle —
replace with your own permit or study-area polygon).

Setup:
    pip install earthengine-api
    earthengine authenticate
    python spectral_index_explorer.py --project YOUR_EE_PROJECT --index NDVI
"""

import argparse

import ee

AOI = ee.Geometry.Rectangle([115.10, -3.10, 115.25, -2.90])
START = "2019-01-01"
END = "2024-12-31"
MAX_CLOUD = 40


def ndvi(img):
    return img.normalizedDifference(["B8", "B4"])


def ndmi(img):
    return img.normalizedDifference(["B8", "B11"])


def bsi(img):
    return img.expression(
        "((SWIR + RED) - (NIR + BLUE)) / ((SWIR + RED) + (NIR + BLUE))",
        {
            "SWIR": img.select("B11"),
            "RED": img.select("B4"),
            "NIR": img.select("B8"),
            "BLUE": img.select("B2"),
        },
    )


def ndwi(img):
    return img.normalizedDifference(["B3", "B8"])


def nbr(img):
    return img.normalizedDifference(["B8A", "B12"])


INDEXES = {"NDVI": ndvi, "NDMI": ndmi, "BSI": bsi, "NDWI": ndwi, "NBR": nbr}


def mask_clouds(img):
    scl = img.select("SCL")
    clear = (
        scl.neq(3)  # cloud shadow
        .And(scl.neq(8))  # cloud, medium probability
        .And(scl.neq(9))  # cloud, high probability
        .And(scl.neq(10))  # thin cirrus
        .And(scl.neq(11))  # snow / ice
    )
    return img.updateMask(clear)


def monthly_means(index_name):
    """Yield (month_label, mean_index_value) for each month in range."""
    recipe = INDEXES[index_name]
    collection = (
        ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
        .filterBounds(AOI)
        .filterDate(START, END)
        .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", MAX_CLOUD))
        .map(mask_clouds)
    )
    start = ee.Date(START)
    n_months = int(ee.Date(END).difference(start, "month").getInfo())
    for m in range(n_months):
        frm = start.advance(m, "month")
        to = frm.advance(1, "month")
        median = collection.filterDate(frm, to).map(recipe).median().clip(AOI)
        mean = median.reduceRegion(
            reducer=ee.Reducer.mean(), geometry=AOI, scale=30, maxPixels=1e9
        )
        label = frm.format("YYYY-MM").getInfo()
        yield label, mean.getInfo()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", required=True, help="Your Earth Engine Cloud project")
    parser.add_argument("--index", default="NDVI", choices=sorted(INDEXES))
    args = parser.parse_args()

    ee.Initialize(project=args.project)
    print(f"Monthly mean {args.index} over the example area ({START} to {END})")
    print("month,value")
    for label, stats in monthly_means(args.index):
        value = next(iter(stats.values()), None) if stats else None
        print(f"{label},{'' if value is None else round(value, 4)}")


if __name__ == "__main__":
    main()
