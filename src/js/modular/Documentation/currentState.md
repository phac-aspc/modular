# Health Infobase graph modules

## Choose a module

| Visualization | Module under `/src/js/modular/Updating/` | Reference |
|---|---|---|
| Categories, grouped bars, stacks or proportional stacks | `bar_v1.1.js` · `BarGraph` | [Bar graphs](barDoc.md) |
| Trends across ordered categories | `line_v1.1.js` · `LineGraph` | [Line graphs](lineDoc.md) |
| Values by region on a Canadian choropleth | `map_v1.1.js` · `Map` | [Maps](mapDoc.md) |
| One series of parts of a whole | `pie.js` · `PieChart` | [Pie charts](pieDoc.md) |

## Set up a figure

Serve the site from the repository root so the examples can resolve `/src/`. Load `/src/js/d3.v7.min.js` before constructing a chart, and include `/src/css/modular/main.css` for the module styles. Each quickstart shows the dynamic import inside an async IIFE and includes its own data or data path.

Use a `<figure>` with a `<figcaption>`, an identified wrapper `<div>`, and an `<svg>` inside the wrapper. Pass D3 selections to `wrapper()` and `container()`. For multiple figures, give each wrapper, SVG, legend, and text description host unique IDs. The modules size their SVGs from a viewBox and set the SVG width to 100%. Set chart dimensions and margins in SVG units. For controls such as filters, associate each label with its input and use `wb-inv` or `wb-invisible` when the label should be visually hidden.

Valid configuration setters generally return the instance. Calling a setter with no argument generally returns its current value, which may still be undefined before initialization. Some setters log validation failures and return undefined. The option tables use **Unset** for values with no initial setting. Where a getter is used to access a D3 scale or selection, call it after the stage that creates that object.

### Language, text descriptions and legends

- Set the document `lang` to `en` or `fr` before construction. The modules check `lang === 'fr'` for localized defaults in parts of their interfaces. Provide translated data labels, captions, custom formatter output, tooltips, filter options and ARIA text for each product language. Map's default figure ARIA text is English.
- For charts with `table()`, pass a separate text-description host such as `#fig1-textDescContainer`. The chart generates a disclosure with a table. `isDataTable(true)` is the default and invokes jQuery DataTables when a table is rendered. Load jQuery before DataTables and include the product's DataTables styles, or use `isDataTable(false)` for a plain table. Map has no chart-generated table.
- Bar, line and pie accept a separate `<ul>` as the `htmlLegend()` host. Set `displayLegend(false)` to hide the SVG legend when using that host. Use `displayLegend(true)` for an SVG legend. The map legend is drawn in the SVG. Reuse a single palette and a consistent series order when categories recur across related figures.
- Headers, cells, captions and tooltips vary in how they handle markup. Pass trusted markup to hooks that accept HTML. Escape values interpolated into such markup.

### Default bar and line palette

BarGraph and LineGraph start with this same `colourSeries()` array. PieChart and Map have separate defaults.

```js
[
  '#4e79a7', '#f28e2c', '#e15759', '#76b7b2', '#37A86F',
  '#edc949', '#af7aa1', '#ff9da7', '#9c755f', '#bab0ab',
  '#6b9ac4', '#d84b2a', '#8c8c8c', '#69cc58', '#e279a3',
  '#665191', '#f7b6d2', '#dbdb8d', '#bcbd22', '#17becf',
  '#9467bd', '#69312d', '#e377c2', '#c49c94'
]
```

### Rendering and refresh

For bar and line, set up the figure and data, call `init()`, make any per-render scale changes, and call `render()`. Use `data(rows).magic()` for in-place filter updates when scales can be recomputed. For a map with stable geography, use `updateValues(values)` after the first render. For a pie, use a fresh instance and chart host for data changes. Consult each module's lifecycle for structural changes and cleanup.

The [Bulk HTML guide](../bulk-from-html/bulk.md) explains declarative figure attributes. The [InfoBuilder guide](../../../../infobuilder/docs/graph-modules.md) covers its schema, renderer, and exports. Those integrations apply their own defaults and data preparation.

## Older modules and existing callers

| Location under `src/js/` | Status and compatibility |
|---|---|
| `modular/bar.js` | Older wide-row BarGraph. Its series configuration differs from the current long-row `cSeries` and `nKey` roles. Existing caller examples include the perinatal trends tool and the legacy bar test. See [historical bar guide](barDoc%20-%20old.md). |
| `modular/line.js` | Older LineGraph, still imported by tools such as CCDT, perinatal trends and Consumer Product Safety. Its own source governs the options for these callers. |
| `modular/map.js` and `modular/pie.js` | Older Map and PieChart. Perinatal trends uses the old Map, and the modular pie test uses the old PieChart. |
| `modular/Updating/bar.js` | Earlier Updating BarGraph with a long-row API. Existing consumers include tobacco sales and transfusion surveillance. Check that version before applying v1.1 options to those products. |
| `modular/Updating/line.js` | Earlier LineGraph with nested categorical series, exercised by the modular line test. The recommended LineGraph uses a single `cKey`. |
| `modular/Updating/line-chunked.js` | Alternate LineGraph using a separate line-chunking import. References in the youth mental health and tobacco surveillance entries are commented out. |
| `modular/chart.js` | Chart scaffold with empty lifecycle methods. The four recommended classes are standalone classes. |
| `modular/archive/` and `modular-archive/` | Historical variants and snapshot copies, including their own tests and documentation. |
