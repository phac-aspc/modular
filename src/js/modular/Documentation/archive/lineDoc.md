## LineGraph Class

The aim of this class is to quickly create 
reusable line graphs. Your job is to just send 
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
    <title>Line chart</title>
    <link href="/src/css/modular/main.css" rel="stylesheet" type="text/css">
</head>
<body>
<body>
  <figure>
    <figcaption class="h3">Figure title</figcaption>
    <div id='wrapper1'>
      <svg id='line1'></svg>
    </div>
  </figure>
</body>

<script src="https://d3js.org/d3.v7.min.js"></script>
<script src="/src/js/functions/localization.js"></script>
<script src='./main.js' type='module'></script>

</html>
```

Next, import `LineGraph` from `line.js` in `main.js`. 
Can use this code as an example in `main.js` to 
set the basics for the graph.

```
(main.js)
---------------------
import { LineGraph } from "/src/js/modular/line.js";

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
    buildLinechart(values[0])
})
```

Time to make a linechart! We'll set this up in it's own function that we referenced earlier.

```
(main.js)
---------------------
function buildLinechart(data){
  
    // Setup, table not required, margins
    const Line = new LineGraph();
    Line
      .wrapper(d3.select('div#wrapper1'))
      .container(d3.select('svg#line1'))
      .table(d3.select('div#wrapper1'))
      .margins([60, 60, 100, 100])
    
    //set data and keys within it
      .data(data)
    //Categorical series, column(s) in data that contains the independant variables (xAxis). 
      .cKey('YEAR')
    // Numerical key. Represents the "y" or dependent variable
      .nKey('VALUE')
      
      .categoryKey('PT') // Seperation in different lines. What will be shown in the legend.
    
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
    
    // Render the linegraph
      .render();
}
```

## CSS

The linechart within the container is setup with classes. Use the inspector to see the format, 
but common uses are:
- *Lines*: `svg#line1 g.lines` contains a subgroup for each series of data
  you have. For instance, it may contain `g.val0` and `g.val1`
  (if you set those values in your ySeries array). Each of these subgroups 
  will have `rect` elements whose fill you can change. 
- *Titles*: `svg#line1 g.titles` contains three text elements 
  which represent the graph title (`text.graph-title`), 
  y-axis title (`text.n-axis-title`), and x-axis title 
  (`text.c-axis-title`).
- *Axes*: `svg#line1>g.axes>g.y text` - all the text in the 
  y-axis. Similarly, `svg#line1>g.axes>g.x text` selects 
  all the text in the x-axis.
- *Legend*: `svg#line1>g.legend` contains a `circle` and `text` element
  per output series that you have. Each will have a class based on 
  the values you set in your ySeries array. Ex: You might have 
  elements like `text.var0` and `circle.var1`.
- *Tooltip*: `div#wrapper1>div.tooltip` is the tooltip element. You
  will likely want to change its size, background colour, etc. 


## Additional methods and attributes

To **change colours** you can set the Line.colourSeries to a new array of desired colours.
 - `line.colourSeries(['blue', 'red', 'yellow'])`
This assigns the colours in order, such that `val0` is coloured `blue`, `val1` is coloured `red`, etc.

There are many other common ways to customize the line graph listed below. These boolean values control whether that functionality appears, but are defaulted to false (mostly):
 - *gridlines*: `line.gridlines(true);`
 - *displayPoints*: `line.displayPoints(true);`
 - *hideLines*: `line.hideLines(true);`
 - *displayUncertainties*: `line.displayUncertainties(true);`
    - Requires the lower and upper uncertainty values to be set
 - *interactive*: `line.interactive(true);`
 - *hoverFade*: `line.hoverFade(true);`
 - *fitTickText*: `line.fitTickText(true);`
    - Fits the cAxis tick text within the cScale.step()
 - *Table caption above*: `line.captionAbove(true);`

Customize the spacing, sizes:
 - *Height*: `line.height(480);`
 - *Width*: `line.width(720);`
    - Width of the SVG will always be 100% of the container. The height and width attributes are the viewbox ratio of the SVG.
 - *Margins [Top, right, bottom, left]*: `line.margins([80,40,120,100]);`
 - *c-Axis-title distance from axis*: `line.cAxisTitleSpacing(50);`
 - *n-Axis-title distance from axis*: `line.nAxisTitleSpacing(60);`

Customize the legend:
 - *legendSpacing [x,y]*: `line.legendSpacing([15, 22]);`
    - x: Represents the text offset between the symbol and the label
    - y: Represents the space between full legend elements 
 - *legendPosition [x,y]*: `line.legendPosition([550, 100]);`
 - *legendOrientation*: `line.legendOrientation('v');`
    - Accepts either `h` or `v` for horizontal and vertical respectively
 - *Length of line*: `line.legendLineLength(50);`
 - *Label wrap width (px)*: `line.legendTextWrapWidth(200);`

Customizing the line size, texture, points:
 - *lineWidth*: `line.lineWidth(4);`
 - *lineTypeSeries*: `line.lineTypeSeries(480);`
 - *pointTypeSeries*: `line.pointTypeSeries(480);`
 - *pointSize*: `line.pointSize(100);`

Uncertainty lines:
 - *Upper uncertainty*: `line.upperUncertainty('upperKey');`
    - Key of the column name contianing the value for the upper uncertainty
 - *Lower uncertainty*: `line.lowerUncertainty('lowerKey');`
    - Key of the column name containing the value for the lower uncertainty
 - *Uncertainty width (pixels)*: `line.uncertaintyWidth(8);`

Customize formatting/misc.:
 - *How many decimals to round off to*: `line.decimalPlaces(1)`
 - *Transition duration*: `line.transitionDuration(1000)`

Formatting functions *yourFormattingFunction referenced below* (overwrites any other formatting that would be handled by the code):
 - *tableHeaderFunction*: `line.tableHeaderFunction(yourFormattingFunction)`
    - `d`: The value of the raw table header
    - `return`: The value you want to display in its stead
 - *nTickFormat*: `line.nTickFormat(yourFormattingFunction)`
    - `d`: The number from the tick
    - `return`: The value you want to display in its stead
 - *cTickFormat*: `line.cTickFormat(yourFormattingFunction)`
    - `d`: The value from the tick
    - `return`: The value you want to display in its stead

*Tip*: Unless you're doing a very custom format, you can use d3.format() with any of those options as well instead of yourFormattingFunction

```
(main.js)
---------------------
function yourFormattingFunction(d){
  console.log(d) // d is the data used to create the element being interacted with.
  
  let yourValue;
  
  //do whatever you want
  
  return yourValue;
}
```

Accessibility:
 - *Aria figure label*: `line.figureAriaLabel("linegraph")`
 - *Aria figure description*: `line.figureAriaDescription('Your description. Default is generic how to use.')`

Create/customize the table:
 - *Create table in div*: `line.table(d3.select('div#wrapper1'))`
 - *Caption*: `line.tableCaption('Example caption')`
 - *Summary*: `line.tableSummary('Example - Text description')`
 - *Table placement*: `line.captionAbove(true);`
    - Places the caption above the data table functions (search, pagination, etc) instead of within


## OVERWRITING THE INIT :)
`CAUTION`: things may break

The init() and render() are seperate. This is because if you want to, you can overwrite many of the fundamental parts of the code.

Specifically, init() setups these things in this order:
 - *Container*: `initCategories()`
 - *initCategories*: `initCategories()`
 - *initSymbols*: `initSymbols()`
 - *initNScale*: `initNScale()`
 - *initCScale*: `initCScale()`
 - *initSecondaryScale*: `initSecondaryScale()`
 - *initColourScale*: `initColourScale()`
 - *initAxes*: `initAxes()`

#Overwrite examples

*nScale domain overwrite*
I want to make it so that the linechart has values from 0 to 100 in it. So, I need to overwrite the domain of the nScale. This can be done in one line.

```
(main.js)
---------------------
line
  
  // setup the linechart
  
  .init()
  .nScale(line.nScale().domain([0, 100])) // get the nScale, overwrite the domain, set it as the nScale
  .render();
```

*cScale full overwrite*
The line code does not currently support having a time scale, but you can still make one by overwriting it.

```
(main.js)
---------------------
line
  // setup the linechart. Data values you're plotting will need to be valid with the new scale, so parse them to dates
  .init()

// get the scale you want to replace
let scale = line.cScale();

// create the scale you want to insert
let newScale = d3.scaleTime()
	.domain([new Date("2020-01-01"), new Date("2020-12-31")])
	.range(scale.range()) // use the old scales range
    
line
	.cScale(newScale) //set the new cScale for the line
	.initAxes() //need to reinitialize the axes, as it uses the cScale.
    
line
  .render();
```