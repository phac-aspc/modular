# BarGraph

Use `BarGraph` for horizontal or vertical comparisons, with single, grouped, stacked or proportional stacked bars and one or more levels of categorical axes. It uses global D3 v7. See [shared setup](./currentState.md#set-up-a-figure) for styles, language and optional table dependencies.

## Quickstart

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Bar graph example</title>
<link rel="stylesheet" href="/src/css/modular/main.css">
<figure id="figure1">
  <figcaption>Results by region</figcaption>
  <div id="fig1-wrapper"><svg id="fig1-container"></svg></div>
</figure>
<script src="/src/js/d3.v7.min.js"></script>
<script>
(async () => {
  try {
    const { BarGraph } = await import('/src/js/modular/Updating/bar_v1.1.js');
    setupGraph(BarGraph);
  } catch (error) {
    console.error('Could not initialize the bar graph', error);
  }
})();

function setupGraph(BarGraph) {
  const rows = [{ region: 'North', value: 12 }, { region: 'South', value: 0 }];
  new BarGraph()
    .wrapper(d3.select('#fig1-wrapper'))
    .container(d3.select('#fig1-container'))
    .data(rows).cSeries(['region']).nKey('value')
    .grouped(true).vertical(true).colourSeries(['#4e79a7'])
    .init().render();
}
</script>
</html>
```

## Data requirements

Supply long-form rows with at least two fields per row. Each row maps one measurement to a combination of the `cSeries` fields and, optionally, a `categoryKey`. Put the outer grouping field first in `cSeries`. For a stack, supply one row per combination of the axis fields and series. The stack writes repeated series values into the same property, so aggregate duplicates before setting data. Include explicit zeroes for known zero components in proportional stacks. A missing component can make the proportional denominator invalid, while a complete stack with a zero total receives zero proportions.

Use finite numeric measurements. Numeric strings are coerced in several geometry paths, and empty strings and null can be treated as zero. Nonnumeric values can produce zero-length marks or non-finite stack values, depending on mode. There is no universal suppression token. For suppressed estimates, preserve the display token separately and decide what to include in the plotted rows and table. The no-data message is handled on the update path for an empty array. Start with valid rows, and handle malformed input before calling the chart.

## Configuration reference

### Data, layout and scales

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `wrapper` | D3 selection | Yes | Unset | Figure wrapper. |
| `container` | D3 SVG selection | No | Appended SVG | SVG target. When omitted the SVG ID is derived from the wrapper ID. |
| `data` | Object array | Yes | Unset | Long-form rows. |
| `cSeries` | Nonempty string array | Yes | Unset | Categorical fields in outer-to-inner order. |
| `nKey` | Nonempty string | Yes | Unset | Measurement field. |
| `categoryKey` | Nonempty string | For multiple series | Unset | Series field within each axis group. |
| `categorySort` | `(categories) => categories` | No | First occurrence | Reorders the derived series array before scales and legends are built. |
| `vertical`, `grouped` | Boolean | No | `false` | Switch to vertical bars or draw side by side. With `grouped(false)` the module stacks the series. |
| `proportional` | Boolean | No | `false` | Normalize a stack to 0–100. Applies to stacked bars. |
| `log` | Boolean | No | `false` | Use a log scale for grouped bars with a domain starting at 1. Use positive values. |
| `width`, `height` | Nonnegative number | No | `720`, `480` | SVG viewBox dimensions. |
| `margins` | `[top, right, bottom, left]` | No | `[60, 60, 100, 100]` | Plot margins. Getter returns `{t,r,b,l}`. |
| `defaultPadding`, `subPadding` | Number | No | `0.25`, inherits default | D3 band padding for categorical levels and for bars within a group. |
| `cPaddingSeries` | Number array | No | Unset | Per-level categorical padding, in `cSeries` order. Supply a value for every level when overriding. |
| `minBarSize` | Nonnegative number | No | `0.1` | Minimum size used by bar geometry. |
| `fixedMaxValue`, `maxPadding` | Number | No | Unset, `0` | Truthy fixed maximum overrides the calculated maximum. Padding increases the calculated maximum by a fraction of itself. Proportional stacks use 100 and `nAxisNice` can extend the resulting domain. |
| `nAxisNice`, `gridlines`, `wholeNumberTicks` | Boolean | No | `false` | Nice the numeric domain, draw gridlines from numeric ticks, or limit ticks to whole numbers. |

### Axes, labels and series styling

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `graphTitle`, `cAxisTitle`, `nAxisTitle` | String | No | Unset | SVG chart and axis titles. Use a figure caption for the chart title in new examples. |
| `cAxisTitleSpacing`, `nAxisTitleSpacing` | Number | No | `50`, `60` | Axis title offsets. |
| `cAxisInitialHeight`, `cAxisDrop` | Number | No | `0` | Space for the first and subsequent categorical axis levels. |
| `cAxisTickSkip`, `nAxisTickNumber` | Number | No | `0`, D3 default | A positive categorical skip keeps every nth tick starting at index 0. The numeric count is a D3 tick hint. |
| `cTickSizeInner`, `cTickSizeOuter`, `nTickSizeInner`, `nTickSizeOuter` | Number | No | D3 defaults | Override tick lengths. A numeric inner size overrides the gridline length. |
| `cTickFormat`, `nTickFormat` | D3 tick formatter | No | D3 defaults | Format axis ticks. Numeric formatter takes precedence over percent tick formatting. |
| `fitTickText`, `fitTickText_min` | Boolean, number | No | `false`, `0` | Fit categorical tick text, with a configurable minimum size. |
| `splitPattern` | RegExp | No | `/(\s+)/` | Split text for wrapping. |
| `percent`, `decimalPlaces` | Boolean, nonnegative number | No | `false`, `0` | Append a percent sign where applicable and round default bar values. `percent(true)` leaves input magnitudes unchanged. |
| `barLabels`, `alwaysDisplayBarLabels`, `displayStackedSums` | Boolean | No | `false` | Draw value labels, bypass fit checks for labels, or draw stack totals. |
| `labelSize`, `labelPosition` | Number, string | No | Unset | Override font size and placement. Positions are `top`, `middle`, `bottom` and `top-inside`. |
| `labelFormat` | `(value, datum) => string` | No | Built-in rounding and suffix | Customize displayed values. Grouped marks use row data. Stack marks use a derived D3 stack datum. |
| `displayLabelFunction` | `(label, fits) => boolean` | No | Built-in fit test | Decide whether a bar label is shown. |
| `colourSeries` | Nonempty CSS colour array | No | [24-colour palette](currentState.md#default-bar-and-line-palette) | Colours by series, or by innermost axis category when no series key is mapped. With no series key, a single colour applies to all axis categories. |
| `noCategoryColourScale` | `(category) => colour` | No | Unset | Override the colour lookup when no series key is mapped. |
| `rectFillFunction` | `(datum, colour) => CSS fill` | No | Unset | Override calculated bar fill. Check the bound datum shape for the configured layout. |
| `textures`, `textureTypeSeries` | Boolean, nonempty string array | With textures | Off, unset | Load `/src/js/textures.js`, enable textures, and give a pattern sequence by series. Choices are `solid`, `grid`, `dots` and `diagonal`. Use a fresh host for structural pattern changes. |

### Uncertainty and reference marks

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `lowerUncertainty`, `upperUncertainty` | Nonempty column names | With uncertainty | Unset | Lower and upper endpoints in the same units as the estimate. Set both before enabling uncertainty. |
| `displayUncertainties` | Boolean | No | `false` | Draw uncertainty whiskers on supported bar layouts. The grouped-bar example below uses numeric bounds. |
| `uncertaintyWidth` | Nonnegative number or 0?100% string | No | `8` | Whisker cap width in SVG units or as a fraction of the bar width. Initialization converts a percentage such as `'50%'` to a number in place. |
| `lod` | Nonempty column name | No | Unset | Optional limit-of-detection mark on grouped bars, when the measurement and limit are numeric. |
| `averageLines` | Number array | No | Unset | Draw reference lines at the supplied numeric values. The caller computes the statistics. |
| `averageLinesColours`, `averageLinesType`, `averageLinesLegendText` | Arrays | No | `['black','red','orange']`, `['solid','dashed','dashed']`, unset | Style and label reference lines by index. Line types include `solid`, `dashed` and `dotted`. Labels fall back to the reference values. |

### Legends, interaction and accessible output

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `displayLegend`, `htmlLegend` | Boolean, D3 list selection | No | `false`, unset | SVG legend visibility and a separate HTML legend host. Supply a series key for category legends. |
| `htmlLegendHideSingle`, `hideLegendText`, `legendReverse` | Boolean | No | `false` | Hide a one-item HTML legend, suppress SVG legend text, or reverse legend presentation. |
| `legendOrientation`, `legendPosition` | `'v'` or `'h'`, `[x,y]` | No | `'v'`, calculated | Configure SVG legend layout and position. |
| `legendRadius`, `legendTextOffset` | Number | No | `8`, `15` | SVG swatch radius and label offset. |
| `legendCircleSpacing`, `legendSecondaryCircleSpacing`, `legendSpacingFromGraph` | Number | No | `28`, `28`, `20` | Primary spacing, wrapped-row spacing and plot offset. |
| `legendItemWrapCounter`, `detectLegendSpacing` | Number, boolean | No | Unset, `false` | Configure SVG legend wrapping after a number of items, or enable measured spacing. |
| `interactive`, `interactiveFixedAxis` | Boolean | No | `false` | Enable interactive features and retain the numeric axis domain during legend interactions. |
| `legendInteractionType` | `'toggle'` or `'isolate'` | No | `'toggle'` | Hide/show a series or isolate one on the interactive legend. |
| `legendHoverFade`, `barHoverFade` | Boolean | No | `false` | Fade other marks on legend or bar hover, respectively. |
| `tooltips`, `tooltipFunction` | Boolean, `(datum, colour) => HTML` | No | `false`, built-in | Enable tooltips and optionally supply trusted markup. Grouped callbacks receive a row, and stacked tooltips receive the stack datum for the active segment. |
| `callbackClick`, `callbackHover`, `callbackLegendClick`, `callbackLegendHover` | `(datum) => void` | No | Unset | Called by bar and legend handlers with `interactive(true)`. The datum comes from the corresponding rendered element. |
| `figureAriaLabel`, `figureAriaDescription`, `noDataAvailable` | Strings | No | English or French defaults | Override SVG naming, keyboard instructions or the empty-update message. |
| `addCustomGroup` | Boolean | No | `false` | Create an SVG overlay on initial render. Use the `customGroup()` selection for caller-supplied annotations. |
| `transitionDuration` | Milliseconds | No | `1000` | Duration for transitions that consult this setting. |

### Text description table

| Option | Type | Required | Default | Description |
|---|---|---|---|---|
| `table`, `isDataTable` | D3 host selection, boolean | No | Unset, `true` | Generate a table and optionally enhance it with jQuery DataTables. |
| `tableCaption`, `tableSummary`, `captionAbove` | String, string, boolean | No | Unset, localized summary, `false` | Table caption, disclosure label and caption position. |
| `tableColumns`, `tableDataOverwrite` | String array, object array | No | Mapped fields, chart rows | Override the columns and rows. Defaults include uncertainty fields when enabled. |
| `tableOrder` | DataTables order | No | `[0,'asc']` | Initial plugin sort. |
| `tableHeaderFunction` | `(key) => HTML` | No | Column key | Format column headers. |
| `tableCellFunction`, `tableDataSortFunction` | `(value, row, key, td) => result` | No | Built-in cell and sort formatting | Set displayed HTML or sort value. `td` is a D3 selection. `tableDataSort` is an alias of the sort callback setter. |

## Lifecycle and advanced examples

`init()` builds scales and axes from the current input. `render()` draws the initial chart, `update()` refreshes rendered marks and `magic()` initializes then dispatches to either method based on render state. All return the chart. `clear()` removes SVG children and the wrapper's first tooltip. It leaves render state and external legend and table hosts in place.

`hasRendered()` reports whether the initial draw ran. Read it after `init()` when configuring scales explicitly before choosing `render()` or `update()`. Use `nScale()` and `cScales()` after initialization to access the D3 numeric scale and categorical band scales. Set a numeric domain after `init()` when you need an exact override. For a dual-axis overlay, first render a vertical bar chart, initialize the line with matching dimensions and categorical values, and then use `line.cScale(bar.cScales()[0])` before rendering the line. Match line points to band centres and remove the duplicate categorical axis. See the [line overlay example](lineDoc.md#overlay-a-line-on-bars).

### Grouped bars with uncertainty and filters

Use this in place of the quickstart's `setupGraph` function. The sample uses style and update patterns from [Indigenous Tobacco Surveillance](../../tobacco-surveillance-indigenous/main.js). Pass the selected region to `showRegion` from the product filter change handler.

```js
function setupGraph(BarGraph) {
  const rows = [
    { region: 'North', group: 'A', value: 12, low: 10, high: 14 },
    { region: 'North', group: 'B', value: 16, low: 13, high: 19 },
    { region: 'South', group: 'A', value: 9, low: 7, high: 11 },
    { region: 'South', group: 'B', value: 11, low: 8, high: 14 },
  ];
  const bar = new BarGraph()
    .wrapper(d3.select('#fig1-wrapper')).container(d3.select('#fig1-container'))
    .cSeries(['region']).nKey('value').categoryKey('group')
    .grouped(true).vertical(true).fixedMaxValue(20)
    .lowerUncertainty('low').upperUncertainty('high').displayUncertainties(true)
    .uncertaintyWidth('50%').tooltips(true).barLabels(true).displayLegend(true);

  const showRegion = region => {
    const visible = region ? rows.filter(row => row.region === region) : rows;
    bar.uncertaintyWidth('50%').data(visible).magic();
  };
  showRegion();
  return showRegion;
}
```

## Limitations

Keep the figure structure stable for in-place updates. For orientation or layout switches, removing feature layers, or complete cleanup, replace the chart host and create a fresh instance. `loadAnimation`, `specificTooltip` and `decimalType` retain setter values without controlling current rendering. `tooltipSeries` is read during tooltip setup, but the resulting list does not select fields in the active tooltip renderer. `fixedMinValue` is stored during scale setup, while the standard generated domains still start at 0 or 1. `barWidth` is recomputed during initialization from the applicable band scale.
