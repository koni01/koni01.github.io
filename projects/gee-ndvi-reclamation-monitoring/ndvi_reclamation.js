// Simple NDVI monitoring for mine reclamation areas
// Google Earth Engine (Code Editor) — JavaScript
//
// Purpose:
//   Follow vegetation change year by year around a mining area,
//   as a simple first check on whether disturbed land is recovering.
//   This is a monitoring aid, not a replacement for field checks.
//
// How to use:
//   1. Open https://code.earthengine.google.com
//   2. Paste this script and click Run
//   3. Change the roi, startYear, and endYear below to your own area
//
// Data: Sentinel-2 Surface Reflectance (COPERNICUS/S2_SR_HARMONIZED)

// ------------------------------------------------------------
// 1. Settings — change these for your own area
// ------------------------------------------------------------

// Example area: Hulu Tapin, South Kalimantan, Indonesia
// (the coal mining corridor from my earlier work, approx. 115.10–115.25 E)
var roi = ee.Geometry.Rectangle([115.10, -3.10, 115.25, -2.90]);

// Note: Sentinel-2 SR in Earth Engine starts 28 Mar 2017 and
// 2017-2018 coverage is not yet global, so 2019 is a safer start.
var startYear = 2019;
var endYear = 2024;

Map.centerObject(roi, 11);
Map.addLayer(roi, {color: 'white'}, 'Study area', false);

// ------------------------------------------------------------
// 2. One cloud-masked Sentinel-2 image collection
// ------------------------------------------------------------

function maskClouds(image) {
  // SCL band: 3 = cloud shadow, 8/9 = clouds, 10 = cirrus
  var scl = image.select('SCL');
  var clear = scl.neq(3).and(scl.neq(8)).and(scl.neq(9)).and(scl.neq(10));
  return image.updateMask(clear);
}

function addNdvi(image) {
  // NDVI = (NIR - Red) / (NIR + Red)
  // Higher NDVI usually means greener, denser vegetation.
  var ndvi = image.normalizedDifference(['B8', 'B4']).rename('NDVI');
  return image.addBands(ndvi);
}

var sentinel2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(roi)
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 40))
  .map(maskClouds)
  .map(addNdvi);

// ------------------------------------------------------------
// 3. Annual median NDVI map, one layer per year
// ------------------------------------------------------------

var ndviVis = {
  min: 0.0,
  max: 0.8,
  palette: ['#8c510a', '#d8b365', '#f6e8c3', '#c7eae5', '#5ab4ac', '#01665e']
};

var annualNdvi = ee.ImageCollection(
  ee.List.sequence(startYear, endYear).map(function(year) {
    year = ee.Number(year);
    var yearly = sentinel2
      .filter(ee.Filter.calendarRange(year, year, 'year'))
      .select('NDVI')
      .median()
      .clip(roi)
      .set('year', year)
      .set('system:time_start', ee.Date.fromYMD(year, 7, 1).millis());
    return yearly;
  })
);

// Show the first and last year on the map
Map.addLayer(
  annualNdvi.filter(ee.Filter.eq('year', startYear)).first(),
  ndviVis, 'NDVI ' + startYear);
Map.addLayer(
  annualNdvi.filter(ee.Filter.eq('year', endYear)).first(),
  ndviVis, 'NDVI ' + endYear);

// ------------------------------------------------------------
// 4. Simple change map: last year minus first year
//    Green = vegetation increase, brown = vegetation decrease
// ------------------------------------------------------------

var change = annualNdvi.filter(ee.Filter.eq('year', endYear)).first()
  .subtract(annualNdvi.filter(ee.Filter.eq('year', startYear)).first())
  .rename('NDVI_change');

Map.addLayer(change, {
  min: -0.3, max: 0.3,
  palette: ['#a6611a', '#dfc27d', '#f5f5f5', '#80cdc1', '#018571']
}, 'NDVI change ' + startYear + ' to ' + endYear);

// ------------------------------------------------------------
// 5. Chart: average NDVI in the area, year by year
// ------------------------------------------------------------

var chart = ui.Chart.image.series({
  imageCollection: annualNdvi,
  region: roi,
  reducer: ee.Reducer.mean(),
  scale: 30,
  xProperty: 'year'
}).setOptions({
  title: 'Average NDVI by year — study area',
  hAxis: {title: 'Year'},
  vAxis: {title: 'Mean NDVI'},
  lineWidth: 2,
  pointSize: 4
});

print(chart);
print('Annual NDVI images:', annualNdvi);

// ------------------------------------------------------------
// 6. Optional export (uncomment to run)
// ------------------------------------------------------------

// Export.image.toDrive({
//   image: change,
//   description: 'ndvi_change_' + startYear + '_' + endYear,
//   folder: 'gee-ndvi-reclamation',
//   region: roi,
//   scale: 20,
//   maxPixels: 1e9
// });
