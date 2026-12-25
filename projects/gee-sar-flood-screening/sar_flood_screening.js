// Sentinel-1 SAR surface-water / flood screening in Google Earth Engine
// ---------------------------------------------------------------------
// A simple, repeatable screening workflow: compare Sentinel-1 VV
// backscatter before and during/after a flood event. Open water is
// usually dark in SAR (low backscatter), so a strong drop in VV can
// highlight newly flooded areas even when clouds block optical images.
//
// This is a screening tool, not an official flood map. Thresholds
// must be checked against local conditions and field information.
//
// How to use:
// 1. Paste this script into the Earth Engine Code Editor.
// 2. Adjust the region, dates, and threshold for your area/event.
// 3. Run, inspect the layers, then export if needed.

// Example region: Barito floodplain, South Kalimantan (approximate).
// Replace with your own area of interest.
var roi = ee.Geometry.Rectangle([114.55, -3.45, 114.85, -3.15]);

// Example periods. Replace with dates around a real event you study.
// "Before" should be a normal/dry period; "after" the flood period.
var beforeStart = '2023-08-01';
var beforeEnd   = '2023-09-30';
var afterStart  = '2024-01-01';
var afterEnd    = '2024-02-15';

// VV threshold in dB for likely open water. -17 dB is a common
// starting point for Sentinel-1 IW VV; always check locally.
var waterThresholdDb = -17;

function sentinel1VV(start, end) {
  return ee.ImageCollection('COPERNICUS/S1_GRD')
    .filterBounds(roi)
    .filterDate(start, end)
    .filter(ee.Filter.listContains('transmitterReceiverPolarisation', 'VV'))
    .filter(ee.Filter.eq('instrumentMode', 'IW'))
    .select('VV')
    .median()
    .clip(roi);
}

var before = sentinel1VV(beforeStart, beforeEnd);
var after = sentinel1VV(afterStart, afterEnd);

// Likely water in each period, and newly flooded = water after,
// not water before.
var waterBefore = before.lt(waterThresholdDb);
var waterAfter = after.lt(waterThresholdDb);
var newlyFlooded = waterAfter.and(waterBefore.not());

// Backscatter change (after - before). Strong negative values can
// support the flood interpretation.
var change = after.subtract(before);

Map.centerObject(roi, 11);
Map.addLayer(before, {min: -25, max: 0}, 'Sentinel-1 VV before (dB)');
Map.addLayer(after, {min: -25, max: 0}, 'Sentinel-1 VV after (dB)');
Map.addLayer(waterBefore.selfMask(), {palette: ['7fb3d5']},
  'Likely water before');
Map.addLayer(newlyFlooded.selfMask(), {palette: ['c0392b']},
  'Newly flooded (screening)');
Map.addLayer(change, {min: -10, max: 10, palette: ['c0392b', 'f7f7f7', '2471a3']},
  'VV change after - before (dB)');

// Area estimate for the screening layer, in hectares.
var floodedAreaHa = newlyFlooded.multiply(ee.Image.pixelArea())
  .reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: roi,
    scale: 10,
    maxPixels: 1e10
  }).getNumber('VV').divide(10000);

print('Newly flooded screening area (ha):', floodedAreaHa);
print('Check this number against local reports before using it.');

// Optional export (uncomment to run):
// Export.image.toDrive({
//   image: newlyFlooded.selfMask(),
//   description: 'sar_newly_flooded_screening',
//   region: roi,
//   scale: 10,
//   maxPixels: 1e10
// });
