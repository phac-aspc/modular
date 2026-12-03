## BarGraph Class

The aim of this class is to quickly create 
reusable bar graphs. Your job is to just send 
in the right data and style the graph with built in parameters or custom CSS.

### Quickstart

First, create an `index.html` file and `main.js` 
file. For this example, they are made in the same directory. 
- For the HTML file, ensure 
  you have a div whose only child is an SVG element.
- Also **ensure that you load the `d3.js` v7 library 
  and `main.js` as a module** (in that order).
- `main.js` represents YOUR js file that you wish to use the modules in.
- Example:

```
(index.html)
--------------------
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Bar chart</title>
    <link href="/src/css/modular/main.css" rel="stylesheet" type="text/css">
</head>
<body>
<body>
  <figure>
    <figcaption class="h3">Figure title</figcaption>
    <div id='wrapper1'>
      <svg id='bar1'></svg>
    </div>
  </figure>
</body>

<script src="https://d3js.org/d3.v7.min.js"></script>
<script src="/src/js/functions/localization.js"></script>
<script src='./main.js' type='module'></script>

</html>
```

Next, import `BarGraph` from `bar.js` in `main.js`. 
Can use this code as an example in `main.js` to 
set the basics for the graph.

```
(main.js)
---------------------
import { BarGraph } from "/src/js/modular/Updating/bar.js";

```

Now, add some more code to `main.js` to load the data you want.

**Example data format**
```
YEAR,VALUE,PT
2017,472.539,AB
2018,451.605,AB
2019,408.184,AB
2020,337.221,AB
2021,331.267,AB
2022,347.431,AB
2017,604.893,BC
2018,576.586,BC
2019,501.259,BC
2020,411.774,BC
2021,405.486,BC
2022,426.259,BC
2017,931.953,MB
2018,957.686,MB
2019,725.151,MB
2020,725.319,MB
2021,534.909,MB
2022,606.586,MB
```


Read in your data. This is one example of how to do it,
which lets you read in multiple csv and json files at once.

```
(main.js)
---------------------
// Load data, datafiles can contain multiple
let dataFiles = [
    '/src/data/yourProject/YOURDATAHERE.csv', // 0
]
let promises = [];
dataFiles.forEach(function(url) {
    if (url.match(/.*\.csv$/gm)) {
        promises.push(d3.csv(url))
    }
    else if (url.match(/.*\.json$/gm)) {
        promises.push(d3.json(url))
    }
});
Promise.all(promises).then(function(values) {
    console.log('myData', values) // values is an array of the data you loaded in.
    
    // Data is done being read in. Let's give it to a function to build it.
    buildBarchart(values[0])
})
```

Time to make a barchart! We'll set this up in it's own function that we referenced earlier.

```
(main.js)
---------------------
function buildBarchart(data){
  
    // Setup, table not required. Margins 
    const Bar = new BarGraph();
    Bar
      .wrapper(d3.select('div#wrapper1'))
      .container(d3.select('svg#bar1'))
      .table(d3.select('div#wrapper1'))
      .margins([60, 60, 100, 100])
    
    //set data and keys within it
      .data(data)
    //Categorical series, column(s) in data that contains the independant variables (xAxis when vertical). 
      .cSeries(['YEAR']) // for a nested cAxis, add more column names.
    // Numerical key. Represents the "y" or dependent variable
      .nKey('VALUE')
      
      .categoryKey('PT') // Seperation in the grouped/stacked bars. What will be shown in the legend.
    
    // Set titles as needed, all optional
      .graphTitle('Graph title') //would recommend using a figcaption instead
      .nAxisTitle('nAxis')
      .cAxisTitle('cAxis')
      
    // Set different boolean options. More options below
      .displayLegend(true)
      .grouped(true) // if false, is stacked
      
    // Legend options, more customization below
      .legendPosition([400, 50])
    
    // Initiliase scales, axes, generators, etc. Init and render are seperate calls incase an override of initialized variables is desired before render.
      .init()
    
    // Generate Bars
      .render();
}
```

You should now see a bar graph when you launch `index.html`.

A common use case is for graphs is to update display. To do so, simply change any desired parameters, and call update().
**Note: Some options do not remove on update, such as interactivity.** 
`Attempting to do so will cause bugs`
Example:

```
(main.js)
---------------------
function updateBarchart(newData){
  Bar
  .data(newData)
  .cSeries(['region'])
  .nKey('value')
  .categoryKey('cat')
  .graphTitle('Region stats')
  .nAxisTitle('Stats')
  .cAxisTitle('Region')
  .grouped(false)
  .colourSeries(['blue', 'red', 'yellow', 'purple', 'pink'])
  .init()
  .update();
}

```

## CSS

The barchart within the container is setup with classes. Use the inspector to see the format, 
but common uses are:
- *Bars*: `svg#bar1 g.bars` contains a subgroup for each series of data
  you have. For instance, it may contain `g.val0` and `g.val1`
  (if you set those values in your ySeries array). Each of these subgroups 
  will have `rect` elements whose fill you can change. 
- *Titles*: `svg#bar1 g.titles` contains three text elements 
  which represent the graph title (`text.graph-title`), 
  y-axis title (`text.n-axis-title`), and x-axis title 
  (`text.c-axis-title`).
- *Axes*: `svg#bar1>g.axes>g.y text` - all the text in the 
  y-axis. Similarly, `svg#bar1>g.axes>g.x text` selects 
  all the text in the x-axis.
- *Legend*: `svg#bar1>g.legend` contains a `circle` and `text` element
  per output series that you have. Each will have a class based on 
  the values you set in your ySeries array. Ex: You might have 
  elements like `text.var0` and `circle.var1`.
- *Tooltip*: `div#wrapper1>div.tooltip` is the tooltip element. You
  will likely want to change its size, background colour, etc. 


## Additional methods and attributes

**A better way to change the legend and bar colours** would be to set the Bar.colourSeries to a new array of desired colours.
 - `Bar.colourSeries(['blue', 'red', 'yellow'])`
This assigns the colours in order, such that `val0` is coloured `blue`, `val1` is coloured `red`, etc.

There are many other common ways to customize the bar graph listed below. These boolean values control whether that functionality appears, but are defaulted to false (mostly):
 - *Vertical*: `Bar.vertical(true);`
 - *Grouped*: `Bar.grouped(true);`
 - *Bar labels*: `Bar.barLabels(true);`
    - `alwaysDisplayBarLabels(true)` to always display them.
 - *Tooltips*: `tooltips(true);`
    - Requires the tooltip css to display properly. Is in the `src/css/modular/main.css` linked earlier
 - *Interactive*: `Bar.interactive(true);`
 - *Gridlines*: `Bar.gridlines(true);`
 - *Logarithmic scale*: `Bar.log(true);`
    - Only affects grouped bar charts
 - *Proportional*: `Bar.proportional(true);`
    - Only affects stacked bar charts
 - *Display legend*: `Bar.displayLegend(true);`
 - *Hide legend text*: `Bar.hideLegendText(true);`
 - *detectLegendSpacing*: `Bar.detectLegendSpacing(true);`
    - Spaces legend groups out when they are placed horizontally
 - *Display uncertainties*: `Bar.displayUncertainties(true);`
    - upperUncertainty and lowerUncertainty must also be set
 - *Percent*: `Bar.percent(true);`
    - This isn't for formatting percent values on the numerical axis. See `nTickFormat()``
 - *Wrap cAxis tick text*: `Bar.fitTickText(true);`
 - *Table caption above*: `Bar.captionAbove(true);`
 - *Legend hover fade*: `Bar.legendHoverFade(true);`
 - *textures*: `Bar.textures(true);`
    - Must load `<script src="/src/js/textures.js"></script>` before `main.js` to use

Customize the spacing, size and bar padding:
 - *Height*: `Bar.height(480);`
 - *Width*: `BarfigContainer_mapTable;`
    - Width of the SVG will always be 100% of the container. The height and width attributes are the viewbox ratio of the SVG.
 - *Margins [Top, right, bottom, left]*: `Bar.margins([80,40,120,100]);`
 - *Padding between bar groups*: `Bar.cPaddingSeries([0.25]);`
    - One array element for each value in the cSeries
 - *Sub padding for grouped bar charts only*: `Bar.subPadding(0.25);`
 - *default padding for all padding values*: `Bar.defaultPadding(0.25);`
 - *c-Axis-title distance from axis*: `Bar.cAxisTitleSpacing(50);`
 - *n-Axis-title distance from axis*: `Bar.nAxisTitleSpacing(60);`

Customize the legend:
 - *Radius*: `Bar.legendRadius(6);`
 - *Horizontal space between circle and text*: `Bar.legendTextOffset(15);`
 - *Vertical space between vertical circles*: `Bar.legendCircleSpacing(15);`
 - *Horizontal space between graph and legend*: `Bar.legendSpacingFromGraph(30);`
 - *legendPosition*: `Bar.legendPosition([x, y]);`
    - Overwrites the spacing from graph, where x and y are the horizontal and vertical pixel position.
 - *legendOrientation*: `Bar.legendOrientation('v');`
    - accepts `h` or `v` for horizontal or vertical
 - *legendItemWrapCounter*: `Bar.legendItemWrapCounter(4);`
    - For horizontal legend. How many legend items until it wraps to new line. Niche use, not great in it's current form
 -  *legendInteractionType*: `Bar.legendInteractionType('isolate');`
    - Accepts either 'toggle' or 'isolate' for when you click the legend. Toggle removes that group from the graph selection, isolate removes everything else.
 - *detectLegendSpacing*: `Bar.detectLegendSpacing(true);`
    - Spaces legend groups out when they are placed horizontally

Adding textures:
 - *Textures*: `Bar.textures(true);`
    - Must load `<script src="/src/js/textures.js"></script>` before `main.js` to use
 - *Texture patterns*: `Bar.textureTypeSeries(["dots", "solid", "grid", "diagonal"])`
    - Determines the order in which the textures will display. Repeats across the colours in the given pattern.
    - Currently only accepts `dots`, `solid`, `grid`, `diagonal`. Easy to add more, feel free to request them.

Uncertainty lines (only for grouped barcharts):
 - *Upper uncertainty*: `Bar.upperUncertainty('upperKey');`
    - Key of the column name contianing the value for the upper uncertainty
 - *Lower uncertainty*: `Bar.lowerUncertainty('lowerKey');`
    - Key of the column name containing the value for the lower uncertainty
 - *Uncertainty width (pixels)*: `Bar.uncertaintyWidth(8);`

Average lines (bit rough)
 - *Average lines*: `Bar.averageLines([20, 10, 5])`
 - *Average lines colours*: `Bar.averageLinesColours(["black", "red", "orange"])`
 - *Average lines Type*: `Bar.averageLinesType(["solid", "dashed", "dashed"])`
    - Can be `solid`, `dashed`, or `dotted`
 - *Average lines*: `Bar.averageLinesLegendText(["Twenty", "Ten", "Five"])`
    - Replaces the number value with a text value at the same index
 
Customize formatting/misc.:
 - *How many decimals to round off to*: `Bar.decimalPlaces(1)`. Also call `.decimalType('fixed')` if using
 - *Transition duration*: `Bar.transitionDuration(1000)`
 - *Decimal type*: `Bar.decimalType('fixed')`
    - Can be `fixed` or `round`

Formatting functions *yourFormattingFunction referenced below* (overwrites any other formatting that would be handled by the code):
 - *tableHeaderFunction*: `Bar.tableHeaderFunction(yourFormattingFunction)`
    - `d`: The value of the raw table header
    - `return`: The value you want to display in its stead
 - *tableCellFunction*: `Bar.tableCellFunction(yourFormattingFunction)`
    - `d`: The value of the raw table cell
    - `return`: The value you want to display in its stead. Can be html
 - *tooltipFunction*: `Bar.tooltipFunction(yourFormattingFunction)`
    - `d`: The data of the item being hovered
    - `c`: The colour associated with the item being hovered
    - `return`: The html of the content inside the tooltip div
 - *nTickFormat*: `Bar.nTickFormat(yourFormattingFunction)`
    - `d`: The number from the tick
    - `return`: The value you want to display in its stead
 - *labelFormat*: `Bar.labelFormat(yourFormattingFunction)`
    - `d`: The value of the bar label you want to replace
    - `return`: The value you want to display in its stead
 - *displayLabelFunction*: `Bar.displayLabelFunction(yourFormattingFunction)`
    - `text`: The text value it would be, after any formatting to the bar label
    - `fits`: Boolean value of whether or not the text was calculated to fit in the bar
    - `return`: Boolean value of whether or not you want the text to display
 - *rectFillFunction*: `Bar.rectFillFunction(yourFormattingFunction)`
    - `d`: The data of a rect
    - `colour`: The calculated colour fill of the rect
    - `return`: The colour you want it to be

*Tip*: For text formatting, unless you're doing a very custom format, you can use d3.format() with any of those options as well instead of yourFormattingFunction

```
(main.js)
---------------------
function yourFormattingFunction(d, c){
  console.log(d, c) // d is the data used to create the element being interacted with.
  
  let yourValue;
  
  //do whatever you want
  
  return yourValue;
}
```

Callbacks:
 - *Callback on click*: `Bar.callbackClick(yourCallback)`
 - *Callback on bar hover*: `Bar.callbackHover(yourCallback)`
 - *Callback on legend hover*: `Bar.callbackLegendHover(yourCallback)`;

```
(main.js)
---------------------
function yourCallback(d){
  console.log(d) // d is the data used to create the element being interacted with.
  
  //do whatever you want, no return value
}
```

Accessibility:
 - *Aria figure label*: `Bar.figureAriaLabel("Bargraph")`
 - *Aria figure description*: `Bar.figureAriaDescription('Your description. Default is generic how to use.')`

Create/customize the table:
 - *Create table in div*: `Bar.table(d3.select('div#wrapper1'))`
 - *Caption*: `Bar.tableCaption('Example caption')`
 - *Summary*: `Bar.tableSummary('Example - Text description')`
 - *Table placement*: `Bar.captionAbove(true);`
    - Places the caption above the data table functions (search, pagination, etc) instead of within


## OVERWRITING THE INIT :)
`CAUTION`: things may break

The init() and render() are seperate. This is because if you want to, you can overwrite many of the fundamental parts of the code.

Specifically, init() setups these things in this order:
 - *Container*: `initContainer()`
 - *initCategories*: `initCategories()`
 - *initData*: `initData()`
 - *initcScales*: `initcScales()`
 - *initNScale*: `initNScale()`
 - *initCSubScale*: `initCSubScale()`
 - *initColourScale*: `initColourScale()`
 - *initTextures*: `initTextures()`
 - *initAxes*: `initAxes()`
 - *initBarWidth*: `initBarWidth()`
 
With barcharts, I've most commonly had to overwrite the nScale. 

For example, I want to make it so that the barchart has values from 0 to 100 in it. So, I need to overwrite the domain of the nScale. This can be done in one line.

```
(main.js)
---------------------
bar
  
  // setup the barchart
  
  .init()
  .nScale(bar.nScale().domain([0, 100])) // get the nScale, overwrite the domain, set it as the nScale
  .render();
```