# Map

Use `Map` for a choropleth of Canadian provinces and territories, or for compatible projected regions with matching identifiers. The module draws regions, value bubbles, markers and an SVG legend. It uses global D3 v7. TopoJSON conversion is performed by the caller. The region-value layout uses Polylabel and `d3.scan` for multipart region geometry, including when the value layer is drawn hidden. The example loads the repository's D3 array v2 bundle after D3 v7 for `d3.scan`.

## Quickstart

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Map example</title>
<link rel="stylesheet" href="/src/css/modular/main.css">
<figure id="figure1">
  <figcaption>Results by province and territory</figcaption>
  <div id="fig1-wrapper"><svg id="fig1-container"></svg></div>
</figure>
<script src="/src/js/d3.v7.min.js"></script>
<script src="/src/js/d3-array.v2.min.js"></script>
<script src="/src/js/topojson.v2.min.js"></script>
<script src="/src/js/polylabel.js"></script>
<script>
(async () => {
  try {
    const { Map: CanadaMap } = await import('/src/js/modular/Updating/map_v1.1.js');
    await setupGraph(CanadaMap);
  } catch (error) {
    console.error('Could not initialize the map', error);
  }
})();

async function setupGraph(CanadaMap) {
  const topology = await d3.json('/src/json/Can_PR2016.json');
  const geography = topojson.feature(topology, topology.objects.Can_PR2016);
  const values = { '24': 12, '35': 8, '46': 0, '59': 'suppr.' };
  new CanadaMap()
    .wrapper(d3.select('#fig1-wrapper')).container(d3.select('#fig1-container'))
    .mapData(geography).data(values).legendIntervals([15, 10, 5, 0])
    .legendTitle('Result').notApplicable(true).suppressed(true)
    .displayValues(true).tooltips(true).init().render();
}
</script>
</html>
```

## Data requirements

- `mapData()` takes a GeoJSON `FeatureCollection` with polygon or multipolygon regions. The bundled example is already projected. The map defaults to a reflected, scaled and translated identity projection. Set `regionId` and `regionName` to property names present on the features. Use one feature per unique ID.
- `data()` takes an object whose keys match the selected feature ID property. With the bundled map, use `PRUID` codes such as `'35'` for Ontario. There is no automatic row-to-ID conversion. With geography alone, the map draws a uniform fill. Supply a value object when enabling default region tooltips, which look up values on hover.
- Zero is numeric. Numeric strings are coerced. Null and empty strings can behave like zero, so normalize missing values to omitted keys or a nonnumeric token. When enabled, `suppressed` matches the configured `suppressedLabel` and assigns that class. Other nonnumeric values, including absent keys, use the unavailable class if enabled. Include a colour for each enabled class after the numeric palette entries.
- `markerData()` takes an array of point geometry objects with `coordinates: [x, y]` in the same projected units as the regions. For TopoJSON, pass the corresponding point geometries. A custom marker colour or symbol function receives the point object and can read additional properties.

## Configuration reference

### Geometry and value layers

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `wrapper`, `container` | D3 selections | Wrapper required | Unset, appended SVG if omitted | Figure wrapper and SVG target. |
| `mapData` | GeoJSON FeatureCollection | Yes | Unset | Region geometry. Convert TopoJSON first. |
| `data` | Object keyed by region ID | For data-driven features | Unset | Measurement lookup. |
| `regionId`, `regionName` | Strings | No | `'PRUID'`, `'PRENAME'` | Feature property keys for region lookup and labels. |
| `xMap`, `yMap`, `mapScale` | Numbers | No | `-500`, `800`, `0.00015` | Translate and scale the projected coordinates. |
| `width`, `height` | Numbers | No | `900`, `700` | SVG viewBox dimensions. |
| `displayValues` | Boolean | No | `false` | Show region value bubbles. Set before rendering. Updates change opacity and leave the initial display setting in place. |
| `minRadius`, `maxRadius`, `fontSize` | Numbers | No | `20`, `100`, `15` | Bounds for text-driven value bubble radius and the value label font size. |
| `offsetNB`, `offsetNS`, `offsetPEI` | `[x,y]` pairs | No | `[0,55]`, `[55,20]`, `[65,-15]` | Offset the bubbles on region IDs 13, 12 and 11, respectively. |
| `canadaBubble`, `canadaValue` | Boolean, number | No | `false`, calculated | Show a Canada bubble. The fallback sums numeric entries or averages them with `percent(true)`. A supplied zero falls back to this calculation. |
| `canadaText`, `canadaRadius`, `canadaPosition` | String, number, `[x,y]` | No | `'Canada'`, calculated, `[225,75]` | Canada label, radius and position. |
| `markerData` | Point geometry array | With markers | Unset | Markers in map coordinates. |
| `pointSize`, `markerOpacity`, `markerZoomScaler` | Numbers | No | `100`, `0.5`, `0.5` | D3 symbol area, initial opacity, and area scaling under zoom. |
| `markerColour`, `markerColourFunction` | CSS colour, `(point) => colour` | No | `'black'`, unset | Uniform fill and optional per-point override. |
| `markerSymbolFunction` | `(point) => string` | No | Circle | Return `circle`, `square`, `diamond` or `triangle`. |

### Colours and legend

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `colourSeries` | Nonempty CSS colour array | No | `['#0868ac','#43a2ca','#7bccc4','#bae4bc','#f0f9e8','#D3D3D3','white']` | Colours in descending numeric class order, then unavailable and suppressed if enabled. |
| `defaultColour` | CSS colour | No | `'#43a2ca'` | Region fill for a map rendered without data. |
| `borderColour`, `borderHighlightColour` | CSS colours | No | `'gray'`, `'black'` | Normal and highlighted borders. |
| `borderWidth`, `borderHighlightWidth` | Numbers | No | `1`, `2` | Normal and highlighted stroke widths. |
| `regionFillFunction` | `(value, colour) => CSS fill` | No | Built-in lookup | Override data-driven fill. Numeric values are rounded before the lookup and callback. |
| `legendIntervals` | Number array | No | Calculated from values | Use descending lower bounds, including fractional bounds if needed. The first class includes values at or above its bound. Choose breaks that cover the input range. |
| `recalculateLegendIntervals` | Boolean | No | `false` | Recompute numeric breaks as the legend renders after value changes. Applies even if breaks were previously supplied. |
| `legendGradient` | Boolean | No | `false` | Draw a gradient swatch. The active region fill path still uses class colours for matched intervals. See limitations. |
| `legendTitle`, `legendTitleWidth`, `legendTitleHeight` | String, number, number | No | `'Legend title'`, `300`, `50` | Legend heading, wrap width and reserved vertical space. |
| `legendTitleX`, `legendTitleY` | Numbers | No | `0` | Title position within the legend. |
| `legendPosition`, `legendSpacing` | `[x,y]` pairs | No | `[650,60]`, `[15,22]` | Legend position and internal spacing. |
| `legendRectangleWidth`, `legendRectangleWidthReduction`, `legendRectangleHeight` | Numbers | No | `100`, `15`, `16` | Swatch width, width reduction between classes, and height. |
| `legendMoreText` | String | No | Localized | Suffix for the highest class. Include any leading spacing in custom text. |
| `customLegendTextSeries` | String array | No | Generated class labels | Override discrete legend text by index. |
| `notApplicable`, `suppressed` | Boolean | No | `false` | Add an unavailable or suppressed entry and class colour. |
| `notApplicableLabel`, `suppressedLabel` | Strings | No | `'n/a'`, `'suppr.'` | Unavailable display token and token used to identify suppressed data. |
| `notApplicableText`, `suppressedText` | Strings | No | Localized | Legend text for unavailable and suppressed entries. |

### Formatting, interaction and accessibility

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `decimalPlaces` | Nonnegative number | No | `0` | Round displayed numbers and values used by the colour classifier. Also affects automatic breaks. |
| `percent`, `SINotation` | Boolean | No | `false` | Append a percent sign to default numeric output, or use compact SI formatting. Percent mode also changes the automatic Canada aggregate. |
| `numberSeperator` | String | No | `','` in English, space in French | Grouping separator used by the default formatter. The setter uses the spelling shown. |
| `numberFormat` | `(value, feature) => string` | No | Built-in | Format numeric values. `feature` may be undefined for legend and Canada labels. Initialization sets its own formatter when `SINotation(true)` is enabled. |
| `labelFormat` | `(displayValue, feature, rawValue) => string` | No | Built-in | Customize initial region labels and default tooltips after formatting. Numeric-to-numeric label transitions use `numberFormat` instead. |
| `tooltips`, `tooltipFunction` | Boolean, `(feature, colour) => HTML` | No | `false`, built-in | Enable region tooltips and optionally return trusted markup. Supply `data` for region lookups. |
| `interactive` | Boolean | No | `false` | Enable region highlighting and region callbacks. |
| `callbackClick` | `(id, feature) => void` | No | Unset | Handles an interactive region click. The ID comes from a DOM attribute. |
| `callbackHover`, `callbackFocus` | `(id, fill) => void` | No | Unset | Receive the region ID and visible region group's fill attribute on hover or focus. |
| `clickInteractionType`, `mouseoverInteractionType`, `mouseoutInteractionType` | D3 event typenames | No | `'click.highlight'`, `'mouseover'`, `'mouseout'` | Override region event bindings. A falsy value skips attaching that handler. |
| `zoomable`, `zoomMultiplier` | Boolean, number | No | `false`, `6` | Enable zoom and cap the zoom scale for fit-to-region actions. |
| `overwriteZoomClick` | `(id, feature) => void` | No | Unset | Replace the built-in click-to-zoom action for a region. |
| `triggerZoomTo` | `() => boolean` | No | Zoom proceeds | Gate programmatic and built-in actions that call `zoomTo()`. |
| `callbackZoom` | `(idOrIds, features) => void` | No | Unset | Runs when zoom is triggered with callbacks enabled. ID is a single value or an array. |
| `callbackZoomReset` | `() => void` | No | Unset | Runs on zoom reset. |
| `tabbable`, `autoTabClick` | Boolean | No | `true` | Enable the map's keyboard navigation and automatic click behaviour during region navigation. |
| `figureAriaLabel`, `figureAriaDescription` | Strings | No | English map naming and key instructions | Override for the product context and language. |
| `splitPattern` | RegExp | No | `/(\s+)/` | Split legend text when wrapping. |
| `transitionDuration` | Milliseconds | No | `1000` | Timing for value and zoom transitions. |

## Lifecycle and advanced example

| Method | Result and timing |
|---|---|
| `init()` | Build projected paths, formatters and layer selections. Returns the map. |
| `render()` | Draw the initial map, then bind the enabled interaction and keyboard handlers. Returns the map. |
| `updateValues(values)` | Refresh values, fills, legend, and enabled marker and bubble layers on an existing map. Returns the map. |
| `magic()` | Initialize and dispatch to initial render or a value refresh. Returns the map. |
| `getRegionColour(value)` | Return the classified or customized fill after the legend has been built. May return undefined for values outside the configured classes. |
| `zoomTo(featureOrFeatures, triggerZoomCallback = false)` | Fit a GeoJSON feature or a nonempty feature array after a zoom-enabled render. Optionally invoke the callback. Returns undefined. |
| `resetZoom()` | Restore the identity zoom after a zoom-enabled render and invoke the reset callback if configured. Returns undefined. |

After rendering, getters such as `ptGroup()`, `rvGroup()`, `invisGroup()`, `canadaGroup()` and `legendGroup()` return D3 selections for product-specific styling or event bindings. Read `currentZoomScale()` to adjust custom styling while zoomed and `lastClicked()` to read the IDs remembered by click-to-zoom.

For a period filter, adapt the quickstart's final configuration block as below, reusing its loaded `geography`. Call `showPeriod` from the filter handler. This uses the stable geography pattern in [HIV Incidence](../../treatment/hiv/incidence.js).

```js
const periods = {
  '2022': { '24': 12, '35': 8, '46': 0, '59': 'suppr.' },
  '2023': { '24': 9, '35': 15, '59': 4 },
};
const map = new CanadaMap()
  .wrapper(d3.select('#fig1-wrapper')).container(d3.select('#fig1-container'))
  .mapData(geography).data(periods['2022']).legendIntervals([15, 10, 5, 0])
  .legendTitle('Result').notApplicable(true).suppressed(true)
  .displayValues(true).tooltips(true).interactive(true).zoomable(true)
  .init().render();

function showPeriod(period) {
  if (Object.hasOwn(periods, period)) map.updateValues(periods[period]);
}
```

## Limitations

Start with values if the figure will refresh them in place. The initial render creates the value layers. `regionValueOpacity()` stores a value without applying it to those layers. For geography or structural changes and cleanup, replace the map host and instance. `projection()` and `path()` are overwritten by `init()`. `markerRadius()` and `markerRegionId()` remain exposed, but the active marker path uses `pointSize()` and draws points from their coordinates. Use a discrete legend for stable comparison across updates. The gradient legend reverses the interval array in place, and class lookup overwrites the interpolated fill for matching numeric classes. Supply an explicit national value where a sum or unweighted average would misrepresent the data.
