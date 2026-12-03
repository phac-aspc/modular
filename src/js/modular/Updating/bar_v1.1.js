/*

BAR.JS

This file has a class with methods related to creating a bar graph. 

Note that d3.js must be loaded before using this file.

The following methods can be used:
- BarGraph() - bar graph constructor 
- init() - sets up axis generators, scale functions, data - all together. 
- initData() - prepares raw data for rendering grouped and stacked bar graph.
- initCScale() - sets up scale function for categorical data axis
- initNScale() - sets up scale function for numerical data axis
- initAxes() - sets up axis generator functions
- initBarWidth() - computes width of each bar based on data and graph size
- clear() - removes the existing graph (visuals removed, settings remain)
- render() - displays the graph after settings have been configured

Also, the following fields are useful to adjust: 
- data/cSeries/categories - raw data as an array of objects and the keys showing
  the categorical/numerical data field of objects
- graphTitle/cAxisTitle/nAxisTitle - the titles to display on top of the graph
  and on each axis
- vertical - whether to have vertical bars or horizontal
- grouped - whether to have side-by-side bars in groups or to stack the bars
- container - an SVG element to render the bar graph in
- wrapper - a div element containing the SVG element
- width/height/margins - controls the size and proportions of the bar graph

*/

// import { textures } from "/src/js/textures.js";


export class BarGraph {
  // =============== DECLARE FIELDS ===================
  #data;
  #dataValid = true;
  #cSeries;
  #cKeys;
  #nKey; //only one key now
  #selectedCategories; //selected categories
  #colourSeries = [
    "#4e79a7", "#f28e2c", "#e15759", "#76b7b2", "#37A86F",
    "#edc949", "#af7aa1", "#ff9da7", "#9c755f", "#bab0ab",
    "#6b9ac4", "#d84b2a", "#8c8c8c", "#69cc58", "#e279a3",
    "#665191", "#f7b6d2", "#dbdb8d", "#bcbd22", "#17becf",
    "#9467bd", "#69312d", "#e377c2", "#c49c94",
  ]
  #textureSeries = [];
  #textureTypeSeries;
  #textures;
  #tooltipSeries;

  #categoryKey;
  #categories;

  #lod;

  #categoryLookup = {}
  #categoryReverseLookup = {}
  #graphTitle;
  #cAxisTitle;
  #cAxisTickSkip = 0;
  #nAxisTitle;
  #nAxisTickNumber;
  #nAxisNice = false;
  #cTickSizeOuter;
  #nTickSizeOuter;
  #cTickSizeInner;
  #nTickSizeInner;

  #cAxisTitleSpacing = 50;
  #nAxisTitleSpacing = 60;

  #labelSize;
  #validLabelPositions = ['top', 'middle', 'bottom', 'top-inside'];
  #labelPosition;

  #maxPadding = 0;

  #hasRendered = false;

  #vertical = false;
  #grouped = false;
  #tooltips = false;
  #specificTooltip = false;
  #barLabels = false;
  #alwaysDisplayBarLabels = false;
  #displayStackedSums = false;
  #interactive = false;
  #loadAnimation = false; // functionality currently removed (can't toggle it off)
  #gridlines = false;
  #log = false;
  #proportional = false;
  #textContrastChecker = false; // functionality currently removed (can't toggle it off)
  #displayLegend = false;
  #hideLegendText = false;
  #displayUncertainties = false;
  #percent = false;
  #fitTickText = false;
  #detectLegendSpacing = false;
  #addCustomGroup = false;
  #captionAbove = false;
  #interactiveFixedAxis = false;
  #isDataTable = true;

  #legendHoverFade = false;
  #barHoverFade = false;

  #htmlLegendHideSingle = false;

  #wholeNumberTicks = false;

  #isFrench = d3.select('html').attr('lang') == "fr";

  #upperUncertainty;
  #lowerUncertainty;
  #uncertaintyWidth = 8;

  #fitTickText_min = 0;

  #averageLines;
  #averageLinesColours = ["black", "red", "orange"]
  #averageLinesType = ["solid", "dashed", "dashed"]
  #averageLinesLegendText;

  #decimalPlaces = 0;
  #decimalType = 'round';

  #fixedMinValue;
  #fixedMaxValue;

  #transitionDuration = 1000;

  #splitPattern = /(\s+)/;
  #percentagePattern = /^(100(\.0+)?|(\d{1,2}(\.\d+)?))%$/

  //formatters
  #tableHeaderFunction;
  #tableCellFunction;
  #tableDataSortFunction;
  #tooltipFunction;
  #nTickFormat;
  #cTickFormat;
  #labelFormat;
  #displayLabelFunction;
  #rectFillFunction;

  #categorySort;

  //callbacks
  #callbackClick;
  #callbackHover;
  #callbackLegendHover;
  #callbackLegendClick;

  //Accessibility
  #figureAriaLabel = d3.select('html').attr('lang') == "fr" ? "Bargraphe" : "Bargraph";
  #figureAriaDescription = d3.select('html').attr('lang') == "fr" ? "Contient un bargraphe. Appuyez sur la touche « Retour » pour parcourir les groupes de barres, et sur « Retour » à nouveau pour parcourir les barres d'un groupe. Pour quitter le graphique, parcourez tous les groupes ou appuyez sur la touche « Échap »." : 'Contains a bargraph. Press the "Return" key to tab through the bar groups, and "Return" again to tab through bars within a group. To exit the graph, either tab through all the groups or press the "Escape" key.';


  #noDataAvailable = d3.select('html').attr('lang') == "fr" ? "Aucune donnée disponible" : "No data available"
  #logMin = 1;
  #min;
  #max;

  /*
     things to add functionality for:
     - Allow barlabels to be toggled on/off between updates
     - Consider dynamically hiding text that does not fit in respective bar (currently thinking no, let graph maker decide whats right for graph)
  */

  #container;
  #wrapper;
  #barGroup;
  #legendGroup;
  #axesGroup;
  #titleGroup;
  #averageGroup;
  #customGroup;

  #htmlLegend;

  //table stuff
  #table;
  #tableCaption;
  #tableSummary = d3.select('html').attr('lang') == "fr" ? "Texte descriptif" : "Text description";
  #tableOrder;
  #tableColumns;
  #tableDataOverwrite;

  #axisGens;
  #stackGen;
  #stackData;
  #groupData;

  //private
  #proportionalStack;

  //scales
  #cScales = [];
  #nScale;
  #colourScale;
  #noCategoryColourScale;

  // #surGroups = [];
  #surKeys = [];
  // #surScales = [];
  #cSubScale;

  #cAxisInitialHeight = 0; //90
  #cAxisDrop = 0; //45

  #width = 720;
  #height = 480;
  #margins = { l: 100, r: 60, t: 60, b: 100 };
  #defaultPadding = 0.25;
  #subPadding;
  #cPaddingSeries;

  #minBarSize = 0.1;
  #barWidth;
  #legendRadius = 8;
  #legendTextOffset = 15;
  #legendCircleSpacing = 28;
  #legendSecondaryCircleSpacing = 28;
  #legendSpacingFromGraph = 20;
  #legendOrientation = 'v';
  #legendPosition;
  #legendItemWrapCounter;
  #legendInteractionType = 'toggle';
  #legendReverse = false;

  //#region =============== CHAINING METHODS - with validation ===================
  data(inputData) {
    /*
    Parameters 
    ----------------
    inputData (type: array)
      - An array of object(s) with 2+ fields per object
      - Each object represents one row of data. Each field represents a column
    */
    if (arguments.length === 0) {
      return this.#data;
    }
    else {
      // Check input
      const nonEmptyArray = (typeof inputData == typeof []) &&
        (inputData.length > 0);
      let validElements = true;

      if (nonEmptyArray) {
        for (let v of inputData) {
          if ((typeof v != typeof {}) ||
            Object.keys(v).length < 2) {

            validElements = false;
            break;
          }
        }
      }

      this.#data = inputData;
      if (nonEmptyArray && validElements) {
        this.#dataValid = true;
      }
      else {
        this.#dataValid = false;
      }
      return this;

      // // Set field
      // if (nonEmptyArray && validElements) {

      // }
      // else {
      //     console.error('Data must be an array of object(s) with 2 or more fields');
      // }
    }
  }
  isDataTable(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph tick text wrap/shrink to fit size.
    */

    if (arguments.length === 0) {
      return this.#isDataTable;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#isDataTable = inputToggle;
        return this;
      }
      else {
        console.error('isDataTable must be a boolean');
      }
    }
  }
  nKey(inputKey) {
    /*
    Parameters 
    ----------------
    inputKey (type: string)
      - A string representing a key that the data field has. 
      - This string should indicate the key (data header) for the dependent variable
    */
    if (arguments.length === 0) {
      return this.#nKey;
    }
    else {

      const validString = (typeof inputKey == typeof 'abc') && inputKey;

      if (validString) {
        this.#nKey = inputKey;
        return this;
      }
      else {
        console.error('nKey must be a non-empty string');
      }
    }
  }
  lod(inputKey) {
    /*
    Parameters 
    ----------------
    inputKey (type: string)
      - A string representing a key that the data field has. 
      - This string should indicate the key (data header) for the lod (limit of detection) key
    */
    if (arguments.length === 0) {
      return this.#lod;
    }
    else {

      const validString = (typeof inputKey == typeof 'abc') && inputKey;

      if (validString) {
        this.#lod = inputKey;
        return this;
      }
      else {
        console.error('lod must be a non-empty string');
      }
    }
  }
  cSeries(inputKeys) {
    /*
    Parameters 
    ----------------
    inputKeys (type: array)
      - An array of string(s) representing key(s) that the data field has. 
      - This array should indicate some key(s) to use for the numerical axis
    */

    if (arguments.length === 0) {
      return this.#cSeries;
    }
    else {
      // Check input
      const nonEmptyArray = (typeof inputKeys == typeof []) &&
        (inputKeys.length > 0);
      let validElements = true;

      if (nonEmptyArray) {
        for (let v of inputKeys) {
          if ((typeof v != typeof 'abc') || !v) {
            validElements = false;
            break;
          }
        }
      }

      // Set field
      if (nonEmptyArray && validElements) {
        this.#cSeries = inputKeys;
        return this;
      }
      else {
        console.error('cSeries must be an array of non-empty string(s)');
      }
    }
  }
  categoryKey(inputKey) {
    /*
    Parameters 
    ----------------
    inputKey (type: string)
      - A string representing a key that the data field has. 
      - This string should indicate the key (data header) for the dependent variable
    */
    // if (arguments.length === 0) {
    //   return this.#categoryKey;
    // }
    // else {

    //   const validString = (typeof inputKey == typeof 'abc') && inputKey;

    //   if (validString) {
    //     this.#categoryKey = inputKey;
    //     return this;
    //   }
    //   else {
    //     console.error('categoryKey must be a non-empty string');
    //   }
    // }
    if (arguments.length === 0) {
      return this.#categoryKey;
    }
    else {
      this.#categoryKey = inputKey;
      return this;
    }
  }
  categories(inputKey) {
    if (arguments.length === 0) {
      return this.#categories;
    }
    else {
      this.#categories = inputKey;
      return this;
    }
  }
  dataValid(input) {
    if (arguments.length === 0) {
      return this.#dataValid;
    }
    else {
      this.#dataValid = input;
      return this;
    }
  }
  selectedCategories(inputKeys) {
    /*
    Parameters 
    ----------------
    inputKeys (type: array)
      - An array of string(s) representing key(s) that the data field has currently selected. 
      - This array should indicate some key(s) to use for the numerical axis
    */

    if (arguments.length === 0) {
      return this.#selectedCategories;
    }
    else {
      // Check input
      const nonEmptyArray = (typeof inputKeys == typeof []) &&
        (inputKeys.length > 0);
      let validElements = true;

      if (nonEmptyArray) {
        for (let v of inputKeys) {
          if ((typeof v != typeof 'abc') || !v) {
            validElements = false;
            break;
          }
        }
      }

      // Set field
      if (nonEmptyArray && validElements) {
        this.#selectedCategories = inputKeys;
        return this;
      }
      else {
        console.error('selectedCategories must be an array of non-empty string(s)');
      }
    }
  }
  colourSeries(inputKeys) {
    /*
    Parameters 
    ----------------
    inputKeys (type: array)
      - An array of string(s) representing key(s) that the data field has currently selected. 
      - This array should indicate some key(s) to use for the numerical axis
    */

    if (arguments.length === 0) {
      return this.#colourSeries;
    }
    else {
      // Check input
      const nonEmptyArray = (typeof inputKeys == typeof []) &&
        (inputKeys.length > 0);
      let validElements = true;

      if (nonEmptyArray) {
        for (let v of inputKeys) {
          if ((typeof v != typeof 'abc') || !v) {
            validElements = false;
            break;
          }
        }
      }

      // Set field
      if (nonEmptyArray && validElements) {
        this.#colourSeries = inputKeys;
        return this;
      }
      else {
        console.error('colourSeries must be an array of non-empty string(s)');
      }
    }
  }
  textures(input) {
    if (arguments.length === 0) {
      return this.#textures;
    }
    else {
      this.#textures = input
      try {
        textures;
      }
      catch {
        console.error('Textures are not defined. They must be loaded in from "/src/js/textures.js" before your own script using the bar.js module. Ex: "<script src="/src/js/textures.js"></script>"')
      }

      return this;
    }
  }
  textureSeries(input) {
    if (arguments.length === 0) {
      return this.#textureSeries;
    }
    else {
      this.#textureSeries = input
      return this;
    }
  }
  textureTypeSeries(inputKeys) {
    /*
    Parameters 
    ----------------
    inputKeys (type: array)
      - An array of string(s) representing key(s) that denote which lines are dashed, dotted, straight
    */

    let accepted = ["solid", "grid", "dots", "diagonal"]

    if (arguments.length === 0) {
      return this.#textureTypeSeries;
    }
    else {
      // Check input
      const nonEmptyArray = (typeof inputKeys == typeof []) &&
        (inputKeys.length > 0);
      let validElements = true;

      if (nonEmptyArray) {
        for (let v of inputKeys) {
          if ((typeof v != typeof 'abc') || !v || !accepted.includes(v)) {
            validElements = false;
            break;
          }
        }
      }

      // Set field
      if (nonEmptyArray && validElements) {
        this.#textureTypeSeries = inputKeys;
        return this;
      }
      else {
        console.error(`textureTypeSeries must be an array of non-empty string(s) where the options are: ${accepted}`);
      }
    }
  }
  tooltipSeries(inputKeys) {
    /*
    Parameters 
    ----------------
    inputKeys (type: array)
      - An array of string(s) representing key(s) that the data field has. 
      - This array should indicate some key(s) to use for the tooltips
    */

    if (arguments.length === 0) {
      return this.#tooltipSeries;
    }
    else {
      // Check input
      const nonEmptyArray = (typeof inputKeys == typeof []) &&
        (inputKeys.length > 0);
      let validElements = true;

      if (nonEmptyArray) {
        for (let v of inputKeys) {
          if ((typeof v != typeof 'abc') || !v) {
            validElements = false;
            break;
          }
        }
      }

      // Set field
      if (nonEmptyArray && validElements) {
        this.#tooltipSeries = inputKeys;
        return this;
      }
      else {
        console.error('tooltipSeries must be an array of non-empty string(s)');
      }
    }
  }
  graphTitle(inputTitle) {
    /*
    Parameters 
    ----------------
    inputTitle (type: string)
      - A string containing the title for the graph. 
    */

    if (arguments.length === 0) {
      return this.#graphTitle;
    }
    else {
      const validString = (typeof inputTitle == typeof 'abc') && inputTitle;

      if (validString) {
        this.#graphTitle = inputTitle;
        return this;
      }
      else {
        console.error('graphTitle must be a non-empty string');
      }
    }
  }
  cAxisTitle(inputTitle) {
    /*
    Parameters 
    ----------------
    inputTitle (type: string)
      - A string containing the title for the categorical axis. 
    */

    if (arguments.length === 0) {
      return this.#cAxisTitle;
    }
    else {
      const validString = (typeof inputTitle == typeof 'abc');

      if (validString) {
        this.#cAxisTitle = inputTitle;
        return this;
      }
      else {
        console.error('cAxisTitle must be a string');
      }
    }
  }
  nAxisTitle(inputTitle) {
    /*
    Parameters 
    ----------------
    inputTitle (type: string)
      - A string containing the title for the numerical axis. 
    */

    if (arguments.length === 0) {
      return this.#nAxisTitle;
    }
    else {
      const validString = (typeof inputTitle == typeof 'abc');

      if (validString) {
        this.#nAxisTitle = inputTitle;
        return this;
      }
      else {
        console.error('nAxisTitle must be a string');
      }
    }
  }
  cAxisTitleSpacing(inputSpacing) {
    /*
    Parameters 
    ----------------
    inputSpacing (type: number)
      - A number for the spacing from the cAxis.
    */
    if (arguments.length === 0) {
      return this.#cAxisTitleSpacing;
    }
    else {
      const validNum = (typeof inputSpacing == typeof 5) &&
        (inputSpacing >= 0);

      if (validNum) {
        this.#cAxisTitleSpacing = inputSpacing;
        return this;
      }
      else {
        console.error('cAxisTitleSpacing must be a number');
      }
    }
  }
  nAxisTitleSpacing(inputSpacing) {
    /*
    Parameters 
    ----------------
    inputSpacing (type: number)
      - A number for the spacing from the cAxis.
    */
    if (arguments.length === 0) {
      return this.#nAxisTitleSpacing;
    }
    else {
      const validNum = (typeof inputSpacing == typeof 5) &&
        (inputSpacing >= 0);

      if (validNum) {
        this.#nAxisTitleSpacing = inputSpacing;
        return this;
      }
      else {
        console.error('nAxisTitleSpacing must be a number');
      }
    }
  }
  cAxisTickSkip(input) {
    /*
    Parameters 
    ----------------
    input (type: number)
      - A number for the number of ticks skipped after the first. Display, skip n, display, skip n, etc.
    */
    if (arguments.length === 0) {
      return this.#cAxisTickSkip;
    }
    else {
      const validNum = (typeof input == typeof 5) &&
        (input >= 0);

      if (validNum) {
        this.#cAxisTickSkip = input;
        return this;
      }
      else {
        console.error('cAxisTickSkip must be a number');
      }
    }
  }
  nAxisTickNumber(input) {
    if (arguments.length === 0) {
      return this.#nAxisTickNumber;
    }
    else {
      this.#nAxisTickNumber = input;
      return this;
    }
  }
  nAxisNice(input) {
    if (arguments.length === 0) {
      return this.#nAxisNice;
    }
    else {
      this.#nAxisNice = input;
      return this;
    }
  }
  cTickSizeOuter(input) {
    if (arguments.length === 0) {
      return this.#cTickSizeOuter;
    }
    else {
      this.#cTickSizeOuter = input;
      return this;
    }
  }
  nTickSizeOuter(input) {
    if (arguments.length === 0) {
      return this.#nTickSizeOuter;
    }
    else {
      this.#nTickSizeOuter = input;
      return this;
    }
  }
  cTickSizeInner(input) {
    if (arguments.length === 0) {
      return this.#cTickSizeInner;
    }
    else {
      this.#cTickSizeInner = input;
      return this;
    }
  }
  nTickSizeInner(input) {
    if (arguments.length === 0) {
      return this.#nTickSizeInner;
    }
    else {
      this.#nTickSizeInner = input;
      return this;
    }
  }

  decimalPlaces(input) {
    /*
    Parameters 
    ----------------
    input (type: number)
      - Number of decimal places.
    */
    if (arguments.length === 0) {
      return this.#decimalPlaces;
    }
    else {
      const validNum = (typeof input == typeof 5) &&
        (input >= 0);

      if (validNum) {
        this.#decimalPlaces = input;
        return this;
      }
      else {
        console.error('decimalPlaces must be a number');
      }
    }
  }
  decimalType(input) {
    /*
    Parameters 
    ----------------
    input (type: number)
      - Number of decimal places.
    */
    let accepted = ['round', 'fixed']
    if (arguments.length === 0) {
      return this.#decimalType;
    }
    else {
      const valid = (typeof input == typeof 'abc' && accepted.includes(input.toLowerCase()));

      if (valid) {
        this.#decimalType = input;
        return this;
      }
      else {
        console.error('decimalType must be either "round" or "fixed"');
      }
    }
  }
  vertical(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph have vertical bars. False otherwise.
    */
    if (arguments.length === 0) {
      return this.#vertical;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#vertical = inputToggle;
        return this;
      }
      else {
        console.error('vertical must be a boolean');
      }
    }
  }
  grouped(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph have grouped bars. False otherwise.
    */
    if (arguments.length === 0) {
      return this.#grouped;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#grouped = inputToggle;
        return this;
      }
      else {
        console.error('grouped must be a boolean');
      }
    }
  }
  tooltips(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph have tooltips. False otherwise.
    */
    if (arguments.length === 0) {
      return this.#tooltips;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#tooltips = inputToggle;
        return this;
      }
      else {
        console.error('tooltips must be a boolean');
      }
    }
  }
  specificTooltip(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph have tooltips. False otherwise.
    */
    if (arguments.length === 0) {
      return this.#specificTooltip;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#specificTooltip = inputToggle;
        return this;
      }
      else {
        console.error('specificTooltip must be a boolean');
      }
    }
  }
  barLabels(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph have barLabels. False otherwise.
    */
    if (arguments.length === 0) {
      return this.#barLabels;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#barLabels = inputToggle;
        return this;
      }
      else {
        console.error('barLabels must be a boolean');
      }
    }
  }

  wholeNumberTicks(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph have wholeNumberTicks. False otherwise.
    */
    if (arguments.length === 0) {
      return this.#wholeNumberTicks;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#wholeNumberTicks = inputToggle;
        return this;
      }
      else {
        console.error('wholeNumberTicks must be a boolean');
      }
    }
  }
  alwaysDisplayBarLabels(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph alwaysDisplayBarLabels. False otherwise.
    */
    if (arguments.length === 0) {
      return this.#alwaysDisplayBarLabels;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#alwaysDisplayBarLabels = inputToggle;
        return this;
      }
      else {
        console.error('alwaysDisplayBarLabels must be a boolean');
      }
    }
  }
  displayStackedSums(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph have StackedSums. False otherwise.
    */
    if (arguments.length === 0) {
      return this.#displayStackedSums;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#displayStackedSums = inputToggle;
        return this;
      }
      else {
        console.error('displayStackedSums must be a boolean');
      }
    }
  }
  interactive(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph interactive. False otherwise.
    */
    if (arguments.length === 0) {
      return this.#interactive;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#interactive = inputToggle;
        return this;
      }
      else {
        console.error('interactive must be a boolean');
      }
    }
  }
  interactiveFixedAxis(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph not change the nAxis on interaction. False otherwise.
    */
    if (arguments.length === 0) {
      return this.#interactiveFixedAxis;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#interactiveFixedAxis = inputToggle;
        return this;
      }
      else {
        console.error('interactiveFixedAxis must be a boolean');
      }
    }
  }
  loadAnimation(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph have a loading animation. False otherwise.
    */
    if (arguments.length === 0) {
      return this.#loadAnimation;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#loadAnimation = inputToggle;
        return this;
      }
      else {
        console.error('loadAnimation must be a boolean');
      }
    }
  }
  gridlines(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph have gridlines. False otherwise.
    */

    if (arguments.length === 0) {
      return this.#gridlines;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#gridlines = inputToggle;
        return this;
      }
      else {
        console.error('gridlines must be a boolean');
      }
    }
  }
  log(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph have a logarithmic scale
    */

    if (arguments.length === 0) {
      return this.#log;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#log = inputToggle;
        return this;
      }
      else {
        console.error('log must be a boolean');
      }
    }
  }
  proportional(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph have a logarithmic scale
    */

    if (arguments.length === 0) {
      return this.#proportional;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#proportional = inputToggle;
        return this;
      }
      else {
        console.error('proportional must be a boolean');
      }
    }
  }
  displayLegend(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph displayLegend
    */

    if (arguments.length === 0) {
      return this.#displayLegend;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#displayLegend = inputToggle;
        return this;
      }
      else {
        console.error('displayLegend must be a boolean');
      }
    }
  }
  hideLegendText(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph hideLegendText
    */

    if (arguments.length === 0) {
      return this.#hideLegendText;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#hideLegendText = inputToggle;
        return this;
      }
      else {
        console.error('hideLegendText must be a boolean');
      }
    }
  }
  htmlLegendHideSingle(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph htmlLegendHideSingle
    */

    if (arguments.length === 0) {
      return this.#htmlLegendHideSingle;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#htmlLegendHideSingle = inputToggle;
        return this;
      }
      else {
        console.error('htmlLegendHideSingle must be a boolean');
      }
    }
  }
  displayUncertainties(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph have gridlines. False otherwise.
    */

    if (arguments.length === 0) {
      return this.#displayUncertainties;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#displayUncertainties = inputToggle;
        if ((!this.#upperUncertainty || !this.#lowerUncertainty) && inputToggle) {
          console.warn("lowerUncertainty and upperuncertainty keys must both be set for them to display")
        }
        return this;
      }
      else {
        console.error('displayUncertainties must be a boolean');
      }
    }
  }
  percent(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph have gridlines. False otherwise.
    */

    if (arguments.length === 0) {
      return this.#percent;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#percent = inputToggle;
        return this;
      }
      else {
        console.error('percent must be a boolean');
      }
    }
  }
  fitTickText(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph tick text wrap/shrink to fit size.
    */

    if (arguments.length === 0) {
      return this.#fitTickText;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#fitTickText = inputToggle;
        return this;
      }
      else {
        console.error('fitTickText must be a boolean');
      }
    }
  }
  detectLegendSpacing(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph tick text wrap/shrink to fit size.
    */

    if (arguments.length === 0) {
      return this.#detectLegendSpacing;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#detectLegendSpacing = inputToggle;
        return this;
      }
      else {
        console.error('detectLegendSpacing must be a boolean');
      }
    }
  }
  addCustomGroup(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph tick text wrap/shrink to fit size.
    */

    if (arguments.length === 0) {
      return this.#addCustomGroup;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#addCustomGroup = inputToggle;
        return this;
      }
      else {
        console.error('addCustomGroup must be a boolean');
      }
    }
  }
  captionAbove(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph tick text wrap/shrink to fit size.
    */

    if (arguments.length === 0) {
      return this.#captionAbove;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#captionAbove = inputToggle;
        return this;
      }
      else {
        console.error('captionAbove must be a boolean');
      }
    }
  }
  legendHoverFade(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph tick text wrap/shrink to fit size.
    */

    if (arguments.length === 0) {
      return this.#legendHoverFade;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#legendHoverFade = inputToggle;
        return this;
      }
      else {
        console.error('legendHoverFade must be a boolean');
      }
    }
  }
  barHoverFade(inputToggle) {
    /*
    Parameters 
    ----------------
    inputToggle (type: bool)
      - True to make the graph tick text wrap/shrink to fit size.
    */

    if (arguments.length === 0) {
      return this.#barHoverFade;
    }
    else {
      const validBool = (typeof inputToggle == typeof true);

      if (validBool) {
        this.#barHoverFade = inputToggle;
        return this;
      }
      else {
        console.error('barHoverFade must be a boolean');
      }
    }
  }

  legendRadius(inputRadius) {
    /*
    Parameters 
    ----------------
    inputRadius (type: number)
      - A non-negative number for the radius of the legend circles.
    */
    if (arguments.length === 0) {
      return this.#legendRadius;
    }
    else {
      const validNum = (typeof inputRadius == typeof 5) &&
        (inputRadius >= 0);

      if (validNum) {
        this.#legendRadius = inputRadius;
        return this;
      }
      else {
        console.error('legendRadius must be a non-negative number');
      }
    }
  }
  legendTextOffset(inputOffset) {
    /*
    Parameters 
    ----------------
    inputOffset (type: number)
      - A number for the space between text and the legend circles.
    */
    if (arguments.length === 0) {
      return this.#legendTextOffset;
    }
    else {
      const validNum = (typeof inputOffset == typeof 5);

      if (validNum) {
        this.#legendTextOffset = inputOffset;
        return this;
      }
      else {
        console.error('legendTextOffset must be a number');
      }
    }
  }
  legendCircleSpacing(inputSpacing) {
    /*
    Parameters 
    ----------------
    inputSpacing (type: number)
      - A number for the spacing between legend circles.
    */
    if (arguments.length === 0) {
      return this.#legendCircleSpacing;
    }
    else {
      const validNum = (typeof inputSpacing == typeof 5);

      if (validNum) {
        this.#legendCircleSpacing = inputSpacing;
        return this;
      }
      else {
        console.error('legendCircleSpacing must be a number');
      }
    }
  }
  legendSecondaryCircleSpacing(inputSpacing) {
    /*
    Parameters 
    ----------------
    inputSpacing (type: number)
      - A number for the spacing between legend circles.
    */
    if (arguments.length === 0) {
      return this.#legendSecondaryCircleSpacing;
    }
    else {
      const validNum = (typeof inputSpacing == typeof 5);

      if (validNum) {
        this.#legendSecondaryCircleSpacing = inputSpacing;
        return this;
      }
      else {
        console.error('legendSecondaryCircleSpacing must be a number');
      }
    }
  }
  legendSpacingFromGraph(inputSpacing) {
    /*
    Parameters 
    ----------------
    inputSpacing (type: number)
      - A number for the spacing between the graph and the legend.
    */
    if (arguments.length === 0) {
      return this.#legendSpacingFromGraph;
    }
    else {
      const validNum = (typeof inputSpacing == typeof 5);

      if (validNum) {
        this.#legendSpacingFromGraph = inputSpacing;
        return this;
      }
      else {
        console.error('legendCircleSpacing must be a number');
      }
    }
  }
  legendItemWrapCounter(inputSpacing) {
    /*
    Parameters 
    ----------------
    inputSpacing (type: number)
      - A number for the spacing between the graph and the legend.
    */
    if (arguments.length === 0) {
      return this.#legendItemWrapCounter;
    }
    else {
      const validNum = inputSpacing === undefined || (typeof inputSpacing == typeof 5);

      if (validNum) {
        this.#legendItemWrapCounter = inputSpacing;
        return this;
      }
      else {
        console.error('legendItemWrapCounter must be a number');
      }
    }
  }

  upperUncertainty(inputKey) {
    /*
    Parameters 
    ----------------
    inputKey (type: string)
      - A string representing a key that the data field has. 
      - This string should indicate the key (data header) for the dependent variable
    */
    if (arguments.length === 0) {
      return this.#upperUncertainty;
    }
    else {

      const validString = inputKey === undefined || ((typeof inputKey == typeof 'abc') && inputKey);

      if (validString) {
        this.#upperUncertainty = inputKey;
        return this;
      }
      else {
        console.error('upperUncertainty must be a non-empty string');
      }
    }
  }
  lowerUncertainty(inputKey) {
    /*
    Parameters 
    ----------------
    inputKey (type: string)
      - A string representing a key that the data field has. 
      - This string should indicate the key (data header) for the dependent variable
    */
    if (arguments.length === 0) {
      return this.#lowerUncertainty;
    }
    else {

      const validString = inputKey === undefined || ((typeof inputKey == typeof 'abc') && inputKey);

      if (validString) {
        this.#lowerUncertainty = inputKey;
        return this;
      }
      else {
        console.error('lowerUncertainty must be a non-empty string');
      }
    }
  }
  uncertaintyWidth(input) {
    /*
    Parameters 
    ----------------
    inputSpacing (type: number)
      - A number for the spacing from the cAxis.
    */
    if (arguments.length === 0) {
      return this.#uncertaintyWidth;
    }
    else {
      //matches percentages from 0% to 100%
      const validNum = ((typeof input == typeof 5) &&
        (input >= 0)) || input.match(this.#percentagePattern);

      if (validNum) {
        this.#uncertaintyWidth = input;
        return this;
      }
      else {
        console.error('uncertaintyWidth must be a number');
      }
    }
  }

  legendOrientation(input) {
    /*
    Parameters 
    ----------------
    input (type: char)
      - A number for the spacing between the graph and the legend.
    */
    if (arguments.length === 0) {
      return this.#legendOrientation;
    }
    else {
      const valid = (typeof input == typeof 'a');

      if (valid) {
        this.#legendOrientation = input;
        return this;
      }
      else {
        console.error('legendOrientation must be "v" for vertical, or "h" for horizontal');
      }
    }
  }
  legendInteractionType(input) {
    /*
    Parameters 
    ----------------
    input (type: char)
      - A number for the spacing between the graph and the legend.
    */
    let accepted = ['toggle', 'isolate']

    if (arguments.length === 0) {
      return this.#legendInteractionType;
    }
    else {
      const valid =
        // (typeof input == typeof 'a') && 
        accepted.includes(input);

      if (valid) {
        this.#legendInteractionType = input;
        return this;
      }
      else {
        console.error('legendInteractionType must be either "toggle" or "isolate"');
      }
    }
  }
  legendPosition(input) {
    /*
    Parameters 
    ----------------
    input (type: array)
      - [x, y] position of legend
    */
    if (arguments.length === 0) {
      return this.#legendPosition;
    }
    else {
      this.#legendPosition = input;
      return this;
    }
  }

  transitionDuration(input) {
    if (arguments.length === 0) {
      return this.#transitionDuration;
    }
    else {
      const validNum = (typeof input == typeof 5) &&
        (input >= 0);

      if (validNum) {
        this.#transitionDuration = input;
        return this;
      }
      else {
        console.error('transitionDuration must be a non-negative number');
      }
    }
  }
  fixedMinValue(input) {
    if (arguments.length === 0) {
      return this.#fixedMinValue;
    }
    else {
      const validNum = input === undefined || ((typeof input == typeof 5) &&
        (input >= 0));

      if (validNum) {
        this.#fixedMinValue = input;
        return this;
      }
      else {
        console.error('fixedMinValue must be a non-negative number');
      }
    }
  }
  fixedMaxValue(input) {
    if (arguments.length === 0) {
      return this.#fixedMaxValue;
    }
    else {
      this.#fixedMaxValue = input
      return this;
    }
  }
  barWidth(inputBarWidth) {
    /*
    Parameters 
    ----------------
    inputBarWidth (type: number)
      - A non-negative number for the width of bars.
    */
    if (arguments.length === 0) {
      return this.#barWidth;
    }
    else {
      const validNum = inputBarWidth === undefined || ((typeof inputBarWidth == typeof 5) &&
        (inputBarWidth >= 0));

      if (validNum) {
        this.#barWidth = inputBarWidth;
        return this;
      }
      else {
        console.error('barWidth must be a non-negative number');
      }
    }
  }
  minBarSize(inputBarWidth) {
    /*
    Parameters 
    ----------------
    inputBarWidth (type: number)
      - A non-negative number for the width of bars.
    */
    if (arguments.length === 0) {
      return this.#minBarSize;
    }
    else {
      const validNum = (typeof inputBarWidth == typeof 5) &&
        (inputBarWidth >= 0);

      if (validNum) {
        this.#minBarSize = inputBarWidth;
        return this;
      }
      else {
        console.error('minBarSize must be a non-negative number');
      }
    }
  }
  cAxisInitialHeight(inputSpacing) {
    /*
    Parameters 
    ----------------
    inputSpacing (type: number)
      - A number for the spacing between the graph and the legend.
    */
    if (arguments.length === 0) {
      return this.#cAxisInitialHeight;
    }
    else {
      const validNum = (typeof inputSpacing == typeof 5);

      if (validNum) {
        this.#cAxisInitialHeight = inputSpacing;
        return this;
      }
      else {
        console.error('cAxisInitialHeight must be a number');
      }
    }
  }
  cAxisDrop(inputSpacing) {
    /*
    Parameters 
    ----------------
    inputSpacing (type: number)
      - A number for the spacing between the graph and the legend.
    */
    if (arguments.length === 0) {
      return this.#cAxisDrop;
    }
    else {
      const validNum = (typeof inputSpacing == typeof 5);

      if (validNum) {
        this.#cAxisDrop = inputSpacing;
        return this;
      }
      else {
        console.error('cAxisDrop must be a number');
      }
    }
  }
  width(inputWidth) {
    /*
    Parameters 
    ----------------
    inputWidth (type: number)
      - A non-negative number for the width of the bar graph.
    */
    if (arguments.length === 0) {
      return this.#width;
    }
    else {
      const validNum = (typeof inputWidth == typeof 5) &&
        (inputWidth >= 0);

      if (validNum) {
        this.#width = inputWidth;
        return this;
      }
      else {
        console.error('width must be a non-negative number');
      }
    }
  }
  height(inputHeight) {
    /*
    Parameters 
    ----------------
    inputHeight (type: number)
      - A non-negative number for the height of the bar graph. 
    */

    if (arguments.length === 0) {
      return this.#height;
    }
    else {
      const validNum = (typeof inputHeight == typeof 5) &&
        (inputHeight >= 0);

      if (validNum) {
        this.#height = inputHeight;
        return this;
      }
      else {
        console.error('height must be a non-negative number');
      }
    }
  }
  margins(inputMargins) {
    /*
    Parameters 
    ----------------
    inputMargins (type: array)
      - An array of numbers representing margins between the 
        bar graph and the SVG container. 
      - Specify margins in clockwise order (top, right, bottom, left)
    */
    if (arguments.length === 0) {
      return this.#margins;
    }
    else {
      // Validate nums
      let validNums = true;
      for (let n of inputMargins) {
        if (typeof n != typeof 5) {
          validNums = false;
          break;
        }
      }

      // Set fields
      if (validNums) {
        this.#margins = {
          t: inputMargins[0],
          r: inputMargins[1],
          b: inputMargins[2],
          l: inputMargins[3]
        };
        return this;
      }
      else {
        console.error(
          'Please input an array of four numbers to configure top,' +
          'right, bottom, and left margins in that order.'
        );
      }
    }
  }
  defaultPadding(inputPadding) {
    /*
    Parameters 
    ----------------
    inputPadding (type: number)
      - A number between 0 and 1 that represents a decimal percentage. 
      - This should indicate what percent of a bar's width should 
        be cut away for padding.
    */
    if (arguments.length === 0) {
      return this.#defaultPadding;
    }
    else {
      const validNum = (typeof inputPadding == typeof 5) &&
        (inputPadding <= 1) && (inputPadding >= 0);

      if (validNum) {
        this.#defaultPadding = inputPadding;
        return this;
      }
      else {
        console.error('defaultPadding must be a decimal number between 0-1');
      }
    }
  }
  cPaddingSeries(input) {
    if (arguments.length === 0) {
      return this.#cPaddingSeries;
    }
    else {
      this.#cPaddingSeries = input;
      return this;
    }
  }
  subPadding(inputSubPadding) {
    /*
    Parameters 
    ----------------
    inputSubPadding (type: number)
      - A number between 0 and 1 that represents a decimal percentage. 
      - This should indicate what percent of a bar's width should 
        be cut away for padding.
    */
    if (arguments.length === 0) {
      return this.#subPadding;
    }
    else {
      const validNum = inputSubPadding === undefined || ((typeof inputSubPadding == typeof 5) &&
        (inputSubPadding <= 1) && (inputSubPadding >= 0));

      if (validNum) {
        this.#subPadding = inputSubPadding;
        return this;
      }
      else {
        console.error('subPadding must be a decimal number between 0-1');
      }
    }
  }
  tableCaption(inputCaption) {
    /*
    Parameters 
    ----------------
    inputCaption (type: string)
      - A string containing the caption for the table. 
    */

    if (arguments.length === 0) {
      return this.#tableCaption;
    }
    else {
      const validString = inputCaption === undefined || ((typeof inputCaption == typeof 'abc') && inputCaption);

      if (validString) {
        this.#tableCaption = inputCaption;
        return this;
      }
      else {
        console.error('tableCaption must be a non-empty string');
      }
    }
  }
  tableSummary(inputSummary) {
    /*
    Parameters 
    ----------------
    inputCaption (type: string)
      - A string containing the caption for the table. 
    */

    if (arguments.length === 0) {
      return this.#tableSummary;
    }
    else {
      const validString = (typeof inputSummary == typeof 'abc') && inputSummary;

      if (validString) {
        this.#tableSummary = inputSummary;
        return this;
      }
      else {
        console.error('tableSummary must be a non-empty string');
      }
    }
  }
  tableOrder(input) {
    /*
      the order property of data tables, array of arrays for each column.
      ex:
      input = [
        [0, 'asc'],
        [1, 'asc']
        
      ]
      based on https://datatables.net/reference/option/order
    */
    if (arguments.length === 0) {
      return this.#tableOrder;
    }
    else {
      this.#tableOrder = input;
      return this;
    }
  }
  tableColumns(input) {
    if (arguments.length === 0) {
      return this.#tableColumns;
    }
    else {
      this.#tableColumns = input;
      return this;
    }
  }

  // NO VALIDATION chaining methods (read: bugs are your responsibility)
  axisGens(inputAxes) {
    /*
    Parameters 
    ----------------
    inputAxes (type: array)
      - An array with two d3.axis generator functions.
      - The first is the category axis. The second as the numerical axis
    */
    if (arguments.length === 0) {
      return this.#axisGens;
    }
    else {
      this.#axisGens = { c: inputAxes.c, n: inputAxes.n };
      return this;
    }
  }
  stackGen(inputStackGen) {
    /*
    Parameters 
    ----------------
    inputStackGen (type: function)
      - An d3.stack generator function.
    */
    if (arguments.length === 0) {
      return this.#stackGen;
    }
    else {
      this.#stackGen = inputStackGen;
      return this;
    }
  }
  stackData(inputStackData) {
    /*
    Parameters 
    ----------------
    inputStackData (type: array)
      - The return array of objects from calling a d3.stack 
        generator function.
    */
    if (arguments.length === 0) {
      return this.#stackData;
    }
    else {
      this.#stackData = inputStackData;
      return this;
    }
  }
  cScales(inputCScale) {
    /*
    Parameters 
    ----------------
    inputCScale (type: function)
      - A d3.scale function that will be used to space the labels and 
        categorical position of bars.
    */
    if (arguments.length === 0) {
      return this.#cScales;
    }
    else {
      this.#cScales = inputCScale;
      return this;
    }
  }
  nScale(inputNScale) {
    /*
    Parameters 
    ----------------
    inputNScale (type: function)
      - A d3.scale function that will be used to set the height of the bars
    */
    if (arguments.length === 0) {
      return this.#nScale;
    }
    else {
      this.#nScale = inputNScale;
      return this;
    }
  }
  cSubScale(inputCSubScale) {
    /*
    Parameters 
    ----------------
    inputCSubScale (type: function)
      - A d3.scale function that will be used to space the labels and 
        categorical position of bars for the subgroups in a grouped bar chart.
    */
    if (arguments.length === 0) {
      return this.#cSubScale;
    }
    else {
      this.#cSubScale = inputCSubScale;
      return this;
    }
  }
  colourScale(inputColourScale) {
    /*
    Parameters 
    ----------------
    inputColourScale (type: function)
      - A d3.scaleOrdinal function that will be used to colour the bars.
    */
    if (arguments.length === 0) {
      return this.#colourScale;
    }
    else {
      this.#colourScale = inputColourScale;
      return this;
    }
  }
  noCategoryColourScale(inputColourScale) {
    /*
    Parameters 
    ----------------
    inputColourScale (type: function)
      - A d3.scaleOrdinal function that will be used to colour the bars.
    */
    if (arguments.length === 0) {
      return this.#noCategoryColourScale;
    }
    else {
      this.#noCategoryColourScale = inputColourScale;
      return this;
    }
  }
  htmlLegend(input) {
    /*
    Parameters 
    ----------------
    inputContainer (type: D3.js selection)
      - A SVG DOM element to render the html legend in 
        (inputted as a d3.js selection)
    */
    if (arguments.length === 0) {
      return this.#htmlLegend;
    }
    else {
      this.#htmlLegend = input;
      return this;
    }
  }
  container(inputContainer) {
    /*
    Parameters 
    ----------------
    inputContainer (type: D3.js selection)
      - A SVG DOM element to render the bar graph in 
        (inputted as a d3.js selection)
    */
    if (arguments.length === 0) {
      return this.#container;
    }
    else {
      this.#container = inputContainer;
      return this;
    }
  }
  wrapper(inputWrapper) {
    /*
    Parameters 
    ----------------
    inputWrapper (type: D3.js selection)
      - A div containing the container element to render the 
        tooltips in (inputted as a d3.js selection)
    */
    if (arguments.length === 0) {
      return this.#wrapper;
    }
    else {
      this.#wrapper = inputWrapper;
      return this;
    }
  }
  barGroup(input) {
    if (arguments.length === 0) {
      return this.#barGroup;
    }
    else {
      this.#barGroup = input;
      return this;
    }
  }
  legendGroup(input) {
    if (arguments.length === 0) {
      return this.#legendGroup;
    }
    else {
      this.#legendGroup = input;
      return this;
    }
  }
  customGroup(input) {
    if (arguments.length === 0) {
      return this.#customGroup;
    }
    else {
      this.#customGroup = input;
      return this;
    }
  }
  axesGroup(input) {
    if (arguments.length === 0) {
      return this.#axesGroup;
    }
    else {
      this.#axesGroup = input;
      return this;
    }
  }
  titleGroup(input) {
    if (arguments.length === 0) {
      return this.#titleGroup;
    }
    else {
      this.#titleGroup = input;
      return this;
    }
  }
  table(inputTable) {
    /*
    Parameters 
    ----------------
    inputWrapper (type: D3.js selection)
      - A div to append the table to.
    */
    if (arguments.length === 0) {
      return this.#table;
    }
    else {
      this.#table = inputTable;
      return this;
    }
  }
  fitTickText_min(input) {
    if (arguments.length === 0) {
      return this.#fitTickText_min;
    }
    else {
      this.#fitTickText_min = input;
      return this;
    }
  }
  figureAriaLabel(input) {
    if (arguments.length === 0) {
      return this.#figureAriaLabel;
    }
    else {
      const validString = (typeof input == typeof 'abc') && input;

      if (validString) {
        this.#figureAriaLabel = input
        return this;
      }
      else {
        console.error('figureAriaLabel must be a non-empty string');
      }
    }
  }
  figureAriaDescription(input) {
    if (arguments.length === 0) {
      return this.#figureAriaDescription;
    }
    else {
      const validString = (typeof input == typeof 'abc') && input;

      if (validString) {
        this.#figureAriaDescription = input
        return this;
      }
      else {
        console.error('figureAriaDescription must be a non-empty string');
      }
    }
  }

  averageLines(input) {
    if (arguments.length === 0) {
      return this.#averageLines;
    }
    else {
      this.#averageLines = input
      return this;
    }
  }
  averageLinesColours(input) {
    if (arguments.length === 0) {
      return this.#averageLinesColours;
    }
    else {
      this.#averageLinesColours = input
      return this;
    }
  }
  averageLinesType(input) {
    if (arguments.length === 0) {
      return this.#averageLinesType;
    }
    else {
      this.#averageLinesType = input
      return this;
    }
  }
  averageLinesLegendText(input) {
    if (arguments.length === 0) {
      return this.#averageLinesLegendText;
    }
    else {
      this.#averageLinesLegendText = input
      return this;
    }
  }


  callbackClick(input) {
    if (arguments.length === 0) {
      return this.#callbackClick;
    }
    else {
      this.#callbackClick = input
      return this;
    }
  }
  callbackHover(input) {
    if (arguments.length === 0) {
      return this.#callbackHover;
    }
    else {
      this.#callbackHover = input
      return this;
    }
  }
  callbackLegendHover(input) {
    if (arguments.length === 0) {
      return this.#callbackLegendHover;
    }
    else {
      this.#callbackLegendHover = input
      return this;
    }
  }
  callbackLegendClick(input) {
    if (arguments.length === 0) {
      return this.#callbackLegendClick;
    }
    else {
      this.#callbackLegendClick = input
      return this;
    }
  }

  tableHeaderFunction(input) {
    if (arguments.length === 0) {
      return this.#tableHeaderFunction;
    }
    else {
      this.#tableHeaderFunction = input
      return this;
    }
  }
  tableCellFunction(input) {
    if (arguments.length === 0) {
      return this.#tableCellFunction;
    }
    else {
      this.#tableCellFunction = input
      return this;
    }
  }
  tableDataSortFunction(input) {
    if (arguments.length === 0) {
      return this.#tableDataSortFunction;
    }
    else {
      this.#tableDataSortFunction = input
      return this;
    }
  }
  //amending language, used to be this but its not consistent with line.js, but incase people still use it
  tableDataSort(input) {
    if (arguments.length === 0) {
      return this.#tableDataSortFunction;
    }
    else {
      this.#tableDataSortFunction = input
      return this;
    }
  }
  tableDataOverwrite(input) {
    if (arguments.length === 0) {
      return this.#tableDataOverwrite;
    }
    else {
      this.#tableDataOverwrite = input
      return this;
    }
  }
  nTickFormat(input) {
    if (arguments.length === 0) {
      return this.#nTickFormat;
    }
    else {
      this.#nTickFormat = input;
      return this;
    }
  }
  cTickFormat(input) {
    if (arguments.length === 0) {
      return this.#cTickFormat;
    }
    else {
      this.#cTickFormat = input;
      return this;
    }
  }
  labelFormat(input) {
    if (arguments.length === 0) {
      return this.#labelFormat;
    }
    else {
      this.#labelFormat = input;
      return this;
    }
  }
  displayLabelFunction(input) {
    if (arguments.length === 0) {
      return this.#displayLabelFunction;
    }
    else {
      this.#displayLabelFunction = input;
      return this;
    }
  }
  rectFillFunction(input) {
    if (arguments.length === 0) {
      return this.#rectFillFunction;
    }
    else {
      this.#rectFillFunction = input;
      return this;
    }
  }
  categorySort(input) {
    if (arguments.length === 0) {
      return this.#categorySort;
    }
    else {
      this.#categorySort = input;
      return this;
    }
  }
  tooltipFunction(input) {
    if (arguments.length === 0) {
      return this.#tooltipFunction;
    }
    else {
      this.#tooltipFunction = input
      return this;
    }
  }
  hasRendered(input) {
    if (arguments.length === 0) {
      return this.#hasRendered;
    }
    else {
      this.#hasRendered = input
      return this;
    }
  }
  maxPadding(input) {
    if (arguments.length === 0) {
      return this.#maxPadding;
    }
    else {
      this.#maxPadding = input
      return this;
    }
  }
  labelSize(input) {
    if (arguments.length === 0) {
      return this.#labelSize;
    }
    else {
      this.#labelSize = input
      return this;
    }
  }
  labelPosition(input) {
    /*
    Parameters 
    ----------------
    input (type: char)
      - A number for the spacing between the graph and the legend.
    */
    let accepted = this.#validLabelPositions;

    if (arguments.length === 0) {
      return this.#labelPosition;
    }
    else {
      const valid = accepted.includes(input);

      if (valid) {
        this.#labelPosition = input;
        return this;
      }
      else {
        console.error('labelPosition must be one of: ' + this.#validLabelPositions);
      }
    }
  }
  noDataAvailable(input) {
    if (arguments.length === 0) {
      return this.#noDataAvailable;
    }
    else {
      this.#noDataAvailable = input
      return this;
    }
  }
  legendReverse(input) {
    if (arguments.length === 0) {
      return this.#legendReverse;
    }
    else {
      this.#legendReverse = input
      return this;
    }
  }
  splitPattern(patternInput) {
    /*
      Accepts:
        - "whitespace"
        - "punctuation"
        - a RegExp object (e.g., /\s+/)
      Returns:
        - A RegExp suitable for splitting
        - Or an error message string
    */

    // If no input, return existing field (optional behaviour — remove if undesired)
    if (arguments.length === 0) {
      return this.#splitPattern;
    }

    let finalPattern;

    // Case 1: predefined keyword: "whitespace"
    if (patternInput === "whitespace") {
      finalPattern = /(\s+)/;
    }

    // Case 2: predefined keyword: "punctuation"
    else if (patternInput === "punctuation") {
      // finalPattern = /([\s]+|(?<=[\-\/]))/;
      finalPattern = /([\s]+|[-\/])/;
    }

    // Case 3: RegExp provided
    else if (patternInput instanceof RegExp) {
      finalPattern = patternInput;
    }

    // Invalid input
    else {
      return `splitPattern must be "whitespace", "punctuation", or a RegExp (e.g., /(\\s+)/). Received: ${patternInput}`;
    }

    // Store and return chainable this
    this.#splitPattern = finalPattern;
    return this;
  }
  //#endregion

  //#region =============== HELPER METHODS (PUBLIC) ===================
  initContainer() {
    /*
    Assigns the basic attributes to the container svg.
    
    Parameters
    ----------------
    undefined
    - Note: Requires height and width to have a value

    Returns
    ----------------
    undefined
    
    */

    if (!this.#container) {
      this.#container = this.#wrapper.append('svg').attr('id', this.#wrapper.attr('id') + "-container")
    }

    this.#container
      // .attr('height', this.#height)
      .attr('width', '100%')
      .attr('viewBox', `0 0 ${this.#width} ${this.#height}`)
      .attr("perserveAspectRatio", "xMinyMin meet")
      .attr('aria-label', this.#figureAriaLabel)
      .attr('aria-description', this.#figureAriaDescription)
      .attr('tabindex', 0)

    let noDataSelection = this.#container.selectAll('.noData');
    if (noDataSelection.size() === 0) {
      noDataSelection = this.#container.append('text')
        .attr('class', 'noData')
        .attr('opacity', 0)
        .attr('display', 'none')
        .attr('text-anchor', 'middle')
        .attr('alignment-baseline', 'middle')
        .attr('dominant-baseline', 'middle')
        .attr('x', (this.#width + this.#margins.l - this.#margins.r) / 2)
        .attr('y', (this.#height + this.#margins.t - this.#margins.b) / 2)
        .text(this.#noDataAvailable)
    }
  }
  initCategories() {
    let categories = [];
    this.#data.map(el => {
      let cat = el[this.#categoryKey];
      if (!categories.includes(cat)) {
        categories.push(cat)
      }
    })

    if (this.#categorySort) {
      this.#categories = this.#categorySort(categories);
    }
    else {
      this.#categories = categories;
    }
    // console.log('categories', this.#categories)

    this.#categoryLookup = {};
    this.#categoryReverseLookup = {};

    this.#categories.map((el, i) => {
      this.#categoryLookup[el] = "val" + i;
      this.#categoryReverseLookup["val" + i] = el;
    })

  }
  initData(categories = this.#categories) {
    /* 
    This function initialises a d3.stack() function and its return data. 
    
    Parameters
    ----------------
    undefined
    - Though note that the scales will be initialised using
      the values of #ySeries, and #data.

    Returns
    ----------------
    undefined
    
    */

    // console.log(this.#data)

    this.#cKeys = this.#createCKeys(); // data

    // Create stack first (data needed for yScale)
    this.#stackGen = this.#createStackGen();

    let dataMaps = this.#cSeries.map(fv => function(d) { return d[fv] });
    this.#groupData = d3.rollups(this.#data, v => v, ...dataMaps);

    //make the data stacked
    if (!this.#grouped) {
      let createStackRow = (el) => {
        let rowCategories = []
        let stackRow = { ...el[1][0] }
        delete stackRow[this.#nKey]
        delete stackRow[this.#categoryKey]

        el[1].map(el => {
          rowCategories.push(el[this.#categoryKey])
          stackRow[el[this.#categoryKey]] = el[this.#nKey]
        })
        if (this.#proportional) {
          let total = 0;

          categories.map(n => {
            total += +stackRow[n]
          })
          // categories.map(n => {
          //   stackRow[n] = stackRow[n] / total * 100.0
          // })
          rowCategories.map(n => {
            if (categories.includes(n)) {
              stackRow[n] = total === 0 ? 0 : stackRow[n] / total * 100.0
            }
            else {
              stackRow[n] = 0
            }
          })
          stackRow["total"] = total;
        }

        // console.log(el[1])
        // console.log('row', stackRow)
        // console.log(categories)
        // console.log(rowCategories)
        // el[1] = d3.stack().keys(categories)([stackRow])
        el[1] = d3.stack().keys(rowCategories)([stackRow])
      }

      this.#stackData = structuredClone(this.#groupData);
      // console.log(this.#groupData);

      let levels = [];
      this.#cSeries.map((c, i) => {
        // console.log(c)
        let row = []
        if (i == 0) {
          if (i == this.#cSeries.length - 1) {
            this.#stackData.map(el => createStackRow(el))
          }
          row = this.#stackData.map(el => el)
        }
        else {
          levels[i - 1].map(el => {
            el[1].map(el => {
              if (i == this.#cSeries.length - 1) {
                createStackRow(el)
              }
              row.push(el)
            })
          })
        }
        levels[i] = row;
      })

      if (this.#proportional) {
        this.#proportionalStack = this.#stackData
      }
      // console.log(this.#stackData)
    }
  }
  initcScales() {
    this.#surKeys = []
    this.#cScales = []

    // if (this.#surGroups.length != 0){
    this.#cSeries.map((group, i) => {

      //get unique keys from group
      let keys = []
      this.#data.map(el => {
        if (!keys.includes(el[group])) {
          keys.push(el[group])
        }
      })
      this.#surKeys.push(keys)

      //create cScales
      let scale;
      if (i == 0) {
        scale = d3
          .scaleBand()
          .domain(this.#surKeys[i])
          .range([this.#margins.l, this.#width - this.#margins.r])
          .padding([this.#cPaddingSeries ? this.#cPaddingSeries[i] : this.#defaultPadding]);

        // Adjust for horizontal bar graphs
        if (!this.#vertical) {
          scale = scale
            .range([this.#margins.t, this.#height - this.#margins.b]);
        }
      }
      else {
        scale = d3
          .scaleBand()
          .domain(this.#surKeys[i])
          .range([0, this.#cScales[i - 1].bandwidth()])
          .padding([this.#cPaddingSeries ? this.#cPaddingSeries[i] : this.#defaultPadding])
      }

      this.#cScales.push(scale);
    })
    // }
    // console.log("surKeys", this.#surKeys)
    // console.log("scales", this.#cScales)
  }
  initNScale(log = false, dataUpdate = true) {
    /*
      This function initialises a d3.scale function to set bar height.
      
      NOTE: Ensure that this.#stackGen and this.#stackData are set
      before calling this method.
    
      Parameters 
      -----------------
      log (type: bool)
        - Whether to set the bar height with a log scale.
    */

    let [min, max] = this.#dataMinMax(dataUpdate);
    this.#min = min;
    this.#max = max;
    // console.log('min', min, 'max', max)

    if (isNaN(min)) {
      this.#min = 0;
      min = 0;
    }
    if (isNaN(max)) {
      this.#max = 1;
      max = 1;
    }

    if (this.#fixedMinValue) {
      this.#min = this.#fixedMinValue;
    }
    this.#max = this.#max + this.#max * this.#maxPadding;

    if (this.#min == this.#max) {
      this.#max = this.#max + 1;
    }

    if (this.#fixedMaxValue) {
      this.#max = this.#fixedMaxValue;
    }

    // Create log/lin functions
    if (log && this.#grouped) {
      this.#nScale = d3
        .scaleLog()
        .domain([this.#logMin, this.#max])
        // .domain([0, this.#max])
        .range([(this.#height - this.#margins.b), this.#margins.t])
      // .base(4)

      // console.log(this.#nScale.domain(), this.#min)
    }
    else if (this.#proportional && !this.#grouped) {
      this.#nScale = d3
        .scaleLinear()
        .domain([0, 100])
        .range([(this.#height - this.#margins.b), this.#margins.t]);
    }
    else {
      this.#nScale = d3
        .scaleLinear()
        .domain([0, this.#max])
        .range([(this.#height - this.#margins.b), this.#margins.t]);
    }

    // Adjust for horizontal bar graphs
    if (!this.#vertical) {
      if (log && this.#grouped) {
        this.#nScale = this.#nScale
          // .range([this.#margins.l, this.#width - this.#margins.l - this.#margins.r]);
          .range([this.#margins.l, this.#width - this.#margins.r]);
      }
      else {
        this.#nScale = this.#nScale
          .range([this.#margins.l, this.#width - this.#margins.r]);
      }
    }

    if (this.#nAxisNice) {
      this.#nScale.nice();
    }
  }
  initCSubScale() {
    /* 
    Initialises a bandscale for the categorical axis
    
    Parameters
    -------------------
    undefined
    - Though note that this method relies on values of #data, #cSeries, #categories, #cScale,
      #margins, #subPadding, and #width. Please initialise those before calling the method
      
    Returns
    -------------------
    undefined
    */

    this.#cSubScale = d3
      .scaleBand()
      .domain(this.#categories)
      .range([0, this.#cScales[this.#cScales.length - 1].bandwidth()])
      .padding([this.#subPadding ?? this.#defaultPadding]);
  }
  initColourScale() {
    /*
    Initializes a scaleOrdinal for the colours of the bars.
    */
    this.#colourScale = d3
      .scaleOrdinal()
      .domain(this.#categories)
      .range(this.#colourSeries)
  }
  initTextures() {
    let gridTexture = (stroke, background) => {
      let t = textures.lines()
        .orientation("vertical", "horizontal")
        .size(8)
        .strokeWidth(0.5)
        .shapeRendering("crispEdges")
        .stroke(stroke)
        .background(background);
      this.#container.call(t)
      return t;
    }
    let dotsTexture = (stroke, background) => {
      let t = textures.circles()
        .complement()
        .thicker()
        .radius(1)
        .stroke(stroke)
        .background(background);
      this.#container.call(t)
      return t;
    }
    let diagonalTexture = (stroke, background) => {
      let t = textures.lines()
        .orientation("diagonal")
        .size(10)
        .strokeWidth(1)
        .stroke(stroke)
        .background(background);
      this.#container.call(t)
      return t;
    }

    this.#categories.map((cat, index) => {
      let stroke = 'black'
      let myColour = this.#colourScale(cat)
      let chosenTexture = this.#textureTypeSeries[index % this.#textureTypeSeries.length]

      let t;
      if (chosenTexture == 'solid') {
        t = 'solid';
      }
      else if (chosenTexture == "grid") {
        t = gridTexture(stroke, myColour)
      }
      else if (chosenTexture == "dots") {
        t = dotsTexture(stroke, myColour)
      }
      else if (chosenTexture == "diagonal") {
        t = diagonalTexture(stroke, myColour)
      }

      this.#textureSeries.push(t)
    })

    // console.log(this.#textureSeries)

    // this.#container.call(t);
  }
  initAxes() { //cAxisOptions = {}, nAxisOptions = {}
    /*
    This function initialises the bottom and left scales for the bar graph
    
    Parameters
    -----------------
    cAxisOptions/nAxisOptions (type: object)
    - Objects with settings to configure the categorical and numerical axes. 
    - Input settings as key-value pairs in the objects. 
    - Valid keys are `ticks`, `tickValues`, `tickFormat`, `tickPadding`, and
      `tickSize`.
    - See d3.js documentation for valid values;
    - Also note that this function relies on #cScale and #nScale. 
      Make sure these are initialised.
      
    Returns
    -----------------
    undefined
    */

    //axes options
    let nAxisOptions = {};
    let cAxisOptions = {};

    if (this.#nAxisTickNumber) {
      nAxisOptions['ticks'] = this.#nAxisTickNumber;
    }
    if (this.#gridlines) {
      const gridHeight = this.#height - this.#margins.b - this.#margins.t;
      const gridWidth = this.#width - this.#margins.l - this.#margins.r;
      const gridlineLength = this.#vertical ? -gridWidth : -gridHeight;

      nAxisOptions["tickSizeInner"] = gridlineLength
      nAxisOptions["tickPadding"] = 10
    }
    if (this.#cAxisTickSkip > 0) {
      cAxisOptions['tickValues'] = this.#cScales[this.#cScales.length - 1].domain().filter((d, i) => i % this.#cAxisTickSkip === 0)
    }
    if ((this.#percent && !this.#nTickFormat) || (this.#proportional && !this.#grouped && !this.#nTickFormat)) {
      nAxisOptions["tickFormat"] = d => d + '%';
    }
    if (this.#wholeNumberTicks) {
      nAxisOptions["tickValues"] = this.#nScale.ticks().filter(tick => Number.isInteger(tick));
      nAxisOptions["tickFormat"] = d3.format('d');
    }
    if (this.#nTickFormat) {
      nAxisOptions["tickFormat"] = this.#nTickFormat;
    }
    if (this.#cTickFormat) {
      cAxisOptions["tickFormat"] = this.#cTickFormat;
    }
    if (this.#cTickSizeOuter !== undefined) {
      cAxisOptions["tickSizeOuter"] = this.#cTickSizeOuter;
    }
    if (this.#nTickSizeOuter !== undefined) {
      nAxisOptions["tickSizeOuter"] = this.#nTickSizeOuter;
    }
    if (this.#cTickSizeInner !== undefined) {
      cAxisOptions["tickSizeInner"] = this.#cTickSizeInner;
    }
    if (this.#nTickSizeInner !== undefined) {
      nAxisOptions["tickSizeInner"] = this.#nTickSizeInner;
    }

    // Create axes
    let n = this.#vertical ? d3.axisLeft(this.#nScale) : d3.axisBottom(this.#nScale);
    let c = [];

    this.#cScales.map(scale => {
      c.push(this.#vertical ? d3.axisBottom(scale) : d3.axisLeft(scale));
    })

    // if (!this.#vertical) {
    //   n = d3.axisBottom(this.#nScale);
    //   c = d3.axisLeft(this.#cScales[0]);
    // }

    // Set options
    function setOptions(ax, obj) {
      if (obj.ticks) ax.ticks(obj.ticks);
      if (obj.tickValues) ax.tickValues(obj.tickValues);
      if (obj.tickFormat) ax.tickFormat(obj.tickFormat);
      if (obj.tickPadding) ax.tickPadding(obj.tickPadding);
      if (obj.tickSizeOuter !== undefined) ax.tickSizeOuter(obj.tickSizeOuter);
      if (obj.tickSizeInner !== undefined) ax.tickSizeInner(obj.tickSizeInner);
    }

    setOptions(n, nAxisOptions);
    // console.log(c)
    c.map(c => {
      setOptions(c, cAxisOptions);
    })


    this.#axisGens = { c, n };
  }
  initBarWidth() {
    /*
    Computes width of each bar
    
    Parameters
    ---------------
    undefined
    - Though note that this method relies on #margins, #width, 
      #data, #grouped, and #padding. Initialise those as you'd like first
      
    Returns
    ---------------
    undefined
    */

    if (this.#grouped) {
      this.#barWidth = this.#cSubScale.bandwidth()
    }
    else {
      this.#barWidth = this.#cScales[this.#cScales.length - 1].bandwidth()
    }

    // if (this.#barWidth > this.#width/4) {
    //   this.#barWidth = this.#width/4
    // }
    
    if (this.#uncertaintyWidth.toString().match(this.#percentagePattern)) {
      this.#uncertaintyWidth = this.#barWidth * (parseFloat(this.#uncertaintyWidth.replace("%", ""))/100)
    }
  }
  init() {
    /* 
    This is a generic method that calls all the above methods
    with default parameters. Ie. It initialises a default cScale, nScale,
    stack, barWidth, cAxis, and nAxis. 
    
    Feel free to call this and then some of the more specific methods above
    to adjust a certain variable (ex: the axes only or the cScale only)
    
    Parameters: 
    -------------------
    undefined
    
    Returns:
    -------------------
    undefined
    */
    this.initContainer();
    this.initCategories();
    this.initData();
    this.initcScales();
    // console.log(this.#surKeys)
    // console.log(this.#cScales)
    this.initNScale(this.#log);
    // this.initCScale();
    this.initCSubScale();
    this.initColourScale();
    if (this.#textures) {
      this.initTextures();
    }

    this.initAxes();
    this.initBarWidth();

    return this;
  }
  clear() {
    /* 
    Clears all contents of the SVG container, wrapper
    */

    this.#wrapper
      .select('div.tooltip')
      .remove();
    this.#container
      .selectAll("*")
      .remove();

    return this;
  }
  render() {
    // Render tooltips
    let tooltipEnter, tooltipLeave, tooltipMove;
    if (this.#tooltips) {
      [tooltipEnter, tooltipLeave, tooltipMove] = this.#renderTooltips();
    }
    if (this.#gridlines) {
      // Render axes
      this.#renderAxes();
      // Render bars
      this.#renderBars(tooltipEnter, tooltipLeave, tooltipMove);
    }
    else {
      // Render bars
      this.#renderBars(tooltipEnter, tooltipLeave, tooltipMove);
      // Render axes
      this.#renderAxes();
    }

    //Render average lines
    if (this.#averageLines) {
      this.#renderAverageLines();
    }


    // Render legends
    this.#renderLegend();

    if (this.#addCustomGroup) {
      this.#renderCustomGroup();
    }

    if (this.#averageLines) {
      this.#renderAverageLinesLegend();
    }

    if (this.#barHoverFade) {
      this.#addBarHoverFade();
    }
    if (this.#legendHoverFade) {
      this.#addLegendHoverFade();
    }

    // Render chart titles
    this.#renderTitles();


    // if (this.#interactive) {
    this.#addInteraction();
    // }

    this.#setTabbing();
    if (this.#htmlLegend) {
      this.#setHtmlTabbing();
    }


    if (this.#table) {
      this.#addTable();
    }

    this.#hasRendered = true;

    return this;
  }
  #showNoData(show = true) {
    this.#barGroup
      .attr('opacity', show ? 0 : 1)
      .attr('display', show ? 'none' : 'auto')
    this.#legendGroup
      .attr('display', show ? 'none' : 'auto')
    if (this.#htmlLegend) {
      this.#htmlLegend
        .attr('display', show ? 'none' : 'auto')
    }
    this.#container.select('.noData')
      .attr('display', show ? 'auto' : 'none')
      .attr('opacity', show ? 1 : 0)
  }
  update() {
    if (this.#dataValid) {
      this.#showNoData(false)
      // Update tooltips
      let tooltipEnter, tooltipLeave, tooltipMove;
      if (this.#tooltips) {
        [tooltipEnter, tooltipLeave, tooltipMove] = this.#renderTooltips();
      }

      this.#updateAxes();
      // Update bars
      this.#renderBars(tooltipEnter, tooltipLeave, tooltipMove);
      
      
      //Render average lines
      if (this.#averageLines) {
        this.#renderAverageLines();
      }
  
      // Render legends
      this.#renderLegend();

      if (this.#averageLines) {
        this.#renderAverageLinesLegend();
      }

      if (this.#barHoverFade) {
        this.#addBarHoverFade();
      }
      if (this.#legendHoverFade) {
        this.#addLegendHoverFade();
      }

      // update chart titles
      this.#renderTitles();

      // if (this.#interactive) {
      this.#addInteraction();
      // }

      if (this.#table) {
        this.#addTable();
      }
    }
    else {
      this.#showNoData(true)
      if (this.#table) {
        this.#addTable();
      }
    }

    return this;
  }
  magic() {
    this.init()

    this.#hasRendered ? this.update() : this.render()

    return this
  }
  //#endregion

  //#region =============== HELPER METHODS (PRIVATE) ===================
  #createCKeys(data = this.#data) {
    let cKeys = [];
    data.map(el => {
      if (!cKeys.includes(el[this.#cSeries]))
        cKeys.push(el[this.#cSeries])
    })
    return cKeys;
  }
  #createStackGen(categories = this.#categories) {
    return d3.stack().keys(categories);
  }
  #createProportionalStackData(data = this.#data, categories = this.#categories, stackGen = this.#stackGen) {
    let sData = stackGen(data)
    // console.log(sData)
    sData.map(el => {
      el.map(d => {
        let total = 0
        categories.map(n => {
          total += +d.data[n]
        })
        d["total"] = total;
        d[0] = Math.round(d[0] / total * 100)
        d[1] = Math.round(d[1] / total * 100)
      })
    });
    return sData;
  }
  #rebaseStackData(stackData = this.#stackData, cKeys = this.#cKeys) {
    let newStackData = cKeys.map((ckey, i) => {
      let newRow = []
      stackData.map((el, k) => {
        let newArr = el[i]
        newArr["key"] = el.key
        newRow.push(newArr)
      })
      newRow["key"] = ckey;
      return newRow;
    })
    return newStackData;
  }
  #getCssProperty(element, property) {
    return window.getComputedStyle(element, null).getPropertyValue(property);
  }
  #getFullFont(element) {
    let fontWeight = this.#getCssProperty(element, 'font-weight') || 'normal';
    let fontSize = this.#labelSize ?? (this.#getCssProperty(element, 'font-size') || '16px');
    let fontFamily = this.#getCssProperty(element, 'font-family') || '"Noto Sans",sans-serif';
    return `${fontWeight} ${fontSize} ${fontFamily}`;
  }
  #calculateTextDimensions(text, font) {
    let canvas = this.#calculateTextDimensions.canvas || (this.#calculateTextDimensions.canvas = document.createElement("canvas"));
    let context = canvas.getContext("2d");
    context.font = font;
    let metrics = context.measureText(text);
    // console.log('metrics', metrics)
    let width = metrics.width;
    let height = metrics.fontBoundingBoxAscent;
    return { width, height };
  }
  #getLabel(value, d, isProportionalLabel = true) {
    let newValue;

    if (this.#labelFormat) {
      return this.#labelFormat(value, d)
    }
    newValue = this.#round(value)
    if (isNaN(newValue)) {
      return value;
    }
    newValue = d3.format(`,.${this.#decimalPlaces}f`)(newValue)
    if (this.#isFrench) {
      // newValue = newValue.replaceAll(',', ' ').replaceAll('.', ',')
    }
    // console.log(value)

    return newValue + ((isProportionalLabel || this.#percent) ? '%' : '');
  }
  #labelFitsStackedBar(textWidth, textHeight, nScale, d) {
    if (this.#alwaysDisplayBarLabels)
      return true;
    let xVal = this.#vertical ? textWidth : textHeight;
    let yVal = this.#vertical ? textHeight : textWidth;
    let rectY = Math.abs(nScale(d[0]) - nScale(d[1]))

    // console.log(xVal, this.#barWidth)

    //does the text fit in the rect?
    let fits = yVal <= rectY && xVal <= this.#barWidth;
    if (this.#displayLabelFunction) {
      return this.#displayLabelFunction(this.#getLabel(d[1] - d[0], d, this.#proportional), fits);
    }
    return fits;
  }
  #labelFitsGroupedBar(textWidth, textHeight, d) {
    if (this.#alwaysDisplayBarLabels)
      return true;
    let xVal = this.#vertical ? textWidth : textHeight;
    let paddedWidth = this.#cSubScale.step()

    // console.log(xVal, this.#barWidth)
    let fits = xVal <= paddedWidth;


    if (this.#displayLabelFunction) {
      return this.#displayLabelFunction(this.#getLabel(d[this.#nKey], d, this.#proportional), fits);
    }
    return fits;
  }
  #round(number) {
    if (!isNaN(this.#decimalPlaces)) {
      let multiplier = Math.pow(10, this.#decimalPlaces)
      return Math.round(number * multiplier) / multiplier
    }
    else {
      return number;
    }
  }

  calcGroupedXPos(d) {
    // console.log(d)
    let xPos = 0;

    this.#cSeries.map((c, i) => {
      xPos += this.#cScales[i](d[c])
      // console.log(this.#cScales)
      // console.log(d.data[c])
    })
    // console.log(xPos)
    return xPos;
  }
  #uncertaintyIsNaN(d) {
    return isNaN(d[this.#upperUncertainty]) || isNaN(d[this.#lowerUncertainty]) || d[this.#upperUncertainty] === "" || d[this.#lowerUncertainty] === "" || (d[this.#upperUncertainty] == 0 && d[this.#lowerUncertainty] == 0);
  }
  #updateUncertaintyLine(selection, key, verticalLine = true) {
    let y1 = this.#vertical ? 'y1' : 'x1';
    let y2 = this.#vertical ? 'y2' : 'x2';
    let x1 = this.#vertical ? 'x1' : 'y1';
    let x2 = this.#vertical ? 'x2' : 'y2';

    // console.log('update uncert')

    selection
      .transition()
      .duration(this.#transitionDuration)
      .attr(y1, d => {
        if (this.#uncertaintyIsNaN(d)) {
          return this.#nScale(0)
        }
        return verticalLine ? this.#nScale(d[this.#lowerUncertainty]) : this.#nScale(d[key]);
      })
      .attr(y2, d => {
        if (this.#uncertaintyIsNaN(d)) {
          return this.#nScale(0)
        }
        return verticalLine ? this.#nScale(d[this.#upperUncertainty]) : this.#nScale(d[key])
      })
      .attr(x1, d => verticalLine ? this.#cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) + this.#cSubScale.bandwidth() / 2 : this.#cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) - this.#uncertaintyWidth / 2 + this.#cSubScale.bandwidth() / 2)
      .attr(x2, d => verticalLine ? this.#cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) + this.#cSubScale.bandwidth() / 2 : this.#cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) + this.#uncertaintyWidth / 2 + this.#cSubScale.bandwidth() / 2)
      .attr('opacity', d => {
        // console.log(this.#uncertaintyIsNaN(d), d)
        return this.#uncertaintyIsNaN(d) ? 0 : 1
      })
  }
  #updateUncertaintyLineRemove(selection, key, verticalLine = true) {
    let y1 = this.#vertical ? 'y1' : 'x1';
    let y2 = this.#vertical ? 'y2' : 'x2';
    // let x1 = this.#vertical ? 'x1' : 'y1';
    // let x2 = this.#vertical ? 'x2' : 'y2';

    selection
      .transition()
      .duration(this.#transitionDuration)
      .attr(y1, d => this.#nScale(0))
      .attr(y2, d => this.#nScale(0))
      .attr('opacity', 0)
  }
  #renderCustomGroup() {
    if (!this.#customGroup)
      this.#customGroup = this.#container.append('g').attr('class', 'custom')
  }
  barLabelTweenStacked(selection, d) {
    let that = this;
    let oldVal = selection.attr('data-raw-value') //selection.text().replace('%', '');

    let newVal = d[0][1] - d[0][0];
    if (isNaN(newVal)) {
      newVal = d[0].data[d.key]
    }

    let label = this.#getLabel(newVal, d, this.#proportional);

    if (!isNaN(newVal) && !isNaN(oldVal)) {
      const i = d3.interpolate(+oldVal, newVal);
      return function(t) {
        selection.html(that.#getLabel(i(t), d, that.#proportional));
      };
    }
    else {
      selection.html(label)
    }
  }
  #barLabelTweenGrouped(selection, d) {
    let that = this;
    let oldVal = selection.attr('data-raw-value') //selection.text().replace('%', '');

    let newVal = d[this.#nKey];
    // if (isNaN(newVal)){
    //   newVal = d[0].data[d.key]
    // }

    let label = this.#getLabel(newVal, d, this.#proportional);

    if (!isNaN(newVal) && !isNaN(oldVal)) {
      const i = d3.interpolate(+oldVal, newVal);
      return function(t) {
        selection.html(that.#getLabel(i(t), d, that.#proportional));
      };
    }
    else {
      selection.html(label)
    }
  }
  #calcBarHeight(height) {
    if (height == 0 || isNaN(height)) {
      return 0.1
    }
    else if (height <= this.#minBarSize) {
      return this.#minBarSize
    }
    else {
      return height
    }
  }
  // if (this.#labelPosition) {
  //     //top
  //     if (this.#labelPosition == this.#validLabelPositions[0]) {
  //       const input = isNaN(d[this.#nKey]) ? 0 : (this.#displayUncertainties && d[this.#upperUncertainty] ? d[this.#upperUncertainty] : d[this.#nKey]);
  //       return this.#nScale(input) + (this.#vertical ? -10 : 5)
  //     }
  //     //middle
  //     else if (this.#labelPosition == this.#validLabelPositions[1]) {
  //       const input = isNaN(d[this.#nKey]) ? 0 : d[this.#nKey] / 2;
  //       return this.#nScale(input)
  //     }
  //     //bottom
  //     else if (this.#labelPosition == this.#validLabelPositions[2]) {
  //       return this.#nScale(0) + (isNaN(d[this.#nKey]) ? 0 : (this.#vertical ? -20 : 10))
  //     }
  //     //top-inside
  //     else if (this.#labelPosition == this.#validLabelPositions[3]) {
  //       const input = isNaN(d[this.#nKey]) ? 0 : (this.#displayUncertainties && d[this.#upperUncertainty] ? d[this.#upperUncertainty] : d[this.#nKey]);
  //       return this.#nScale(input) + (this.#vertical ? 10 : -3)
  //     }
  //   }
  //   const input = isNaN(d[this.#nKey]) ? 0 : (this.#displayUncertainties && d[this.#upperUncertainty] ? d[this.#upperUncertainty] : d[this.#nKey]);
  //   return this.#nScale(input) + (this.#vertical ? -10 : 5)
  #determineGroupedLabelPositon(d) {
    // Safely convert numeric strings, including French decimal commas.
    const toFiniteNumber = value => {
        if (typeof value === 'number') {
            return Number.isFinite(value) ? value : NaN;
        }

        if (typeof value !== 'string' || value.trim() === '') {
            return NaN;
        }

        const normalized = value.trim()
            .replace(/\s+/g, '')
            .replace(',', '.');

        const parsed = Number(normalized);
        return Number.isFinite(parsed) ? parsed : NaN;
    };

    const measureValue = toFiniteNumber(d[this.#nKey]);

    const upperValue = this.#displayUncertainties
        ? toFiniteNumber(d[this.#upperUncertainty])
        : NaN;

    const hasMeasureValue = Number.isFinite(measureValue);

    // Only use an upper confidence limit when it is numeric.
    // Otherwise, position the label using the bar's actual value.
    const labelValue = Number.isFinite(upperValue)
        ? upperValue
        : (hasMeasureValue ? measureValue : 0);

    const baseline = this.#nScale(0);

    const safeScale = value => {
        const position = this.#nScale(value);

        if (Number.isFinite(position)) return position;
        if (Number.isFinite(baseline)) return baseline;

        return this.#vertical
            ? this.#height - this.#margins.b
            : this.#margins.l;
    };

    if (this.#labelPosition) {
        // Top
        if (this.#labelPosition == this.#validLabelPositions[0]) {
            return safeScale(labelValue) +
                (this.#vertical ? -10 : 5);
        }

        // Middle
        else if (this.#labelPosition == this.#validLabelPositions[1]) {
            return safeScale(hasMeasureValue ? measureValue / 2 : 0);
        }

        // Bottom
        else if (this.#labelPosition == this.#validLabelPositions[2]) {
            return safeScale(0) +
                (hasMeasureValue ? (this.#vertical ? -20 : 10) : 0);
        }

        // Top-inside
        else if (this.#labelPosition == this.#validLabelPositions[3]) {
            return safeScale(labelValue) +
                (this.#vertical ? 10 : -3);
        }
    }

    return safeScale(labelValue) +
        (this.#vertical ? -10 : 5);
  }
  #replaceHtmlTagsWithBrackets(htmlString) {
    // Regular expression to match HTML tags:
    // < followed by any characters that are not > (non-greedy), then >
    // The 'g' flag ensures all occurrences are replaced.
    const regex = /<[^>]+>/g;

    // Replace all matched HTML tags with empty strings
    try {
      const textWithoutTags = htmlString.toString().replaceAll(regex, "");
      // Now, you can wrap the remaining text in regular brackets
      return textWithoutTags;
    }
    catch (e) {
      return htmlString;
    }
  }
  #renderBars(tooltipEnter, tooltipLeave, tooltipMove) {
    if (!this.#barGroup)
      this.#barGroup = this.#container.append('g').attr('class', 'bars')

    let bars = this.#barGroup

    // Save private fields (can't access 'this' when rendering bars)
    const that = this;
    const cSeriesLast = this.#cSeries[this.#cSeries.length - 1];
    const cSeries = this.#cSeries
    const categories = this.#categories;
    const nScale = this.#nScale;
    const cScales = this.#cScales;
    const cScale = this.#cScales[this.#cScales.length - 1];
    const cSubScale = this.#cSubScale;
    const barWidth = this.#barWidth;
    const graphWidth = this.#width;
    const barLabels = this.#barLabels;
    const colourScale = this.#colourScale;
    const loadAnimation = this.#loadAnimation; // this doesn't do anything right now
    const proportional = this.#proportional;
    const grouped = this.#grouped;

    // console.log("cScales", cScales);


    const categoryLookup = this.#categoryLookup;
    const categoryReverseLookup = this.#categoryReverseLookup;

    // Vertical / horizontal adjustment
    const vertical = this.#vertical;
    const x = vertical ? 'x' : 'y';
    const y = vertical ? 'y' : 'x';
    const h = vertical ? 'height' : 'width';
    const w = vertical ? 'width' : 'height';
    const verticalTextAnchor = vertical ? 'middle' : (this.#labelPosition == 'top-inside' ? 'end' : 'start');

    // Create subgroups for each bar series
    const first = this.#vertical ? 0 : 1;
    const last = this.#vertical ? 1 : 0;

    const lightFontColour = "white";
    const darkFontColour = "black";

    //colour checkers to determine font color for stacked barcharts
    //https://www.w3.org/TR/2008/REC-WCAG20-20081211/
    const contrastRatio = 4.5;

    let checkContrastToWhite = (hexColour) => {
      return contrastToWhite(hexColour) > contrastRatio;
    };

    let contrastToWhite = (hexColour) => {
      let whiteIlluminance = 1;
      let illuminance = calculateIlluminance(hexColour);
      return whiteIlluminance / illuminance;
    };

    let hex2Rgb = (hexColour) => {
      let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hexColour);
      if (result) {
        //breakdown the matched hexColour
        return {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16)
        }
      }
      else {
        //assume it is rgb, so break it down
        let [r, g, b] = hexColour.match(/\d+/g).map(Number)
        return {
          r: r,
          g: g,
          b: b
        }
      }
    };

    //relative contrast coefficients, relative luminance section of above doc
    const rCC = 0.2126; //red
    const gCC = 0.7152; //green
    const bCC = 0.0722; //blue
    const gamma = 2.4;

    let calculateIlluminance = (hexColour) => {
      let rgbColour = hex2Rgb(hexColour);
      let r = rgbColour.r,
        g = rgbColour.g,
        b = rgbColour.b;
      let a = [r, g, b].map(function(v) {
        v /= 255;
        return (v <= 0.03928) ?
          v / 12.92 :
          Math.pow(((v + 0.055) / 1.055), gamma);
      });
      return a[0] * rCC + a[1] * gCC + a[2] * bCC;
    };


    //log of 0 does not exist, cannot have 0 on a log scale
    let lowestNValue = this.#grouped && this.#log ? this.#logMin : 0;

    //used for mono category charts (only one grouping in legend)
    let rectCount = 0;

    let createUncertaintyLine = (selection, id, key, verticalLine = true) => {
      let y1 = this.#vertical ? 'y1' : 'x1';
      let y2 = this.#vertical ? 'y2' : 'x2';
      let x1 = this.#vertical ? 'x1' : 'y1';
      let x2 = this.#vertical ? 'x2' : 'y2';

      selection.append('line')
        // .attr('class', 'uncertainty')
        .attr('data-uncertainty', id)
        // .attr("fill", 'black')

        .attr("stroke", 'black')
        .attr(y1, d => {
          if (this.#uncertaintyIsNaN(d)) {
            return this.#nScale(0)
          }
          return verticalLine ? this.#nScale(d[this.#lowerUncertainty]) : this.#nScale(d[key])
        })
        .attr(y2, d => {
          if (this.#uncertaintyIsNaN(d)) {
            return this.#nScale(0)
          }
          return verticalLine ? this.#nScale(d[this.#upperUncertainty]) : this.#nScale(d[key])
        })
        .attr(x1, d => verticalLine ? cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) + barWidth / 2 : cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) - this.#uncertaintyWidth / 2 + barWidth / 2)
        .attr(x2, d => verticalLine ? cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) + barWidth / 2 : cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) + this.#uncertaintyWidth / 2 + barWidth / 2)
        .attr('opacity', 0)
        .transition()
        .duration(this.#transitionDuration)
        .attr('opacity', d => this.#uncertaintyIsNaN(d) ? 0 : 1)

    }

    let determineRectFill = (d, i, key) => {
      let myColour;
      if (this.#categories.length >= 1 && this.#categoryKey) {
        myColour = this.#getColour(key, i)
      }
      else {
        if (this.#noCategoryColourScale) {
          myColour = this.#noCategoryColourScale(this.#grouped ? d[this.#cSeries[this.#cSeries.length - 1]] : d[0].data[this.#cSeries[this.#cSeries.length - 1]])
        }
        // else {
        //   myColour = this.#colourSeries[rectCount++ % this.#colourSeries.length];
        //   rectCount = 1;
        // }
        else if (this.#colourSeries.length == 1) {
          myColour = this.#colourSeries[0]
        }
        else {
          let c = this.#grouped ? d[this.#cSeries[this.#cSeries.length - 1]] : d[0].data[this.#cSeries[this.#cSeries.length - 1]]
          let colour_index = this.#cScales[this.#cScales.length - 1].domain().indexOf(c);
          myColour = this.#colourSeries[colour_index];
        }
        // console.log(myColour, this.#colourSeries)
      }

      //if there's a custom colour function, give it the data and calculated colour
      if (this.#rectFillFunction) {
        return this.#rectFillFunction(d, myColour)
      }

      return myColour;
    }

    // for stacked bar graphs
    if (!this.#grouped) {
      // console.log("stackData", this.#stackData)
      let barGroups = bars
        .selectAll("g[data-layer='0']")
        .data(this.#stackData)
        // .data(this.#groupData)
        .join(
          (enter) => {
            let g = enter.append('g').attr('class', 'bar-group')
              .attr('aria-label', d => {
                // console.log(d)
                return d[0] // key
              })
              .attr('data-layer', 0)
              .attr('data-remove', 1)

            this.#cSeries.map((c, i) => {
              if (i != 0) {
                g = g
                  .selectAll('g')
                  .data(d => {
                    return d[1]
                  })
                  .join('g')

                g
                  .attr('class', 'bar-group')
                  .attr('aria-label', d => {
                    // console.log(d)
                    return d[0] // key
                  })
                  .attr('data-layer', i)
                  .attr('opacity', 1)
              }
            })

            let rect = g
              .selectAll('rect')
              .data(d => {
                // console.log(d)
                return d[1]
              })
              .join('rect')

            rect
              .attr(x, d => {
                // console.log(d)
                // return cScale(d.data[cSeries])
                return this.calcGroupedXPos(d[0].data)
              })
              .attr(w, barWidth)
              .attr(y, d => nScale(lowestNValue))
              .attr('opacity', 0)
              .attr('class', d => categoryLookup[d.key])
              .attr('fill', (d, i) => {
                return determineRectFill(d, i, d.key)
              })
              .transition()
              .duration(this.#transitionDuration)
              .attr(y, d => {
                let yVal = d[0][last];
                const input = isNaN(yVal) ? 0 : yVal;
                // console.log(yVal);
                return nScale(input);
              })
              .attr(h, d => {
                let height = nScale(d[0][first]) - nScale(d[0][last])
                return this.#calcBarHeight(height)
              })
              .attr('opacity', d => {
                return isNaN(d[0][last]) ? 0 : 1;
              })


            rect
              .attr('aria-label', d => {
                // console.log(d)
                if (d.key) {
                  return `${d.key}: ${this.#replaceHtmlTagsWithBrackets(this.#getLabel(d[0][1] - d[0][0], d, proportional))}`
                }
                else {
                  return `${this.#replaceHtmlTagsWithBrackets(this.#getLabel(d[0][1] - d[0][0], d, proportional))}`
                }
              })
              .attr('tabindex', -1)

            rect
              .on('mouseenter', tooltipEnter)
              // .on('focus', (e, d) => {
              //   tooltipEnter(e, d)
              // })
              .on('mouseleave', tooltipLeave)
              // .on('focus.bar', tooltipLeave)
              .on('mousemove', tooltipMove);

            // if (this.#interactive) {
            rect.attr('cursor', this.#interactive ? 'pointer' : 'auto')
            // }

            // creates bar labels
            if (barLabels) {
              let text = g
                .selectAll('text.bar-label:not(.stackedSum)')
                .data(d => {
                  // console.log(d)
                  return d[1]
                })
                .join('text')

              text
                .attr('pointer-events', 'none')
                .attr('class', d => {
                  return `bar-label ${categoryLookup[d.key]}-label`
                })
                .attr('data-raw-value', d => {
                  let val = d[0][1] - d[0][0]
                  if (isNaN(val)) {
                    return d[0].data[d.key];
                  }
                  else {
                    return val;
                  }
                })
                .attr('fill', (d, i) => {
                  // return checkContrastToWhite(colourScale(d.key)) ? lightFontColour : darkFontColour;
                  return checkContrastToWhite(determineRectFill(d, i, d.key)) ? lightFontColour : darkFontColour;
                })
                .attr("alignment-baseline", 'middle')
                .attr('dominant-baseline', 'middle')
                .attr('text-anchor', 'middle')
                // .on('mouseenter', tooltipEnter)
                // .on('mouseleave', tooltipLeave)
                // .on('mousemove', tooltipMove)
                .html(d => {
                  // console.log(d)
                  if (typeof d[0][last] == 'number' && d[0][1] - d[0][0] >= 0) {
                    return this.#getLabel(d[0][1] - d[0][0], d, proportional);
                  }
                  else {
                    //NaN values
                    return d[0].data[d.key]
                  }
                });
              text
                .attr('opacity', 0)
                .attr(x, d => {
                  // console.log(d)
                  // console.log(cScale(d.data[cSeries]))
                  // return cScale(d.data[cSeries]) + barWidth / 2
                  return this.calcGroupedXPos(d[0].data) + barWidth / 2
                })
                .attr(y, d => nScale(lowestNValue))
                .transition()
                .duration(this.#transitionDuration)
                .attr(y, d => {
                  let avg = (d[0][first] + d[0][last]) / 2
                  // console.log(d)
                  if (avg != 0 && !isNaN(avg)) {
                    return nScale(avg)
                  }
                  else {
                    return nScale(lowestNValue)
                  }
                })
                .attr('opacity', function(d) {
                  let dimensions = that.#calculateTextDimensions(that.#getLabel(d[0][1] - d[0][0], d, proportional), that.#getFullFont(this))
                  return that.#labelFitsStackedBar(dimensions.width, dimensions.height, nScale, d[0]) ? 1 : 0;
                })
                .on('end', function(d) {
                  let selection = d3.select(this);
                  selection.attr('display', function(d) {
                    let dimensions = that.#calculateTextDimensions(that.#getLabel(d[0][1] - d[0][0], d, proportional), that.#getFullFont(this))
                    return that.#labelFitsStackedBar(dimensions.width, dimensions.height, nScale, d[0]) ? 'block' : 'none';
                  })
                })

            }

            if (this.#displayStackedSums) {
              let stackedSum = g.selectAll('text.stackedSum')
                .data(d => {
                  let dataArr = d[1]
                  let val = dataArr[dataArr.length - 1][0][1] //get upper value of last item in the stacked array
                  let xPos = this.calcGroupedXPos(dataArr[0][0].data) + barWidth / 2
                  let datum = {
                    data: d[1],
                    value: val,
                    xPos: xPos
                  }
                  return [datum];
                })
                .join('text')
                .attr('class', 'bar-label stackedSum')
                .attr("alignment-baseline", this.#vertical ? 'auto' : "middle")
                .attr('dominant-baseline', this.#vertical ? 'auto' : "middle")
                .attr('text-anchor', this.#vertical ? 'middle' : "auto")
                .attr(x, d => d.xPos)
                .attr(y, this.#nScale(0))
                .attr('opacity', 0)
                .html(d => this.#getLabel(d.value, d, this.#proportional))

              stackedSum
                .transition()
                .duration(this.#transitionDuration)
                .attr(y, d => this.#nScale(d.value) + (this.#vertical ? -5 : 5))
                .attr('opacity', 1)
            }
          },
          (update) => {
            // console.log('updateStacked', update)
            // console.log('updatRect', update.selectAll('rect'))
            let g = update
              .attr('class', 'bar-group')
              .attr('aria-label', d => {
                // console.log(d)
                return d[0] // key
              })

            g.transition()
              .duration(this.#transitionDuration)
              .attr('data-remove', 1)

            let d0_rects = bars.selectAll("g[data-layer='0'] > rect");
            let d1 = bars.selectAll("g[data-layer='1']");

            // console.log('d0_rects', d0_rects);
            // console.log(d1)

            if (this.#cSeries.length == 1 && !d1.empty()) {
              console.log("removing")
              d1
                // .transition().duration(this.#transitionDuration)
                // .attr('opacity', 0)
                .remove()
            }
            else if (this.#cSeries.length > 1 &&
              d1.empty()
            ) { //BROOOOOOOKEN WHEN GOING FROM 3 TO 4 BARGROUPS IN THE CSERIES BOTTOM LEVEL TO TOP LEVEL - as of 2025-09-16, next else if fixes broken?
              console.log("removing lingering rects")
              bars.selectAll("rect").remove()
              bars.selectAll("text").remove()
              bars.selectAll('g.uncertainty').remove()
            }
            else if (this.#cSeries.length > 1 && !d0_rects.empty()) {
              console.log("removing lingering rects going up")
              bars.selectAll("g[data-layer='0'] > rect").remove()
              bars.selectAll("g[data-layer='0'] > text").remove()
              bars.selectAll("g[data-layer='0'] > g.uncertainty").remove()
            }

            this.#cSeries.map((c, i) => {
              if (i != 0) {
                g
                  .selectAll(`g[data-layer='${i}']`)
                  .data(d => {
                    return d[1]
                  })
                  // .join('g')
                  .join(
                    enter => {
                      g = enter.append('g')
                        .attr('class', 'bar-group')
                        .attr('aria-label', d => {
                          // console.log(d)
                          return d[0] // key
                        })
                        .attr('data-layer', i)
                        .attr('opacity', 1)
                    },
                    update => {
                      // console.log('midg', update)
                      let newg = update
                        .attr('class', 'bar-group')
                        .attr('aria-label', d => {
                          // console.log(d)
                          return d[0] // key
                        })
                        .attr('data-layer', i)
                        .transition().duration(this.#transitionDuration)
                        .attr('opacity', 1)
                      g = g.merge(newg)
                    },
                    exit => {
                      //remove rectangles in removed groups to be removed
                      exit.selectAll('rect').transition().duration(this.#transitionDuration)
                        // .attr('opacity', 0)
                        .attr(h, 0)
                        .attr(y, nScale(lowestNValue))
                        .remove()

                      exit.selectAll('text').transition().duration(this.#transitionDuration)
                        .attr(y, nScale(lowestNValue))
                        .remove()

                      //remove groups
                      exit
                        .attr('opacity', 1)
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', 0)
                        .remove();
                    }
                  )

                // g
                //   .attr('class', 'bar-group')
                //   .attr('aria-label', d => {
                //     // console.log(d)
                //     return d[0] // key
                //   })
                //   .attr('data-layer', i)
              }
            })

            // console.log(g)

            let updateRect = selection => {
              selection
                .attr('aria-label', d => {
                  if (d.key) {
                    return `${d.key}: ${this.#replaceHtmlTagsWithBrackets(this.#getLabel(d[0][1] - d[0][0], d, proportional))}`
                  }
                  else {
                    return `${this.#replaceHtmlTagsWithBrackets(this.#getLabel(d[0][1] - d[0][0], d, proportional))}`
                  }
                })
                .attr(w, function(d) {
                  let value = d3.select(this).attr(w)
                  if (value === null)
                    return barWidth;
                  else
                    return value;
                })
                .attr('class', d => categoryLookup[d.key])
                .attr(x, function(d) {
                  let value = d3.select(this).attr(x)
                  if (value === null)
                    return that.calcGroupedXPos(d[0].data)
                  else
                    return value;
                })
                .attr(y, function(d) {
                  let value = d3.select(this).attr(y)
                  if (value === null)
                    return nScale(lowestNValue);
                  else
                    return value;
                })
                .on('mouseenter', tooltipEnter)
                .on('mouseleave', tooltipLeave)
                .on('mousemove', tooltipMove)
                .transition()
                .duration(this.#transitionDuration)
                .attr(y, d => {
                  let yVal = d[0][last];
                  const input = isNaN(yVal) ? 0 : yVal;
                  // console.log(yVal);
                  return nScale(input);
                })
                .attr(h, d => {
                  let height = nScale(d[0][first]) - nScale(d[0][last])
                  return this.#calcBarHeight(height)
                })
                .attr(x, d => {
                  // console.log(d)
                  // return cScale(d.data[cSeries])
                  return this.calcGroupedXPos(d[0].data)
                })
                .attr(w, barWidth)
                // .attr('opacity', 1)
                .attr('fill', (d, i) => {
                  return determineRectFill(d, i, d.key)
                })
                .attr('opacity', d => {
                  return isNaN(d[0][last]) ? 0 : 1;
                })

              // if (this.#interactive) {
              selection.attr('cursor', this.#interactive ? 'pointer' : 'auto')
              // }
            }

            let rect = g.selectAll('rect')
              .data(d => d[1])
              .join(
                (enter) => {
                  updateRect(enter.append('rect'))
                },
                (update) => {
                  updateRect(update)
                },
                (exit) => {
                  exit.transition().duration(this.#transitionDuration)
                    .attr('opacity', 0)
                    .attr(h, 0)
                    .attr(y, nScale(lowestNValue))
                    .remove()
                }
              )

            // // update bar labels
            if (barLabels) {

              let updateText = selection => {
                selection
                  .attr("alignment-baseline", 'middle')
                  .attr('dominant-baseline', 'middle')
                  .attr('text-anchor', 'middle')
                  //for new text that aren't in new groups, set default values before transition. Avoids transitioning from top left
                  .attr(x, function(d) {
                    let value = d3.select(this).attr(x)
                    if (value === null)
                      return that.calcGroupedXPos(d[0].data) + barWidth / 2;
                    else
                      return value;
                  })
                  .attr(y, function(d) {
                    let value = d3.select(this).attr(y)
                    if (value === null || isNaN(value))
                      return nScale(0);
                    else
                      return value;
                  })
                  .attr('class', d => {
                    return `bar-label ${categoryLookup[d.key]}-label`
                  })
                  .attr('display', 'block')
                  .transition()
                  .duration(this.#transitionDuration)
                  .attr('fill', (d, i) => {
                    return checkContrastToWhite(determineRectFill(d, i, d.key)) ? lightFontColour : darkFontColour;
                  })
                  .attr(x, d => {
                    return this.calcGroupedXPos(d[0].data) + barWidth / 2
                  })
                  .attr(y, d => {
                    let avg = (d[0][first] + d[0][last]) / 2
                    if (avg != 0 && !isNaN(avg)) {
                      return nScale(avg)
                    }
                    else {
                      return nScale(lowestNValue)
                    }
                  })
                  .attr('opacity', function(d) {
                    let dimensions = that.#calculateTextDimensions(that.#getLabel(d[0][1] - d[0][0], d, proportional), that.#getFullFont(this))
                    return that.#labelFitsStackedBar(dimensions.width, dimensions.height, nScale, d[0]) ? 1 : 0;
                  })
                  .tween("text", function(d) {
                    let selection = d3.select(this);
                    return that.barLabelTweenStacked(selection, d)
                  })
                  .attr('data-raw-value', function(d) {
                    let selection = d3.select(this);
                    let val = d[0][1] - d[0][0];
                    if (!isNaN(val) && isNaN(selection.attr('data-raw-value'))) {
                      selection.attr('data-raw-value', 0)
                    }
                    else if (isNaN(val)) {
                      //if it's not a number, make it the raw value
                      return d[0].data[d.key]
                    }
                    // else {
                    return val
                    // }
                  })
                  .on('end', function(d) {
                    let selection = d3.select(this);
                    selection.attr('display', function(d) {
                      let dimensions = that.#calculateTextDimensions(that.#getLabel(d[0][1] - d[0][0], d, proportional), that.#getFullFont(this))
                      return that.#labelFitsStackedBar(dimensions.width, dimensions.height, nScale, d[0]) ? 'block' : 'none';
                    })
                  })
              }

              let text = g
                .selectAll('text:not(.stackedSum)')
                .data(d => d[1])
                // .join('text')
                .join(
                  (enter) => {
                    updateText(enter.append('text'))
                  },
                  (update) => {
                    updateText(update)
                  },
                  (exit) => {
                    exit
                      .transition()
                      .duration(this.#transitionDuration)
                      .attr('opacity', 0)
                      .attr(y, nScale(lowestNValue))
                      .remove()
                  }
                )
            }
            else {
              update
                .selectAll('text:not(.stackedSum)')
                .remove()
            }

            if (this.#displayStackedSums) {
              let updateStackedSum = selection => {
                selection
                  .attr('class', 'bar-label stackedSum')
                  .attr("alignment-baseline", this.#vertical ? 'auto' : "middle")
                  .attr('dominant-baseline', this.#vertical ? 'auto' : "middle")
                  .attr('text-anchor', this.#vertical ? 'middle' : "auto")
                  // Preserve current position before transition (avoids jumping from 0,0)
                  .attr(x, function(d) {
                    let value = d3.select(this).attr(x)
                    // console.log(value)
                    if (value === null)
                      return d.xPos;
                    else
                      return value;
                  })
                  .attr(y, function(d) {
                    let value = d3.select(this).attr(y)
                    if (value === null || isNaN(value))
                      return that.#nScale(0);
                    else
                      return value;
                  })
                  .html(d => this.#getLabel(d.value, d, this.#proportional))
                  .transition()
                  .duration(this.#transitionDuration)
                  .attr(y, d => this.#nScale(d.value) + (this.#vertical ? -5 : 5))
                  .attr(x, d => d.xPos)
                  .attr('opacity', 1)
              }

              update.selectAll('text.stackedSum')
                .data(d => {
                  let dataArr = d[1]
                  let val = dataArr[dataArr.length - 1][0][1] //get upper value of last item in the stacked array
                  let xPos = this.calcGroupedXPos(dataArr[0][0].data) + barWidth / 2
                  return [{
                    data: d[1],
                    value: val,
                    xPos: xPos
                  }];
                })
                .join(
                  enter => updateStackedSum(enter.append('text').attr('opacity', 0)),
                  update => updateStackedSum(update),
                  exit => exit
                    .transition()
                    .duration(this.#transitionDuration)
                    .attr('opacity', 0)
                    .attr(y, nScale(lowestNValue))
                    .remove()
                )
            }
          },
          (exit) => {
            exit.selectAll('*')
              .transition()
              .duration(this.#transitionDuration)
              .attr('opacity', 0)
              .attr(h, 0)
              .attr(y, nScale(lowestNValue))
              .remove()

            exit
              .transition()
              .duration(this.#transitionDuration)
              .attr('data-remove', 0)
              .remove()
          })
    }

    // for grouped bar graphs
    else {
      // console.log("groupData", this.#groupData)
      bars
        // Create groups and update loops for data changes
        .selectAll("g[data-layer='0']")
        // .data(groupedData)
        .data(this.#groupData)
        .join(
          enter => {
            // let groups = []

            let g = enter.append('g').attr('class', 'bar-group')
              .attr('aria-label', d => {
                // console.log(d)
                return d[0] // key
              })
              .attr('data-layer', 0)
              .attr('tabindex', -1)
              .attr('data-remove', 1)

            this.#cSeries.map((c, i) => {
              if (i != 0) {
                g = g
                  .selectAll('g')
                  .data(d => {
                    return d[1]
                  })
                  .join('g')

                g
                  .attr('class', 'bar-group')
                  .attr('aria-label', d => {
                    // console.log(d)
                    return d[0] // key
                  })
                  .attr('data-layer', i)
                  .attr('opacity', 1)
                  .attr('tabindex', -1)
              }
            })

            let rect = g
              .selectAll('rect')
              .data(d => {
                // console.log(d[1]);
                return d[1]
              })
              .join('rect')

            rect
              .attr('tabindex', -1)
              .attr('aria-label', d => {
                if (this.#categoryKey) {
                  return `${d[this.#categoryKey]}: ${this.#replaceHtmlTagsWithBrackets(this.#getLabel(d[this.#nKey], d, proportional))}`
                }
                else {
                  return `${this.#replaceHtmlTagsWithBrackets(this.#getLabel(d[this.#nKey], d, proportional))}`
                }
              })
              .attr('opacity', 1)
              .attr('fill', (d, i) => {
                return determineRectFill(d, i, d[this.#categoryKey])
              })
              .attr('class', d => {
                return categoryLookup[d[this.#categoryKey]]
              })
              .attr(y, d => {
                return nScale(lowestNValue);
              })
              .attr(x, (d, i) => {
                return cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d)
              })
              .attr(w, barWidth)
              .attr("opacity", 0)
              .transition()
              .duration(this.#transitionDuration)
              .attr('opacity', d => {
                return isNaN(d[this.#nKey]) ? 0 : 1;
              })
              .attr(h, d => {
                let height = Math.abs(nScale(d[this.#nKey]) - nScale(lowestNValue))
                return this.#calcBarHeight(height)
              })
              .attr(y, d => {
                const input = isNaN(d[this.#nKey]) ? 0 : d[this.#nKey];
                return vertical ?
                  nScale(input) :
                  nScale(lowestNValue);
                // return nScale(input)
              })

            rect
              .on('mouseenter', tooltipEnter)
              .on('mouseleave', tooltipLeave)
              .on('mousemove', tooltipMove)

            // if (this.#interactive) {
            rect.attr('cursor', this.#interactive ? 'pointer' : 'auto')
            // }

            // creates bar labels
            if (barLabels) {
              let text = g
                .selectAll('text')
                .data(d => d[1])
                .join('text')

              text
                .attr('class', d => {
                  return `bar-label ${categoryLookup[d[this.#categoryKey]]}-label`
                })
                .attr('data-raw-value', d => {
                  let val = d[this.#nKey]
                  return val;
                })
                .attr('fill', (d, i) => {
                  if (this.#labelPosition && this.#labelPosition != this.#validLabelPositions[0]) {
                    return checkContrastToWhite(determineRectFill(d, i, d[this.#categoryKey])) ? lightFontColour : darkFontColour;
                  }
                  return darkFontColour;
                })
                .attr("alignment-baseline", 'middle')
                .attr('dominant-baseline', 'middle')
                .attr('text-anchor', verticalTextAnchor)
                .attr('opacity', 0)
                .attr(x, (d, i) => {
                  return cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) + barWidth / 2
                })
                .attr(y, d => {
                  return this.#determineGroupedLabelPositon(d)
                })
                .attr('font-size', this.#labelSize)
                .on('mouseenter', tooltipEnter)
                .on('mouseleave', tooltipLeave)
                .on('mousemove', tooltipMove)

              text
                .transition()
                .duration(this.#transitionDuration)
                .attr(y, d => {
                  return this.#determineGroupedLabelPositon(d)
                })
                .attr('opacity', function(d) {
                  let dimensions = that.#calculateTextDimensions(that.#getLabel(d[that.#nKey], d, proportional), that.#getFullFont(this))
                  return that.#labelFitsGroupedBar(dimensions.width, dimensions.height, d) ? 1 : 0;
                })
                .tween("text", function(d) {
                  let selection = d3.select(this);
                  return that.#barLabelTweenGrouped(selection, d)
                })
                .on('end', function(d) {
                  let selection = d3.select(this);
                  selection.attr('display', function(d) {
                    let dimensions = that.#calculateTextDimensions(that.#getLabel(d[that.#nKey], d, proportional), that.#getFullFont(this))
                    return that.#labelFitsGroupedBar(dimensions.width, dimensions.height, d) ? 'block' : 'none';
                  })
                })
            }

            //creates uncertainties
            if (this.#displayUncertainties) {
              g
                .selectAll('g.uncertainty')
                .data(d => d[1])
                .join(
                  enter => {
                    let g = enter.append('g')
                    g
                      .attr('class', 'uncertainty')
                      .attr('tabindex', -1)
                      .attr('data-category', d => categoryLookup[d[this.#categoryKey]])
                      .attr('opacity', 1)

                    createUncertaintyLine(g, 'top', this.#upperUncertainty, false)
                    createUncertaintyLine(g, 'bottom', this.#lowerUncertainty, false)
                    createUncertaintyLine(g, 'connector')
                  }
                )
            }

            if (this.#lod) {
              g.selectAll('line.lod')
                .data(d => d[1])
                .join('line')
                .attr('class', d => `lod ${categoryLookup[d[this.#categoryKey]]}`)
                .attr(`${y}1`, d => {
                  return nScale(lowestNValue);
                })
                .attr(`${y}2`, d => {
                  return nScale(lowestNValue);
                })
                .attr(`${x}1`, (d, i) => {
                  return cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d)
                })
                .attr(`${x}2`, (d, i) => {
                  return cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) + barWidth
                })
                .attr("opacity", 0)
                .attr("display", d => isNaN(d[this.#lod]) || isNaN(d[this.#nKey]) ? "none" : "block")
                .style("stroke-dasharray", 2)
                .attr('stroke', (d, i) => checkContrastToWhite(determineRectFill(d, i, d[this.#categoryKey])) ? lightFontColour : darkFontColour)
                .transition()
                .duration(this.#transitionDuration)
                .attr("opacity", d => isNaN(d[this.#lod]) || isNaN(d[this.#nKey]) ? 0 : 1)
                .attr(`${y}1`, d => {
                  const input = isNaN(d[this.#lod]) ? 0 : d[this.#lod];
                  return vertical ?
                    nScale(input) :
                    nScale(lowestNValue);
                })
                .attr(`${y}2`, d => {
                  const input = isNaN(d[this.#lod]) ? 0 : d[this.#lod];
                  return vertical ?
                    nScale(input) :
                    nScale(lowestNValue);
                })
            }
          },
          update => {
            let g = update
              .attr('class', 'bar-group')
              .attr('aria-label', d => {
                // console.log(d)
                return d[0] // key
              })

            g
              .transition()
              .duration(this.#transitionDuration)
              .attr('data-remove', 1)

            let d0_rects = bars.selectAll("g[data-layer='0'] > rect");
            let d1 = bars.selectAll("g[data-layer='1']");

            // console.log('d0_rects', d0_rects);
            // console.log(d1)

            if (this.#cSeries.length == 1 && !d1.empty()) {
              console.log("removing")
              d1
                // .transition().duration(this.#transitionDuration)
                // .attr('opacity', 0)
                .remove()
            }
            else if (this.#cSeries.length > 1 &&
              d1.empty()
            ) { //BROOOOOOOKEN WHEN GOING FROM 3 TO 4 BARGROUPS IN THE CSERIES BOTTOM LEVEL TO TOP LEVEL - as of 2025-09-16, next else if fixes broken?
              console.log("removing lingering rects")
              bars.selectAll("rect").remove()
              bars.selectAll("text").remove()
              bars.selectAll('g.uncertainty').remove()
            }
            else if (this.#cSeries.length > 1 && !d0_rects.empty()) {
              console.log("removing lingering rects going up")
              bars.selectAll("g[data-layer='0'] > rect").remove()
              bars.selectAll("g[data-layer='0'] > text").remove()
              bars.selectAll("g[data-layer='0'] > g.uncertainty").remove()
            }
            this.#cSeries.map((c, i) => {
              if (i != 0) {
                g
                  .selectAll(`g[data-layer='${i}']`)
                  .data(d => {
                    return d[1]
                  })
                  // .join('g')
                  .join(
                    enter => {
                      g = enter.append('g')
                        .attr('class', 'bar-group')
                        .attr('aria-label', d => {
                          // console.log(d)
                          return d[0] // key
                        })
                        .attr('data-layer', i)
                        .attr('opacity', 1)
                    },
                    update => {
                      let newg = update
                        .attr('class', 'bar-group')
                        .attr('aria-label', d => {
                          // console.log(d)
                          return d[0] // key
                        })
                        .attr('data-layer', i)
                        .transition().duration(this.#transitionDuration)
                        .attr('opacity', 1)
                      g = g.merge(newg)
                    },
                    exit => {
                      //remove groups
                      exit
                        .attr('opacity', 1)
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', 0)
                        .remove();
                    }
                  )
              }
            })

            let updateRect = selection => {
              selection
                .attr('class', d => {
                  return categoryLookup[d[this.#categoryKey]]
                })
                .attr('aria-label', d => {
                  if (this.#categoryKey) {
                    return `${d[this.#categoryKey]}: ${this.#replaceHtmlTagsWithBrackets(this.#getLabel(d[this.#nKey], d, proportional))}`
                  }
                  else {
                    return `${this.#replaceHtmlTagsWithBrackets(this.#getLabel(d[this.#nKey], d, proportional))}`
                  }
                })
                .attr(w, function(d) {
                  let value = d3.select(this).attr(w)
                  if (value === null)
                    return barWidth;
                  else
                    return value;
                })
                .attr(x, function(d, i) {
                  let value = d3.select(this).attr(x)
                  if (value === null)
                    return cSubScale(d[that.#categoryKey]) + that.calcGroupedXPos(d)
                  else
                    return value;
                })
                .attr(y, function(d) {
                  let value = d3.select(this).attr(y)
                  if (value === null)
                    return nScale(lowestNValue);
                  else
                    return value;
                })
                .on('mouseenter', tooltipEnter)
                .on('mouseleave', tooltipLeave)
                .on('mousemove', tooltipMove)
                .transition()
                .duration(this.#transitionDuration)
                .attr('opacity', d => {
                  return isNaN(d[this.#nKey]) ? 0 : 1;
                })
                .attr('fill', (d, i) => {
                  return determineRectFill(d, i, d[this.#categoryKey])
                })
                // .attr('class', d => categoryLookup[d[this.#categoryKey]])
                .attr(x, (d, i) => {
                  return cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d)
                })
                .attr(w, barWidth)
                .attr(h, d => {
                  let height = Math.abs(nScale(d[this.#nKey]) - nScale(lowestNValue))
                  return this.#calcBarHeight(height)
                })
                .attr(y, d => {
                  const input = isNaN(d[this.#nKey]) ? 0 : d[this.#nKey];
                  return vertical ?
                    nScale(input) :
                    nScale(lowestNValue);
                })

              // if (this.#interactive) {
              selection.attr('cursor', this.#interactive ? 'pointer' : 'auto')
              // }
            }

            let rect = g
              .selectAll('rect')
              .data(d => d[1])
              .join(
                enter => {
                  updateRect(enter.append('rect'))
                },
                update => {
                  // console.log('updateRect', update)
                  updateRect(update)
                },
                exit => {
                  exit.transition().duration(this.#transitionDuration)
                    .attr('opacity', 0)
                    .attr(h, 0)
                    .attr(y, nScale(lowestNValue))
                    .remove()
                }
              )

            //update bar Labels
            if (barLabels) {
              let updateText = selection => {
                selection
                  .attr('class', d => {
                    return `bar-label ${categoryLookup[d[this.#categoryKey]]}-label`
                  })
                  .attr("alignment-baseline", 'middle')
                  .attr('dominant-baseline', 'middle')
                  .attr('text-anchor', verticalTextAnchor)
                  .attr(x, function(d, i) {
                    let value = d3.select(this).attr(x)
                    if (value === null)
                      return cSubScale(d[that.#categoryKey]) + that.calcGroupedXPos(d) + barWidth / 2;
                    else
                      return value;
                  })
                  .attr(y, function(d) {
                    let value = d3.select(this).attr(y)
                    if (value === null)
                      return that.#determineGroupedLabelPositon(d)
                    else
                      return value;
                  })
                  .attr('font-size', function(d) {
                    let value = d3.select(this).attr('font-size')
                    if (value === null) {
                      return that.#labelSize
                    }
                    else {
                      return value;
                    }
                  })
                  .attr('display', 'block')
                  .on('mouseenter', tooltipEnter)
                  .on('mouseleave', tooltipLeave)
                  .on('mousemove', tooltipMove)

                selection
                  .transition()
                  .duration(this.#transitionDuration)
                  .attr('fill', (d, i) => {
                    if (this.#labelPosition && this.#labelPosition != this.#validLabelPositions[0]) {
                      return checkContrastToWhite(determineRectFill(d, i, d[this.#categoryKey])) ? lightFontColour : darkFontColour;
                    }
                    return darkFontColour;
                  })
                  .attr(y, d => {
                    return this.#determineGroupedLabelPositon(d)
                  })
                  .attr(x, (d, i) => {
                    return cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) + barWidth / 2
                  })
                  .attr('opacity', function(d) {
                    let dimensions = that.#calculateTextDimensions(that.#getLabel(d[that.#nKey], d, proportional), that.#getFullFont(this))
                    return that.#labelFitsGroupedBar(dimensions.width, dimensions.height, d) ? 1 : 0;
                  })
                  .attr('font-size', this.#labelSize)
                  .tween("text", function(d) {
                    let selection = d3.select(this);
                    return that.#barLabelTweenGrouped(selection, d)
                  })
                  .attr('data-raw-value', function(d) {
                    let selection = d3.select(this);
                    let val = d[that.#nKey];
                    if (!isNaN(val) && isNaN(selection.attr('data-raw-value'))) {
                      selection.attr('data-raw-value', 0);
                    }
                    return val;
                  })
                  .on('end', function(d) {
                    let selection = d3.select(this);
                    selection.attr('display', function(d) {
                      let dimensions = that.#calculateTextDimensions(that.#getLabel(d[that.#nKey], d, proportional), that.#getFullFont(this));
                      return that.#labelFitsGroupedBar(dimensions.width, dimensions.height, d) ? 'block' : 'none';
                    })
                  })
              }

              let text = g
                .selectAll('text')
                .data(d => d[1])
                .join(
                  enter => {
                    updateText(enter.append('text'))
                  },
                  update => {
                    updateText(update)
                  },
                  exit => {
                    exit
                      .transition()
                      .duration(this.#transitionDuration)
                      .attr('opacity', 0)
                      .attr(y, nScale(lowestNValue))
                      .remove()
                  }
                )
            }
            else {
              update
                .selectAll('text')
                .remove()
            }

            //update uncertainties
            if (this.#displayUncertainties) {
              g
                .selectAll('g.uncertainty')
                .data(d => d[1])
                .join(
                  enter => {
                    let g = enter.append('g')
                    g
                      .attr('class', 'uncertainty')
                      .attr('tabindex', -1)
                      .attr('data-category', d => categoryLookup[d[this.#categoryKey]])
                      .attr('opacity', 1)

                    createUncertaintyLine(g, 'top', this.#upperUncertainty, false)
                    createUncertaintyLine(g, 'bottom', this.#lowerUncertainty, false)
                    createUncertaintyLine(g, 'connector')
                  },
                  update => {
                    update
                      .attr('data-category', d => categoryLookup[d[this.#categoryKey]])
                      .transition()
                      .duration(this.#transitionDuration)
                      .attr('opacity', 1)
                    this.#updateUncertaintyLine(update.select(`line[data-uncertainty='top']`), this.#upperUncertainty, false)
                    this.#updateUncertaintyLine(update.select(`line[data-uncertainty='bottom']`), this.#lowerUncertainty, false)
                    this.#updateUncertaintyLine(update.select(`line[data-uncertainty='connector']`))
                  },
                  exit => {
                    exit
                      .transition()
                      .duration(this.#transitionDuration)
                      .attr('opacity', 0)
                      .attr(y, nScale(lowestNValue))
                      .remove()
                  }
                )
            }
            else {
              update
                .selectAll('g.uncertainty')
                .transition()
                .duration(this.#transitionDuration)
                .attr('opacity', 0)
                .remove()
            }

            //update lod lines
            if (this.#lod) {

              let updateLod = selection => {
                selection
                  .attr('class', d => `lod ${categoryLookup[d[this.#categoryKey]]}`)
                  // .attr(`${y}1`, d => {
                  //   return nScale(lowestNValue);
                  // })
                  // .attr(`${y}2`, d => {
                  //   return nScale(lowestNValue);
                  // })
                  
                  // .attr("opacity", 0)
                  .attr("display", d => isNaN(d[this.#lod]) || isNaN(d[this.#nKey]) ? "none" : "block")
                  .style("stroke-dasharray", 2)
                  .transition()
                  .duration(this.#transitionDuration)
                  .attr('stroke', (d, i) => checkContrastToWhite(determineRectFill(d, i, d[this.#categoryKey])) ? lightFontColour : darkFontColour)
                  .attr("opacity", d => isNaN(d[this.#lod]) || isNaN(d[this.#nKey]) ? 0 : 1)
                  .attr(`${y}1`, d => {
                    const input = isNaN(d[this.#lod]) ? 0 : d[this.#lod];
                    return vertical ?
                      nScale(input) :
                      nScale(lowestNValue);
                  })
                  .attr(`${y}2`, d => {
                    const input = isNaN(d[this.#lod]) ? 0 : d[this.#lod];
                    return vertical ?
                      nScale(input) :
                      nScale(lowestNValue);
                  })
                  .attr(`${x}1`, (d, i) => {
                    return cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d)
                  })
                  .attr(`${x}2`, (d, i) => {
                    return cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) + barWidth
                  })
              }

              g
                .selectAll('line.lod')
                .data(d => d[1])
                .join(
                  enter => {
                    updateLod(enter.append('line'))
                  },
                  update => {
                    updateLod(update)
                  },
                  exit => {
                    exit
                      .transition()
                      .duration(this.#transitionDuration)
                      .attr('opacity', 0)
                      .attr(y, nScale(lowestNValue))
                      .remove()
                  }
                )
            }
          },
          exit => {
            // console.log(exit.selectAll('*'))
            // exit.selectAll('*')
            //   .transition()
            //   .duration(this.#transitionDuration)
            //   .attr('opacity', 0)
            //   .attr(h, 0)
            //   .attr(y, nScale(lowestNValue))
            //   .on('end', () => {
            //     console.log('end remove everything')
            //     exit.remove()
            //   })
            exit.selectAll('*')
              .transition()
              .duration(this.#transitionDuration)
              .attr('opacity', 0)
              .attr(h, 0)
              .attr(y, nScale(lowestNValue))

            exit
              .transition()
              .duration(this.#transitionDuration)
              .attr('data-remove', 0)
              .remove()
            // exit.selectAll('rect')
            //   .transition()
            //   .duration(this.#transitionDuration)
            //   .attr('opacity', 0)
            //   .attr(h, 0)
            //   .attr(y, nScale(lowestNValue))
            //   .on('end', () => {
            //     console.log('end remove everything')
            //     exit
            //       .remove()
            //   })

            // if (barLabels) {
            //   exit.selectAll('text')
            //     .transition()
            //     .duration(this.#transitionDuration)
            //     .attr('opacity', 0)
            //     .attr(y, nScale(lowestNValue))
            // }

            // if (this.#displayUncertainties) {
            //   exit.selectAll('g.uncertainty')
            //     .transition()
            //     .duration(this.#transitionDuration)
            //     .attr(y, nScale(lowestNValue))
            //     .attr('opacity', 0)
            // }


          }
        )
    }
    //mobile touchstart, remove tooltip
    window.addEventListener("touchstart", tooltipLeave);
    // d3.selectAll(window).on('touchstart', tooltipLeave);
  }
  #renderAverageLines() {
    if (!this.#averageGroup)
      this.#averageGroup = this.#container.append('g').attr('class', 'averageLines')

    this.#averageGroup.selectAll("line")
      .data(this.#averageLines)
      .join(
        enter => {
          let line = enter.append('line')
          // .attr("transform", d => `translate(${this.#cScale(d[this.#cKey])}, ${this.#nScale(d[this.#nKey])})`)
          let x1 = this.#vertical ? 'x1' : 'y1'
          let x2 = this.#vertical ? 'x2' : 'y2'
          let y1 = this.#vertical ? 'y1' : 'x1'
          let y2 = this.#vertical ? 'y2' : 'x2'

          let x1Value = this.#vertical ?
            this.#margins.l :
            this.#margins.t;
          let x2Value = this.#vertical ?
            this.#width - this.#margins.r :
            this.#height - this.#margins.b;

          line
            .attr(y1, d => this.#nScale(d))
            .attr(y2, d => this.#nScale(d))
            .attr(x1, x1Value)
            .attr(x2, x2Value)
            .attr("stroke", (d, i) => this.#averageLinesColours[i])
            .attr("stroke-width", 2)
            .style("stroke-dasharray", (d, i) => {
              // console.log(d)
              if (!this.#averageLinesType) {
                return 0
              }
              if (this.#averageLinesType[i] == "dashed") {
                return 10
              }
              else if (this.#averageLinesType[i] == "dotted") {
                return 4
              }
              else if (this.#averageLinesType[i] == "solid") {
                return 0
              }
            })
        },
        update => {
          let line = update
          // .attr("transform", d => `translate(${this.#cScale(d[this.#cKey])}, ${this.#nScale(d[this.#nKey])})`)
          let x1 = this.#vertical ? 'x1' : 'y1'
          let x2 = this.#vertical ? 'x2' : 'y2'
          let y1 = this.#vertical ? 'y1' : 'x1'
          let y2 = this.#vertical ? 'y2' : 'x2'

          let x1Value = this.#vertical ?
            this.#margins.l :
            this.#margins.t;
          let x2Value = this.#vertical ?
            this.#width - this.#margins.r :
            this.#height - this.#margins.b;

          line
            .attr("stroke-width", 2)
            .style("stroke-dasharray", (d, i) => {
              // console.log(d)
              if (!this.#averageLinesType) {
                return 0
              }
              if (this.#averageLinesType[i] == "dashed") {
                return 10
              }
              else if (this.#averageLinesType[i] == "dotted") {
                return 4
              }
              else if (this.#averageLinesType[i] == "solid") {
                return 0
              }
            })
            .transition()
            .duration(this.#transitionDuration)
            .attr(y1, d => this.#nScale(d))
            .attr(y2, d => this.#nScale(d))
            .attr(x1, x1Value)
            .attr(x2, x2Value)
            .attr("stroke", (d, i) => this.#averageLinesColours[i])
        },
        exit=> {
          exit.remove();
        }
      )
  }
  #renderAverageLinesLegend() {
    this.#legendGroup
      .selectAll('g.average-group')
      .data(this.#averageLines)
      .join(
        enter => {
          let lineLength = 30;
          let textOffset = this.#legendTextOffset
          const r = this.#legendRadius;
          const circleSpacing = this.#legendCircleSpacing;
          const secondaryCircleSpacing = this.#legendSecondaryCircleSpacing;
          const spaceFromGraph = this.#legendSpacingFromGraph;
          const heightFromTop = this.#margins.t
          const legendPosition = this.#legendPosition ?? [this.#width - this.#margins.l - this.#margins.r + spaceFromGraph, heightFromTop]

          let g = enter.append('g');
          g
            .attr('class', d => 'average-group')
            // .attr('data-category', (d, i) => this.#categoryLookup[d])
            // .attr('transform', (d, i) => `translate(${this.#legendOrientation == "h" ? legendIntervalSpacing * i : 0}, ${this.#legendOrientation == "v" ? legendIntervalSpacing * i : 0})`)
            .attr('transform', (d, i) => `translate(${legendPosition[0] - lineLength + (this.#legendOrientation == 'v' ? 0 : circleSpacing * i)}, ${legendPosition[1] + (this.#legendOrientation == 'v' ? circleSpacing * i : 0) + 30})`)
            .attr('opacity', 0)
            .transition()
            .duration(this.#transitionDuration)
            .attr('opacity', 1)

          g.append('line')
            .attr("stroke", (d, i) => this.#averageLinesColours[i])
            .attr("stroke-width", 2)
            .attr("x1", 0)
            .attr("y1", 0)
            .attr("x2", lineLength)
            .attr("y2", 0)
            .style("stroke-dasharray", (d, i) => {
              // console.log(d)
              if (!this.#averageLinesType) {
                return 0
              }
              if (this.#averageLinesType[i] == "dashed") {
                return 10
              }
              else if (this.#averageLinesType[i] == "dotted") {
                return 4
              }
              else if (this.#averageLinesType[i] == "solid") {
                return 0
              }
            })
            .attr("opacity", 1)

          let text = g.append('text')
            .attr('x', lineLength + textOffset)
            .attr('y', 0)
            .attr('dy', 0)
            .attr('alignment-baseline', 'middle')
            .attr('dominant-baseline', 'middle')
            .attr('opacity', 1)
            .text((d, i) => {
              if (this.#averageLinesLegendText && this.#averageLinesLegendText[i]) {
                return this.#averageLinesLegendText[i]
              }
              return d
            })
        },
        update => {
          let lineLength = 30;
          let textOffset = this.#legendTextOffset
          const r = this.#legendRadius;
          const circleSpacing = this.#legendCircleSpacing;
          const secondaryCircleSpacing = this.#legendSecondaryCircleSpacing;
          const spaceFromGraph = this.#legendSpacingFromGraph;
          const heightFromTop = this.#margins.t
          const legendPosition = this.#legendPosition ?? [this.#width - this.#margins.l - this.#margins.r + spaceFromGraph, heightFromTop]

          let g = update;
          g
            .attr('class', d => 'average-group')
            // .attr('data-category', (d, i) => this.#categoryLookup[d])
            // .attr('transform', (d, i) => `translate(${this.#legendOrientation == "h" ? legendIntervalSpacing * i : 0}, ${this.#legendOrientation == "v" ? legendIntervalSpacing * i : 0})`)
            .attr('transform', (d, i) => `translate(${legendPosition[0] - lineLength + (this.#legendOrientation == 'v' ? 0 : circleSpacing * i)}, ${legendPosition[1] + (this.#legendOrientation == 'v' ? circleSpacing * i : 0) + 30})`)
            .transition()
            .duration(this.#transitionDuration)
            .attr('opacity', 1)

          g.select('line')
            .attr("stroke", (d, i) => this.#averageLinesColours[i])
            .attr("stroke-width", 2)
            .attr("x1", 0)
            .attr("y1", 0)
            .attr("x2", lineLength)
            .attr("y2", 0)
            .style("stroke-dasharray", (d, i) => {
              // console.log(d)
              if (!this.#averageLinesType) {
                return 0
              }
              if (this.#averageLinesType[i] == "dashed") {
                return 10
              }
              else if (this.#averageLinesType[i] == "dotted") {
                return 4
              }
              else if (this.#averageLinesType[i] == "solid") {
                return 0
              }
            })
            .attr("opacity", 1)

          let text = g.select('text')
            .attr('x', lineLength + textOffset)
            .attr('y', 0)
            .attr('dy', 0)
            .attr('alignment-baseline', 'middle')
            .attr('dominant-baseline', 'middle')
            .attr('opacity', 1)
            .text((d, i) => {
              if (this.#averageLinesLegendText && this.#averageLinesLegendText[i]) {
                return this.#averageLinesLegendText[i]
              }
              return d
            })
        },
        exit => {
          exit.remove();
        }
      )
  }
  //nested cAxis stuff
  #renderFancyAxes(axesGroup, orientation) {
    let that = this;
    const height = this.#vertical ?
      this.#height - this.#margins.b :
      0;

    let axisInitialHeight = this.#cAxisInitialHeight;
    let axisDrop = this.#cAxisDrop;
    let hAxis;

    function addAxis(selection, axisGen, i, yPos, xPos, series = null, displayPath = true) {
      if (series == null) {
        // console.log("nullPosition", xPos, height)
        hAxis = selection
          .append('g')
          .attr('class', orientation + i)
          .attr('transform', `translate(${xPos}, ${height})`)
          // .attr('transform', `translate(${height}, ${0})`)
          .call(axisGen)
      }
      else {
        // console.log(selection)
        let trans = -that.#cScales[i - 1].bandwidth() / 2
        let transX = that.#vertical ? trans : 0;
        let transY = that.#vertical ? 0 : trans;
        hAxis = selection.selectAll('g')
          .data(series)
          .append('g')
          .attr('transform', `translate(${transX}, ${transY})`)
          .attr('class', orientation + i)
          .call(axisGen)
        // console.log(hAxis)
      }
      let cAxisTitleExists = that.#cAxisTitle && that.#cAxisTitle.trim() != "";
      let wrapWidth = that.#vertical ?
        // that.#cScales[i].bandwidth() + that.#cScales[i].padding()
        that.#cScales[i].step() :
        (cAxisTitleExists ? that.#cAxisTitleSpacing : that.#margins.l); //that.#cAxisTitleSpacing
      let fitWidth = that.#vertical ? (cAxisTitleExists ? that.#cAxisTitleSpacing : that.#margins.b) : (cAxisTitleExists ? that.#cAxisTitleSpacing : that.#margins.l);

      let hAxisYPos = that.#vertical ? yPos : 0;
      let hAxisXPos = that.#vertical ? 0 : yPos;

      // console.log(hAxis)
      //add data attributes
      hAxis.selectAll('.tick text')
        .attr('data-content', d => d)
      if (that.#fitTickText) {
        // console.log("wrapWidth", wrapWidth)
        hAxis
          .selectAll('.tick text')
          .attr('transform', `translate(${hAxisXPos}, ${hAxisYPos})`)
          .call(that.#wrap, wrapWidth, that)
          .call(that.#fitToConstraints, that.#vertical ? that.#cAxisTitleSpacing : that.#cScales[i].bandwidth() + that.#cScales[i].padding(), that) //that.#cAxisTitleSpacing
        // .call(that.#fitToConstraints, that.#cAxisTitleSpacing, that) //that.#cAxisTitleSpacing
      }
      else {
        hAxis
          .selectAll('.tick text')
          .attr('transform', `translate(${hAxisXPos}, ${hAxisYPos})`)
        // .call(that.#wrap, wrapWidth)
      }




      hAxis
        .selectAll('.tick line')
        .attr('y1', 0)
        .attr('y2', 0)
        .attr('x1', 0)
        .attr('x2', 0)

      if (!displayPath) {
        hAxis.select("path").remove()
      }
    }
    // console.log(this.#axisGens);
    this.#axisGens[orientation].map((cAxisGen, i) => {
      let yPos = that.#vertical ? axisInitialHeight - axisDrop * i : -axisInitialHeight + axisDrop * i;
      let xPos = that.#vertical ? 0 : that.#margins.l;
      if (i == 0) {
        addAxis(axesGroup, cAxisGen, i, yPos, xPos)
      }
      else {
        // console.log(this.#surKeys[i-1])
        addAxis(hAxis, cAxisGen, i, yPos, xPos, this.#surKeys[i - 1], false)
      }
    })
  }
  #renderAxes() {
    const that = this;
    // console.log("axisGens", this.#axisGens)
    // Create subgroup

    if (!this.#axesGroup)
      this.#axesGroup = this.#container.append('g').attr('class', 'axes');
    const axes = this.#axesGroup

    // Render vertical axis
    const v = this.#vertical ? 'n' : 'c';
    if (v != 'c') {
      let vAxis = axes
        .append('g')
        .attr('class', v)
        .attr('transform', `translate(${this.#margins.l},0)`)
        .call(this.#axisGens[v]);
    }
    else {
      this.#renderFancyAxes(axes, v)
      // vAxis
      //   .selectAll('.tick text')
      // .call(this.#wrap, this.#cAxisTitleSpacing - 10) //replace 10 with fontsize of axis title/2, but would need to have the fontsize as a class attribute instead of css (or change load order of render title and renderAxes, then read the fontSize with getCssProperty)
      // .call(this.#fitToConstraints, this.#cScale.bandwidth() + this.#cScale.padding(), this)
    }

    // Render horizontal axis
    const h = this.#vertical ? 'c' : 'n';
    const height = this.#vertical ?
      this.#height - this.#margins.b :
      this.#height - this.#margins.b;
    if (h != 'c') {
      let hAxis = axes
        .append('g')
        .attr('class', h)
        .attr('transform', `translate(0, ${height})`)
        .call(this.#axisGens[h])
    }
    else {
      this.#renderFancyAxes(axes, h)
    }
  }
  #updateAxes(nAxisOnly = false) {
    const that = this;
    const axes = this.#axesGroup

    // update vertical axis
    const v = this.#vertical ? 'n' : 'c';

    let vText = []
    axes
      .select(`.${v}`)
      .selectAll('.tick text')
      .each(el => vText.push(el))

    // console.log(hText, this.#cScale.domain())
    if (v == 'n') {
      axes
        .select(`.${v}`)
        .attr('transform', `translate(${this.#margins.l},0)`)
        .transition().duration(this.#transitionDuration)
        .call(this.#axisGens[v]);
    }
    else if (!nAxisOnly) {
      let joinAxisText = () => {
        let arrayOfJoins = [];
        this.#cSeries.map((c, i) => {
          //get text for each cSeries row before being replaced to use for transition comparing down the line
          let cText = []
          axes
            .selectAll(`.${v + i} > .tick > text`)
            .each(el => cText.push(el))
          //ensure the text array is unique to match the domain format
          // myArray.push([... new Set(cText)].join(""))
          arrayOfJoins.push(cText.join(""))
        })
        return arrayOfJoins;
      }
      //get hAxis text
      let vText = joinAxisText();

      //remove axes
      axes.select(`.${v}0`).remove();
      //render axes again
      this.#renderFancyAxes(axes, v)
      //get newly rendered hAxis text
      let newVText = joinAxisText();
      //find which need to be transitioned in by comparing past axis text to new axis text
      this.#cSeries.map((c, i) => {
        if (newVText[i] != vText[i])
          axes.selectAll(`.${v + i} > .tick > text`)
          .attr('opacity', 0)
          .transition().duration(this.#transitionDuration)
          .attr("opacity", 1)
      })
    }

    // update horizontal axis
    const h = this.#vertical ? 'c' : 'n';

    const height = this.#vertical ?
      this.#height - this.#margins.b :
      this.#height - this.#margins.b;

    if (h == 'n') {
      axes
        .select(`.${h}`)
        .attr('transform', `translate(0, ${height})`)
        .transition().duration(this.#transitionDuration)
        .call(this.#axisGens[h]);
    }
    else if (!nAxisOnly) {
      let joinAxisText = () => {
        let arrayOfJoins = [];
        this.#cSeries.map((c, i) => {
          //get text for each cSeries row before being replaced to use for transition comparing down the line
          let cText = []
          axes
            .selectAll(`.${h + i} > .tick > text`)
            .each(el => cText.push(el))
          //ensure the text array is unique to match the domain format
          // myArray.push([... new Set(cText)].join(""))
          arrayOfJoins.push(cText.join(""))
        })
        return arrayOfJoins;
      }
      //get hAxis text
      let hText = joinAxisText();

      //remove axes
      axes.select(`.${h}0`).remove();
      //render axes again
      this.#renderFancyAxes(axes, h)
      //get newly rendered hAxis text
      let newHText = joinAxisText();
      //find which need to be transitioned in by comparing past axis text to new axis text
      this.#cSeries.map((c, i) => {
        if (newHText[i] != hText[i])
          axes.selectAll(`.${h + i} > .tick > text`)
          .attr('opacity', 0)
          .transition().duration(this.#transitionDuration)
          .attr("opacity", 1)
      })
    }
  }
  #renderTitles() {
    // Create subgroup 
    if (!this.#titleGroup)
      this.#titleGroup = this.#container.append('g').attr('class', 'titles')

    const titles = this.#titleGroup

    let graphTitle = titles.select('.graph-title')

    // Render chart title
    if (graphTitle.empty() && this.#graphTitle) {
      //add title
      graphTitle = titles
        .append('text')
        .attr('class', 'graph-title')
        // .attr('x', (this.#width - this.#margins.r) / 2)
        .attr('x', (this.#width + this.#margins.l - this.#margins.r) / 2)
        // .attr('y', '1em')
        .attr('y', this.#margins.t / 2)
        .attr('dy', 0)
        .attr('opacity', 1)
        .attr('text-anchor', 'middle')
        .text(this.#graphTitle)
        .call(this.#wrap, this.#width - this.#width * 0.1, this)
      //set y position of title after wrap
      let tspanCount = graphTitle.selectAll('tspan').size();
      // let yPos = this.#margins.t - (tspanCount + 1) * parseFloat(window.getComputedStyle(graphTitle.node()).fontSize)
      // graphTitle.attr('transform', `translate(0, ${yPos})`)
    }
    else if (!graphTitle.empty() && graphTitle.text() !== this.#graphTitle) {
      //transition existing title to new title
      graphTitle
        .attr('opacity', 0)
        .text(this.#graphTitle)
        .call(this.#wrap, this.#width - this.#width * 0.1, this)
      //set y position of title after wrap
      let tspanCount = graphTitle.selectAll('tspan').size();
      // let yPos = this.#margins.t - (tspanCount + 1) * parseFloat(window.getComputedStyle(graphTitle.node()).fontSize)
      // graphTitle.attr('transform', `translate(0, ${yPos})`)

      graphTitle
        .transition()
        .duration(this.#transitionDuration)
        .attr('opacity', 1)
      // .transition()
      // .duration(this.#transitionDuration / 2)
      // .attr('opacity', 0)
      // .on('end', () => {
      //   graphTitle.text(this.#graphTitle)

      //   graphTitle
      //     .transition()
      //     .duration(this.#transitionDuration / 2)
      //     .attr('opacity', 1)
      // })
    }


    const height = this.#height;
    const v = this.#vertical ? 'n' : 'c';
    const vTitle = this.#vertical ? this.#nAxisTitle : this.#cAxisTitle;
    const cAxisTitleSpacing = this.#cAxisTitleSpacing + 10 // 10 to accomodate for the space between tick labels and the axis
    const vSpacing = this.#vertical ? this.#nAxisTitleSpacing : cAxisTitleSpacing;
    const vAxis = titles.select(`.${v}-axis-title`)
    let vAxisText;
    if (!vAxis.empty()) {
      vAxisText = Array.from(vAxis.selectAll("tspan")._groups[0])
        .map(tspan => d3.select(tspan).text()).join(" ")
    }

    const vtAxisLength = height + this.#margins.t - this.#margins.b

    // Render axis titles
    if (vAxis.empty()) {
      let vt = titles
        .append('text')
        .attr('class', v + '-axis-title')
        .attr('opacity', 1)
        .attr('x', (-height - this.#margins.t + this.#margins.b) / 2)
        .attr('y', () => {
          return this.#margins.l - vSpacing;
        })
        .attr('dy', 0)
        .attr('transform', `rotate(-90)`)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', v == 'c' ? "auto" : null)
        .html(vTitle);

      vt.call(this.#wrap, vtAxisLength - vtAxisLength * 0.05, this)
    }
    else if (vAxisText !== vTitle) {
      // console.log(vAxis.join(" "))

      vAxis
        .attr('opacity', 0)
        .attr('x', (-height - this.#margins.t + this.#margins.b) / 2)
        .attr('y', () => {
          return this.#margins.l - vSpacing;
        })
        .text(vTitle)
        .call(this.#wrap, vtAxisLength - vtAxisLength * 0.05, this)

      vAxis
        .transition()
        .duration(this.#transitionDuration)
        .attr('opacity', 1)
      // .transition()
      // .duration(this.#transitionDuration / 2)
      // .attr('opacity', 0)
      // .on('end', () => {
      //   vAxis.text(vTitle)
      //   vAxis
      //     .transition()
      //     .duration(this.#transitionDuration / 2)
      //     .attr('opacity', 1)
      // })
    } else {
      vAxis
        // .attr('opacity', 0)
        .attr('x', (-height - this.#margins.t + this.#margins.b) / 2)
        .attr('y', () => {
          return this.#margins.l - vSpacing;
        })
        .call(this.#wrap, vtAxisLength - vtAxisLength * 0.05, this)
    }

    const h = this.#vertical ? 'c' : 'n';
    const hTitle = this.#vertical ? this.#cAxisTitle : this.#nAxisTitle;
    const hSpacing = this.#vertical ? cAxisTitleSpacing : this.#nAxisTitleSpacing;
    const hAxis = titles.select(`.${h}-axis-title`)

    if (hAxis.empty()) {
      titles
        .append('text')
        .attr('class', h + '-axis-title')
        .attr('opacity', 1)
        .attr('x', (this.#width + this.#margins.l - this.#margins.r) / 2)
        .attr('y', height - this.#margins.b + hSpacing)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', h == 'c' ? "hanging" : null)
        .html(hTitle);
    }
    else if (hAxis.text() !== hTitle) {
      hAxis
        .attr('opacity', 0)
        .attr('x', (this.#width + this.#margins.l - this.#margins.r) / 2)
        .attr('y', height - this.#margins.b + hSpacing)
        .html(hTitle)
      hAxis
        .transition()
        .duration(this.#transitionDuration)
        .attr('opacity', 1)
      // hAxis
      //   .transition()
      //   .duration(this.#transitionDuration / 2)
      //   .attr('opacity', 0)
      //   .on('end', () => {
      //     hAxis.text(hTitle)
      //     hAxis
      //       .transition()
      //       .duration(this.#transitionDuration / 2)
      //       .attr('opacity', 1)
      //   })
    } else {
      hAxis
        .attr('x', (this.#width + this.#margins.l - this.#margins.r) / 2)
        .attr('y', height - this.#margins.b + hSpacing)
    }
  }
  #addBarHoverFade() {
    let that = this;
    this.#barGroup
      .on('mouseover.fade', function(e, d) {

        let current = d3.select(e.target)
        let targetClass = current.attr('class')

        that.#barGroup.selectAll(`rect:not(.${targetClass})`)
          .attr('opacity', 0.3)

        that.#barGroup.selectAll(`rect.${targetClass}`)
          .attr('stroke', 'black')
      })
      .on('mouseout.fade', function(e, d) {
        let current = d3.select(e.target)
        let targetClass = current.attr('class')

        d3.selectAll(`rect:not(.${targetClass})`)
          .attr('opacity', 1)

        that.#barGroup.selectAll(`rect.${targetClass}`)
          .attr('stroke', null)
      })

    // console.log(this.#barGroup.selectAll('rect'))
  }
  #addLegendHoverFade() {
    if (!this.#selectedCategories) {
      this.#selectedCategories = this.#findSelectedValues();
    }
    // let that = this;

    //mouseover
    let fadeOut = (selection) => {
      this.#selectedCategories = this.#findSelectedValues();

      let targetClass = selection.attr('class').split(" ")[0]

      this.#selectedCategories = this.#findSelectedValues();
      let rectSelectorArray = [];
      let legendSelectorArray = [];
      this.#selectedCategories.map(el => {
        if (el != targetClass) {
          rectSelectorArray.push(`rect.${el}`);
          legendSelectorArray.push(`circle.${el},text.${el}`)
        }
      })

      if (rectSelectorArray.length != 0) {
        let rectSelector = rectSelectorArray.join(",");
        let legendSelector = legendSelectorArray.join(",");

        let rectGroups = this.#barGroup.selectAll(rectSelector)
        let legendGroups = this.#legendGroup.selectAll(legendSelector);

        rectGroups
          .attr('opacity', 0.3)

        legendGroups
          .attr('opacity', 0.3)
      }

      this.#barGroup.selectAll(`rect.${targetClass}`)
        .attr('stroke', 'black')

      this.#legendGroup.selectAll(`circle.${targetClass}`)
        .attr('stroke', 'black')
    }

    //mouseout
    let fadeIn = (selection) => {

      let targetClass = selection.attr('class').split(" ")[0];

      this.#selectedCategories = this.#findSelectedValues();

      let rectSelector = this.#selectedCategories.map(el => `rect.${el}`).join(",");
      let legendSelector = this.#selectedCategories.map(el => `circle.${el},text.${el}`).join(",");

      let rectGroups = this.#barGroup.selectAll(rectSelector);
      let legendGroups = this.#legendGroup.selectAll(legendSelector);

      // console.log(selector)

      rectGroups //:not(.${targetClass})
        .attr('opacity', 1)
      legendGroups
        .attr('opacity', 1)

      this.#barGroup.selectAll(`rect.${targetClass}`)
        .attr('stroke', null)

      this.#legendGroup.selectAll(`circle.${targetClass}`)
        .attr('stroke', null)
    }

    this.#legendGroup.selectAll('.legend-group')
      .on('mouseover.fade', function(e, d) {
        fadeOut(d3.select(e.target))
      })
      .on('mouseout.fade', function(e, d) {
        fadeIn(d3.select(e.target))
      })
      .on('focus.fade', function(e, d) {
        fadeOut(d3.select(e.target).select('circle'))
      })
      .on('focusout.fade', function(e, d) {
        fadeIn(d3.select(e.target).select('circle'))
      })
  }
  #addInteraction() {
    const bars = this.#container
    // .select('.bars');

    // const legend = this.#container
    //   .select('.legend');

    const legend = this.#legendGroup;

    // Save private fields (can't access 'this' when rendering bars)
    const that = this;
    const cSeries = this.#cSeries;
    const categories = this.#categories;
    let nScale = this.#nScale;
    const cScale = this.#cScales[this.#cScales.length - 1];
    const cSubScale = this.#cSubScale;
    const barWidth = this.#barWidth;
    const graphWidth = this.#width;
    const barLabels = this.#barLabels;
    const proportional = this.#proportional;
    const height = this.#vertical ?
      this.#height - this.#margins.b :
      this.#height - this.#margins.b;

    let cKeys = this.#cKeys;

    const transitionDuration = this.#transitionDuration;

    const bottomAxisPosition = this.#height - this.#margins.b;
    const leftAxisPosition = 0 + this.#margins.l;

    // Vertical / horizontal adjustment
    const vertical = this.#vertical;
    const x = vertical ? 'x' : 'y';
    const y = vertical ? 'y' : 'x';
    const h = vertical ? 'height' : 'width';
    const w = vertical ? 'width' : 'height';

    let lowestNValue = this.#grouped && this.#log ? this.#logMin : 0;

    // Create subgroups for each bar series
    const first = this.#vertical ? 0 : 1;
    const last = this.#vertical ? 1 : 0;


    const categoryLookup = this.#categoryLookup;
    const categoryReverseLookup = this.#categoryReverseLookup;

    let collapsed = false;
    let categoriesBeforeCollapse = []

    let selectedValues = [];

    function fadeLegendCenter(classVal) {
      legend.selectAll(`circle.${classVal}`)
        .attr("fill-opacity", 1)
        .transition()
        .duration(transitionDuration)
        .attr("fill-opacity", 0.5);

      legend.selectAll(`text.${classVal}`)
        .attr("opacity", 1)
        .transition()
        .duration(transitionDuration)
        .attr("opacity", 0.5);

      legend.selectAll(`circle.${classVal}`)
        .classed('selected', false);

      if (that.#htmlLegend) {
        that.#htmlLegend.selectAll(`li.${classVal}`)
          .classed('selected', false)
          .transition()
          .duration(transitionDuration)
          .style("opacity", 0.5);
      }
    }

    function reverseFadeCenter(classVal) {
      legend.selectAll(`circle.${classVal}`)
        .transition()
        .duration(transitionDuration)
        .attr("fill-opacity", 1);

      legend.selectAll(`text.${classVal}`)
        .transition()
        .duration(transitionDuration)
        .attr("opacity", 1);

      legend.selectAll(`circle.${classVal}`)
        .classed('selected', true);

      if (that.#htmlLegend) {
        that.#htmlLegend.selectAll(`li.${classVal}`)
          .classed('selected', true)
          .transition()
          .duration(transitionDuration)
          .style("opacity", 1);
      }
    }

    let shiftSelectedGroupRect = (barGroups) => {
      //expand the rest of the selected bars
      let selector = this.#selectedCategories.map(el => `rect.${el}`).join(",");
      // console.log(selector)
      if (selector.length !== 0) {
        barGroups.selectAll(selector)
          .style("pointer-events", null)
          .transition()
          .duration(this.#transitionDuration)
          .attr(w, cSubScale.bandwidth())
          .attr(x, (d, i) => {
            return cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d)
          })
          .attr(h, d => {
            let height = Math.abs(nScale(d[this.#nKey]) - nScale(lowestNValue))
            return this.#calcBarHeight(height)
          })
          .attr(y, d => {
            const input = isNaN(d[this.#nKey]) ? 0 : d[this.#nKey];
            return vertical ?
              nScale(input) :
              nScale(lowestNValue);
          })
          .attr('opacity', 1)
      }
    }

    let shiftSelectedGroupUncertainties = () => {
      let uncertaintySelector = this.#selectedCategories.map(el => `g.uncertainty[data-category='${el}']`);
      if (uncertaintySelector.length !== 0) {
        //grab those and move them to their new home :D. Before calling the method, hide the ones that don't fit
        bars.selectAll(uncertaintySelector).each(function(d) {
          // console.log(d, this)
          let uncertaintyGroup = d3.select(this)

          that.#updateUncertaintyLine(uncertaintyGroup.select(`line[data-uncertainty='top']`), that.#upperUncertainty, false)
          that.#updateUncertaintyLine(uncertaintyGroup.select(`line[data-uncertainty='bottom']`), that.#lowerUncertainty, false)
          that.#updateUncertaintyLine(uncertaintyGroup.select(`line[data-uncertainty='connector']`))
        })

      }
    }

    let shiftSelectedGroupLabels = () => {
      //for labels that stay
      let textSelector = this.#selectedCategories.map(el => `text.${el}-label`).join(",");
      if (textSelector.length !== 0) {
        let text_labels_stay = bars.selectAll(textSelector)
        text_labels_stay
          .style("pointer-events", null)
          .transition()
          .duration(this.#transitionDuration)
          .attr(x, (d, i) => {
            return cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) + cSubScale.bandwidth() / 2
          })
          .attr(y, d => {
            return this.#determineGroupedLabelPositon(d)
          })
          .attr('opacity', function(d) {
            let dimensions = that.#calculateTextDimensions(that.#getLabel(d[that.#nKey], d, proportional), that.#getFullFont(this))
            return that.#labelFitsGroupedBar(dimensions.width, dimensions.height, d) ? 1 : 0;
          })
      }
    }

    let shiftSelectedGroupLods = () => {
      let lodSelector = this.#selectedCategories.map(el => `line.lod.${el}`).join(",");
      // console.log(lodSelector)
      if (lodSelector.length !== 0) {
        bars.selectAll(lodSelector)
          .transition()
          .duration(this.#transitionDuration)
          .attr("opacity", d => isNaN(d[this.#nKey]) ? 0 : 1)
          .attr(`${x}1`, (d, i) => {
            return cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d)
          })
          .attr(`${x}2`, (d, i) => {
            return cSubScale(d[this.#categoryKey]) + this.calcGroupedXPos(d) + cSubScale.bandwidth()
          })
          .attr(`${y}1`, d => {
            const input = isNaN(d[this.#lod]) ? 0 : d[this.#lod];
            return vertical ?
              nScale(input) :
              nScale(lowestNValue);
          })
          .attr(`${y}2`, d => {
            const input = isNaN(d[this.#lod]) ? 0 : d[this.#lod];
            return vertical ?
              nScale(input) :
              nScale(lowestNValue);
          })
      }
    }

    function calculateSubtractionValue(currIndex, removed, d) {
      // if (!proportional) {
      //non-proportional: sum the values of the removed items below the current index
      let subValue = 0
      removed.map(el => {
        let matchedGroup = true;
        cSeries.map(c => {
          if (el.data[c] != d[0].data[c]) {
            matchedGroup = false;
          }
        })
        if (categories.indexOf(el.key) < currIndex &&
          matchedGroup
        ) {
          subValue += el.value;
        }
      })
      return subValue;
      // }
      // else {
      //   //proportional: sum all the removed values in a group. NOT UPDATED
      //   let subValue = 0
      //   removed.map(el => {
      //     if (el.group == d.data[cSeries]) {
      //       subValue += el.value;
      //     }
      //   })
      //   return subValue;
      // }

    }

    let createNewProportionalData = (data, categories) => {

      cKeys = this.#createCKeys(data); // data

      // // Create stack first (data needed for yScale)
      // let stackGen = this.#createStackGen(categories); // categories

      // //if proportional, change the values as a percent value of the total
      // let stackData = this.#createProportionalStackData(data, categories, stackGen); // data, categories, stackGen

      // this.#proportionalStack = this.#rebaseStackData(stackData, cKeys)
      // //convert the stack such that it's rebased on the dependent variables instead of the independent

      this.initData(categories);

      console.log(this.#proportionalStack)

      return this.#proportionalStack; //stackData, cKeys
    }

    let getRowIdentifiers = (d) => {
      // console.log(d)
      let identifiers = [];

      this.#cSeries.map(c => {
        identifiers.push(d[0].data[c])
      })

      identifiers.push(d.key)

      return identifiers;
    }

    let getRowInData = (proportionalStack, identifiers, d) => {
      let layer = proportionalStack;

      identifiers.map((cVal, i) => {
        //if its a cSeries value
        if (i < this.#cSeries.length) {
          layer = layer.find(l => l[0] == cVal)[1]
        }
        //else its the category key value
        else {
          // console.log('isolate cat', layer)
          layer = layer.find(l => l.key == cVal)
        }
      })
      return layer;
    }

    let calculateProportionalYShift = (currIndex, subSeries, proportionalStack, i, notSelected, d) => {
      // for proportional, need to know what the value below it is, and shift to where it will go
      let shiftToY = 0;

      //a value of 0 would just need to return 0, hence the initial value
      if (currIndex > 0) {
        let breakLoop = false;
        //keep looking until either a value is found, or the index becomes negative
        for (let k = 1; currIndex - k > -1 && !breakLoop; k++) {
          let valBelow = categories[currIndex - k]
          let subIndexBelow = subSeries.indexOf(valBelow)
          //if index exists, then a value exists below it
          if (subIndexBelow > -1) {
            // let belowRow = getRowInData(proportionalStack, subSeries, Math.floor(i / notSelected.length) * (cKeys.length) + subIndexBelow, cKeys)
            // let belowRow = getRowInData(proportionalStack, subSeries, Math.floor(i / notSelected.length) * (cKeys.length) + subIndexBelow, cKeys)
            let identifiers = getRowIdentifiers(d);
            identifiers[identifiers.length - 1] = subSeries[subIndexBelow]
            let belowRow = getRowInData(proportionalStack, identifiers)[0];
            shiftToY = belowRow[1]
            breakLoop = true;
          }
        }
      }
      return shiftToY;
    }

    let removeBars = (classVal) => {
      //find selected categories
      this.#selectedCategories = this.#findSelectedValues()

      let subSeries = this.#selectedCategories.map(el => {
        return categoryReverseLookup[el]
      })

      this.#cSubScale = this.#cSubScale.domain(subSeries)

      //find categories that are not selected
      let notSelected = []
      this.#categories.map((el, i) => {
        let translatedEl = categoryLookup[el]
        if (!this.#selectedCategories.includes(translatedEl)) {
          notSelected.push(translatedEl)
        }
      })
      let notSelectorRect = notSelected.map(el => `rect.${el}`).join(",");
      console.log(notSelectorRect)
      let rectGroups = bars.selectAll(notSelectorRect)

      //is grouped
      if (this.#grouped) {
        let barGroups = bars.selectAll(".bar-group");
        //for selected legend class, remove those bars
        barGroups.selectAll(notSelectorRect)
          .style("pointer-events", "none")
          .transition()
          .duration(this.#transitionDuration)
          .attr('opacity', 0)
          .attr(y, function(d) {
            return vertical ? bottomAxisPosition : leftAxisPosition
          })
          .attr(h, 0.1)

        // shift bar labels
        if (barLabels) {
          let notSelectorText = notSelected.map(el => `text.${el}-label`).join(",");
          let textGroups = bars.selectAll(notSelectorText)

          //for labels that disappear
          textGroups
            .style("pointer-events", "none")
            .transition()
            .duration(this.#transitionDuration)
            .attr(y, d => {
              return vertical ? bottomAxisPosition : leftAxisPosition
            })
            .attr('opacity', 0)

          //for labels of still selected values
          shiftSelectedGroupLabels()
        }

        //shift uncertainties
        if (this.#displayUncertainties) {
          let notSelectorText = notSelected.map(el => `g.uncertainty[data-category='${el}']`).join(",");
          let uncertaintyGroups = bars.selectAll(notSelectorText)

          uncertaintyGroups.each(function(d) {
            // console.log(d, this)
            let uncertaintyGroup = d3.select(this)

            that.#updateUncertaintyLineRemove(uncertaintyGroup.select(`line[data-uncertainty='top']`), that.#upperUncertainty)
            that.#updateUncertaintyLineRemove(uncertaintyGroup.select(`line[data-uncertainty='bottom']`), that.#lowerUncertainty)
            that.#updateUncertaintyLineRemove(uncertaintyGroup.select(`line[data-uncertainty='connector']`))
          })

          shiftSelectedGroupUncertainties()
        }

        //shift lods
        if (this.#lod) {
          let notSelectorLod = notSelected.map(el => `line.lod.${el}`).join(",");
          let lodGroups = bars.selectAll(notSelectorLod)

          //for labels that disappear
          lodGroups
            .transition()
            .duration(this.#transitionDuration)
            .attr(y, d => {
              return vertical ? bottomAxisPosition : leftAxisPosition
            })
            .attr('opacity', 0)
          shiftSelectedGroupLods()
        }

        //move the rest of the selected bars to their respective locations 
        shiftSelectedGroupRect(barGroups)
      }
      //is stacked
      else {
        let proportionalStack = proportional ? createNewProportionalData(this.#data, subSeries) : null;

        let removed = []

        //for bars that need to be removed
        rectGroups
          .transition()
          .duration(this.#transitionDuration)
          .attr(h, 0.1)
          .attr('opacity', 0)
          .attr(y, function(d, i) {
            // let currentClass = d3.select(this).attr('class')
            // let currIndex = categories.indexOf(categoryReverseLookup[currentClass])
            let key = d.key;
            let currIndex = categories.indexOf(key);
            // console.log(d)

            //for each removed 
            removed.push({
              "key": key,
              "data": d[0].data, //group: d[cSeries]
              "value": Math.abs(d[0][last] - d[0][first])
            })

            // console.log(removed)

            let subValue = calculateSubtractionValue(currIndex, removed, d)
            // console.log(nScale(d[0][vertical ? first : last] - subValue))
            if (!proportional)
              return nScale(d[0][vertical ? first : last] - subValue);
            else {
              // return nScale((d[last] + d[first]) / 2)
              let shiftToY = calculateProportionalYShift(currIndex, subSeries, proportionalStack, i, notSelected, d)
              return nScale(shiftToY)
            }

          })
        if (barLabels) {
          let notSelectorText = notSelected.map(el => `text.${el}-label`).join(",");
          let textGroups = bars.selectAll(notSelectorText)

          //for text that needs to be removed
          textGroups
            .transition()
            .duration(this.#transitionDuration)
            .attr('opacity', 0)
            .attr(y, function(d, i) {
              let currentClass = d3.select(this).attr('class').split(" ")[1].replace("-label", "")
              let currIndex = categories.indexOf(categoryReverseLookup[currentClass])

              let subValue = calculateSubtractionValue(currIndex, removed, d)
              if (!proportional)
                return nScale(d[0][vertical ? first : last] - subValue);
              else {
                // return nScale((d[last] + d[first]) / 2)
                let shiftToY = calculateProportionalYShift(currIndex, subSeries, proportionalStack, i, notSelected, d)
                return nScale(shiftToY)
              }
            })
            .attr('display', 'none')
        }

        // console.log('removed', removed)

        //for bars not removed but that need to slide down
        let selectorRect = this.#selectedCategories.map(el => `rect.${el}`).join(",");

        if (selectorRect.length !== 0) {
          bars.selectAll(selectorRect)
            .transition()
            .duration(this.#transitionDuration)
            .attr(y, function(d, i) {
              // console.log(d)
              if (!proportional) {
                let currIndex = categories.indexOf(d.key)
                // console.log('d', d)
                let subValue = calculateSubtractionValue(currIndex, removed, d)
                // console.log('subValueSlide', subValue, that.#stackData)
                return nScale(d[0][last] - subValue);
              }
              else {
                let identifiers = getRowIdentifiers(d);
                let row = getRowInData(proportionalStack, identifiers, d)[0]
                return nScale(row[last]);
              }

            })
            .attr('opacity', 1)
            .attr(h, (d, i) => {
              if (!proportional) {
                let height = nScale(d[0][first]) - nScale(d[0][last]);
                return this.#calcBarHeight(height)
              }
              else {
                let identifiers = getRowIdentifiers(d);
                let row = getRowInData(proportionalStack, identifiers, d)[0]
                let height = nScale(row[first]) - nScale(row[last]);
                return this.#calcBarHeight(height);
              }
            })


          if (barLabels) {
            let selectorText = this.#selectedCategories.map(el => `text.${el}-label`).join(",");
            //for text that needs to slide down
            bars.selectAll(selectorText)
              .attr('display', 'block')
              .transition()
              .duration(this.#transitionDuration)
              .attr(y, function(d, i) {
                if (!proportional) {
                  let currentClass = d3.select(this).attr('class').split(" ")[1].replace("-label", "")
                  let currIndex = categories.indexOf(categoryReverseLookup[currentClass])
                  let subValue = calculateSubtractionValue(currIndex, removed, d)
                  return nScale(d[0][vertical ? last : first] - subValue - Math.abs(d[0][last] - d[0][first]) / 2);
                }
                else {
                  let identifiers = getRowIdentifiers(d);
                  let row = getRowInData(proportionalStack, identifiers, d)[0]
                  return nScale(row[vertical ? last : first] - Math.abs(row[last] - row[first]) / 2);
                }
              })
              .attr('opacity', function(d, i) {
                // d = proportional ? getRowInData(proportionalStack, d) : d
                if (proportional) {
                  let identifiers = getRowIdentifiers(d);
                  d = getRowInData(proportionalStack, identifiers, d)
                }
                let dimensions = that.#calculateTextDimensions(that.#getLabel(d[0][1] - d[0][0], d, proportional), that.#getFullFont(this))
                return that.#labelFitsStackedBar(dimensions.width, dimensions.height, nScale, d[0]) ? 1 : 0;
              })
              .tween("text", function(d, i) {
                if (proportional) {
                  let identifiers = getRowIdentifiers(d);
                  let row = getRowInData(proportionalStack, identifiers, d)[0]
                  // let row = d[0]
                  let selection = d3.select(this);
                  let oldVal = +selection.text().replace('%', '');
                  let newVal = row[1] - row[0]
                  const interpolate = d3.interpolate(+oldVal, newVal);
                  return function(t) {
                    selection.text(Math.round(interpolate(t)) + (proportional ? '%' : ''));
                  };
                }
              })
              .on('end', function(d, i) {
                let selection = d3.select(this);
                selection.attr('display', function(d) {
                  // d = proportional ? getRowInData(proportionalStack, d) : d
                  if (proportional) {
                    let identifiers = getRowIdentifiers(d);
                    d = getRowInData(proportionalStack, identifiers, d)
                  }
                  let dimensions = that.#calculateTextDimensions(that.#getLabel(d[0][1] - d[0][0], d, proportional), that.#getFullFont(this))
                  return that.#labelFitsStackedBar(dimensions.width, dimensions.height, nScale, d[0]) ? 'block' : 'none';
                })
              })
          }
          if (this.#displayStackedSums) {

            let calcNewStackedSum = (d) => {
              //gets smallest cat, wont work with nested for now
              let smallestCat = this.#cSeries[this.#cSeries.length - 1]
              let cat = d.data[0][0].data[smallestCat]
              let subtractionValue = 0;
              removed.map(el => {
                if (el.data[smallestCat] == cat) {
                  subtractionValue += el.value;
                }
              })
              return d.value - subtractionValue;
            }

            let increment = 0;
            let stackedSum = bars.selectAll('text.stackedSum')
              .html(d => {
                return this.#getLabel(calcNewStackedSum(d), d, this.#proportional);
              })

            stackedSum
              .transition()
              .duration(this.#transitionDuration)
              .attr(y, d => {
                return this.#nScale(calcNewStackedSum(d)) + (this.#vertical ? -5 : 5)
              })
              .attr(x, d => d.xPos)
              .attr('opacity', 1)
          }
        }
      }
    }

    let addBars = (classVal) => {
      this.#selectedCategories = this.#findSelectedValues()
      let subSeries = this.#selectedCategories.map(el => {
        return categoryReverseLookup[el]
      })
      this.#cSubScale = this.#cSubScale.domain(subSeries)
      if (this.#grouped) {
        //grouped
        let barGroups = bars.selectAll(".bar-group");
        //shift bars
        shiftSelectedGroupRect(barGroups)
        // shift bar labels
        if (barLabels) {
          shiftSelectedGroupLabels()
        }
        if (this.#displayUncertainties) {
          shiftSelectedGroupUncertainties()
        }
        if (this.#lod) {
          shiftSelectedGroupLods()
        }
      }
      else {
        //stacked
        let removed = []
        let proportionalStack = proportional ? createNewProportionalData(this.#data, subSeries) : null;
        // console.log(proportionalStack)

        let notSelected = []
        this.#categories.map((el, i) => {
          let translatedEl = categoryLookup[el]
          if (!this.#selectedCategories.includes(translatedEl)) {
            notSelected.push(translatedEl)
          }
        })
        // console.log(this.#selectedCategories)
        if (notSelected.length != 0) {
          let notSelector = notSelected.map(el => `rect.${el}`).join(",");
          let rectGroups = bars.selectAll(notSelector)
          rectGroups.each(function(d, i) {
            // let currentClass = d3.select(this).attr('class')

            removed.push({
              "key": d.key,
              "data": d[0].data,
              "value": Math.abs(d[0][last] - d[0][first])
            })
          })
        }


        let selectorRect = this.#selectedCategories.map(el => `rect.${el}`).join(",");
        bars.selectAll(selectorRect)
          .transition()
          .duration(this.#transitionDuration)
          .attr(y, function(d, i) {
            if (!proportional) {
              let currentClass = d3.select(this).attr('class')
              let currIndex = categories.indexOf(categoryReverseLookup[currentClass])

              let subValue = calculateSubtractionValue(currIndex, removed, d)
              return nScale(d[0][last] - subValue);
            }
            else {
              let identifiers = getRowIdentifiers(d);
              let row = getRowInData(proportionalStack, identifiers, d)[0]
              return nScale(row[last]);
            }
          })
          .attr('opacity', 1)
          .attr(h, (d, i) => {
            if (!proportional) {
              let height = nScale(d[0][first]) - nScale(d[0][last]);
              return this.#calcBarHeight(height)
            }
            else {
              let identifiers = getRowIdentifiers(d);
              let row = getRowInData(proportionalStack, identifiers, d)[0]
              let height = nScale(row[first]) - nScale(row[last]);
              return this.#calcBarHeight(height);
            }
          })

        if (barLabels) {
          let selectorText = this.#selectedCategories.map(el => `text.${el}-label`).join(",");
          bars.selectAll(selectorText)
            .attr('display', 'block')
            .transition()
            .duration(this.#transitionDuration)
            .attr(y, function(d, i) {
              if (!proportional) {
                let currentClass = d3.select(this).attr('class').split(" ")[1].replace("-label", "")
                let currIndex = categories.indexOf(categoryReverseLookup[currentClass])
                let subValue = calculateSubtractionValue(currIndex, removed, d)
                return nScale(d[0][vertical ? last : first] - subValue - Math.abs(d[0][last] - d[0][first]) / 2);
              }
              else {
                let identifiers = getRowIdentifiers(d);
                let row = getRowInData(proportionalStack, identifiers, d)[0]
                return nScale(row[vertical ? last : first] - Math.abs(row[last] - row[first]) / 2);
              }
            })
            .attr('opacity', function(d, i) {
              // d = proportional ? getRowInData(proportionalStack, d) : d
              if (proportional) {
                let identifiers = getRowIdentifiers(d);
                d = getRowInData(proportionalStack, identifiers, d)
              }
              let dimensions = that.#calculateTextDimensions(that.#getLabel(d[0][1] - d[0][0], d, proportional), that.#getFullFont(this))
              return that.#labelFitsStackedBar(dimensions.width, dimensions.height, nScale, d[0]) ? 1 : 0;
            })
            .tween("text", function(d, i) {
              // return d[1] - d[0] + (isProportionalLabel ? '%' : 0);
              if (proportional) {
                let identifiers = getRowIdentifiers(d);
                let row = getRowInData(proportionalStack, identifiers, d)[0]
                let selection = d3.select(this);
                let oldVal = +selection.text().replace('%', '');
                let newVal = row[1] - row[0]
                const interpolate = d3.interpolate(+oldVal, newVal);
                return function(t) {
                  selection.text(Math.round(interpolate(t)) + (proportional ? '%' : ''));
                };
              }
            })
            .on('end', function(d, i) {
              let selection = d3.select(this);
              selection.attr('display', function(d) {
                // d = proportional ? getRowInData(proportionalStack, d) : d
                if (proportional) {
                  let identifiers = getRowIdentifiers(d);
                  d = getRowInData(proportionalStack, identifiers, d)
                }
                let dimensions = that.#calculateTextDimensions(that.#getLabel(d[0][1] - d[0][0], d, proportional), that.#getFullFont(this))
                return that.#labelFitsStackedBar(dimensions.width, dimensions.height, nScale, d[0]) ? 'block' : 'none';
              })
            })
        }
        if (this.#displayStackedSums) {
          let calcNewStackedSum = (d) => {
            //gets smallest cat, wont work with nested for now
            let smallestCat = this.#cSeries[this.#cSeries.length - 1]
            let cat = d.data[0][0].data[smallestCat]
            let subtractionValue = 0;
            removed.map(el => {
              if (el.data[smallestCat] == cat) {
                subtractionValue += el.value;
              }
            })
            return d.value - subtractionValue;
          }

          let increment = 0;
          let stackedSum = bars.selectAll('text.stackedSum')
            .html(d => {
              return this.#getLabel(calcNewStackedSum(d), d, this.#proportional);
            })

          stackedSum
            .transition()
            .duration(this.#transitionDuration)
            .attr(y, d => {
              return this.#nScale(calcNewStackedSum(d)) + (this.#vertical ? -5 : 5)
            })
            .attr(x, d => d.xPos)
            .attr('opacity', 1)
        }
      }
    }

    let updateNAxis = () => {
      //reinitialize all the nAxis variables to accomodate the removed bars, and update it
      this.initNScale(this.#log, false);

      this.initAxes();
      this.#updateAxes(true);

      //update local reference to the nScale
      nScale = this.#nScale;
    }

    let barClicked = (clickedClass) => {
      let circles = legend.selectAll('circle')

      if (!collapsed) {
        categoriesBeforeCollapse = this.#findSelectedValues()
        circles.each(function(d) {
          let circle = d3.select(this)
          let classVal = circle.attr("class").split(" ")[0]

          if (circle.classed("selected") && classVal != clickedClass) {
            fadeLegendCenter(classVal)
          }
        })
        if (!this.#interactiveFixedAxis) {
          updateNAxis()
        }
        removeBars()
        collapsed = true;
      }
      else {
        categoriesBeforeCollapse.map(el => {
          reverseFadeCenter(el)
        })
        if (!this.#interactiveFixedAxis) {
          updateNAxis()
        }
        addBars()
        collapsed = false;
      }
    }

    //for all bar-group rectangles (bars), react on click
    let barGroups = bars.selectAll('.bar-group')

    barGroups.selectAll("rect")
      .on('click', function(e, d) {
        if (that.#interactive) {
          let clicked = d3.select(this)
          let clickedClass = clicked.attr("class");
          if (that.#categoryKey != undefined && that.#categories.length > 1){
            barClicked(clickedClass) 
          }

          if (that.#callbackClick) {
            that.#callbackClick(d)
          }
        }
      })
      .on('mouseover', function(e, d) {
        if (that.#interactive) {
          if (that.#callbackHover) {
            that.#callbackHover(d)
          }
          d3.select(this).attr('stroke', 'black')
        }
      })
      .on('mouseout', function(e, d) {
        if (that.#interactive) {
          d3.select(this).attr('stroke', null)
        }
      })
      .on('focus', (e, d) => {
        if (this.#interactive) {
          if (this.#callbackHover) {
            this.#callbackHover(d);
          }
        }
      })

    let legendClicked = (circleSelection) => {
      let last = false;
      selectedValues = this.#findSelectedValues();
      if (selectedValues.length <= 1) {
        last = true;
      }

      collapsed = false;
      let clicked = circleSelection // circleSelection
      let classVal = clicked.attr("class").split(" ")[0]

      if (clicked.classed("selected")) {
        if (last) {
          categories.filter(el => !selectedValues.includes(categoryLookup[el])).map(el => {
            reverseFadeCenter(categoryLookup[el])

          })
          if (!this.#interactiveFixedAxis) {
            updateNAxis()
          }
          addBars()
        }
        else {
          fadeLegendCenter(classVal)
          if (!this.#interactiveFixedAxis) {
            updateNAxis()
          }
          removeBars()
        }
      }
      else {
        reverseFadeCenter(classVal)
        if (!this.#interactiveFixedAxis) {
          updateNAxis()
        }
        addBars()
      }
    }

    //legend interaction
    legend.selectAll('circle')
      .on('click', (e, d) => {
        if (this.#interactive) {
          let selection = d3.select(e.target)
          // legendClicked(selection);
          if (this.#legendInteractionType == "toggle") {
            legendClicked(selection);
          }
          else if (this.#legendInteractionType == 'isolate') {
            barClicked(selection.attr('class').split(' ')[0]);
          }

          if (this.#callbackLegendClick) {
            this.#callbackLegendClick(d)
          }
        }
      });
    legend.selectAll('text')
      .on('click', (e, d) => {
        if (this.#interactive) {
          let clickedClass = d3.select(e.target).attr("class")
          let attachedCircle = legend.selectAll(`circle.${clickedClass}`)
          if (this.#legendInteractionType == "toggle") {
            legendClicked(attachedCircle);
          }
          else if (this.#legendInteractionType == 'isolate') {
            barClicked(clickedClass.split(' ')[0]);
          }

          if (this.#callbackLegendClick) {
            this.#callbackLegendClick(d)
          }
        }
      });

    legend.selectAll('g')
      .on('mouseover', (e, d) => {
        if (this.#interactive) {
          if (this.#callbackLegendHover) {
            this.#callbackLegendHover(d);
          }
        }
      })
      .on('focus', (e, d) => {
        if (this.#interactive) {
          if (this.#callbackLegendHover) {
            this.#callbackLegendHover(d);
          }
        }
      })
  }
  #getColour(d, i) {
    let myColour = this.#colourScale(d);
    let colourIndex = this.#colourSeries.indexOf(myColour);
    if (this.#textures && this.#textureSeries[colourIndex] != 'solid') {
      return this.#textureSeries[colourIndex].url();
    }
    return myColour;
  }
  #renderLegend() {
    let that = this;
    if (!this.#legendGroup)
      this.#legendGroup = this.#container.append('g').attr('class', 'legend')
    const legend = this.#legendGroup

    // Save private fields (can't access 'this' when rendering items)
    const r = this.#legendRadius;
    const textOffset = this.#legendTextOffset;
    const circleSpacing = this.#legendCircleSpacing;
    const secondaryCircleSpacing = this.#legendSecondaryCircleSpacing;
    const spaceFromGraph = this.#legendSpacingFromGraph;
    const heightFromTop = this.#margins.t
    // console.log("legendPos", this.#l)
    const legendPosition = this.#legendPosition ?? [this.#width - this.#margins.l - this.#margins.r + spaceFromGraph, heightFromTop]

    const colourScale = this.#colourScale;

    const categoryLookup = this.#categoryLookup;
    const transitionDuration = this.#transitionDuration;

    legend.attr('display', this.#displayLegend ? "block" : "none")

    //dummy legend to get background size
    let dummyLegend = legend.append('g').attr('opacity', 0)

    dummyLegend
      .selectAll('g')
      .data(this.#categories)
      .join(
        (enter) => {
          let g = enter.append('g');

          let circle = g.append('circle')
            .attr('r', r)
            .attr('cx', (d, i) => legendPosition[0] + (this.#legendOrientation == 'v' ? 0 : circleSpacing * i))
            .attr('cy', (d, i) => legendPosition[1] + (this.#legendOrientation == 'v' ? circleSpacing * i : 0))

          let text = g.append('text')
            .attr('alignment-baseline', 'middle')
            .attr('dominant-baseline', 'middle')
            .attr('x', (d, i) => legendPosition[0] + textOffset + (this.#legendOrientation == 'v' ? 0 : (circleSpacing) * i))
            .attr('y', (d, i) => legendPosition[1] + (this.#legendOrientation == 'v' ? circleSpacing * i : 0))
          text.text(d => d)
        }
      )

    // background rectangle
    let legendBackground = legend.select(".background-rect").empty() ? legend.append('rect').attr('class', "background-rect") : legend.select(".background-rect")
    //change background rect position and size to fit text/rect/title
    let bounding = dummyLegend.node().getBBox();
    // console.log(bounding)
    let rectPadding = 5
    legendBackground
      .attr('opacity', 0.8)
      .attr('fill', 'white')
      .attr('rx', 10)
      .attr('ry', 10)
      .attr('x', bounding.x - rectPadding)
      .attr('y', bounding.y - rectPadding)
      .attr('width', bounding.width + rectPadding * 2)
      .attr('height', bounding.height + rectPadding * 2)

    let legendGroupBoundings = []
    if (this.#detectLegendSpacing) {
      dummyLegend.selectAll('g').each(function() {
        legendGroupBoundings.push(this.getBBox())
      })
      // console.log(legendGroupBoundings)
    }

    //remove the placeholder/dummy legend
    dummyLegend.remove()

    legend.selectAll('g.legend-group')
      .data(() => {
        if (this.#legendReverse) {
          return [...this.#categories].reverse()
        }
        else {
          return this.#categories;
        }
      })
      .join(
        (enter) => {
          let g = enter.append('g')
            .attr('class', 'legend-group')
            .attr('tabindex', -1);

          //circle
          let circle = g.append('circle')
            .attr('r', r)
            .attr('cx', (d, i) => {
              if (this.#legendItemWrapCounter) {
                return legendPosition[0] + (this.#legendOrientation == 'v' ? circleSpacing * Math.floor(i / this.#legendItemWrapCounter) : circleSpacing * (i % this.#legendItemWrapCounter))
              }
              else if (this.#detectLegendSpacing) {
                let spacing
                if (i == 0) {
                  spacing = 0;
                }
                else {
                  spacing = circleSpacing * i + legendGroupBoundings.filter((el, index) => index < i).reduce((partialSum, el) => partialSum + el.width, 0)
                }
                // console.log(spacing)
                return legendPosition[0] + (this.#legendOrientation == 'v' ? 0 : spacing)
              }
              return legendPosition[0] + (this.#legendOrientation == 'v' ? 0 : circleSpacing * i)

            })
            .attr('cy', (d, i) => {
              if (this.#legendItemWrapCounter) {
                return legendPosition[1] + (this.#legendOrientation == 'v' ? (circleSpacing * (i % this.#legendItemWrapCounter)) : (secondaryCircleSpacing * Math.floor(i / this.#legendItemWrapCounter)))
              }
              else
              if (this.#detectLegendSpacing) {
                return legendPosition[1] + (this.#legendOrientation == 'v' ? circleSpacing * i : 0)
              }
              return legendPosition[1] + (this.#legendOrientation == 'v' ? circleSpacing * i : 0)

            })
            .attr('class', d => categoryLookup[d])
            .attr('opacity', 0)
            .attr('fill-opacity', 0)
            .attr('fill', (d, i) => {
              return this.#getColour(d, i)
            })
            .classed('selected', true)
            .transition()
            .duration(this.#transitionDuration)
            .attr('opacity', 1)
            .attr('fill-opacity', 1)

          //text
          let text = g.append('text')
            .attr('display', this.#hideLegendText ? "none" : "block")
            .attr('class', d => categoryLookup[d])
            .attr('alignment-baseline', 'middle')
            .attr('dominant-baseline', 'middle')
            .attr('x', (d, i) => {
              if (this.#legendItemWrapCounter) {
                return legendPosition[0] + textOffset + (this.#legendOrientation == 'v' ? circleSpacing * Math.floor(i / this.#legendItemWrapCounter) : circleSpacing * (i % this.#legendItemWrapCounter))
              }
              else if (this.#detectLegendSpacing) {
                let spacing
                if (i == 0) {
                  spacing = 0;
                }
                else {
                  spacing = circleSpacing * i + legendGroupBoundings.filter((el, index) => index < i).reduce((partialSum, el) => partialSum + el.width, 0)
                }
                return legendPosition[0] + textOffset + (this.#legendOrientation == 'v' ? 0 : spacing)
              }
              return legendPosition[0] + textOffset + (this.#legendOrientation == 'v' ? 0 : (circleSpacing) * i)
            })
            .attr('y', (d, i) => {
              if (this.#legendItemWrapCounter) {
                return legendPosition[1] + (this.#legendOrientation == 'v' ? (circleSpacing * (i % this.#legendItemWrapCounter)) : (secondaryCircleSpacing * Math.floor(i / this.#legendItemWrapCounter)))
              }
              return legendPosition[1] + (this.#legendOrientation == 'v' ? circleSpacing * i : 0)
            })
            .attr('opacity', 0)
            .text(d => d)

          text
            .transition()
            .duration(this.#transitionDuration)
            .attr('opacity', 1)


          // if (this.#interactive) {
          circle.attr('cursor', this.#interactive ? 'pointer' : 'auto')
          text.attr('cursor', this.#interactive ? 'pointer' : 'auto')
          // }
        },
        (update) => {
          //circle
          let circle = update.select('circle')
            .attr('class', d => categoryLookup[d])
            .classed('selected', true)
            // .attr('opacity', 0)
            .attr('opacity', function(d) {
              // console.log(d)
              let selection = d3.select(this.parentNode)
              // console.log(selection.text(), d)
              if (selection.text() == d) {
                return d3.select(this).attr('opacity')
              }
              return 0
            })
            .attr('fill-opacity', 1)
            .attr('fill', (d, i) => {
              return this.#getColour(d, i)
            })
            .attr('r', r)
            .attr('cx', (d, i) => {
              if (this.#legendItemWrapCounter) {
                return legendPosition[0] + (this.#legendOrientation == 'v' ? circleSpacing * Math.floor(i / this.#legendItemWrapCounter) : circleSpacing * (i % this.#legendItemWrapCounter))
              }
              else if (this.#detectLegendSpacing) {
                let spacing
                if (i == 0) {
                  spacing = 0;
                }
                else {
                  spacing = circleSpacing * i + legendGroupBoundings.filter((el, index) => index < i).reduce((partialSum, el) => partialSum + el.width, 0)
                }
                // console.log(spacing)
                return legendPosition[0] + (this.#legendOrientation == 'v' ? 0 : spacing)
              }
              return legendPosition[0] + (this.#legendOrientation == 'v' ? 0 : circleSpacing * i)

            })
            .attr('cy', (d, i) => {
              if (this.#legendItemWrapCounter) {
                return legendPosition[1] + (this.#legendOrientation == 'v' ? (circleSpacing * (i % this.#legendItemWrapCounter)) : (secondaryCircleSpacing * Math.floor(i / this.#legendItemWrapCounter)))
              }
              else
              if (this.#detectLegendSpacing) {
                return legendPosition[1] + (this.#legendOrientation == 'v' ? circleSpacing * i : 0)
              }
              return legendPosition[1] + (this.#legendOrientation == 'v' ? circleSpacing * i : 0)

            })
            .transition().duration(this.#transitionDuration)
            .attr('opacity', 1)


          //text
          let text = update.select('text')
            .attr('class', function(d) {
              return categoryLookup[d];
            })
            .attr('opacity', function(d) {
              let selection = d3.select(this)
              if (selection.text() == d) {
                return selection.attr('opacity')
              }
              return 0
            })
            // .attr('opacity', 0)
            .attr('display', this.#hideLegendText ? "none" : "block")
            .text(d => d)

          text
            .attr('x', (d, i) => {
              if (this.#legendItemWrapCounter) {
                return legendPosition[0] + textOffset + (this.#legendOrientation == 'v' ? circleSpacing * Math.floor(i / this.#legendItemWrapCounter) : circleSpacing * (i % this.#legendItemWrapCounter))
              }
              else if (this.#detectLegendSpacing) {
                let spacing
                if (i == 0) {
                  spacing = 0;
                }
                else {
                  spacing = circleSpacing * i + legendGroupBoundings.filter((el, index) => index < i).reduce((partialSum, el) => partialSum + el.width, 0)
                }
                return legendPosition[0] + textOffset + (this.#legendOrientation == 'v' ? 0 : spacing)
              }
              return legendPosition[0] + textOffset + (this.#legendOrientation == 'v' ? 0 : (circleSpacing) * i)
            })
            .attr('y', (d, i) => {
              if (this.#legendItemWrapCounter) {
                return legendPosition[1] + (this.#legendOrientation == 'v' ? (circleSpacing * (i % this.#legendItemWrapCounter)) : (secondaryCircleSpacing * Math.floor(i / this.#legendItemWrapCounter)))
              }
              return legendPosition[1] + (this.#legendOrientation == 'v' ? circleSpacing * i : 0)
            })
            .transition()
            .duration(this.#transitionDuration)
            .attr('opacity', 1)


          // if (this.#interactive) {
          circle.attr('cursor', this.#interactive ? 'pointer' : 'auto')
          text.attr('cursor', this.#interactive ? 'pointer' : 'auto')
          // }
        },
        (exit) => {
          // exit.select('text')
          //   .transition()
          //   .duration(this.#transitionDuration)
          //   .attr('opacity', 0)

          // exit.select('circle')
          //   .transition()
          //   .duration(this.#transitionDuration)
          //   .attr('opacity', 0)
          //   .on('end', () => exit.remove())
          exit.remove()
        }
      )

    //add an html legend at the selection specified
    if (this.#htmlLegend) {
      //if more than one legend item, build the legend
      if (this.#htmlLegendHideSingle && this.#categories.length <= 1) {
        this.#htmlLegend.html("")
      }
      else {
        this.#htmlLegend.html("")
        this.#htmlLegend
          .style("list-style", "none")
          .style("text-align", "center")
          // .style("text-wrap", "balance")
          .attr('tabindex', 0)

        this.#categories
          .forEach((text, i) => {
            //add legend item
            let li = this.#htmlLegend
              .append('li')
              .style("display", "inline-block")
              .style("margin-right", "15px")
              .style("margin-left", "15px")
              .style("text-align", "left")
              // .classed(`val${i}`, true)
              .classed(categoryLookup[text], true)
            // .attr('class', d => categoryLookup[d])

            //simulate the click, and the opacity
            // if (this.#interactive) {
            li.on('click', function() {
              if (that.#interactive) {
                legend.select(`text.${categoryLookup[text]}`).dispatch('click')
                let selection = d3.select(this)
                // let selected = selection.classed('selected')
                // selection
                //   .classed('selected', !selected)
                //   .transition()
                //   .duration(transitionDuration)
                //   .style('opacity', selected ? 1 : 0.3)

              }
            })

            li.style('cursor', this.#interactive ? 'pointer' : 'auto')
            // }


            let div = li.append('div')
              .attr('class', 'listDiv')
              .style("display", "grid")
              .style("grid-template-columns", "30px auto")

            // div.append('span')
            //   .attr('class', 'legend-colour')
            //   .style('background-color', this.#colourScale(text))
            //   .style("border", "1px solid #ccc")
            //   .style("width", "20px")
            //   .style("height", "20px")
            //   .style("position", "relative")
            //   .style("top", "50%")
            //   .style("transform", "translate(0, -8px)")
            div.append('svg')
              .attr('width', "20px")
              .attr('height', "20px")
              .style("position", "relative")
              .style("top", "50%")
              .style("transform", "translate(0, -8px)")
              .append('rect')
              .attr('width', "20px")
              .attr('height', "20px")
              .attr('fill', () => {
                return this.#getColour(text, i)
              })

            div.append('span')
              .attr('class', 'legend-text')
              .text(text)
          })
      }
    }
  }
  #findSelectedValues() {
    let selectedValues = [];
    this.#legendGroup.selectAll(`circle.selected`).each(function(d) {
      let clicked = d3.select(this);
      if (d3.select(this).classed("selected")) {
        selectedValues.push(clicked.attr("class").split(" ")[0]);
      }
    })
    return selectedValues;
  }
  #setTabbing() {
    const container = this.#container;
    const bars = this.#container.select(".bars");
    const that = this;
    let layer = 0;

    container
      .on('keydown', (e) => {
        const isContainer = e.target.id == container.attr('id');
        //find which legend values are toggled on or off
        let selectedValues = this.#findSelectedValues();
        // console.log(e)
        let targetSelection = d3.select(e.target);

        if (e.key == 'Enter') {
          //begin inner tabbing between regions
          if (isContainer && selectedValues.length != 1) {
            //merge children bar groups and legend groups to set all the tabbing
            let children = bars.selectAll("g[data-layer='0']")
            let legendGroups = this.#legendGroup.selectAll('.legend-group')
            if (!children.empty()) {
              children
                .attr('tabindex', 0);
              children.node().focus(); //first child
              console.log(children.node())
              if (this.#displayLegend) {
                legendGroups
                  .attr('tabindex', 0);
              }
              // console.log('entered container')
            }
          }
          //dont remember, think the idea was that if there's a single rect available, go directly to it and skip the parent groups
          else if (isContainer && selectedValues.length == 1) {
            // console.log('how')
            let rects = bars.selectAll('rect')
              .filter(d => selectedValues.includes(this.#categoryLookup[this.#grouped ? d[this.#categoryKey] : d.key]))
            rects.attr('tabindex', 0)
            rects.node().focus();
            if (this.#displayLegend) {
              let legendGroups = this.#legendGroup.selectAll('.legend-group')
              legendGroups
                .attr('tabindex', 0);
            }
          }
          //go deeper in grouping on enter
          else if (targetSelection.attr('class') == 'bar-group') {
            let dataLayer = parseInt(targetSelection.attr('data-layer'))
            if (dataLayer + 1 < this.#cSeries.length) {
              //select next bar-group child
              let nextBG = targetSelection.selectAll(`g[data-layer='${dataLayer + 1}']`)
              nextBG.attr('tabindex', 0)
              nextBG.node().focus();
            }
            else {
              //select first child rect
              //set all selectable rectangles tabindex
              let rects = targetSelection.selectAll('rect')
                .filter(d => selectedValues.includes(this.#categoryLookup[this.#grouped ? d[this.#categoryKey] : d.key]))
              rects.attr('tabindex', 0)
              rects.node().focus();
            }


          }
          // like you clicked a rect
          else {
            let selection = d3.select(e.target);
            // console.log('click from enter', e.target)
            //if it's the legend, act like it clicked the circle (didn't want to go rework the legend interactivity)
            if (selection.attr('class') == 'legend-group') {
              selection.select('circle').dispatch('click')
            }
            else {
              selection.dispatch('click')
            }

            //refind the selected values since they changed on click
            selectedValues = this.#findSelectedValues();

            //identify selectable and unselectable rectangles
            let barGroups = bars.selectAll('g.bar-group');
            // console.log(barGroups)
            let rects = barGroups.selectAll('rect')
              .filter(d => selectedValues.includes(this.#categoryLookup[this.#grouped ? d[this.#categoryKey] : d.key]))

            let notSelectedRects = barGroups.selectAll('rect')
              .filter(d => !selectedValues.includes(this.#categoryLookup[this.#grouped ? d[this.#categoryKey] : d.key]))

            //set all tabindexes of selectable and unselectable rectangles
            rects.attr('tabindex', 0)
            notSelectedRects.attr('tabindex', -1)
            selectedValues.length == 1 ? barGroups.attr('tabindex', -1) : barGroups.attr('tabindex', 0)

          }

        }
        //get out of inner indexes, reset to svg
        else if (e.key == 'Escape') {
          bars.selectAll('g.bar-group').attr('tabindex', -1);
          this.#legendGroup.selectAll('.legend-group').attr('tabindex', -1)
          container.node().focus();
          // console.log('escape')
        }

        //check where in dom. If leaving graph, hide indexes from order.
        else if (e.key == "Tab") {
          // console.log(e)
          let barGroups = bars.selectAll('g.bar-group');
          let rects = bars.selectAll('rect');
          let legendGroups = this.#legendGroup.selectAll('.legend-group');

          let barArrOfArr = [];
          // let barArr = Array.from(barGroups._groups[0])
          let barArr = [...barGroups, ...legendGroups]
          let legendArr = [...legendGroups]
          this.#cSeries.map((c, i) => {
            barArrOfArr.push(bars.selectAll(`g[data-layer='${i}']`))
          })
          // console.log("tablayers", barArrOfArr)
          // console.log(barArr)
          let rectArr = Array.from(rects._groups[0])

          let barIndex = barArr.indexOf(e.target)
          let rectIndex = rectArr.indexOf(e.target)
          let legendIndex = legendArr.indexOf(e.target)

          // console.log('barIndex', barIndex, 'legendIndex', legendIndex)

          //this chunk controls the tab indexing when moving between group and rect, need to extend between group layers
          if (barIndex != -1 || legendIndex != -1) {
            // console.log('isBarOrLegend')
            //if in a bargroup, not looking at rects
            rects.attr('tabindex', -1)

            //if in a bargroup, turn off the bargroups below it. This makes it so that when you pop out of a subgroup after tabbing through it all, it gets removed from taborder again
            let dataLayer = parseInt(d3.select(e.target).attr('data-layer'));
            this.#cSeries.map((c, i) => {
              if (i > dataLayer) {
                barArrOfArr[i].attr('tabindex', -1)
              }
            })

            //if leaving all the bargroups in either min/max, turn off the bargroups
            if (!e.shiftKey && barIndex == barArr.length - 1) {
              // console.log("leave bar forwards")
              barGroups.attr('tabindex', -1)
            }
            else if (e.shiftKey && barIndex == 0) {
              // console.log("leave bar backwards")
              barGroups.attr('tabindex', -1)
            }
          }
          else if (!e.shiftKey && rectIndex != -1 && rectIndex == rectArr.length - 1) {
            // console.log('is rect')
            rects.attr('tabindex', -1)
            barGroups.attr('tabindex', -1)
          }
        }
      })
      // //sets indexing for clicked item before the 'onclick event' of a bar
      .on('mousedown', (e) => {
        let selectedValues = this.#findSelectedValues();
        // console.log('mousedown', selectedValues)
        let barGroups = bars.selectAll('g.bar-group');
        let rects = bars.selectAll('rect');

        let barArr = Array.from(barGroups._groups[0])
        let rectArr = Array.from(rects._groups[0])
        let jointGroups = barArr.concat(rectArr)

        //check if any of the outlined groups contain the target. focus it if it is
        if (jointGroups.includes(e.target)) {
          //check which specific group it belongs to and set the indexing accordingly for that specific entry
          if (rectArr.includes(e.target)) {
            d3.select(e.target).attr('tabindex', 0)
            barGroups.attr('tabindex', 0)
          }
          else if (barArr.includes(e.target)) {
            // rects.attr('tabindex', -1)
            barGroups.attr('tabindex', 0)
          }
        }
      })
      //sets indexing for other rect after the 'onclick event' of a bar
      .on('click', (e) => {
        //find which legend values are toggled on or off
        let selectedValues = this.#findSelectedValues();

        // console.log(e.target)

        //set all selectable rectangles tabindex
        // let rects = d3.select(e.target.parentNode).selectAll('rect')
        let rects = bars.selectAll('rect')
          .filter(d => {
            return selectedValues.includes(this.#categoryLookup[this.#grouped ? d[this.#categoryKey] : d.key])
          })

        // console.log('rects', rects)

        let barGroups = bars.selectAll('g.bar-group');
        let legendGroups = this.#legendGroup.selectAll('.legend-group');


        let barArr = Array.from(barGroups._groups[0])
        let rectArr = Array.from(rects._groups[0])
        let legendArr = [...legendGroups]
        let jointGroups = [...barGroups, ...rects, ...legendGroups]

        let legendClicked = legendArr.includes(e.target.parentNode);

        // console.log(legendClicked);

        //check if any of the outlined groups contain the target. focus it if it is
        if (jointGroups.includes(e.target) || legendClicked) {
          if (this.#displayLegend)
            legendGroups.attr('tabindex', 0)
          //check which specific group it belongs to and set the indexing accordingly
          if (rectArr.includes(e.target)) {
            bars.selectAll('rect').attr('tabindex', -1)
            rects.attr('tabindex', 0)
            selectedValues.length == 1 ? barGroups.attr('tabindex', -1) : barGroups.attr('tabindex', 0)
            e.target.focus()
          }
          else if (barArr.includes(e.target)) {
            barGroups.attr('tabindex', 0)
            e.target.focus()
          }
          else if (legendClicked) {
            barGroups.attr('tabindex', 0)
            e.target.parentNode.focus()
          }

        }
        else {
          // console.log('target not in joint')
        }
      })
      .on('focusout', function(e) {
        // console.log('focusout', e)
        let barGroups = bars.selectAll('g.bar-group');
        let rects = bars.selectAll('rect');
        let legendGroups = that.#legendGroup.selectAll('.legend-group');

        // let jointGroups = Array.from(barGroups._groups[0]) //bar groups
        //   .concat(Array.from(rects._groups[0])) //rect

        let jointGroups = [...barGroups, ...rects, ...legendGroups]

        if (!jointGroups.includes(e.relatedTarget)) {
          rects.attr('tabindex', -1)
          barGroups.attr('tabindex', -1)
          legendGroups.attr('tabindex', -1)
        }
      })
  }
  #setHtmlTabbing() {
    let that = this;
    this.#htmlLegend
      .on('keydown', (e) => {
        const isContainer = e.target.id == this.#htmlLegend.attr('id')
        let li = this.#htmlLegend.selectAll('li')
        if (e.key == 'Enter') {
          if (isContainer) {

            li
              .attr('tabindex', 0)

            li.node().focus();
          }
          else {
            d3.select(e.target).dispatch('click')
          }
        }
        else if (e.key == "Escape") {
          li.attr('tabindex', -1)
          this.#htmlLegend.node().focus();
        }
      })
      .on('focusout', function(e) {
        let li = that.#htmlLegend.selectAll('li')

        if (![...li].includes(e.relatedTarget)) {
          li
            .attr('tabindex', -1)
        }
      })
  }
  #renderTooltips() {
    /*
    This function adds a tooltip box to the graph's wrapper
    and returns event handlers needed to control it.
    
    Parameters
    ---------------------
    undefined
    
    Returns
    ---------------------
    array
    - An array of three functions that handle the following events:
      onMouseEnter, onMouseLeave, and onMouseMove
    - These event handlers are meant to be added to the graph's bars.
    */

    const colourScale = this.#colourScale;
    const categories = this.#categories;
    const cSeries = this.#cSeries;
    const cSeriesLast = this.#cSeries[this.#cSeries.length - 1]

    const tooltipSeries = this.#tooltipSeries ?
      this.#tooltipSeries : [cSeriesLast, ...this.#categories];

    const proportional = this.#proportional;

    // Create tooltip element
    const tooltip = this.#wrapper.select(".tooltip").empty() ?
      this.#wrapper
      .append('div')
      .attr('class', 'tooltip')
      .attr('opacity', 0) :
      this.#wrapper.select(".tooltip")



    const categoryLookup = this.#categoryLookup;
    const categoryReverseLookup = this.#categoryReverseLookup;
    let cKeys = this.#cKeys;

    let findRow = (data, cKey, nKey) => {
      let row = data.find(el => el.key == cKey)
      return row.find(el => el.key == nKey);
    }

    let orientations = ['tr', 'br', 'bl', 'tl']

    const getToolTipPos = (pageX, pageY, tooltipWidth) => {
      const tooCloseToRight = (pageX + 100 + tooltipWidth) > window.innerWidth
      const leftPos = tooCloseToRight ? (pageX - 10 - tooltipWidth) : (pageX + 10)
      return {
        left: `${leftPos}px`,
        top: `${pageY - 10}px`
      }
    }

    // Create event handlers
    let onEnter = (e, d, i) => {
      // if (!Object.keys(d).includes('data')) d.data = d;

      const selectedCategories = this.#findSelectedValues();
      const subSeries = selectedCategories.map(el => categoryReverseLookup[el])
      const proportionalStack = this.#proportionalStack;
      const stackData = this.#stackData;

      // Get series
      let html = '';
      let key = d[this.#categoryKey] ?? d.key;
      let keyString = "";
      if (key) {
        keyString = `${key}${this.#isFrench ? " : " : ": "}`;
      }

      let myColour;

      if (this.#categories.length >= 1 && this.#categoryKey) {
        myColour = colourScale(key);
      }
      else {
        if (this.#noCategoryColourScale) {
          myColour = this.#noCategoryColourScale(this.#grouped ? d[this.#cSeries[this.#cSeries.length - 1]] : d[0].data[this.#cSeries[this.#cSeries.length - 1]])
        }
        else if (this.#colourSeries.length == 1) {
          myColour = this.#colourSeries[0]
        }
        else {
          myColour = this.#colourSeries[this.#cScales[this.#cScales.length - 1].domain().indexOf(d[this.#cSeries[this.#cSeries.length - 1]])];
        }
      }

      if (this.#tooltipFunction) {
        html = this.#tooltipFunction(d, myColour)
      }
      else {
        let spanAttr = `style="border-left:5px solid ${myColour}; padding-left:3px"`
        let value = this.#grouped ? this.#getLabel(d[this.#nKey], d, proportional) : this.#getLabel(d[0][1] - d[0][0], d, proportional);
        html += `<div ${spanAttr}>${keyString}${value} </div>`;
      }

      tooltip
        .html(html)
        .attr('style', null)
        .attr('data-orientation', orientations[1])
        .style('opacity', 1)
        .style("display", "block")
    }

    function onLeave(e, d) {
      tooltip
        .style('opacity', 0)
        .style("display", "none")
    }

    function onMove(e, d) {
      const tooltipEl = tooltip.node()
      const tooltipWidth = tooltipEl.getBoundingClientRect().width;
      const { left, top } = getToolTipPos(e.clientX, e.clientY, tooltipWidth)

      tooltip
        .style("left", left)
        .style("top", top)
    }


    return [onEnter, onLeave, onMove];
  }
  #addTable() {
    /*
      Adds a table to the #table property. Contains the standard classes typically used on infobase products.
      
      Note: uses #table, #tableSummary, #tableDetails, #data, #cSeries, #categories
    */

    const tableExists = !this.#table.select('details').empty();

    let tableDetails;

    if (tableExists) {
      this.#table.select('details').selectAll("*").remove();
      tableDetails = this.#table.select('details');
    }
    else {
      tableDetails = this.#table.append('details');
    }

    // let tableID = this.#table.attr('id') + "-table";


    tableDetails.append("summary").text(this.#tableSummary)

    // visual caption
    if (this.#tableCaption && this.#captionAbove)
      tableDetails.append('p')
      .attr('aria-hidden', true)
      .attr('class', 'caption')
      .text(this.#tableCaption)

    const tableContainer = tableDetails.append("div").attr("class", "table-responsive")
    const table = tableContainer.append("table")
      // .attr('id', tableID)
      .attr("class", "wb-table table table-bordered table-striped table-hover")

    if (this.#tableCaption) {
      let caption = table.append('caption')
        .text(this.#tableCaption)

      caption.classed('wb-inv', this.#captionAbove)
    }

    const tr = table.append('thead').append('tr').attr('class', 'bg-primary')

    let tableArr;
    if (this.#tableColumns) {
      tableArr = this.#tableColumns;
    }
    else {
      tableArr = [...this.#cSeries]
      if (this.#categoryKey) {
        tableArr.push(this.#categoryKey)
      }
      tableArr.push(this.#nKey)
      if (this.#displayUncertainties) {
        tableArr.push(this.#upperUncertainty)
        tableArr.push(this.#lowerUncertainty)
      }
    }


    tableArr.map(el => {
      tr.append('th')
        // .style("vertical-align", "top").attr('scope', 'col')
        .html(() => {
          return this.#tableHeaderFunction ? this.#tableHeaderFunction(el) : el
        })
    })

    const tbody = table.append("tbody")

    let language = d3.select('html').attr('lang');

    (this.#tableDataOverwrite ? this.#tableDataOverwrite : this.#data).map(row => {
      let tr = tbody.append("tr")
        .datum(row)

      tableArr.map(el => {
        let td = tr.append('td')
        td
          .attr('data-sort', () => {
            let text = row[el]
            // console.log(text, row, el, td)
            if (this.#tableDataSortFunction) {
              return this.#tableDataSortFunction(text, row, el, td)
            }
            else if (!isNaN(text) && el === this.#nKey) {
              if (this.#proportional && !this.#grouped) {
                let stackedEl = this.#stackData.find(sd => sd[0] == row[this.#cSeries[this.#cSeries.length - 1]])[1].find(sd => sd.key == row[this.#categoryKey])
                return stackedEl[0][1] - stackedEl[0][0];
              }
            }
            let number = parseFloat(text)
            if (!isNaN(number)) {
              return number
            }
          })
        td
          .html(() => {
            let text = row[el]
            if (this.#tableCellFunction) {
              return this.#tableCellFunction(text, row, el, td)
            }
            else if (!isNaN(text) && el === this.#nKey) {
              // let value = parseFloat(text)
              // if (!isNaN(this.#decimalPlaces)) {
              //   value = this.#round(value)
              //   if (this.#decimalType == "fixed" && !isNaN(this.#decimalPlaces)) {
              //     value = d3.format(`,.${this.#decimalPlaces}f`)(value)
              //   }
              //   else {
              //     value = d3.format(',')(value);
              //   }
              // }
              // return language == 'fr' ? (value + "").replace('.', ',') : value;
              // return value
              if (this.#proportional && !this.#grouped) {
                let stackedEl = this.#stackData.find(sd => sd[0] == row[this.#cSeries[this.#cSeries.length - 1]])[1].find(sd => sd.key == row[this.#categoryKey])
                return this.#getLabel(stackedEl[0][1] - stackedEl[0][0], stackedEl, this.#proportional)
              }
              return this.#getLabel(row[el], row, this.#proportional);
            }
            return text
          })
      })
    })
    // console.log("---------", table)
    // $('#' + tableID).DataTable();

    let tableOrder;
    if (this.#tableOrder) {
      tableOrder = this.#tableOrder;
    }
    else {
      tableOrder = [0, 'asc'];
      // tableArr.map((el, i) => {tableOrder.push([i, 'asc'])})
    }

    if (this.#isDataTable) {
      if (language == 'en') {
        $(table.node()).DataTable({
          "order": tableOrder
        });
      }
      else {
        $(table.node()).DataTable({
          "order": tableOrder,
          "language": {
            "sProcessing": "Traitement en cours...",
            "sSearch": "Rechercher&nbsp;:",
            "sLengthMenu": "Afficher _MENU_ &eacute;l&eacute;ments",
            "sInfo": "Affichage de l'&eacute;lement _START_ &agrave; _END_ sur _TOTAL_ &eacute;l&eacute;ments",
            "sInfoEmpty": "Affichage de l'&eacute;lement 0 &agrave; 0 sur 0 &eacute;l&eacute;ments",
            "sInfoFiltered": "(filtr&eacute; de _MAX_ &eacute;l&eacute;ments au total)",
            "sInfoPostFix": "",
            "sLoadingRecords": "Chargement en cours...",
            "sZeroRecords": "Aucun &eacute;l&eacute;ment &agrave; afficher",
            "sEmptyTable": "Aucune donn&eacute;e disponible dans le tableau",
            "oPaginate": {
              "sFirst": "Premier",
              "sPrevious": "Pr&eacute;c&eacute;dent",
              "sNext": "Suivant",
              "sLast": "Dernier"
            },
            "oAria": {
              "sSortAscending": ": activer pour trier la colonne par ordre croissant",
              "sSortDescending": ": activer pour trier la colonne par ordre d&eacute;croissant"
            }
          },
        });
        table.on('click', 'th', function() {
          let tableID = table.attr('id');
          $("#" + table.attr('id') + " th").addClass("sorting")
          //$(this).removeClass("sorting")
        });
      }
    }

    // $('#' + tableID).trigger("wb-init.wb-tables")
    // $( ".wb-tables" ).trigger( "wb-init.wb-tables" );
  }
  #dataMinMax(updateCalled) {
    /* gets min and max values in selected dataset */

    let min, max;

    const categoryReverseLookup = this.#categoryReverseLookup;
    let selectedKeys;

    if (updateCalled) {
      selectedKeys = this.#categories;
    }
    else {
      selectedKeys = this.#findSelectedValues().map(el => categoryReverseLookup[el])
      selectedKeys = selectedKeys.length === 0 ? this.#categories : selectedKeys;
    }

    // computes min max across stack data
    if (!this.#grouped) {
      // console.log('groupData', this.#groupData)
      // console.log('stackData', this.#stackData)


      //TODO: NEED TO CHECK WHICH GROUPS ARE SELECTED AS WELL
      //arr to store sums
      let sumPerStack = [];
      let getSums = (d, depth) => {
        //if we're at the end of the rollup, get sum
        if (depth <= 1) {
          //make array to store numbers to sum
          let arrToSum = []
          d[1].map(el => {
            let num = el[this.#nKey];
            //if the value is a number and is selected, add it to the sum array
            if (!isNaN(num) && selectedKeys.includes(el[this.#categoryKey])) {
              arrToSum.push(Number(el[this.#nKey]))
            }
          })
          //sum it
          let sum = arrToSum.reduce((partialSum, a) => partialSum + a, 0)
          //add it to array of sums
          sumPerStack.push(sum)
        }
        //else go one layer further for each piece of data
        else {
          d[1].map(newD => {
            getSums(newD, depth - 1)
          })
        }
      }
      this.#groupData.map(d => {
        getSums(d, this.#cSeries.length)
      })

      //find/sum local (one bar) min/max, compare against global (all bars) min/max. replace as logical
      // this.#stackData.map((el, i) => {
      //   let thisMin;
      //   let thisMax;

      //   el.map(rectData => {

      //     thisMin = thisMin ? (rectData[0] < thisMin ? rectData[0] : thisMin) : rectData[0];
      //     if (selectedKeys.includes(rectData.key)) {
      //       thisMax = thisMax ? (thisMax + rectData[1] - rectData[0]) : rectData[1] - rectData[0];
      //     }
      //   })
      //   if (!min) {
      //     min = thisMin
      //   }
      //   else {
      //     min = thisMin < min ? thisMin : min;
      //   }
      //   if (!max) {
      //     max = thisMax
      //   }
      //   else {
      //     max = thisMax > max ? thisMax : max;
      //   }
      // })




      // let cmp = function(a, b) {
      //   if (a > b) return +1;
      //   if (a < b) return -1;
      //   return 0;
      // }
      // let sortedData = structuredClone(this.#data).sort((a, b) => {
      //   let compareArr = []
      //   this.#cSeries.map(c => {
      //     compareArr.push(cmp(a[c], b[c]))
      //   })
      //   let result;
      //   compareArr.map(el => {
      //     if (!result) {
      //       result = el
      //     }
      //     else {
      //       result = result || el;
      //     }
      //   })
      //   // console.log(result, compareArr[0] || compareArr[1])
      //   return result;
      // })

      // // console.log('sortedData', sortedData)


      // // let lastCKey = this.#cSeries[this.#cSeries.length -1]
      // // console.log(this.#data.sort((a,b) => a[lastCKey] - b[lastCKey]))
      // // console.log('stackData', this.#stackData)

      // sortedData.map((el, i) => {

      //   if (selectedKeys.includes(el[this.#categoryKey])) {
      //     let index = parseInt(i / this.#categories.length)
      //     // console.log(index, el[this.#nKey])
      //     if (!sumPerStack[index]) {
      //       sumPerStack[index] = 0.0;
      //     }
      //     let value = isNaN(el[this.#nKey]) ? 0 : Number(el[this.#nKey])
      //     sumPerStack[index] = Number(sumPerStack[index] + value)

      //     // max = max ? (currMax > max ? currMax : max) : currMax

      //     // min = min ? (curr < min ? curr : min) : curr
      //   }
      // })

      // console.log(sumPerStack)
      min = d3.min(sumPerStack)
      max = d3.max(sumPerStack)
    }

    // computes min max across raw data
    else {
      this.#data.map(el => {
        if (selectedKeys.includes(el[this.#categoryKey])) {
          let curr = +el[this.#nKey]
          let currMax = curr;
          if (this.#displayUncertainties && +el[this.#upperUncertainty]) {
            currMax = curr > +el[this.#upperUncertainty] ? curr : +el[this.#upperUncertainty]
          }
          max = max ? (currMax > max ? currMax : max) : currMax

          min = min ? (curr < min ? curr : min) : curr
        }
      })
    }

    return [min, max];
  }
  #wrap(text, width, that) {
    let splitRegex = that.#splitPattern;

    text.each(function() {
      var text = d3.select(this),
        words = text.text().trim().split(splitRegex).reverse()
        // .filter(el => el !== "")
        ,
        word,
        line = [],
        lineNumber = 0,
        lineHeight = 1.1, // ems
        x = text.attr("x") ?? 0,
        y = text.attr("y") ?? 0,
        dy = parseFloat(text.attr("dy")) ?? 0,
        tspan = text
        .text(null)
        .append("tspan")
        .attr("x", x)
        .attr("y", y)
        .attr("dy", dy + "em");
        
      // console.log(words)

      //loop through the words and add them to a tspan
      while ((word = words.pop())) {
        line.push(word)
        let lineJoin = line.join("")
        tspan.html(lineJoin) // make array a sentence based on last split. If only one word in line array, then stays one word

        //if sentence is now too big for width, you've added too many words / word itself is too large. Modify to be under the width then render the tspan
        if (tspan.node().getComputedTextLength() > width) {
          //means the word alone is too long, so modify the font size until it fits. remove / modify this section if we don't want text shrinking
          if (line.length <= 1) {
            let fontSize = parseFloat(window.getComputedStyle(tspan.node(), null)["fontSize"])
            //go down a font-size until it fits
            while (tspan.node().getComputedTextLength() > width && fontSize > that.#fitTickText_min) {
              fontSize = parseFloat(window.getComputedStyle(tspan.node(), null)["fontSize"]);
              tspan.attr('font-size', `${fontSize - 1}px`)
            }
            text.selectAll('tspan').attr('font-size', `${fontSize - 1}px`)
            text.attr('font-size', `${fontSize - 1}px`)
          }
          //else there's a sentence. Make the sentence shorter by putting the last word of the line back on the word list
          else {
            words.push(line.pop());
            lineJoin = line.join("")
            tspan.html(lineJoin.trim());
          }
          //make the next tspan if there are still words left and reset whats in a line
          if (words.length != 0) {
            tspan = text
              .append("tspan")
              .attr('font-size', text.attr('font-size')) // remove if we don't want text shrinking. gets font-size from parent text element if it exists
              .attr("x", x)
              .attr("y", y)
              .attr("dy", ++lineNumber * lineHeight + dy + "em")

            line = []
          }

        }
        //if there are no more words to loop through, then render the last joined words
        if (words.length == 0) {
          tspan
            .html(lineJoin);
        }
      }
    });
  }
  #fitToConstraints(text, constraint, that) {
    /* center tick titles, and shrink font-size if it extends beyond bounds */
    text.each(function() {
      let text = d3.select(this);
      let tspans = text.selectAll('tspan')
      let bounds = this.getBBox()
      // console.log(bounds, this.getBBox())
      let size = that.#vertical ? bounds.height : bounds.width;
      let fontSize = parseFloat(window.getComputedStyle(tspans.node(), null)["fontSize"]);
      // console.log(text.text())
      // console.log(size, constraint)
      while (size > constraint && fontSize > that.#fitTickText_min) {

        fontSize = parseFloat(window.getComputedStyle(tspans.node(), null)["fontSize"]) - 1;
        tspans.attr('font-size', `${fontSize}px`)

        bounds = this.getBBox()
        size = that.#vertical ? bounds.width : bounds.height;
        // console.log(size, constraint)
      }
      bounds = this.getBBox()
      size = that.#vertical ? bounds.width : bounds.height;
      text.attr('font-size', `${fontSize}px`)
      if (!that.#vertical) {
        let lineCount = tspans.size()
        text.attr("transform", `translate(0,${-size/2 + fontSize/2})`)
      }
    })
  }
  //#endregion
}
