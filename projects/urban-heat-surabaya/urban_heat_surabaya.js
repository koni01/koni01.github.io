// Urban Heat and Greening Priority — Surabaya, Indonesia
// -------------------------------------------------------
// Google Earth Engine script that maps land surface temperature (LST)
// and vegetation (NDVI) from Landsat 8/9, then highlights where heat
// and low vegetation overlap: simple, explainable candidates for
// tree planting and other cooling measures.
//
// Example area: Surabaya, East Java (approximate rectangle — replace
// with an official city boundary for reporting).
// Period: dry-season months, 2023–2025, median composite.
//
// How to run: paste into the Earth Engine Code Editor and click Run.

// ----------------------------- settings -----------------------------
var AOI = ee.Geometry.Rectangle([112.62, -7.38, 112.83, -7.18]);
var START = '2023-05-01';
var END = '2025-10-31';
var DRY_MONTHS = [5, 6, 7, 8, 9, 10]; // roughly May–October

// --------------------------- preprocessing --------------------------
// Landsat Collection 2 Level-2: surface reflectance bands SR_B* are
// scaled by 0.0000275 with offset -0.2; surface temperature ST_B10 is
// scaled by 0.00341802 with offset 149.0 (Kelvin).
function prepare(img) {
  var qa = img.select('QA_PIXEL');
  var clear = qa.bitwiseAnd(1 << 3).eq(0)   // cloud
    .and(qa.bitwiseAnd(1 << 4).eq(0))       // cloud shadow
    .and(qa.bitwiseAnd(1 << 5).eq(0));      // snow (rare here, kept for reuse)
  var lstC = img.select('ST_B10')
    .multiply(0.00341802).add(149.0).subtract(273.15)
    .rename('LST_C');
  var ndvi = img.normalizedDifference(['SR_B5', 'SR_B4']).rename('NDVI');
  return lstC.addBands(ndvi).updateMask(clear)
    .copyProperties(img, ['system:time_start']);
}

function landsat() {
  var l8 = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2');
  var l9 = ee.ImageCollection('LANDSAT/LC09/C02/T1_L2');
  return l8.merge(l9)
    .filterBounds(AOI)
    .filterDate(START, END)
    .filter(ee.Filter.calendarRange(DRY_MONTHS[0], DRY_MONTHS[DRY_MONTHS.length - 1], 'month'))
    .map(prepare);
}

// ------------------------------ analysis ----------------------------
var composite = landsat().median().clip(AOI);
var lst = composite.select('LST_C');
var ndvi = composite.select('NDVI');

// Relative heat: how much warmer each pixel is than the area median.
var lstMedian = lst.reduceRegion({
  reducer: ee.Reducer.median(), geometry: AOI, scale: 100, maxPixels: 1e9
}).getNumber('LST_C');
var heatAnomaly = lst.subtract(ee.Image.constant(lstMedian)).rename('heat_anomaly_C');

// Greening priority: hot (top quartile of anomaly) AND low vegetation.
// Thresholds are computed from this scene, so the map is relative,
// not an absolute health standard.
var hotThreshold = heatAnomaly.reduceRegion({
  reducer: ee.Reducer.percentile([75]), geometry: AOI, scale: 100, maxPixels: 1e9
}).getNumber('heat_anomaly_C');
var priority = heatAnomaly.gt(ee.Image.constant(hotThreshold))
  .and(ndvi.lt(0.25))
  .selfMask()
  .rename('greening_priority');

// Area of priority pixels, in hectares.
var priorityHa = priority.multiply(ee.Image.pixelArea()).divide(10000)
  .reduceRegion({reducer: ee.Reducer.sum(), geometry: AOI, scale: 30, maxPixels: 1e9})
  .getNumber('greening_priority');

// -------------------------------- map -------------------------------
Map.centerObject(AOI, 12);
Map.addLayer(lst, {min: 28, max: 42,
  palette: ['#2c7fb8', '#a1dab4', '#ffffcc', '#fecc5c', '#fd8d3c', '#e31a1c']},
  'Land surface temperature (°C)');
Map.addLayer(ndvi, {min: 0, max: 0.7,
  palette: ['#8c510a', '#f6e8c3', '#7fbf7b', '#1b7837']},
  'NDVI (vegetation)', false);
Map.addLayer(heatAnomaly, {min: -4, max: 6,
  palette: ['#2166ac', '#f7f7f7', '#b2182b']},
  'Heat anomaly vs area median (°C)', false);
Map.addLayer(priority, {palette: ['#67000d']},
  'Greening priority (hot + low vegetation)');
Map.addLayer(ee.Image().paint(AOI, 0, 2), {palette: ['#333333']}, 'Study area');

print('Median LST over study area (°C):', lstMedian);
print('Hot threshold, 75th percentile anomaly (°C):', hotThreshold);
print('Greening-priority area (ha, screening estimate):', priorityHa);

// Scatter sample: does more vegetation go with cooler surfaces here?
var sample = composite.sample({region: AOI, scale: 100, numPixels: 800, seed: 42});
print(ui.Chart.feature.byProperty(sample, 'NDVI', 'LST_C')
  .setChartType('ScatterChart')
  .setOptions({
    title: 'Surface temperature vs vegetation (sampled pixels)',
    hAxis: {title: 'NDVI'},
    vAxis: {title: 'LST (°C)'},
    pointSize: 3,
    series: {0: {color: '#e31a1c'}}
  }));

// Optional exports (uncomment, then run from the Tasks tab):
// Export.image.toDrive({image: lst, description: 'surabaya_lst_c',
//   region: AOI, scale: 30, maxPixels: 1e9});
// Export.image.toDrive({image: priority, description: 'surabaya_greening_priority',
//   region: AOI, scale: 30, maxPixels: 1e9});
