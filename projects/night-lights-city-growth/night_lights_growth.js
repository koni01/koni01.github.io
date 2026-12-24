// Night Lights and City Growth — Greater Jakarta
// -----------------------------------------------
// Google Earth Engine script using VIIRS night-time lights annual
// composites to follow how the lit footprint of a growing city
// expands and brightens over a decade.
//
// Example area: Greater Jakarta (Jabodetabek, approximate rectangle).
// Run: paste into the Earth Engine Code Editor and click Run.

var AOI = ee.Geometry.Rectangle([106.55, -6.55, 107.05, -6.05]);
var YEARS = [2014, 2019, 2024];
var LIT_THRESHOLD = 5; // nW/cm2/sr, a common "clearly lit" screen

function annualLights(year) {
  return ee.ImageCollection('NOAA/VIIRS/DNB/ANNUAL_V22')
    .filterDate(ee.Date.fromYMD(year, 1, 1), ee.Date.fromYMD(year + 1, 1, 1))
    .select('average_masked')
    .median()
    .clip(AOI)
    .rename('radiance')
    .set('year', year);
}

var images = YEARS.map(annualLights);
var first = images[0];
var last = images[images.length - 1];

// Change in brightness, and newly lit areas since the first year.
var brightening = last.subtract(first).rename('radiance_change');
var newlyLit = last.gt(LIT_THRESHOLD).and(first.lte(LIT_THRESHOLD))
  .selfMask().rename('newly_lit');

function litAreaHa(img) {
  return img.gt(LIT_THRESHOLD).selfMask()
    .multiply(ee.Image.pixelArea()).divide(10000)
    .reduceRegion({reducer: ee.Reducer.sum(), geometry: AOI, scale: 500, maxPixels: 1e9})
    .getNumber('radiance');
}

Map.centerObject(AOI, 10);
Map.addLayer(last, {min: 0, max: 60,
  palette: ['#000004', '#3b0f4f', '#b83289', '#f98e09', '#fcffa4']},
  'Night lights ' + YEARS[YEARS.length - 1]);
Map.addLayer(first, {min: 0, max: 60,
  palette: ['#000004', '#3b0f4f', '#b83289', '#f98e09', '#fcffa4']},
  'Night lights ' + YEARS[0], false);
Map.addLayer(brightening, {min: -10, max: 30,
  palette: ['#2166ac', '#f7f7f7', '#b2182b']},
  'Brightening ' + YEARS[0] + ' to ' + YEARS[YEARS.length - 1], false);
Map.addLayer(newlyLit, {palette: ['#fee08b']}, 'Newly lit since ' + YEARS[0]);

YEARS.forEach(function (year, i) {
  print('Lit area above ' + LIT_THRESHOLD + ' nW/cm2/sr in ' + year + ' (ha):',
    litAreaHa(images[i]));
});
print('Mean radiance over study area, ' + YEARS[0] + ':',
  first.reduceRegion({reducer: ee.Reducer.mean(), geometry: AOI, scale: 500, maxPixels: 1e9})
    .getNumber('radiance'));
print('Mean radiance over study area, ' + YEARS[YEARS.length - 1] + ':',
  last.reduceRegion({reducer: ee.Reducer.mean(), geometry: AOI, scale: 500, maxPixels: 1e9})
    .getNumber('radiance'));
