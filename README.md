# Modular

Modular is a browser JavaScript library for Health Infobase visualizations. It provides D3-based bar graphs, line graphs, choropleth maps, and pie or doughnut charts. The modules use ES imports and can be served directly over HTTP without a build step.

## Choose a chart

| Chart | Recommended module under `src/js/modular/` | Typical input | API guide |
| --- | --- | --- | --- |
| Bar | `Updating/bar_v1.1.js` exports `BarGraph` | Long-form rows with category fields and a numeric measure | [Bar graphs](src/js/modular/Documentation/barDoc.md) |
| Line | `Updating/line_v1.1.js` exports `LineGraph` | Ordered observations with an x-axis category, a numeric measure, and an optional series field | [Line graphs](src/js/modular/Documentation/lineDoc.md) |
| Map | `Updating/map_v1.1.js` exports `Map` | Polygon or multipolygon GeoJSON and values keyed by region ID | [Maps](src/js/modular/Documentation/mapDoc.md) |
| Pie or doughnut | `Updating/pie.js` exports `PieChart` | One row per label with a finite, nonnegative value and a positive total | [Pie charts](src/js/modular/Documentation/pieDoc.md) |

Existing integrations may import older versions with different setters and data shapes. Check the import path before applying examples from the current API guides. [Version and compatibility guide](src/js/modular/Documentation/currentState.md)

## Set up the host page

1. Serve the modules under `/src/js/modular/` and load D3 v7 as a classic script so it exposes the global `d3` before charts are constructed.
2. Include the host project's chart stylesheet, typically `/src/css/modular/main.css`. The D3 bundle and this stylesheet are supplied by the host project.
3. Add a figure caption, a wrapper element, and an SVG. Give each chart and any separate legend or table host unique IDs. Set the document's `lang` to `en` or `fr` for the corresponding built-in labels, and translate your own captions and data labels.

LineGraph also needs an ES module exporting `interpolatePath` at `/src/js/d3-interpolate-path-2.3.0/interpolatePath.js`. For the Canadian map quickstart, provide the projected geography, TopoJSON client for conversion, and the Polylabel and `d3.scan` helpers used for multipart regions. See the [line guide](src/js/modular/Documentation/lineDoc.md) and [map guide](src/js/modular/Documentation/mapDoc.md) for the expected paths and inputs.

## Quickstart

Save this page as `example.html` at the site root. With D3 v7 available at `/src/js/d3.v7.min.js`, it draws two vertical bars from inline data. The stylesheet is optional for this minimal example.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Modular bar graph example</title>
</head>
<body>
  <figure>
    <figcaption>Reports by region</figcaption>
    <div id="reports"><svg id="reports-chart"></svg></div>
  </figure>

  <script src="/src/js/d3.v7.min.js"></script>
  <script type="module">
    import { BarGraph } from '/src/js/modular/Updating/bar_v1.1.js';

    const rows = [
      { region: 'North', reports: 12 },
      { region: 'South', reports: 8 },
    ];

    new BarGraph()
      .wrapper(d3.select('#reports'))
      .container(d3.select('#reports-chart'))
      .data(rows)
      .cSeries(['region'])
      .nKey('reports')
      .grouped(true)
      .vertical(true)
      .colourSeries(['#4e79a7'])
      .init()
      .render();
  </script>
</body>
</html>
```

Use `init().render()` for the first draw. For filter changes, bar and line graphs support `data(rows).magic()` when their scales can be recomputed. Use `updateValues(values)` for a map whose geography stays the same. For a pie chart, render changed data with a new instance and a fresh chart host.

Bar, line, and pie charts can generate a data table in a separate host element. Use `isDataTable(false)` for a plain table, or load jQuery, DataTables, and the matching DataTables stylesheet when enabling the enhanced table. Maps have no built-in data table. [Shared figure setup](src/js/modular/Documentation/currentState.md#set-up-a-figure)

## Develop locally

From the repository root, start a static server with Python 3.

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Open `http://127.0.0.1:3000/example.html` if you created the quickstart page. The [existing demo page](src/js/modular/testing/index.html) is served at `/src/js/modular/testing/index.html`. It exercises older chart variants and uses additional host assets referenced in the HTML, including GCWeb styles and JavaScript libraries. Supply those assets before using the demo to check rendering. Sample CSV and geography files are in [the demo data directory](src/js/modular/testing/data/).

When checking a chart, verify that the SVG renders with the expected labels and values, then exercise any legends, tooltips, filters, or data tables used by the host page. If the chart is blank, check the browser console and network panel for missing assets or failed imports, then verify the wrapper selector and the field names used by the chart.
