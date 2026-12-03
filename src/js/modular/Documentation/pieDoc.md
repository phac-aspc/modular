# PieChart

Use `PieChart` to compare the parts of a single total. It draws a doughnut by default, and `innerRadius(0)` draws a pie. It uses global D3 v7. See [shared setup](currentState.md#set-up-a-figure) for figure conventions and optional DataTables dependencies.

## Quickstart

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Pie chart example</title>
<link rel="stylesheet" href="/src/css/modular/main.css">
<figure id="figure1">
  <figcaption>Share of reports by source</figcaption>
  <div id="fig1-wrapper"><svg id="fig1-container"></svg></div>
</figure>
<script src="/src/js/d3.v7.min.js"></script>
<script>
(async () => {
  try {
    const { PieChart } = await import('/src/js/modular/Updating/pie.js');
    setupGraph(PieChart);
  } catch (error) {
    console.error('Could not initialize the pie chart', error);
  }
})();

function setupGraph(PieChart) {
  const rows = [{ source: 'Online', count: 24 }, { source: 'Phone', count: 16 }];
  new PieChart()
    .wrapper(d3.select('#fig1-wrapper')).container(d3.select('#fig1-container'))
    .data(rows).cKey('source').nKey('count')
    .innerRadius(0).displayLegend(false).tooltips(true)
    .init().render();
}
</script>
</html>
```

## Data requirements

Pass a nonempty array of objects with two or more fields per row. Set `cKey` to the label column and `nKey` to the slice size. Supply one row per unique label, with finite, nonnegative sizes and a positive total. The module passes the row order and values to D3's pie generator. It does not aggregate duplicate labels. Duplicate labels can share colour and legend identity.

Zero has no angular area. Numeric strings are coerced by D3. Empty, null, negative or nonnumeric values do not contribute a positive slice and can still leave labels or legend entries. Normalize values before drawing and handle empty, fully suppressed, or all-zero data in the figure. The module has no suppression token. An empty array is rejected by `data()` and breaks the setter chain.

## Configuration reference

### Data, geometry and styling

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `wrapper`, `container` | D3 selections | Wrapper required | Unset, appended SVG if omitted | Figure wrapper and SVG target. |
| `data` | Nonempty object array | Yes | Unset | Rows in intended slice order. |
| `cKey`, `nKey` | Nonempty strings | Yes | Unset | Label and size column names. |
| `width`, `height` | Nonnegative number | No | `720`, `480` | ViewBox dimensions. |
| `graphPosition` | `[x,y]` | No | Centre of configured viewBox | Pie centre set when the layers are created. |
| `radius` | Nonnegative number | No | `216` | Base radius in SVG units. The default is calculated when the instance is created and does not recalculate when width or height changes. |
| `innerRadius`, `outerRadius` | Nonnegative numbers | No | `0.4`, `0.8` | Multipliers of the base radius. Use zero for the inner radius of a pie, or use an inner multiplier smaller than the outer multiplier for a doughnut. |
| `colourSeries` | Nonempty CSS colour array | No | `['#4e79a7','#f28e2c','#e15759','#76b7b2','#37A86F','#edc949','#af7aa1','#ff9da7','#9c755f','#bab0ab']` | Ordinal slice colours by label in data order. |
| `hideSmallLabels`, `nudge` | Boolean | No | `false` | Hide labels for small slice angles or try to separate overlapping outside labels. |
| `decimalPlaces` | Nonnegative number | No | `0` | Precision for default labels, tooltips and table formatting. |
| `decimalType` | `'round'` or `'fixed'` | No | `'round'` | Select fixed decimal formatting for numeric table cells. Slice labels and default tooltips use `decimalPlaces` directly. |
| `labelFormat` | `(value, arcDatum) => string` | No | Built-in number formatter | Format the value used for labels and default tooltips. Read the original row from `arcDatum.data`. |
| `transitionDuration` | Milliseconds | No | `1000` | Timing for transitions that consult this setting. |

### Legends, tooltips and accessibility

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `displayLegend`, `htmlLegend` | Boolean, D3 list selection | No | `true`, unset | SVG legend visibility and optional independent HTML list host. |
| `htmlLegendHideSingle` | Boolean | No | `false` | Clear the HTML legend when there is at most one category. |
| `legendOrientation`, `legendPosition` | `'v'` or `'h'`, `[x,y]` | No | `'v'`, `[0,0]` | Legend arrangement and SVG position. |
| `legendRadius`, `legendTextOffset`, `legendCircleSpacing` | Numbers | No | `8`, `15`, `28` | SVG legend swatch radius, text offset and item spacing. |
| `interactive`, `hoverFade` | Boolean | No | `false` | Enable interactive legend selection or fade the other categories on hover. |
| `tooltips`, `tooltipFunction` | Boolean, `(arcDatum, colour) => HTML` | No | `false`, built-in | Enable tooltips and optionally supply trusted markup. `arcDatum.data` is the input row and `arcDatum.value` is the numeric value computed by the pie generator. |
| `figureAriaLabel`, `figureAriaDescription` | Strings | No | English or French defaults | Override the SVG name and keyboard instructions. |

### Text description table

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `table`, `isDataTable` | D3 host selection, boolean | No | Unset, `true` | Render a table using the mapped label and value columns. Optionally enhance it with jQuery DataTables. |
| `tableCaption`, `tableSummary`, `captionAbove` | String, string, boolean | No | Unset, localized summary, `false` | Table caption, disclosure label and caption position. |
| `tableHeaderFunction` | `(key) => string` | No | Column key | Format header text. |
| `tableCellFunction` | `(value, row, key) => result` | No | Built-in | Format cells with trusted HTML or text. Numeric output still passes through numeric formatting. |

## Lifecycle and advanced example

`init()` prepares layers, categories, colours and arc generators. `render()` draws the chart and binds keyboard and enabled interaction handlers. Both return the chart. `magic()` calls `init()` and chooses between `render()` and `update()` based on render state. The current `render()` leaves that state unchanged, so repeated `magic()` calls normally take the initial render branch. `update()` redraws layers from the initialized state and returns the chart, but provides no reliable data-refresh contract. Rebuild into a fresh host and use a new instance for changes to data or geometry.

For a period filter, replace the quickstart's `setupGraph` function with the following version. The doughnut configuration follows the [Consumer Product Safety summary](../../consumer-product-safety/surveillance-annual-summaries/main.js). The fresh-host refresh follows [InfoBuilder](../../infobuilder/renderer.js). Call `showPeriod` from the product filter handler.

```js
function setupGraph(PieChart) {
  const periods = {
    '2022': [{ source: 'Online', count: 24 }, { source: 'Phone', count: 16 }],
    '2023': [{ source: 'Online', count: 32 }, { source: 'Phone', count: 8 }],
  };
  const figure = d3.select('#figure1');
  const showPeriod = period => {
    const rows = periods[period];
    if (!Object.hasOwn(periods, period)) return;
    figure.select('#fig1-wrapper').remove();
    const wrapper = figure.append('div').attr('id', 'fig1-wrapper');
    const svg = wrapper.append('svg').attr('id', 'fig1-container');
    new PieChart().wrapper(wrapper).container(svg)
      .data(rows).cKey('source').nKey('count')
      .innerRadius(0.45).outerRadius(0.8).hideSmallLabels(true).nudge(true)
      .displayLegend(false).tooltips(true).init().render();
  };
  showPeriod('2022');
  return showPeriod;
}
```

## Limitations

Use a figure caption for the title. `graphTitle()`, `margins()`, `legendSpacingFromGraph()` and `nudgePadding()` store values without affecting the current layout. For placement use `graphPosition()`, `legendPosition()` and the radius controls. Label nudging attempts to separate overlapping labels. For dense slices, verify labels in the rendered figure and provide a text description. With a separate legend or table, clear or recreate the corresponding host when removing the chart.
