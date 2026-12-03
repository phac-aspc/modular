# LineGraph

Use `LineGraph` for trends across an ordered set of x-axis categories. It supports multiple series, symbols, uncertainty whiskers or bands, and a secondary right axis. It uses global D3 v7 and imports the bundled path interpolator from `/src/js/d3-interpolate-path-2.3.0/interpolatePath.js`. See [shared setup](currentState.md#set-up-a-figure) for figure conventions.

## Quickstart

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Line graph example</title>
<link rel="stylesheet" href="/src/css/modular/main.css">
<figure id="figure1">
  <figcaption>Results by year</figcaption>
  <div id="fig1-wrapper"><svg id="fig1-container"></svg></div>
</figure>
<script src="/src/js/d3.v7.min.js"></script>
<script>
(async () => {
  try {
    const { LineGraph } = await import('/src/js/modular/Updating/line_v1.1.js');
    setupGraph(LineGraph);
  } catch (error) {
    console.error('Could not initialize the line graph', error);
  }
})();

function setupGraph(LineGraph) {
  const rows = [{ year: '2022', value: 0 }, { year: '2023', value: 12 }];
  new LineGraph()
    .wrapper(d3.select('#fig1-wrapper')).container(d3.select('#fig1-container'))
    .data(rows).cKey('year').nKey('value')
    .displayPoints(true).tooltips(true).init().render();
}
</script>
</html>
```

## Data requirements

Supply long-form rows with a categorical field and a numeric field. When plotting multiple lines, include a consistent series field on each row. The default x-scale is a D3 point scale. Its domain follows first occurrence and categories are evenly spaced. Sort rows before rendering and supply one observation per x-value and series. Years and dates are category labels unless the caller explicitly supplies a different scale.

Zero is a valid measurement. The default line test uses coercive `isNaN`, so empty strings and null can act like zero. Missing fields and nonnumeric tokens interrupt the default line when a row exists for the category. A category with no row in a series does not itself break the path. Include an explicit placeholder row and use `defined(row => Number.isFinite(row.value))` to draw intentional breaks. The predicate controls the line and shaded area paths. For strict numeric domains, normalize input or set explicit bounds because domain calculation uses `Number()` independently of the predicate. Check point and whisker rendering separately from the line predicate.

Use two bound columns in the same units as the estimate. Shaded intervals require bounds that pass the module's numeric and nonempty checks and a defined estimate. Normalize missing bounds to a nonnumeric value such as `NaN`. Supply actual zero bounds as numeric zero. The no-data message is handled on updates. Start with valid rows and handle malformed input before calling the chart.

## Configuration reference

### Data and layout

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `wrapper`, `container` | D3 selections | Wrapper required | Unset, appended SVG if omitted | Figure wrapper and SVG. |
| `data` | Object array | Yes | Unset | Rows with x and numeric fields. |
| `cKey`, `nKey` | Nonempty strings | Yes | Unset | X category and plotted numeric measure. |
| `categoryKey` | Nonempty string | For multiple series | Unset | Series field. |
| `categorySort` | `(categories) => categories` | No | First occurrence | Reorder series for legends and styling. |
| `dataConstancyKey` | String | No | Unset | Use a stable field to identify series across updates. Use a value constant within each series and unique among series. |
| `selectedCategories_overwrite` | Array | No | Unset | Override selected series with raw category values. The update path consumes and clears the override. |
| `width`, `height` | Nonnegative number | No | `720`, `480` | SVG viewBox dimensions. |
| `margins` | `[top,right,bottom,left]` | No | `[60,60,100,100]` | Plot margins. Getter returns `{t,r,b,l}`. |

### Axes, scales and formatting

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `padding`, `axisPadding` | Number | No | D3 point padding, `0` | Set point-scale padding and an additional inset at the left and bottom of the plot. |
| `fixedMinValue`, `fixedMaxValue` | Number | No | Derived from data | Override the primary domain endpoints before optional nicening. Zero is accepted. Mapped uncertainty keys can affect the automatic domain when whiskers or shading are hidden. |
| `minMaxPadding` | Number or `[minFraction,maxFraction]` | No | `0` | Scalar expands both ends by a fraction of the data span. A pair subtracts a fraction of the minimum and adds a fraction of the maximum. Applied before fixed endpoints. |
| `reverseNAxis`, `nAxisNice` | Boolean | No | `false` | Reverse the primary numeric domain or extend it to round values. |
| `secondaryNDomain` | `[min,max]` | No | Unset | Draw a right-side axis with its own linear domain. Line marks use the primary scale. |
| `graphTitle`, `cAxisTitle`, `nAxisTitle`, `secondaryNTitle` | Strings | No | Unset | SVG titles. Use a figure caption for the graph title in new products. |
| `cAxisTitleSpacing`, `nAxisTitleSpacing`, `secondaryNTitleSpacing` | Number | No | `50`, `60`, `60` | Offsets for the bottom, left and secondary titles. |
| `cAxisTickSkip`, `nAxisTickNumber` | Number | No | `0`, D3 default | A positive categorical skip keeps every nth tick starting at index 0. Numeric tick count is a hint. |
| `cTickSizeOuter`, `nTickSizeOuter`, `cTickSizeInner`, `nTickSizeInner` | Number | No | D3 defaults | Override tick lengths. Numeric inner size takes precedence over gridline length. |
| `cTickFormat`, `nTickFormat` | D3 tick formatter | No | D3 defaults | Format bottom and left axis ticks. |
| `gridlines` | Boolean | No | `false` | Draw gridlines from primary numeric ticks. |
| `fitTickText`, `fitTickText_min` | Boolean, number | No | `false`, `0` | Fit categorical tick text down to the configured minimum. |
| `splitPattern` | RegExp | No | `/(\s+)/` | Split text for wrapping. |
| `decimalPlaces`, `decimalType` | Nonnegative number, `'round'` or `'fixed'` | No | `1`, `'round'` | Precision for default value formatting. Decimal type selects fixed precision for the default table value formatter. |
| `labelFormat` | `(value, row) => string` | No | Built-in number formatter | Format the estimate in tooltips. |

### Series and uncertainty

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `lineWidth` | Nonnegative number | No | `4` | Line stroke width. |
| `curve` | D3 curve factory | No | Linear | Curve passed to the line generator. |
| `defined` | `(row) => boolean` | No | Coercive numeric test | Decide whether a row contributes to the line or splits the path. Shaded areas also test the estimate and bounds. |
| `hideLines`, `displayPoints` | Boolean | No | `false` | Hide line paths or show point symbols. |
| `colourSeries` | Nonempty CSS colour array | No | [24-colour palette](currentState.md#default-bar-and-line-palette) | Ordinal colours in derived series order. |
| `lineTypeSeries`, `pointTypeSeries` | Arrays | No | Solid, circle | Style each series by index. Supply one point type per series when overriding the defaults. Line types are `solid`, `dashed`, `dotted` and `none`. Symbols are `circle`, `square`, `diamond` and `triangle`. |
| `pointSize` | Nonnegative number | No | `100` | D3 symbol area in square SVG units. |
| `pointFillFunction`, `pointStrokeFunction` | `(row, colour) => CSS colour` | No | Built-in styling | Override point fill and stroke. |
| `lowerUncertainty`, `upperUncertainty` | Nonempty column names | With uncertainty | Unset | Bound fields. Set both before enabling display. |
| `displayUncertainties`, `matchUncertaintyColours` | Boolean | No | `false` | Draw uncertainty and optionally use series colours for uncertainty marks. |
| `uncertaintyType`, `uncertaintyWidth` | `'whisker'` or `'shaded'`, number | No | `'whisker'`, `8` | Draw endpoint whiskers or a band. Width applies to whisker caps. |

### Legends, tooltips and accessible output

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `displayLegend`, `htmlLegend` | Boolean, D3 list selection | No | `true`, unset | SVG legend visibility and optional independent HTML host. |
| `htmlLegendHideSingle` | Boolean | No | `false` | Hide an HTML legend with one series. |
| `legendOrientation`, `legendPosition` | `'v'` or `'h'`, `[x,y]` | No | `'v'`, `[550,100]` | SVG legend arrangement and position. |
| `legendSpacing`, `legendLineLength`, `legendTextWrapWidth` | `[x,y]`, number, number | No | `[15,22]`, `50`, unset | Horizontal space from symbol to label, spacing between items, legend sample length and optional text wrap width. |
| `interactive`, `hoverFade` | Boolean | No | `false` | Enable series interactions or fade other series on hover. |
| `legendInteractionType` | `'toggle'` or `'isolate'` | No | `'toggle'` | Select the interactive legend action. |
| `tooltips`, `tooltipShared` | Boolean | No | `false` | Enable individual point and uncertainty tooltips, or use the shared x-category tooltip path. The shared path takes precedence and is enabled by its own flag. |
| `tooltipFunction` | `(row, colour) => HTML` | No | Built-in individual tooltip | Render trusted HTML on the individual tooltip path. Use `labelFormat` to format estimates in the shared tooltip. |
| `figureAriaLabel`, `figureAriaDescription`, `noDataAvailable` | Strings | No | English or French defaults | Override SVG naming, keyboard instructions and the empty-update message. |
| `transitionDuration` | Milliseconds | No | `1000` | Duration for transitions that consult this setting. |

### Text description table

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `table`, `isDataTable` | D3 host selection, boolean | No | Unset, `true` | Generate a table and optionally enhance it with jQuery DataTables. |
| `tableCaption`, `tableSummary`, `captionAbove` | String, string, boolean | No | Unset, localized summary, `false` | Caption HTML, disclosure label and caption position. |
| `tableData`, `tableColumns` | Object array, string array | No | Chart rows, mapped fields | Override table rows and columns. Default columns include the mapped series and enabled uncertainty fields. |
| `tableOrder` | DataTables order | No | `[0,'asc']` | Initial plugin sort. |
| `tableHeaderFunction` | `(key) => string` | No | Column key | Format header text. |
| `tableCellFunction` | `(value, row, key) => HTML` | No | Built-in | Format displayed cell content. |
| `tableRowFunction` | `(tr, row) => void` | No | Unset | Customize a generated row through its D3 selection. |
| `tableDataSortFunction` | `(value, row, key, td) => sortValue` | No | Parsed numeric value where available | Set a raw sort value. `td` is a D3 selection. |

## Lifecycle and advanced examples

`init()` sets up the container, scales and axes. `render()` draws the figure and `update()` refreshes it. `magic()` calls `init()` and dispatches according to render state. All return the chart. Use the boolean `hasRendered()` to choose between initial render and update after manual scale setup. Use `cScale()` and `nScale()` after initialization to inspect or customize scales. When replacing a scale instance or applying tick-dependent domain changes, call `initAxes()` to bind the axes to those scales before rendering. `clear()` removes SVG children. It leaves the instance's render state and the surrounding hosts in place. Replace the figure host and instance for structural changes or cleanup.

### Filtered series with a gap and a shaded interval

Replace the quickstart's `setupGraph` with this version. The row predicate and series identity follow [Indigenous Tobacco Surveillance](../../tobacco-surveillance-indigenous/main.js). Pass a series name to `showSeries` from a filter, or call it without an argument to show all series.

```js
function setupGraph(LineGraph) {
  const rows = [
    { year: '2022', series: 'North', value: 8, low: 6, high: 10 },
    { year: '2023', series: 'North', value: NaN, low: NaN, high: NaN },
    { year: '2024', series: 'North', value: 12, low: 10, high: 14 },
    { year: '2022', series: 'South', value: 5, low: 4, high: 6 },
    { year: '2023', series: 'South', value: 6, low: 4, high: 8 },
    { year: '2024', series: 'South', value: 7, low: 5, high: 9 },
  ];
  const line = new LineGraph()
    .wrapper(d3.select('#fig1-wrapper')).container(d3.select('#fig1-container'))
    .cKey('year').nKey('value').categoryKey('series').dataConstancyKey('series')
    .defined(row => Number.isFinite(row.value)).displayPoints(true)
    .lowerUncertainty('low').upperUncertainty('high')
    .uncertaintyType('shaded').displayUncertainties(true)
    .fixedMinValue(0).fixedMaxValue(14).tooltipShared(true);
  const showSeries = series => line
    .data(series ? rows.filter(row => row.series === series) : rows)
    .colourSeries(series === 'South' ? ['#f28e2c'] : ['#4e79a7', '#f28e2c'])
    .magic();
  showSeries();
  return showSeries;
}
```

### Overlay a line on bars

Use the quickstart markup. In its async loader also dynamically import `BarGraph` from `/src/js/modular/Updating/bar_v1.1.js` and call `setupOverlay(BarGraph, LineGraph)`. This example sets a separate right axis for the line and aligns line marks to the centre of the bars.

```js
function setupOverlay(BarGraph, LineGraph) {
  const rows = [{ year: '2022', count: 12, rate: 4 }, { year: '2023', count: 18, rate: 7 }];
  const wrapper = d3.select('#fig1-wrapper');
  const svg = d3.select('#fig1-container');
  const bar = new BarGraph().wrapper(wrapper).container(svg)
    .data(rows).cSeries(['year']).nKey('count').grouped(true).vertical(true)
    .fixedMaxValue(20).colourSeries(['#4e79a7']).init().render();

  const line = new LineGraph().wrapper(wrapper).container(svg)
    .data(rows).cKey('year').nKey('rate').fixedMinValue(0).fixedMaxValue(10)
    .secondaryNDomain([0, 10]).displayLegend(false).displayPoints(true)
    .colourSeries(['#e15759']).init();
  const band = bar.cScales()[0];
  line.cScale(band).initAxes();
  line.render();
  line.lineGroup().attr('transform', 'translate(' + band.bandwidth() / 2 + ',0)');
  line.axesGroup().selectAll('.c, .n').remove();
  svg.attr('aria-label', 'Counts and rates by year');
}
```

## Limitations

The generated x-axis represents category order and equal spacing. With no `categoryKey`, point labels can include the literal word `undefined`. If points need a series label, provide a constant, descriptive series field. Use explicit missing rows for gaps and check their behavior in the tooltip and table paths. The secondary axis adds a scale and labels. For data defined on two axes, align domains deliberately or use separate chart instances as above. A fresh host is appropriate when switching layouts or removing existing interactive layers. When two charts share one SVG, the line render replaces the bar keyboard handler on that SVG. Provide a combined caption and a text description for production overlays.
