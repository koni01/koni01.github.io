// Spectral Index Explorer for Reclamation Areas — Google Earth Engine
// -------------------------------------------------------------------
// A small interactive Earth Engine app: pick a spectral index, see its
// median map over a reclamation landscape, and follow its monthly mean
// through time. Built for regular, low-cost environmental check-ins.
//
// Example area: Hulu Tapin, South Kalimantan (approximate rectangle —
// replace with your own permit or study-area polygon).
// Data: Sentinel-2 surface reflectance (COPERNICUS/S2_SR_HARMONIZED).
//
// How to run: paste this file into the Earth Engine Code Editor
// (https://code.earthengine.google.com) and click Run.

// ----------------------------- settings -----------------------------
var AOI = ee.Geometry.Rectangle([115.10, -3.10, 115.25, -2.90]);
var START = '2019-01-01';
var END = '2024-12-31';
var MAX_CLOUD = 40; // scene-level cloudy pixel percentage filter

// --------------------------- index recipes --------------------------
// Each recipe turns a Sentinel-2 image into one index band.
// Bands: B2 blue, B3 green, B4 red, B8 NIR, B8A narrow NIR,
//        B11 SWIR1, B12 SWIR2.
var INDEXES = {
  'NDVI — vegetation greenness': {
    fn: function (img) { return img.normalizedDifference(['B8', 'B4']); },
    vis: {min: 0, max: 0.8, palette: ['#8c510a', '#f6e8c3', '#7fbf7b', '#1b7837']},
    note: 'Higher means greener, denser vegetation.'
  },
  'NDMI — vegetation moisture': {
    fn: function (img) { return img.normalizedDifference(['B8', 'B11']); },
    vis: {min: -0.2, max: 0.6, palette: ['#b2182b', '#fddbc7', '#d1e5f0', '#2166ac']},
    note: 'Higher means wetter canopy; drops can flag dry or stressed vegetation.'
  },
  'BSI — bare soil': {
    fn: function (img) {
      return img.expression(
        '((SWIR + RED) - (NIR + BLUE)) / ((SWIR + RED) + (NIR + BLUE))',
        {SWIR: img.select('B11'), RED: img.select('B4'),
         NIR: img.select('B8'), BLUE: img.select('B2')});
    },
    vis: {min: -0.4, max: 0.4, palette: ['#1b7837', '#f6e8c3', '#b35806']},
    note: 'Higher means more exposed soil — useful for following open mined land.'
  },
  'NDWI — surface water': {
    fn: function (img) { return img.normalizedDifference(['B3', 'B8']); },
    vis: {min: -0.6, max: 0.6, palette: ['#8c510a', '#f5f5f5', '#35978f', '#01665e']},
    note: 'Higher means more open water, such as ponds in mined-out pits.'
  },
  'NBR — burn / disturbance': {
    fn: function (img) { return img.normalizedDifference(['B8A', 'B12']); },
    vis: {min: -0.3, max: 0.7, palette: ['#67000d', '#ef3b2c', '#fee0d2', '#238b45']},
    note: 'Sharp drops after an event can flag burning or fresh disturbance.'
  }
};

// --------------------------- preprocessing --------------------------
// Mask clouds and cloud shadows with the Scene Classification Layer.
function maskClouds(img) {
  var scl = img.select('SCL');
  var clear = scl.neq(3)   // cloud shadow
    .and(scl.neq(8))       // cloud, medium probability
    .and(scl.neq(9))       // cloud, high probability
    .and(scl.neq(10))      // thin cirrus
    .and(scl.neq(11));     // snow / ice
  return img.updateMask(clear);
}

function sentinel2() {
  return ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
    .filterBounds(AOI)
    .filterDate(START, END)
    .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', MAX_CLOUD))
    .map(maskClouds);
}

// Monthly median of the chosen index, one image per month.
function monthlyIndex(name) {
  var recipe = INDEXES[name].fn;
  var start = ee.Date(START);
  var months = ee.List.sequence(0, ee.Date(END).difference(start, 'month').subtract(1));
  return ee.ImageCollection(months.map(function (m) {
    var from = start.advance(m, 'month');
    var to = from.advance(1, 'month');
    var median = sentinel2().filterDate(from, to).map(recipe).median();
    return median.rename('index')
      .set('system:time_start', from.millis())
      .clip(AOI);
  }));
}

// ------------------------------- UI ---------------------------------
var panel = ui.Panel({style: {width: '320px', padding: '12px'}});
panel.add(ui.Label('Spectral Index Explorer', {fontSize: '20px', fontWeight: 'bold'}));
panel.add(ui.Label(
  'Monthly Sentinel-2 index maps and time series for a reclamation ' +
  'landscape (example: Hulu Tapin, South Kalimantan, 2019–2024). ' +
  'Pick an index to update the map and chart.',
  {fontSize: '13px', color: '#444444'}));

var noteLabel = ui.Label('', {fontSize: '13px', color: '#2e6b4f'});
var chartHolder = ui.Panel();

function showIndex(name) {
  var monthly = monthlyIndex(name);
  var medianMap = monthly.median();
  Map.layers().reset();
  Map.addLayer(medianMap, INDEXES[name].vis, name);
  Map.addLayer(ee.Image().paint(AOI, 0, 2), {palette: ['#2e6b4f']}, 'Area of interest');
  noteLabel.setValue(INDEXES[name].note);

  var chart = ui.Chart.image.series({
    imageCollection: monthly,
    region: AOI,
    reducer: ee.Reducer.mean(),
    scale: 30
  }).setOptions({
    title: 'Monthly mean — ' + name,
    hAxis: {title: 'Month'},
    vAxis: {title: 'Index value'},
    lineWidth: 2,
    pointSize: 3,
    series: {0: {color: '#2e6b4f'}}
  });
  chartHolder.clear();
  chartHolder.add(chart);
}

var selector = ui.Select({
  items: Object.keys(INDEXES),
  value: Object.keys(INDEXES)[0],
  onChange: showIndex,
  style: {stretch: 'horizontal'}
});
panel.add(selector);
panel.add(noteLabel);
panel.add(chartHolder);
panel.add(ui.Label(
  'Screening aid only: check field conditions before drawing ' +
  'conclusions about reclamation progress.',
  {fontSize: '12px', color: '#777777'}));

Map.centerObject(AOI, 11);
ui.root.insert(0, panel);
showIndex(Object.keys(INDEXES)[0]);

// Optional export of the current median map (uncomment, then run the
// task from the Tasks tab):
// Export.image.toDrive({
//   image: monthlyIndex(Object.keys(INDEXES)[0]).median(),
//   description: 'spectral_index_median',
//   region: AOI,
//   scale: 10,
//   maxPixels: 1e9
// });
