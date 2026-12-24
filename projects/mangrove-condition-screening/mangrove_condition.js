// Mangrove Condition Screening — Mahakam Delta, East Kalimantan
// --------------------------------------------------------------
// Google Earth Engine script: annual Sentinel-2 NDVI + NDMI medians
// over a mangrove delta, a simple "likely mangrove" mask, and a
// condition trend (linear slope of NDMI) inside that mask. Area alone
// does not tell whether remaining mangrove is healthy or thinning —
// this screens for both.
//
// Example area: Mahakam Delta (approximate rectangle).
// Run: paste into the Earth Engine Code Editor and click Run.

var AOI = ee.Geometry.Rectangle([117.25, -0.85, 117.65, -0.45]);
var YEARS = ee.List.sequence(2019, 2024);

function maskClouds(img) {
  var scl = img.select('SCL');
  var clear = scl.neq(3).and(scl.neq(8)).and(scl.neq(9)).and(scl.neq(10));
  return img.updateMask(clear);
}

function annual(year) {
  var col = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
    .filterBounds(AOI)
    .filterDate(ee.Date.fromYMD(year, 1, 1), ee.Date.fromYMD(ee.Number(year).add(1), 1, 1))
    .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 40))
    .map(maskClouds);
  var median = col.median();
  var ndvi = median.normalizedDifference(['B8', 'B4']).rename('NDVI');
  var ndmi = median.normalizedDifference(['B8', 'B11']).rename('NDMI');
  return ndvi.addBands(ndmi)
    .set('year', year)
    .set('system:time_start', ee.Date.fromYMD(year, 7, 1).millis())
    .clip(AOI);
}

var yearly = ee.ImageCollection(YEARS.map(annual));
var latest = yearly.sort('year', false).first();

// Likely-mangrove screen for the latest year: green, moist, and near
// water. Deliberately simple and explainable — a screening mask,
// not an official mangrove map.
var water = latest.select('NDVI').lt(0.1);
var nearWater = water.focalMax({radius: 300, units: 'meters'});
var mangroveMask = latest.select('NDVI').gt(0.35)
  .and(latest.select('NDMI').gt(0.05))
  .and(nearWater)
  .selfMask()
  .rename('likely_mangrove');

var mangroveHa = mangroveMask.multiply(ee.Image.pixelArea()).divide(10000)
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: AOI, scale: 30, maxPixels: 1e9})
  .getNumber('likely_mangrove');

// Condition trend: per-pixel linear slope of annual NDMI, 2019-2024.
var trend = yearly.select('NDMI')
  .map(function (img) {
    return img.addBands(ee.Image.constant(img.getNumber('year')).rename('year'));
  })
  .select(['year', 'NDMI'])
  .reduce(ee.Reducer.linearFit())
  .select('scale')
  .rename('ndmi_slope_per_year')
  .updateMask(mangroveMask);

Map.centerObject(AOI, 10);
Map.addLayer(latest.select('NDVI'),
  {min: 0, max: 0.8, palette: ['#8c510a', '#f6e8c3', '#7fbf7b', '#00441b']},
  'NDVI, latest year');
Map.addLayer(mangroveMask, {palette: ['#006d2c']}, 'Likely mangrove (screening mask)');
Map.addLayer(trend,
  {min: -0.03, max: 0.03, palette: ['#b2182b', '#f7f7f7', '#2166ac']},
  'NDMI trend inside mask (per year)');

print('Likely-mangrove screening area, latest year (ha):', mangroveHa);
print(ui.Chart.image.series({
  imageCollection: yearly.select('NDMI'),
  region: AOI,
  reducer: ee.Reducer.mean(),
  scale: 100
}).setOptions({
  title: 'Mean NDMI over study area by year',
  hAxis: {title: 'Year'}, vAxis: {title: 'NDMI'},
  lineWidth: 2, pointSize: 4, series: {0: {color: '#006d2c'}}
}));
