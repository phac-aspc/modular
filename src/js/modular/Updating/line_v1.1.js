import { interpolatePath } from '/src/js/d3-interpolate-path-2.3.0/interpolatePath.js';
/*
Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
*/
// test comment
export class LineGraph {
    #data;
    #tableData;
    #dataValid = true;
    #cKey;
    #nKey;
    #categoryKey;
    #dataConstancyKey;

    #isFrench = d3.select('html').attr('lang') == "fr";

    #secondaryNDomain;

    #categoryLookup = {}
    #categoryReverseLookup = {}

    #cValues;
    #categories;
    #selectedCategories;
    #selectedCategories_overwrite;

    #cScale;
    #nScale;
    #secondaryNScale;

    #axisGens;
    #lineGen;
    #areaGen;

    #curve;

    #container;
    #wrapper;

    //table related stuff
    #table;
    #tableCaption;
    #tableSummary = d3.select('html').attr('lang') == "fr" ? "Texte descriptif" : "Text description";
    #tableOrder;
    #tableColumns;

    #figureAriaLabel = d3.select('html').attr('lang') == "fr" ? "Graphique linéaire" : "Line graph";
    #figureAriaDescription = d3.select('html').attr('lang') == "fr" ? "Contient un graphique linéaire. Appuyez sur la touche « Retour » pour parcourir les groupes de lignes. Pour quitter le graphique, parcourez tous les groupes ou appuyez sur la touche « Échap »." : 'Contains a line graph. Press the "Return" key to tab through the line groups. To exit the graph, either tab through all the groups or press the "Escape" key.';

    #lineGroup;
    #pointGroup;
    #legendGroup;
    #hoverGroup;
    #axesGroup;
    #titleGroup;
    #htmlLegend;

    #noDataAvailable = d3.select('html').attr('lang') == "fr" ? "Aucune donnée disponible" : "No data available"

    #hasRendered = false;

    #gridlines = false;
    #displayPoints = false;
    #tooltips = false;
    #tooltipShared = false;
    #hideLines = false;
    #displayUncertainties = false;
    #matchUncertaintyColours = false;
    #interactive = false;
    // #turnOffClick = false;
    #hoverFade = false;
    #fitTickText = false;
    #captionAbove = false;
    #reverseNAxis = false;
    #isDataTable = true;

    #displayLegend = true;
    #htmlLegendHideSingle = false;

    #minMaxPadding = 0;
    #fixedMinValue;
    #fixedMaxValue;

    #fitTickText_min = 0;

    #decimalPlaces = 1;
    #decimalType = 'round'
    #padding;
    #axisPadding = 0;

    #upperUncertainty;
    #lowerUncertainty;
    #uncertaintyWidth = 8;
    #uncertaintyType = 'whisker';

    #cAxisTickSkip = 0;
    #nAxisTickNumber;
    #nAxisNice = false;
    #cTickSizeOuter;
    #nTickSizeOuter;
    #cTickSizeInner;
    #nTickSizeInner;

    #width = 720;
    #height = 480;
    #margins = { l: 100, r: 60, t: 60, b: 100 };

    #lineWidth = 4;

    #min;
    #max;

    // #colourSeries = ["#4e79a7", "#f28e2c", "#e15759", "#76b7b2", "#37A86F", "#edc949", "#af7aa1", "#ff9da7", "#9c755f", "#bab0ab"];
    #colourSeries = [
        "#4e79a7", "#f28e2c", "#e15759", "#76b7b2", "#37A86F",
        "#edc949", "#af7aa1", "#ff9da7", "#9c755f", "#bab0ab",
        "#6b9ac4", "#d84b2a", "#8c8c8c", "#69cc58", "#e279a3",
        "#665191", "#f7b6d2", "#dbdb8d", "#bcbd22", "#17becf",
        "#9467bd", "#69312d", "#e377c2", "#c49c94",
    ]
    #colourScale;
    #lineTypeSeries;
    #pointTypeSeries;
    #pointSymbolMap;
    #categorySymbolMap = {};
    #pointSize = 100;
    #pointSymbolDefault = d3.symbol().type(d3.symbolCircle).size(100);
    #defaultSymbol = 'circle';

    #graphTitle;
    #cAxisTitle;
    #nAxisTitle;
    #secondaryNTitle;

    #legendSpacing = [15, 22];
    #legendPosition = [550, 100];
    #legendOrientation = 'v';
    #legendLineLength = 50;
    #legendTextWrapWidth;
    #legendInteractionType = 'toggle';

    #cAxisTitleSpacing = 50;
    #nAxisTitleSpacing = 60;
    #secondaryNTitleSpacing = 60;

    #transitionDuration = 1000;

    //tooltip
    // #tooltipMinWidth = 100;
    #tooltipMaxWidth = 200;

    #splitPattern = /(\s+)/;

    //formatters
    #tableHeaderFunction;
    #tableCellFunction;
    #tableRowFunction;
    #tableDataSortFunction;
    #nTickFormat;
    #cTickFormat;
    #categorySort;
    #tooltipFunction;
    #labelFormat;
    #pointFillFunction;
    #pointStrokeFunction;

    #defined;


    //#region =============== CHAINING METHODS (get/set) ================= //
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
    tableData(inputKey) {
        if (arguments.length === 0) {
            return this.#tableData;
        }
        else {
            this.#tableData = inputKey;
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
    selectedCategories_overwrite(inputKey) {
        if (arguments.length === 0) {
            return this.#selectedCategories_overwrite;
        }
        else {
            this.#selectedCategories_overwrite = inputKey;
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
    cKey(inputKey) {
        /*
        Parameters 
        ----------------
        inputKey (type: string)
          - A string representing a key that the data field has. 
          - This string should indicate the key (data header) for the independent variable
        */
        if (arguments.length === 0) {
            return this.#cKey;
        }
        else {

            const validString = (typeof inputKey == typeof 'abc') && inputKey;

            if (validString) {
                this.#cKey = inputKey;
                return this;
            }
            else {
                console.error('cKey must be a non-empty string');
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
    dataConstancyKey(inputKey) {
        if (arguments.length === 0) {
            return this.#dataConstancyKey;
        }
        else {
            this.#dataConstancyKey = inputKey;
            return this;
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
    secondaryNDomain(inputKey) {
        if (arguments.length === 0) {
            return this.#secondaryNDomain;
        }
        else {
            this.#secondaryNDomain = inputKey;
            return this;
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
            const validNum = (typeof input == typeof 5) &&
                (input >= 0);

            if (validNum) {
                this.#uncertaintyWidth = input;
                return this;
            }
            else {
                console.error('uncertaintyWidth must be a number');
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
            const validString = inputTitle === undefined || ((typeof inputTitle == typeof 'abc'));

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
            const validString = inputTitle === undefined || ((typeof inputTitle == typeof 'abc'));

            if (validString) {
                this.#nAxisTitle = inputTitle;
                return this;
            }
            else {
                console.error('nAxisTitle must be a string');
            }
        }
    }
    secondaryNTitle(inputTitle) {
        /*
        Parameters 
        ----------------
        inputTitle (type: string)
          - A string containing the title for the numerical axis. 
        */

        if (arguments.length === 0) {
            return this.#secondaryNTitle;
        }
        else {
            const validString = inputTitle === undefined || ((typeof inputTitle == typeof 'abc') && inputTitle);

            if (validString) {
                this.#secondaryNTitle = inputTitle;
                return this;
            }
            else {
                console.error('secondaryNTitle must be a non-empty string');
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
    secondaryNTitleSpacing(inputSpacing) {
        /*
        Parameters 
        ----------------
        inputSpacing (type: number)
          - A number for the spacing from the cAxis.
        */
        if (arguments.length === 0) {
            return this.#secondaryNTitleSpacing;
        }
        else {
            const validNum = (typeof inputSpacing == typeof 5) &&
                (inputSpacing >= 0);

            if (validNum) {
                this.#secondaryNTitleSpacing = inputSpacing;
                return this;
            }
            else {
                console.error('secondaryNTitleSpacing must be a number');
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
          - A number for the number of ticks skipped after the first. Display, skip n, display, skip n, etc.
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
    padding(inputPadding) {
        /*
        Parameters 
        ----------------
        inputPadding (type: number)
          - A number between 0 and 1 that represents a decimal percentage. 
          - This should indicate what percent of a bar's width should 
            be cut away for padding.
        */
        if (arguments.length === 0) {
            return this.#padding;
        }
        else {
            const validNum = inputPadding === undefined || ((typeof inputPadding == typeof 5) &&
                (inputPadding <= 1) && (inputPadding >= 0));

            if (validNum) {
                this.#padding = inputPadding;
                return this;
            }
            else {
                console.error('padding must be a decimal number between 0-1');
            }
        }
    }
    axisPadding(input) {
        if (arguments.length === 0) {
            return this.#axisPadding;
        }
        else {
            const validNum = (typeof input == typeof 5) &&
                (input >= 0);

            if (validNum) {
                this.#axisPadding = input;
                return this;
            }
            else {
                console.error('axisPadding must be a non-negative number');
            }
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
    lineWidth(inputWidth) {
        /*
        Parameters 
        ----------------
        inputWidth (type: number)
          - A non-negative number for the width of the bar graph.
        */
        if (arguments.length === 0) {
            return this.#lineWidth;
        }
        else {
            const validNum = (typeof inputWidth == typeof 5) &&
                (inputWidth >= 0);

            if (validNum) {
                this.#lineWidth = inputWidth;
                return this;
            }
            else {
                console.error('lineWidth must be a non-negative number');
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
                    l: inputMargins[3],
                    r: inputMargins[1],
                    t: inputMargins[0],
                    b: inputMargins[2]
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
    lineGroup(input) {
        if (arguments.length === 0) {
            return this.#lineGroup;
        }
        else {
            this.#lineGroup = input;
            return this;
        }
    }
    pointGroup(input) {
        if (arguments.length === 0) {
            return this.#pointGroup;
        }
        else {
            this.#pointGroup = input;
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
    cScale(inputCScale) {
        /*
        Parameters 
        ----------------
        inputCScale (type: function)
          - A d3.scale function that will be used to space the labels and 
            categorical position of bars.
        */
        if (arguments.length === 0) {
            return this.#cScale;
        }
        else {
            this.#cScale = inputCScale;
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
    axisGens(input) {
        if (arguments.length === 0) {
            return this.#axisGens;
        }
        else {
            this.#axisGens = input;
            return this;
        }
    }
    curve(input) {
        /*
            d3.curveCardinal
                .tension(0)
            d3.curveNatural
            d3.curveMonotoneX
            d3.curveCatmullRom
                .alpha(0.5)
        */
        if (arguments.length === 0) {
            return this.#curve;
        }
        else {
            this.#curve = input;
            return this;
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
    tooltipShared(inputToggle) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph have tooltips. False otherwise.
        */
        if (arguments.length === 0) {
            return this.#tooltipShared;
        }
        else {
            const validBool = (typeof inputToggle == typeof true);

            if (validBool) {
                this.#tooltipShared = inputToggle;
                return this;
            }
            else {
                console.error('tooltipShared must be a boolean');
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
            const nonEmptyArray = inputKeys === undefined || ((typeof inputKeys == typeof []) &&
                (inputKeys.length > 0));
            let validElements = true;

            if (nonEmptyArray && inputKeys) {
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
    lineTypeSeries(inputKeys) {
        /*
        Parameters 
        ----------------
        inputKeys (type: array)
          - An array of string(s) representing key(s) that denote which lines are dashed, dotted, straight
        */

        let accepted = ["dashed", "dotted", "solid", 'none']

        if (arguments.length === 0) {
            return this.#lineTypeSeries;
        }
        else {
            // Check input
            const nonEmptyArray = inputKeys === undefined || ((typeof inputKeys == typeof []) &&
                (inputKeys.length > 0));
            let validElements = true;

            if (nonEmptyArray && inputKeys) {
                for (let v of inputKeys) {
                    if ((typeof v != typeof 'abc') || !v || !accepted.includes(v)) {
                        validElements = false;
                        break;
                    }
                }
            }

            // Set field
            if (nonEmptyArray && validElements) {
                this.#lineTypeSeries = inputKeys;
                return this;
            }
            else {
                console.error('lineTypeSeries must be an array of non-empty string(s) where the options are "dashed", "dotted", and "solid"');
            }
        }
    }
    pointTypeSeries(inputKeys) {
        /*
        Parameters 
        ----------------
        inputKeys (type: array)
          - An array of string(s) representing key(s) that denote which lines are dashed, dotted, straight
        */

        let accepted = ["circle", "square", "diamond", "triangle"]

        if (arguments.length === 0) {
            return this.#pointTypeSeries;
        }
        // else if (arguments.length === 1 && inputKeys === undefined || inputKeys === null) {
        //     this.#pointTypeSeries = inputKeys;
        //     return this;
        // }
        else {
            // Check input
            const nonEmptyArray = inputKeys === undefined || ((typeof inputKeys == typeof []) &&
                (inputKeys.length > 0));
            let validElements = true;

            if (nonEmptyArray && inputKeys) {
                for (let v of inputKeys) {
                    if ((typeof v != typeof 'abc') || !v || !accepted.includes(v)) {
                        validElements = false;
                        break;
                    }
                }
            }

            // Set field
            if (nonEmptyArray && validElements) {
                this.#pointTypeSeries = inputKeys;
                return this;
            }
            else {
                console.error('pointTypeSeries must be an array of non-empty string(s) where the options are "circle", "square", "diamond", and "triangle"');
            }
        }
    }
    pointSize(inputSize) {
        /*
        Parameters 
        ----------------
        inputWidth (type: number)
          - A non-negative number for the pointSize of the bar graph.
        */
        if (arguments.length === 0) {
            return this.#pointSize;
        }
        else {
            const validNum = (typeof inputSize == typeof 5) &&
                (inputSize >= 0);

            if (validNum) {
                this.#pointSize = inputSize;
                return this;
            }
            else {
                console.error('pointSize must be a non-negative number');
            }
        }
    }
    colourScale(inputColourScale) {
        /*
        Parameters 
        ----------------
        inputCSubScale (type: function)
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
    legendSpacing(input) {
        if (arguments.length === 0) {
            return this.#legendSpacing;
        }
        else {
            const nonEmptyArray = input === undefined || ((typeof input == typeof []) &&
                (input.length == 2));
            let allInts = true;

            if (nonEmptyArray && input) {
                for (let element of input) {
                    if (typeof element != typeof 5) {
                        allInts = false;
                        break;
                    }
                }
            }

            // Set field
            if (nonEmptyArray && allInts) {
                this.#legendSpacing = input
                return this;
            }
            else {
                console.error('legendSpacing must be an array of 2 numbers, where the first reprents the horizontal space between the symbol and the text, and the second the vertical/horizontal space between subgroups.');
            }
        }
    }
    legendPosition(input) {
        if (arguments.length === 0) {
            return this.#legendPosition;
        }
        else {
            const nonEmptyArray = input === undefined || ((typeof input == typeof []) &&
                (input.length == 2));
            let allInts = true;

            if (nonEmptyArray && input) {
                for (let element of input) {
                    if (typeof element != typeof 5) {
                        allInts = false;
                        break;
                    }
                }
            }

            // Set field
            if (nonEmptyArray && allInts) {
                this.#legendPosition = input
                return this;
            }
            else {
                console.error('legendPosition must be an array of 2 numbers, where the numbers represent the x and y translation of the legend group');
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
        let accepted = ["h", "v"]

        if (arguments.length === 0) {
            return this.#legendOrientation;
        }
        else {
            const valid = (typeof input == typeof 'a' && accepted.includes(input));

            if (valid) {
                this.#legendOrientation = input;
                return this;
            }
            else {
                console.error('legendOrientation must be "v" for vertical, or "h" for horizontal');
            }
        }
    }
    legendLineLength(inputSpacing) {
        /*
        Parameters 
        ----------------
        inputSpacing (type: number)
          - A number for the spacing from the cAxis.
        */
        if (arguments.length === 0) {
            return this.#legendLineLength;
        }
        else {
            const validNum = (typeof inputSpacing == typeof 5) &&
                (inputSpacing >= 0);

            if (validNum) {
                this.#legendLineLength = inputSpacing;
                return this;
            }
            else {
                console.error('legendLineLength must be a number');
            }
        }
    }
    legendTextWrapWidth(inputSpacing) {
        /*
        Parameters 
        ----------------
        inputSpacing (type: number)
          - A number for the spacing from the cAxis.
        */
        if (arguments.length === 0) {
            return this.#legendTextWrapWidth;
        }
        else {
            const validNum = inputSpacing === undefined || ((typeof inputSpacing == typeof 5) &&
                (inputSpacing >= 0));

            if (validNum) {
                this.#legendTextWrapWidth = inputSpacing;
                return this;
            }
            else {
                console.error('legendTextWrapWidth must be a number');
            }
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

    // Formats the tooltip value as (value, row). The tooltipFunction can still override the full tooltip.
    labelFormat(input) {
        if (arguments.length === 0) {
            return this.#labelFormat;
        }
        this.#labelFormat = input;
        return this;
    }

    #formatTooltipValue(row) {
        const value = row[this.#nKey];
        return this.#labelFormat
            ? this.#labelFormat(value, row)
            : d3.format(`,.${this.#decimalPlaces}f`)(value);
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
    displayPoints(inputToggle) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph have gridlines. False otherwise.
        */

        if (arguments.length === 0) {
            return this.#displayPoints;
        }
        else {
            const validBool = (typeof inputToggle == typeof true);

            if (validBool) {
                this.#displayPoints = inputToggle;
                return this;
            }
            else {
                console.error('displayPoints must be a boolean');
            }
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
    fitTickText_min(input) {
        if (arguments.length === 0) {
            return this.#fitTickText_min;
        }
        else {
            this.#fitTickText_min = input;
            return this;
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
    reverseNAxis(inputToggle) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph tick text wrap/shrink to fit size.
        */

        if (arguments.length === 0) {
            return this.#reverseNAxis;
        }
        else {
            const validBool = (typeof inputToggle == typeof true);

            if (validBool) {
                this.#reverseNAxis = inputToggle;
                return this;
            }
            else {
                console.error('reverseNAxis must be a boolean');
            }
        }
    }
    hideLines(inputToggle) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph have gridlines. False otherwise.
        */

        if (arguments.length === 0) {
            return this.#hideLines;
        }
        else {
            const validBool = (typeof inputToggle == typeof true);

            if (validBool) {
                this.#hideLines = inputToggle;
                return this;
            }
            else {
                console.error('hideLines must be a boolean');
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
    matchUncertaintyColours(inputToggle) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph match the uncertainty colours. False otherwise.
        */
        if (arguments.length === 0) {
            return this.#matchUncertaintyColours;
        }
        else {
            const validBool = (typeof inputToggle == typeof true);

            if (validBool) {
                this.#matchUncertaintyColours = inputToggle;
                return this;
            }
            else {
                console.error('matchUncertaintyColours must be a boolean');
            }
        }
    }
    uncertaintyType(input) {
        /*
        Parameters 
        ----------------
        input (type: string)
          - "whisker" (default) or "shaded" for how uncertainties are drawn.
        */
        if (arguments.length === 0) {
            return this.#uncertaintyType;
        }
        else {
            const validType = input === 'whisker' || input === 'shaded';

            if (validType) {
                this.#uncertaintyType = input;
                return this;
            }
            else {
                console.error('uncertaintyType must be "whisker" or "shaded"');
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
    hoverFade(inputToggle) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph interactive. False otherwise.
        */
        if (arguments.length === 0) {
            return this.#hoverFade;
        }
        else {
            const validBool = (typeof inputToggle == typeof true);

            if (validBool) {
                this.#hoverFade = inputToggle;
                return this;
            }
            else {
                console.error('hoverFade must be a boolean');
            }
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
    tableRowFunction(input) {
        if (arguments.length === 0) {
            return this.#tableRowFunction;
        }
        else {
            this.#tableRowFunction = input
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
    nTickFormat(input) {
        if (arguments.length === 0) {
            return this.#nTickFormat;
        }
        else {
            this.#nTickFormat = input
            return this;
        }
    }
    cTickFormat(input) {
        if (arguments.length === 0) {
            return this.#cTickFormat;
        }
        else {
            this.#cTickFormat = input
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
    defined(input) {
        if (arguments.length === 0) {
            return this.#defined;
        }
        else {
            this.#defined = input;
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
    minMaxPadding(input) {
        if (arguments.length === 0) {
            return this.#minMaxPadding;
        }
        else {
            this.#minMaxPadding = input
            return this;
        }
    }
    fixedMinValue(input) {
        if (arguments.length === 0) {
            return this.#fixedMinValue;
        }
        else {
            this.#fixedMinValue = input
            return this;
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
    noDataAvailable(input) {
        if (arguments.length === 0) {
            return this.#noDataAvailable;
        }
        else {
            this.#noDataAvailable = input
            return this;
        }
    }
    pointFillFunction(input) {
        if (arguments.length === 0) {
            return this.#pointFillFunction;
        }
        else {
            this.#pointFillFunction = input;
            return this;
        }
    }
    pointStrokeFunction(input) {
        if (arguments.length === 0) {
            return this.#pointStrokeFunction;
        }
        else {
            this.#pointStrokeFunction = input;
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

    //#region ============== PUBLIC (setup) ============== //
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
        this.#wrapper
            .style('position', 'relative')

        if (!this.#container) {
            this.#container = this.#wrapper.append('svg')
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
            this.#container
                .append('text')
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

        this.#categoryLookup = {};
        this.#categoryReverseLookup = {};

        this.#categories.map((el, i) => {
            this.#categoryLookup[el] = "val" + i;
            this.#categoryReverseLookup["val" + i] = el;
        })
        // console.log('categories', categories)
    }
    initSymbols() {
        this.#pointSymbolDefault.size(this.#pointSize)

        let triangle = d3.symbol().type(d3.symbolTriangle).size(this.#pointSize);
        let circle = d3.symbol().type(d3.symbolCircle).size(this.#pointSize);
        let square = d3.symbol().type(d3.symbolSquare).size(this.#pointSize);
        let diamond = d3.symbol().type(d3.symbolDiamond2).size(this.#pointSize);

        this.#pointSymbolMap = {
            "circle": circle,
            "square": square,
            "diamond": diamond,
            "triangle": triangle
        }
        if (this.#pointTypeSeries) {
            this.#categories.map((cat, i) => {
                this.#categorySymbolMap[cat] = this.#pointTypeSeries[i];
            })
        }
    }
    initNScale(update = true) {
        /*
          This function initialises a linear scale to place line heights.
        
          Parameters 
          -----------------
          log (type: bool)
            - Whether to set the bar height with a log scale.
        */
        // console.log('nKey', this.#nKey)
        // console.log('data', this.#data)
        this.#selectedCategories = this.#findSelectedCategories();
        // console.log('sCat', this.#selectedCategories)
        let data = this.#data;
        if (!update && this.#selectedCategories && this.#selectedCategories.length != 0) {
            // console.log()
            data = data.filter(d => {
                // console.log(d[this.#categoryKey])
                return this.#selectedCategories.includes(d[this.#categoryKey])
            })
        }
        // console.log('filteredData', data)
        this.#min = d3.min(data, (d) => {
            return this.#lowerUncertainty ? d3.min([Number(d[this.#nKey]), Number(d[this.#lowerUncertainty])]) : Number(d[this.#nKey]);
        });
        this.#max = d3.max(data, (d) => {
            return this.#upperUncertainty ? d3.max([Number(d[this.#nKey]), Number(d[this.#upperUncertainty])]) : Number(d[this.#nKey]);
        });
        if (Array.isArray(this.#minMaxPadding)) {
            this.#min = this.#min - this.#min * this.#minMaxPadding[0]
            this.#max = this.#max + this.#max * this.#minMaxPadding[1]
        }
        else {
            let minMaxDifference = Math.abs(this.#max - this.#min);
            this.#min = this.#min - (minMaxDifference * this.#minMaxPadding)
            this.#max = this.#max + (minMaxDifference * this.#minMaxPadding)
        }

        if (!isNaN(this.#fixedMinValue)) {
            this.#min = this.#fixedMinValue;
        }
        if (!isNaN(this.#fixedMaxValue)) {
            this.#max = this.#fixedMaxValue;
        }

        let domain = this.#reverseNAxis ? [this.#max, this.#min] : [this.#min, this.#max]

        this.#nScale = d3
            .scaleLinear()
            .domain(domain)
            .range([(this.#height - this.#margins.b) - this.#axisPadding, this.#margins.t]);

        if (this.#nAxisNice) {
            this.#nScale.nice();
        }
    }
    initCScale() {
        /* 
        Initialises a bandscale for the categorical axis
        
        Parameters
        -------------------
        undefined
        - Though note that this method relies on values of #data, #cSeries, 
          #margins, #padding, and #width. Please initialise those before calling the method
          
        Returns
        -------------------
        undefined
        */
        // let myDomain = d3.extent(this.#data, (d) => { return d[this.#cKey]; }) // get range of values along c axis
        let myDomain = [...new Set(this.#data.map(d => d[this.#cKey]))]; // get unique cValues
        this.#cValues = myDomain;
        // console.log('domain', myDomain)

        this.#cScale = d3
            // .scaleLinear()
            .scalePoint()
            // .scaleBand()
            .domain(myDomain) //this.#data.map(d => d[this.#cSeries])
            .range([this.#margins.l + this.#axisPadding, this.#width - this.#margins.r])

        if (this.#padding) {
            this.#cScale.padding(this.#padding)
        }
    }
    initSecondaryScale() {
        this.#secondaryNScale = d3
            .scaleLinear()
            .domain(this.#secondaryNDomain)
            .range([(this.#height - this.#margins.b), this.#margins.t]);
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
    initAxes() {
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


        let nAxisOptions = {};
        let cAxisOptions = {};
        let sAxisOptions = {};

        if (this.#nAxisTickNumber) {
            nAxisOptions['ticks'] = this.#nAxisTickNumber;
        }
        if (this.#gridlines) {
            const gridHeight = this.#height - this.#margins.b - this.#margins.t;
            const gridWidth = this.#width - this.#margins.l - this.#margins.r;
            const gridlineLength = -gridWidth

            nAxisOptions["tickSizeInner"] = gridlineLength
            nAxisOptions["tickPadding"] = 10
        }
        if (this.#cAxisTickSkip > 0) {
            cAxisOptions['tickValues'] = this.#cScale.domain().filter((d, i) => i % this.#cAxisTickSkip === 0)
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
        let n = d3.axisLeft(this.#nScale);
        let c = d3.axisBottom(this.#cScale);
        let s;


        // Set options
        function setOptions(ax, obj) {
            if (obj.ticks) ax.ticks(obj.ticks);
            if (obj.tickValues) ax.tickValues(obj.tickValues);
            if (obj.tickFormat) ax.tickFormat(obj.tickFormat);
            if (obj.tickPadding !== undefined) ax.tickPadding(obj.tickPadding);
            if (obj.tickSizeOuter !== undefined) ax.tickSizeOuter(obj.tickSizeOuter);
            if (obj.tickSizeInner !== undefined) ax.tickSizeInner(obj.tickSizeInner);
        }

        // console.log(cAxisOptions.ticks)

        if (this.#secondaryNDomain) {
            s = d3.axisRight(this.#secondaryNScale);
            setOptions(s, sAxisOptions);
        }

        setOptions(n, nAxisOptions);
        setOptions(c, cAxisOptions);


        // console.log(c)

        this.#axisGens = { c, n, s };
        // console.log(this.#axisGens)
    }
    init() {
        this.initContainer();
        this.initCategories();
        this.initSymbols();
        this.initNScale();
        this.initCScale();
        if (this.#secondaryNDomain) {
            this.initSecondaryScale();
        }
        this.initColourScale();



        this.initAxes();
        return this;
    }
    clear() {
        /* 
        Clears all contents of the SVG container, wrapper
        */

        this.#container
            .selectAll("*")
            .remove();

        return this;
    }
    render() {
        //set selection for legend
        if (this.#selectedCategories_overwrite) {
            this.#selectedCategories = this.#selectedCategories_overwrite;
        }
        this.#renderLegend();

        //if no manual selection, find selected categories from legend
        if (!this.#selectedCategories_overwrite) {
            this.#selectedCategories = this.#findSelectedCategories();
        }

        //continue with rendering
        this.#renderAxes();
        this.#renderLines();
        this.#renderTitles();       
        
        //shift legend to front
        this.#legendGroup.raise();
        

        

        if (this.#hoverFade) {
            this.#addHoverFadeout();
        }

        if (this.#interactive) {
            this.#addInteraction();
        }

        this.#setTabbing();

        if (this.#table) {
            this.#addTable();
        }

        this.#hasRendered = true;

        return this;
    }
    #showNoData(show = true) {
        this.#lineGroup.attr('opacity', show ? 0 : 1)
        this.#container.select('.noData')
            .attr('display', show ? 'auto' : 'none')
            .attr('opacity', show ? 1 : 0)
    }
    update() {
        if (this.#dataValid) {
            this.#showNoData(false)

            if (this.#selectedCategories_overwrite) {
                this.#selectedCategories = this.#selectedCategories_overwrite;                
            }
            //update legend
            this.#renderLegend();

            //if no manual selection, find selected categories from legend
            if (!this.#selectedCategories_overwrite) {
                this.#selectedCategories = this.#findSelectedCategories();
            } else { //reset manual selection
                this.#selectedCategories_overwrite = undefined;
            }

            //update axes
            this.#updateAxes();
            this.#renderLines();
            this.#renderTitles();
            

            

            if (this.#hoverFade) {
                this.#addHoverFadeout();
            }
            if (this.#interactive) {
                this.#addInteraction();
            }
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

    //#region ============== PRIVATE (logic) ============== //

    #renderAxes() {
        // Create subgroup
        const axes = this.#container
            .append('g')
            .attr('class', 'axes');

        this.#axesGroup = axes;

        // Render vertical axis
        const v = 'n';
        let vAxis = axes
            .append('g')
            .attr('class', v)
            .attr('transform', `translate(${this.#margins.l},0)`)
            .call(this.#axisGens[v]);

        //render secondary vertical axis
        if (this.#secondaryNDomain) {
            const s = 's';
            let sAxis = axes.append('g')
                .attr('class', s)
                .attr('transform', `translate(${this.#width - this.#margins.r},0)`)
                .call(this.#axisGens[s]);
        }


        // Render horizontal axis
        const h = 'c';
        const height = this.#height - this.#margins.b;

        let hAxis = axes
            .append('g')
            .attr('class', h)
            .attr('transform', `translate(0, ${height})`)
            .call(this.#axisGens[h])

        if (h == 'c' && this.#fitTickText) {
            let wrapWidth = this.#cScale.step()

            hAxis
                .selectAll('.tick text')
                .call(this.#wrap, wrapWidth, this)
            // .call(this.#fitToConstraints, this.#cAxisTitleSpacing, this)
        }


    }
    #updateAxes() {
        const that = this;
        const axes = this.#axesGroup;

        // update vertical axis
        const v = 'n';

        let vText = []
        axes
            .select(`.${v}`)
            .selectAll('.tick text')
            .each(el => vText.push(el))

        // console.log(hText, this.#cScale.domain())

        axes
            .select(`.${v}`)
            .transition().duration(this.#transitionDuration)
            .call(this.#axisGens[v]);


        // update horizontal axis
        const h = 'c';

        const height = this.#height - this.#margins.b

        let hText = []
        axes
            .select(`.${h}`)
            .selectAll('.tick text')
            .each(el => hText.push(el))

        // console.log(hText, this.#cScale.domain())

        if (hText.join("") != this.#cScale.domain().join("")) {
            let hAxis = axes
                .select(`.${h}`)
                .call(this.#axisGens[h])

            if (h == 'c' && this.#fitTickText) {
                let wrapWidth = this.#cScale.step()

                hAxis
                    .selectAll('.tick text')
                    .call(this.#wrap, wrapWidth, this)
                // .call(this.#fitToConstraints, this.#cAxisTitleSpacing, this)
            }

            hAxis
                .selectAll(".tick text")
                .style("opacity", 0)
                .transition().duration(this.#transitionDuration)
                .style("opacity", 1)
        }
        else {
            axes
                .select(`.${h}`)
                .transition().duration(this.#transitionDuration)
                .call(this.#axisGens[h]);
            
            axes.select(`.${h}`)
                .selectAll(".tick text")
                .transition().duration(this.#transitionDuration)
                .style("opacity", 1)
        }
    }
    //https://observablehq.com/@d3/path-tween
    #pathTween() {
        let that = this;
        let precision = 4;
        return function(d) {
            let d1 = that.#lineGen(d)
            // console.log(d, d1)
            const path0 = this;
            const path1 = path0.cloneNode();
            path1.setAttribute("d", d1);
            const n0 = path0.getTotalLength();
            const n1 = path1.getTotalLength();

            // Uniform sampling of distance based on specified precision.
            const distances = [0];
            const dt = precision / Math.max(n0, n1);
            let i = 0;
            while ((i += dt) < 1) distances.push(i);
            distances.push(1);

            // Compute point-interpolators at each distance.
            const points = distances.map((t) => {
                const p0 = path0.getPointAtLength(t * n0);
                const p1 = path1.getPointAtLength(t * n1);
                return d3.interpolate([p0.x, p0.y], [p1.x, p1.y]);
            });

            return (t) => t < 1 ? "M" + points.map((p) => p(t)).join("L") : d1;
        };
    }
    #updateUncertaintyLine(selection, key, vertical = true) {
        selection
            .transition()
            .duration(this.#transitionDuration)
            .attr('y1', d => vertical ? this.#nScale(d[this.#lowerUncertainty]) : this.#nScale(d[key]))
            .attr('y2', d => vertical ? this.#nScale(d[this.#upperUncertainty]) : this.#nScale(d[key]))
            .attr('x1', d => {
                return vertical ? this.#cScale(d[this.#cKey]) : this.#cScale(d[this.#cKey]) - this.#uncertaintyWidth / 2
            })
            .attr('x2', d => vertical ? this.#cScale(d[this.#cKey]) : this.#cScale(d[this.#cKey]) + this.#uncertaintyWidth / 2)
            .attr("stroke", d => {
                if (this.#matchUncertaintyColours) {
                    return this.#colourScale(d[this.#categoryKey])
                }
                else {
                    return 'black'
                }
            })
        // .attr('opacity', 1)
    }
    #updateUncertaintyBand(selection) {
        selection
            .transition()
            .duration(this.#transitionDuration)
            .attr('d', this.#areaGen)
            .attr('fill', d => {
                if (this.#matchUncertaintyColours) {
                    return this.#colourScale(d[0]?.[this.#categoryKey])
                }
                return 'black'
            })
    }
    #dashArray(i) {
        // console.log(this.#lineGen(d))
        if (!this.#lineTypeSeries) {
            return 0
        }
        if (this.#lineTypeSeries[i] == "dashed") {
            return 10
        }
        else if (this.#lineTypeSeries[i] == "dotted") {
            return 4
        }
        else if (this.#lineTypeSeries[i] == "solid") {
            return 0
        }
    }
    #renderLines() {
        let that = this;
        // this.#container
        if (!this.#lineGroup)
            this.#lineGroup = this.#container.append('g').attr('class', 'lines')

        this.#lineGen = d3.line()
            // .curve(
            //     // d3.curveCardinal
            //     //     .tension(0)
            //     // d3.curveNatural
            //     // d3.curveMonotoneX
            //     d3.curveCatmullRom
            //         .alpha(0.5)
            // )
            .x((d) => { return this.#cScale(d[this.#cKey]); })
            .y((d) => { return this.#nScale(d[this.#nKey]); })
            .defined((d, i) => {
                if (this.#defined) {
                    return this.#defined(d);
                }
                return (!isNaN(d[this.#nKey])) ? true : false;
            })

        this.#areaGen = d3.area()
            .x((d) => { return this.#cScale(d[this.#cKey]); })
            .y0((d) => { return this.#nScale(d[this.#lowerUncertainty]); })
            .y1((d) => { return this.#nScale(d[this.#upperUncertainty]); })
            .defined((d) => {
                const hasBounds = d[this.#upperUncertainty] !== "" &&
                    d[this.#lowerUncertainty] !== "" &&
                    !isNaN(d[this.#upperUncertainty]) &&
                    !isNaN(d[this.#lowerUncertainty]);
                if (!hasBounds || isNaN(d[this.#nKey])) {
                    return false;
                }
                if (this.#defined) {
                    return this.#defined(d);
                }
                return true;
            })

        if (this.#curve) {
            this.#lineGen
                .curve(this.#curve)
            this.#areaGen
                .curve(this.#curve)
        }

        let determinePointFill = (d) => {
            let my_colour = this.#colourScale(d[this.#categoryKey]);
            if (this.#pointFillFunction) {
                return this.#pointFillFunction(d, my_colour);
            }
            return my_colour;
        }
        let determinePointStroke = (d) => {
            let my_colour = this.#colourScale(d[this.#categoryKey]);
            if (this.#pointStrokeFunction) {
                return this.#pointStrokeFunction(d, my_colour);
            }
            return null;
        }


        //find all the relevant line data
        let lineData = []


        this.#categories.map(cat => {
            lineData.push(this.#data.filter(el => el[this.#categoryKey] == cat))
            // lineData.push(this.#data.filter(el => el[this.#categoryKey] == cat && !isNaN(el[this.#nKey])))
        })
        // console.log('lineData', lineData, this.#data)

        let createuncertaintyLine = (selection, id, key, vertical = true) => {
            selection.append('line')
                .attr('data-uncertainty', id)
                // .attr("stroke", 'black')
                .attr("stroke", d => {
                    if (this.#matchUncertaintyColours) {
                        return this.#colourScale(d[this.#categoryKey])
                    }
                    else {
                        return 'black'
                    }
                })
                .attr('y1', d => vertical ? this.#nScale(d[this.#lowerUncertainty]) : this.#nScale(d[key]))
                .attr('y2', d => vertical ? this.#nScale(d[this.#upperUncertainty]) : this.#nScale(d[key]))
                .attr('x1', d => vertical ? this.#cScale(d[this.#cKey]) : this.#cScale(d[this.#cKey]) - this.#uncertaintyWidth / 2)
                .attr('x2', d => vertical ? this.#cScale(d[this.#cKey]) : this.#cScale(d[this.#cKey]) + this.#uncertaintyWidth / 2)
        }

        let uncertaintyFill = (d, i) => {
            if (this.#matchUncertaintyColours) {
                const cat = d[0]?.[this.#categoryKey] ?? this.#categories[i]
                return this.#colourScale(cat)
            }
            return 'black'
        }

        let createUncertaintyBand = (selection) => {
            selection.selectAll('g.uncertainty').remove()
            selection.selectAll('path.uncertainty-band').remove()

            selection.insert('path', 'path.line')
                .attr('class', 'uncertainty-band')
                .attr('fill', uncertaintyFill)
                .attr('fill-opacity', 0.25)
                .attr('stroke', 'none')
                .attr('pointer-events', 'none')
                .attr('d', this.#areaGen)
                .attr('opacity', 0)
                .transition()
                .duration(this.#transitionDuration)
                .attr('opacity', 1)
        }

        let updateUncertaintyBand = (selection) => {
            selection.selectAll('g.uncertainty').remove()

            selection.selectAll('path.uncertainty-band')
                .data(d => [d])
                .join(
                    enter => enter.insert('path', 'path.line')
                        .attr('class', 'uncertainty-band')
                        .attr('fill', uncertaintyFill)
                        .attr('fill-opacity', 0.25)
                        .attr('stroke', 'none')
                        .attr('pointer-events', 'none')
                        .attr('d', this.#areaGen)
                        .attr('opacity', 0)
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', 1),
                    update => update
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('d', this.#areaGen)
                        .attr('fill', uncertaintyFill)
                        .attr('opacity', 1),
                    exit => exit
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', 0)
                        .remove()
                )
        }

        let createUncertaintyWhiskers = (selection) => {
            selection.selectAll('path.uncertainty-band').remove()

            selection
                .selectAll('g.uncertainty')
                .data(d => d.filter(el => {
                    return !isNaN(el[this.#nKey]) &&
                        el[this.#upperUncertainty] !== "" &&
                        el[this.#lowerUncertainty] !== ""
                }))
                .join(
                    enter => {
                        let g = enter.append('g')
                        g
                            .attr('class', 'uncertainty')
                            .attr('opacity', 0)
                            .transition()
                            .duration(this.#transitionDuration)
                            .attr('opacity', 1)

                        createuncertaintyLine(g, 'top', this.#upperUncertainty, false)
                        createuncertaintyLine(g, 'bottom', this.#lowerUncertainty, false)
                        createuncertaintyLine(g, 'connector')
                    }
                )
        }

        let updateUncertaintyWhiskers = (selection) => {
            selection.selectAll('path.uncertainty-band').remove()

            selection
                .selectAll('g.uncertainty')
                .data(d => d.filter(el => {
                    return !isNaN(el[this.#nKey]) &&
                        el[this.#upperUncertainty] !== "" &&
                        el[this.#lowerUncertainty] !== ""
                }))
                .join(
                    enter => {
                        let g = enter.append('g')
                        g
                            .attr('class', 'uncertainty')
                            .attr('opacity', 0)
                            .transition()
                            .duration(this.#transitionDuration)
                            .attr('opacity', 1)

                        createuncertaintyLine(g, 'top', this.#upperUncertainty, false)
                        createuncertaintyLine(g, 'bottom', this.#lowerUncertainty, false)
                        createuncertaintyLine(g, 'connector')
                    },
                    update => {
                        update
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
                            .remove()
                    }
                )
        }


        // if (this.#hasRendered) {
        //     let lowerOrder = []
        //     let lowerOrderCheck = []
        //     this.#lineGroup
        //     .selectAll('g.line-group')
        //         .each(function(d,i) {
        //             console.log(d,i)
        //             if (that.#categories.includes(d[0][that.#categoryKey])){
        //                 lowerOrder.push(this);
        //                 lowerOrderCheck.push(d[0][that.#categoryKey])
        //             }
        //         })
        //     let arrLength = lowerOrder.length;
        //     for (let i = 0; i < arrLength; i++) {
        //         let pop = lowerOrder.pop();
        //         d3.select(pop).lower()
        //     }
        // }


        let preJoin = () => {
            if (this.#dataConstancyKey) {
                return this.#lineGroup
                    .selectAll('g.line-group')
                    .data(lineData, d => {
                        return d[0][this.#dataConstancyKey]
                    })
            }
            else {
                return this.#lineGroup
                    .selectAll('g.line-group')
                    .data(lineData)
            }
        }
        preJoin()
            .join(
                enter => {
                    let g = enter.append('g')
                        .attr('class', 'line-group')
                        .attr('data-category', (d, i) => this.#categoryLookup[this.#categories[i]])
                        .attr('opacity', 1)
                        .attr('tabindex', -1)
                        .attr('aria-label', (d, i) => this.#categories[i])

                    if (this.#hideLines === false) {
                        g.append('path')
                            .attr('class', 'line')
                            .attr('opacity', 1)
                            .attr("fill", "none")
                            .attr("stroke", (d, i) => this.#colourScale(this.#categories[i]))
                            .attr("stroke-width", this.#lineWidth)
                            .style("stroke-dasharray", (d, i) => this.#dashArray(i))
                            .style('display', (d, i) => this.#lineTypeSeries && this.#lineTypeSeries[i] == 'none' ? 'none' : null)
                            .attr("d", this.#lineGen)
                            .attr('opacity', 0)
                            .transition()
                            .duration(this.#transitionDuration)
                            .attr('opacity', 1);
                    }

                    if (this.#displayPoints) {
                        g
                            .selectAll('path.point')
                            .data(d => d.filter(el => !isNaN(el[this.#nKey])))
                            .join(
                                enter => {
                                    enter.append('path')
                                        .attr('class', 'point')
                                        .attr('d', (d, i) => {
                                            //get the symbol for the category
                                            if (this.#pointTypeSeries)
                                                return this.#pointSymbolMap[this.#categorySymbolMap[d[this.#categoryKey]]](d);
                                            return this.#pointSymbolMap[this.#defaultSymbol](d);
                                        })
                                        .attr("fill", d => {
                                            return determinePointFill(d)
                                        })
                                        .attr("stroke", d => {
                                            return determinePointStroke(d)
                                        })
                                        .attr("stroke-width", 2)
                                        .attr("transform", d => {
                                            // console.log(d[this.#nKey])
                                            return `translate(${this.#cScale(d[this.#cKey])}, ${this.#nScale(d[this.#nKey])})`
                                        })
                                        .attr('opacity', 0)
                                        .attr('tabindex', -1)
                                        .attr('aria-label', (d, i) => {
                                            return `${d[this.#cKey]} - ${d[this.#categoryKey]}${this.#isFrench ? " " : ""}: ${d[this.#nKey]}`
                                        })
                                        .transition()
                                        .duration(this.#transitionDuration)
                                        .attr('opacity', 1);
                                }
                            )

                    }
                    if (this.#displayUncertainties) {
                        if (this.#uncertaintyType === 'shaded') {
                            createUncertaintyBand(g)
                        }
                        else {
                            createUncertaintyWhiskers(g)
                        }
                    }
                    if (this.#interactive) {
                        g.attr('cursor', 'pointer')
                    }
                },
                update => {
                    update
                        .attr('aria-label', (d, i) => this.#categories[i])
                        .attr('data-category', (d, i) => this.#categoryLookup[this.#categories[i]])
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', 1);
                    if (this.#hideLines === false) {
                        update.select('path.line')
                            .style("stroke-dasharray", (d, i) => this.#dashArray(i))
                            .style('display', (d, i) => this.#lineTypeSeries && this.#lineTypeSeries[i] == 'none' ? 'none' : null)
                            .transition()
                            .duration(this.#transitionDuration)
                            .attr("stroke", (d, i) => {
                                // console.log(d, this.#lineGen(d))
                                return this.#colourScale(this.#categories[i])
                            })
                            .attrTween("d", function(d) {
                                var previous = d3.select(this).attr('d');
                                var current = that.#lineGen(d);
                                return interpolatePath(previous, current);
                            })
                            .attr('opacity', 1);
                    }
                    else {
                        update
                            .selectAll('path.line')
                            .transition()
                            .duration(this.#transitionDuration)
                            .attr('opacity', 0)
                            .remove()
                    }

                    if (this.#displayPoints) {
                        update
                            .selectAll('path.point')
                            .data(d => d.filter(el => !isNaN(el[this.#nKey])))
                            .join(
                                enter => {
                                    enter.append('path')
                                        .attr('class', 'point')
                                        .attr('d', d => {
                                            //get the symbol for the category
                                            if (this.#pointTypeSeries)
                                                return this.#pointSymbolMap[this.#categorySymbolMap[d[this.#categoryKey]]](d);
                                            return this.#pointSymbolMap[this.#defaultSymbol](d);
                                        })
                                        .attr("fill", d => {
                                            return determinePointFill(d)
                                        })
                                        .attr("stroke", d => {
                                            return determinePointStroke(d)
                                        })
                                        .attr("stroke-width", 2)
                                        .attr("transform", d => `translate(${this.#cScale(d[this.#cKey])}, ${this.#nScale(d[this.#nKey])})`)
                                        .attr('opacity', 0)
                                        .attr('tabindex', -1)
                                        .attr('aria-label', (d, i) => {
                                            return `${d[this.#cKey]} - ${d[this.#categoryKey]}${this.#isFrench ? " " : ""}: ${d[this.#nKey]}`
                                        })
                                        .transition()
                                        .duration(this.#transitionDuration)
                                        .attr('opacity', 1);
                                },
                                update => {
                                    update
                                        .attr('aria-label', (d, i) => {
                                            return `${d[this.#cKey]} - ${d[this.#categoryKey]}${this.#isFrench ? " " : ""}: ${d[this.#nKey]}`
                                        })
                                        .transition()
                                        .duration(this.#transitionDuration)
                                        .attr('d', d => {
                                            //get the symbol for the category
                                            if (this.#pointTypeSeries)
                                                return this.#pointSymbolMap[this.#categorySymbolMap[d[this.#categoryKey]]](d);
                                            return this.#pointSymbolMap[this.#defaultSymbol](d);
                                        })
                                        .attr("fill", d => {
                                            return determinePointFill(d)
                                        })
                                        .attr("stroke", d => {
                                            return determinePointStroke(d)
                                        })
                                        .attr("transform", d => {
                                            return `translate(${this.#cScale(d[this.#cKey])}, ${this.#nScale(d[this.#nKey])})`;
                                        })
                                        .attr('opacity', 1);
                                },
                                exit => {
                                    exit
                                        .transition()
                                        .duration(this.#transitionDuration)
                                        .attr('opacity', 0)
                                        .remove()
                                }
                            )

                    }
                    else {
                        update
                            .selectAll('path.point')
                            .transition()
                            .duration(this.#transitionDuration)
                            .attr('opacity', 0)
                            .remove()
                    }
                    if (this.#displayUncertainties) {
                        if (this.#uncertaintyType === 'shaded') {
                            updateUncertaintyBand(update)
                        }
                        else {
                            updateUncertaintyWhiskers(update)
                        }
                    }
                    else {
                        update
                            .selectAll('g.uncertainty')
                            .transition()
                            .duration(this.#transitionDuration)
                            .attr('opacity', 0)
                            .remove()
                        update
                            .selectAll('path.uncertainty-band')
                            .transition()
                            .duration(this.#transitionDuration)
                            .attr('opacity', 0)
                            .remove()
                    }
                },
                exit => {
                    // console.log('exit', exit)
                    exit
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', 0)
                        .remove()
                }
            )
        //add tooltips
        if (this.#tooltipShared) {
            this.#renderSharedTooltip();
        } else {
            if (this.#tooltips && this.#displayPoints) {
                this.#renderTooltips(this.#lineGroup.selectAll('path.point'));
            }
            //add tooltips
            if (this.#tooltips && this.#displayUncertainties) {
                this.#renderTooltips(this.#lineGroup.selectAll('g.uncertainty'));
            }
        }
    }
    #renderTitles() {
        // Create subgroup 
        if (!this.#titleGroup)
            this.#titleGroup = this.#container.append('g').attr('class', 'titles')

        const titles = this.#titleGroup

        const graphTitle = titles.select('.graph-title')

        // Render chart title
        if (graphTitle.empty() && this.#graphTitle) {
            //add title
            titles
                .append('text')
                .attr('class', 'graph-title')
                // .attr('x', (this.#width - this.#margins.r) / 2)
                .attr('x', (this.#width + this.#margins.l - this.#margins.r) / 2)
                .attr('y', this.#margins.t / 2)
                .attr('dy', 0)
                .attr('opacity', 1)
                .attr('text-anchor', 'middle')
                .text(this.#graphTitle)
                .call(this.#wrap, this.#width - this.#width * 0.1, this)
            // .call(this.#wrap, this.#width)
        }
        else if (!graphTitle.empty() && graphTitle.text() !== this.#graphTitle) {
            //transition existing title to new title
            graphTitle
                .attr('opacity', 0)
                .text(this.#graphTitle)
                .call(this.#wrap, this.#width - this.#width * 0.1, this)
            // .call(this.#wrap, this.#width)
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
        const v = 'n'
        const vTitle = this.#nAxisTitle
        const vSpacing = this.#nAxisTitleSpacing
        const vAxis = titles.select(`.${v}-axis-title`)
        const vtAxisLength = height + this.#margins.t - this.#margins.b

        // Render axis titles
        if (vAxis.empty()) {
            titles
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
                .attr('alignment-baseline', v == 'c' ? "after-edge" : null)
                .attr('dominant-baseline', v == 'c' ? "hanging" : null)
                .attr('data-value', vTitle)
                .html(vTitle)
                .call(this.#wrap, vtAxisLength - vtAxisLength * 0.05, this)
        }
        else if (vAxis.attr('data-value') !== vTitle) {
            vAxis
                .attr('opacity', 0)
                .attr('data-value', vTitle)
                .html(vTitle)
                .call(this.#wrap, vtAxisLength - vtAxisLength * 0.05, this)
            vAxis
                .transition()
                .duration(this.#transitionDuration)
                .attr('opacity', 1)

        }

        const s = 's'
        const sTitle = this.#secondaryNTitle
        const sSpacing = this.#secondaryNTitleSpacing
        const sAxis = titles.select(`.${s}-axis-title`)

        // Render axis titles
        if (sAxis.empty()) {
            titles
                .append('text')
                .attr('class', v + '-axis-title')
                .attr('opacity', 1)
                .attr('x', (-height - this.#margins.t + this.#margins.b) / 2)
                .attr('y', () => {
                    return this.#width - this.#margins.r + sSpacing;
                })
                .attr('transform', `rotate(-90)`)
                .attr('text-anchor', 'middle')
                .attr('alignment-baseline', v == 'c' ? "after-edge" : null)
                .attr('dominant-baseline', v == 'c' ? "hanging" : null)
                .text(sTitle);
        }
        else if (sAxis.text() !== sTitle) {

            sAxis
                .attr('opacity', 0)
                .text(sTitle)
            sAxis
                .transition()
                .duration(this.#transitionDuration)
                .attr('opacity', 1)
        }

        const h = 'c'
        const hTitle = this.#cAxisTitle
        const hSpacing = this.#cAxisTitleSpacing
        const hAxis = titles.select(`.${h}-axis-title`)

        if (hAxis.empty()) {
            titles
                .append('text')
                .attr('class', h + '-axis-title')
                .attr('opacity', 1)
                .attr('x', (this.#width - this.#margins.r + this.#margins.l) / 2)
                .attr('y', height - this.#margins.b + hSpacing)
                .attr('text-anchor', 'middle')
                .attr('alignment-baseline', h == 'c' ? "before-edge" : null)
                .attr('dominant-baseline', h == 'c' ? "hanging" : null)
                .text(hTitle);
        }
        else if (hAxis.text() !== hTitle) {
            hAxis
                .attr('opacity', 0)
                .text(hTitle)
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
        }
    }
    #renderLegend() {
        let that = this;
        if (this.#legendGroup) {
            this.#legendGroup
                .transition()
                .duration(this.#transitionDuration)
                .attr('transform', `translate(${this.#legendPosition[0]}, ${this.#legendPosition[1]})`)
        }

        if (!this.#legendGroup) {
            this.#legendGroup = this.#container.append('g')
                .attr('class', 'legend')
                .attr('transform', `translate(${this.#legendPosition[0]}, ${this.#legendPosition[1]})`)
        }

        this.#legendGroup.attr('display', this.#displayLegend ? "block" : "none")



        this.#legendGroup
            .selectAll('g')
            .data(this.#categories)
            .join(
                enter => {
                    let lineLength = this.#legendLineLength;
                    let textOffset = this.#legendSpacing[0]
                    let legendIntervalSpacing = this.#legendSpacing[1];

                    let g = enter.append('g');
                    g
                        .attr('class', d => 'legend-group selected')
                        .attr('data-category', (d, i) => this.#categoryLookup[d])
                        .attr('transform', (d, i) => `translate(${this.#legendOrientation == "h" ? legendIntervalSpacing * i : 0}, ${this.#legendOrientation == "v" ? legendIntervalSpacing * i : 0})`)
                        .attr('opacity', 0)
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', 1)
                    if (this.#hideLines === false) {
                        g.append('line')
                            .attr("stroke", (d, i) => {
                                // console.log('line stroke d', d)
                                return this.#colourScale(d)
                            })
                            .attr("stroke-width", this.#lineWidth)
                            .attr("x1", 0)
                            .attr("y1", 0)
                            .attr("x2", lineLength)
                            .attr("y2", 0)
                            .style("stroke-dasharray", (d, i) => this.#dashArray(i))
                            .style('display', (d, i) => this.#lineTypeSeries && this.#lineTypeSeries[i] == 'none' ? 'none' : null)
                    }

                    let text = g.append('text')
                        .attr('x', lineLength + textOffset)
                        .attr('y', 0)
                        .attr('dy', 0)
                        .attr('alignment-baseline', 'middle')
                        .attr('dominant-baseline', 'middle')
                        .attr('opacity', 1)
                        .text(d => d)

                    //wrap legend text
                    // console.log(text)
                    if (this.#legendTextWrapWidth && text.node() && text.node().getComputedTextLength() > this.#legendTextWrapWidth) {
                        // console.log(text.node().getComputedTextLength(), this.#legendTextWrapWidth)
                        text.call(this.#wrap, this.#legendTextWrapWidth, this)
                        text.call(this.#centerTSpans)
                    }

                    if (this.#displayPoints) {
                        g.append('path')
                            .attr('d', d => {
                                //get the symbol for the category
                                // console.log(this.#categorySymbolMap[d])
                                if (this.#pointTypeSeries) {
                                    return this.#pointSymbolMap[this.#categorySymbolMap[d]](d)
                                }
                                return this.#pointSymbolMap[this.#defaultSymbol](d);
                            })
                            .attr("fill", d => {
                                // console.log('point fill d', d)
                                return this.#colourScale(d)
                            })
                            .attr("transform", d => `translate(${lineLength/2}, 0)`)
                            .attr('opacity', 1)
                    }

                    if (this.#interactive) {
                        g.attr('cursor', 'pointer')
                    }
                },
                update => {
                    let lineLength = this.#legendLineLength;
                    let textOffset = this.#legendSpacing[0]
                    let legendIntervalSpacing = this.#legendSpacing[1];

                    update
                        .attr('class', d => 'legend-group selected')
                        .attr('data-category', (d, i) => this.#categoryLookup[d])
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('transform', (d, i) => `translate(${this.#legendOrientation == "h" ? legendIntervalSpacing * i : 0}, ${this.#legendOrientation == "v" ? legendIntervalSpacing * i : 0})`)
                        .attr('opacity', 1)


                    update.select('line')
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr("stroke", (d, i) => this.#colourScale(d))
                        .attr("x2", lineLength)

                    let text = update.select('text')

                    text
                        .attr('opacity', function(d) {
                            //will need some logic to check if check is equal for wrapped text (tspan join)
                            let selection = d3.select(this)
                            if (selection.text() == d) {
                                return selection.attr('opacity');
                            }
                            return 0;
                        })
                        .text(d => d)
                    // console.log(text)
                    if (this.#legendTextWrapWidth && text.node() && text.node().getComputedTextLength() > this.#legendTextWrapWidth) {
                        // console.log(text.node().getComputedTextLength(), this.#legendTextWrapWidth)
                        text.call(this.#wrap, this.#legendTextWrapWidth, this)
                        text.call(this.#centerTSpans)
                    }

                    if (this.#displayPoints) {
                        update
                            .selectAll('path')
                            .data(d => [d])
                            .join(
                                enter => {
                                    enter.append('path')
                                        .attr('d', d => {
                                            //get the symbol for the category
                                            if (this.#pointTypeSeries) {
                                                return this.#pointSymbolMap[this.#categorySymbolMap[d]](d)
                                            }
                                            return this.#pointSymbolMap[this.#defaultSymbol](d);
                                        })
                                        .attr("fill", d => {
                                            // console.log('point fill d', d)
                                            return this.#colourScale(d)
                                        })
                                        .attr("transform", d => `translate(${lineLength/2}, 0)`)
                                        .attr('opacity', 0)
                                        .transition()
                                        .duration(this.#transitionDuration)
                                        .attr('opacity', 1)
                                },
                                update => {
                                    update
                                        .transition()
                                        .duration(this.#transitionDuration)
                                        .attr("transform", d => `translate(${lineLength/2}, 0)`)
                                        .attr('d', d => {
                                            //get the symbol for the category
                                            // console.log(this.#categorySymbolMap[d])
                                            if (this.#pointTypeSeries) {
                                                return this.#pointSymbolMap[this.#categorySymbolMap[d]](d)
                                            }
                                            return this.#pointSymbolMap[this.#defaultSymbol](d);
                                        })
                                        .attr("fill", d => {
                                            // console.log('point fill d', d)
                                            return this.#colourScale(d)
                                        })
                                        .attr('opacity', 1)
                                },
                                exit => {
                                    exit
                                        .transition()
                                        .duration(this.#transitionDuration)
                                        .attr('opacity', 0)
                                        .remove()
                                }
                            )

                    }
                    else {
                        update
                            .selectAll('path')
                            .transition()
                            .duration(this.#transitionDuration)
                            .attr('opacity', 0)
                            .remove()
                    }

                    text
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('x', lineLength + textOffset)
                        .attr('opacity', 1)

                },
                exit => {
                    exit
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', 0)
                        .remove()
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
                    .style("text-wrap", "balance")
                    .style("padding", 0)

                this.#categories
                    .forEach((text, i) => {
                        //add legend item
                        let li = this.#htmlLegend
                            .append('li')
                            .style("display", this.#legendOrientation == "v" ? "block" : "inline-block")
                            .style("margin-right", "15px")
                            .style("margin-left", "15px")
                            .style("text-align", "left")
                            // .classed(`val${i}`, true)
                            .classed(this.#categoryLookup[text], true)
                            .classed('selected', true)

                        // console.log('bbb')
                        //simulate the click, and the opacity
                        li.on('click', function() {
                            // console.log('aaa')
                            if (that.#interactive) {
                                let selection = d3.select(this)
                                let lgSelection = that.#legendGroup.select(`g[data-category="${selection.attr('class').split(' ')[0]}"]`);

                                lgSelection.dispatch('click')
                                // that.#legendGroup.select(`text.val${i}`).dispatch('click')
                                // if (that.#legendInteractionType == 'toggle') {
                                //     let selected = selection.classed('selected')
                                //     selection
                                //         .classed('selected', !selected)
                                //         .transition()
                                //         .duration(that.#transitionDuration)
                                //         .style('opacity', selected ? 0.3 : 1)
                                // }
                            }
                        })

                        li.style('cursor', this.#interactive ? 'pointer' : 'auto')

                        li.on('mouseover', function() {
                            that.#legendGroup.select(`.legend-group[data-category='val${i}']`).dispatch('mouseover')
                        })
                        li.on('mouseout', function() {
                            that.#legendGroup.select(`.legend-group[data-category='val${i}']`).dispatch('mouseout')
                        })


                        let div = li.append('div')
                            .attr('class', 'listDiv')
                            .style("display", "grid")
                            .style("grid-template-columns", `${this.#legendLineLength}px auto`)

                        let svg = div
                            .append('svg')
                            .attr('width', `${this.#legendLineLength}px`)
                            .attr('height', "20px")
                            .style("position", "relative")
                            .style("top", "50%")
                            .style("transform", "translate(0, -9px)")
                        if (this.#hideLines === false) {
                            svg.append('line')
                                .attr("stroke", (d) => {
                                    return this.#colourScale(text)
                                })
                                .attr("stroke-width", this.#lineWidth)
                                .attr("x1", 0)
                                .attr("y1", 10)
                                .attr("x2", this.#legendLineLength)
                                .attr("y2", 10)
                                .style("stroke-dasharray", (d) => this.#dashArray(i))
                                .style('display', (d) => this.#lineTypeSeries && this.#lineTypeSeries[i] == 'none' ? 'none' : null)
                        }
                        if (this.#displayPoints) {
                            svg.append('path')
                                .attr('d', d => {
                                    //get the symbol for the category
                                    // this.#pointSymbolMap[this.#defaultSymbol].size(100)
                                    if (this.#pointTypeSeries) {
                                        return this.#pointSymbolMap[this.#categorySymbolMap[text]](text)
                                    }
                                    return this.#pointSymbolMap[this.#defaultSymbol](text)
                                })
                                .attr("fill", d => {
                                    // console.log('point fill d', d)
                                    return this.#colourScale(text)
                                })
                                .attr("transform", d => `translate(${this.#legendLineLength/2}, 10)`)
                        }

                        div.append('span')
                            .attr('class', 'legend-text')
                            .style('margin-left', "10px")
                            .text(text)
                    })
            }
        }
    }
    #findSelectedCategories(dataCategory = true) {
        let selectedValues = [];
        this.#container.select('.legend').selectAll(`g.selected`).each(function(d) {
            let current = d3.select(this);
            if (dataCategory) {
                selectedValues.push(current.data()[0])
            }
            else {
                selectedValues.push(current.attr('data-category'))
            }

        })
        return selectedValues;
    }
    #addInteraction() {
        const that = this;
        this.#selectedCategories = this.#findSelectedCategories();

        let fadeLegendCenter = (category, group) => {
            //fade out legend group and unselect it
            let gSelection = group ? group : this.#legendGroup.select(`g[data-category='${category}']`)
            gSelection
                // .attr("opacity", 1)
                .transition()
                .duration(this.#transitionDuration)
                .attr("opacity", 0.3);

            gSelection
                .classed('selected', false);

            this.#selectedCategories = this.#findSelectedCategories();
            
            if (this.#htmlLegend) {
                this.#htmlLegend.selectAll(`li.${group ? group.attr('data-category') : category}`)
                  .classed('selected', false)
                  .transition()
                  .duration(this.#transitionDuration)
                  .style("opacity", 0.5);
            }
        }

        let reverseFadeCenter = (category, group) => {
            //fade in legend group and select it
            let gSelection = group ? group : this.#legendGroup.select(`g[data-category='${category}']`)
            gSelection
                .transition()
                .duration(this.#transitionDuration)
                .attr("opacity", 1);

            gSelection
                .classed('selected', true);

            this.#selectedCategories = this.#findSelectedCategories();
            
            if (this.#htmlLegend) {
                this.#htmlLegend.selectAll(`li.${group ? group.attr('data-category') : category}`)
                  .classed('selected', true)
                  .transition()
                  .duration(this.#transitionDuration)
                  .style("opacity", 1);
            }
        }

        let removeLine = (category, group) => {
            let lineSelection = group ? group : this.#lineGroup.select(`g[data-category='${category}']`);

            lineSelection
                .style('pointer-events', 'none')
                .transition()
                .duration(this.#transitionDuration)
                .attr('opacity', 0)
        }

        let addLine = (category, group) => {
            let lineSelection = group ? group : this.#lineGroup.select(`g[data-category='${category}']`);

            lineSelection
                .style('pointer-events', 'auto')
                .transition()
                .duration(this.#transitionDuration)
                .attr('opacity', 1)
        }

        // //or update selected lines
        let updateSelectedLines = (category, group) => {
            that.#findSelectedCategories(false).map(cat => {
                let g = this.#lineGroup.select(`g[data-category='${cat}']`)
                g
                    .style('pointer-events', 'auto')
                    .transition()
                    .duration(this.#transitionDuration)
                    .attr('opacity', 1)
                if (this.#hideLines === false) {
                    g.select('path.line')
                        .transition()
                        .duration(this.#transitionDuration)
                        .attrTween("d", function(d) {
                            var previous = d3.select(this).attr('d');
                            var current = that.#lineGen(d);
                            return interpolatePath(previous, current);
                        })
                }

                if (this.#displayPoints) {
                    g.selectAll('path.point')
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr("transform", d => {
                            return `translate(${this.#cScale(d[this.#cKey])}, ${this.#nScale(d[this.#nKey])})`;
                        })
                }

                if (this.#displayUncertainties) {
                    if (this.#uncertaintyType === 'shaded') {
                        that.#updateUncertaintyBand(g.select('path.uncertainty-band'))
                    }
                    else {
                        g.selectAll('g.uncertainty').each(function(d) {
                            // console.log(d, this)
                            let uncertaintyGroup = d3.select(this)

                            that.#updateUncertaintyLine(uncertaintyGroup.select(`line[data-uncertainty='top']`), that.#upperUncertainty, false)
                            that.#updateUncertaintyLine(uncertaintyGroup.select(`line[data-uncertainty='bottom']`), that.#lowerUncertainty, false)
                            that.#updateUncertaintyLine(uncertaintyGroup.select(`line[data-uncertainty='connector']`))
                        })
                    }
                }
            })
        }

        let updateNAxis = () => {
            //reinitialize all the nAxis variables to accomodate the removed bars, and update it
            this.initNScale(false);

            this.initAxes();
            this.#updateAxes();

            // //update local reference to the nScale
            // nScale = this.#nScale;
        }

        let isolated = false;
        let categoriesBeforeCollapse = []

        let lineClicked = (node) => {
            // console.log(node)
            //set what groups were there before isolating to the clicked line
            if (isolated == false)
                categoriesBeforeCollapse = that.#findSelectedCategories(false);

            let last = false;
            let selectedCategories = this.#findSelectedCategories(false);
            if (selectedCategories.length <= 1) {
                last = true;
            }

            let clickedGroup = node;
            let allLines = that.#lineGroup.selectAll('.line-group')

            //loop through all lines
            allLines.each(function(d, i) {
                let currSelection = d3.select(this);
                let currDataCat = currSelection.attr('data-category');
                if (last) {
                    reverseFadeCenter(currDataCat)
                }
                //if not the one that was clicked
                else if (this != clickedGroup) {
                    //add hidden group back
                    if (isolated && categoriesBeforeCollapse.includes(currDataCat)) {
                        reverseFadeCenter(currDataCat)
                    }
                    //remove group
                    else {
                        fadeLegendCenter(currDataCat)
                        removeLine(null, currSelection)
                    }
                }
            })
            isolated = last ? false : !isolated;
            updateNAxis()
            updateSelectedLines()
        }

        let legendClicked = node => {
            isolated = false;
            let last = false;
            let selectedCategories = this.#findSelectedCategories(false);
            if (selectedCategories.length <= 1) {
                last = true;
            }
            let clickedG = d3.select(node);
            let dataCat = clickedG.attr('data-category');
            //remove group
            if (clickedG.classed('selected') && last) {
                this.#legendGroup.selectAll('.legend-group').each(function(d) {
                    reverseFadeCenter(null, d3.select(this)) //clickedG.attr('data-category')
                })
                updateNAxis()
                updateSelectedLines()
            }
            else if (clickedG.classed('selected') && !last) {
                fadeLegendCenter(null, clickedG)
                updateNAxis()
                removeLine(dataCat)
                updateSelectedLines()
            }
            //add group
            else {
                reverseFadeCenter(null, clickedG) //clickedG.attr('data-category')
                updateNAxis()
                // addLine(dataCat)
                updateSelectedLines()
            }
        }

        //line listeners
        this.#lineGroup.selectAll('.line-group').on('click.interaction', function(e, d) {
            lineClicked(this);
        })

        //legend listeners
        this.#legendGroup.selectAll('.legend-group').on('click.interaction', function(e, d) {
            if (that.#legendInteractionType == "toggle") {
                legendClicked(this);
            }
            else {
                let dataCat = d3.select(this).attr('data-category')
                lineClicked(that.#lineGroup.select(`g[data-category='${dataCat}']`).node());
            }
        })

    }
    #addHoverFadeout() {
        let that = this;

        //mouseover
        let fadeOut = (selection) => {
            let selectedLines = that.#findSelectedCategories(false);

            let targetCategory = selection.attr('data-category');

            let selectorArray = [];
            let htmlSelectorArray = [];
            // let legendSelectorArray = [];
            selectedLines.map(el => {
                if (el != targetCategory) {
                    selectorArray.push(`g[data-category='${el}']`);
                    htmlSelectorArray.push(`li.${el}`)
                    // legendSelectorArray.push(`circle.${el},text.${el}`)
                }
            })

            if (selectorArray.length != 0) {
                let groupSelector = selectorArray.join(",");
                let lineGroups = this.#lineGroup.selectAll(groupSelector)
                let legendGroups = this.#legendGroup.selectAll(groupSelector);

                lineGroups
                    .attr('opacity', 0.1)
                legendGroups
                    .attr('opacity', 0.1)

                if (this.#htmlLegend) {
                    let htmlSelector = htmlSelectorArray.join(',')
                    this.#htmlLegend.selectAll(htmlSelector).style('opacity', 0.3)
                }
            }
        }

        //mouseout
        let fadeIn = (selection) => {
            let selectedLines = that.#findSelectedCategories(false);
            let targetCategory = selection.attr('data-category');

            let groupSelector = selectedLines.map(el => `g[data-category='${el}']`).join(",");
            let htmlSelector = selectedLines.map(el => `li.${el}`).join(",");
            // let groupSelector = selectorArray.join(",");

            let lineGroups = this.#lineGroup.selectAll(groupSelector)
            let legendGroups = this.#legendGroup.selectAll(groupSelector);

            lineGroups
                .attr('opacity', 1)
            legendGroups
                .attr('opacity', 1)
            if (this.#htmlLegend) {
                this.#htmlLegend.selectAll(htmlSelector).style('opacity', 1)
            }
        }

        this.#lineGroup.selectAll('.line-group')
            .on('mouseover.hoverFade', function(d) {
                fadeOut(d3.select(this))
            })
            .on('focus.hoverFade', function(d) {
                fadeOut(d3.select(this))
            })
            .on('mouseout.hoverFade', function(d) {
                fadeIn(d3.select(this))
            })
            .on('focusout.hoverFade', function(d) {
                fadeIn(d3.select(this))
            })

        let points = this.#lineGroup.selectAll('path.point')
        if (!points.empty()) {
            points
                .on('mouseover.hoverFade', function(d) {
                    fadeOut(d3.select(this.parentNode))
                })
                .on('focus.hoverFade', function(d) {
                    fadeOut(d3.select(this.parentNode))
                })
                .on('mouseout.hoverFade', function(d) {
                    fadeIn(d3.select(this.parentNode))
                })
                .on('focusout.hoverFade', function(d) {
                    fadeIn(d3.select(this.parentNode))
                })
        }


        this.#legendGroup.selectAll('.legend-group')
            .on('mouseover.hoverFade', function(d) {
                fadeOut(d3.select(this))
            })
            .on('mouseout.hoverFade', function(d) {
                fadeIn(d3.select(this))
            })
    }
    #setTabbing() {
        const container = this.#container;
        const lines = this.#container.select(".lines");

        container
            .on('keydown', (e) => {
                const isContainer = e.target.id == container.attr('id');
                //find which legend values are toggled on or off
                let selectedCategories = this.#findSelectedCategories(false);
                //selected linegroups
                let selectedChildren = lines.selectAll(".line-group").filter(function(d) {
                    return selectedCategories.includes(d3.select(this).attr('data-category'))
                })
                let selectedPoints = selectedChildren.selectAll('path.point');

                let targetSelection = d3.select(e.target);

                if (e.key == 'Enter') {
                    //begin inner tabbing between regions
                    // console.log(isContainer)

                    let lineArr = Array.from(selectedChildren._groups[0])
                    let lineIndex = lineArr.indexOf(e.target)

                    let pointArr = [];
                    selectedPoints._groups.map(el => {
                        Array.from(el).map(node => {
                            pointArr.push(node)
                        })
                    })
                    let pointIndex = pointArr.indexOf(e.target)

                    if (isContainer) {

                        if (!selectedChildren.empty()) {
                            selectedChildren
                                .attr('tabindex', 0);
                            selectedChildren.node().focus(); //first child
                        }
                    }
                    //means we've hit enter on a line-group
                    else if (lineIndex !== -1) {
                        // console.log('enter line-group')
                        //move focus to point
                        let subPoints = d3.select(lineArr[lineIndex]).selectAll('path.point')
                        // console.log(subPoints)
                        subPoints.node().focus()
                        subPoints.attr('tabindex', 0);
                    }
                    else if (pointIndex !== -1) {
                        // console.log('enter path.point')
                    }
                    else {
                        let selection = d3.select(e.target)
                        selection.dispatch('click')
                    }
                }
                //get out of inner indexes, reset to svg
                else if (e.key == 'Escape' && !isContainer) {
                    selectedChildren.attr('tabindex', -1);
                    container.node().focus();
                }
                else if (e.key == "Tab") {
                    let lineArr = Array.from(selectedChildren._groups[0])
                    let lineIndex = lineArr.indexOf(e.target)

                    let pointArr = [];
                    selectedPoints._groups.map(el => {
                        Array.from(el).map(node => {
                            pointArr.push(node)
                        })
                    })
                    let pointIndex = pointArr.indexOf(e.target)

                    //this chunk controls the tab indexing when moving between group and rect, need to extend between group layers
                    if (lineIndex != -1) {
                        //if on a line-group, disable point tabbing
                        selectedPoints.attr('tabindex', -1)
                        //if leaving all the line-groups in either min/max, turn off the line-groups
                        if (!e.shiftKey && lineIndex == lineArr.length - 1) {
                            selectedChildren.attr('tabindex', -1)
                            selectedPoints.attr('tabindex', -1)
                        }
                        else if (e.shiftKey && lineIndex == 0) {
                            selectedChildren.attr('tabindex', -1)
                            selectedPoints.attr('tabindex', -1)
                        }
                    }
                    else if (pointIndex != -1) {
                        if (!e.shiftKey && pointIndex == pointArr.length - 1) {
                            // selectedChildren.attr('tabindex', -1)
                            selectedPoints.attr('tabindex', -1)
                        }
                        else if (e.shiftKey && pointIndex == 0) {
                            // selectedChildren.attr('tabindex', -1)
                            selectedPoints.attr('tabindex', -1)
                        }
                    }
                }
            })
            .on('focusout', (e) => {
                // console.log('focusout', e)
                let selectedCategories = this.#findSelectedCategories(false);
                let selectedChildren = lines.selectAll(".line-group").filter(function(d) {
                    return selectedCategories.includes(d3.select(this).attr('data-category'))
                })
                let selectedPoints = selectedChildren.selectAll('path.point');

                let lineArr = Array.from(selectedChildren._groups[0])
                // let pointArr = Array.from(selectedPoints._groups[0])
                let pointArr = [];
                selectedPoints._groups.map(el => {
                    Array.from(el).map(node => {
                        pointArr.push(node)
                    })
                })

                let jointGroups = lineArr //line groups
                    .concat(Array.from(pointArr)) //points

                if (!jointGroups.includes(e.relatedTarget)) {
                    selectedChildren.attr('tabindex', -1)
                    selectedPoints.attr('tabindex', -1)
                }
            })
    }
    #renderSharedTooltip() {
        const that = this;
        
        if (!this.#hoverGroup)
            this.#hoverGroup = this.#container.append('g').attr('class', 'hover')

        let tooltip;
        
        if (this.#wrapper.select(".tooltip").empty()) {
            tooltip = this.#wrapper
                .append('div')
                .attr('class', 'tooltip')
                .style('max-width', `${this.#tooltipMaxWidth}px`)
                .style("display", "none")
                .attr('pointer-events', 'none')
        }
        else {
            tooltip = this.#wrapper.select(".tooltip")
        }
        
        const getToolTipPos = (clientX, pageX, pageY, tooltipWidth) => {
            const tooCloseToRight = (clientX + 0 + tooltipWidth) > window.innerWidth
            const leftPos = tooCloseToRight ? (pageX - 5 - tooltipWidth) : (pageX + 15)
            return {
                left: `${leftPos}px`,
                top: `${pageY - 10}px`
            }
        }
        
        let rectHeight = this.#height - this.#margins.t - this.#margins.b
        
        let groupedData = d3.groups(this.#data, d => d[this.#cKey])
        
        this.#hoverGroup.selectAll('rect.hover').data(groupedData).join(
            enter => {
                enter.append('rect')
                    .attr('class', 'hover')
                    .attr('height', rectHeight)
                    .attr('width', this.#cScale.step())
                    .attr('x', d => this.#cScale(d[0]) - this.#cScale.step()/2)
                    .attr('y', this.#height - this.#margins.b - rectHeight)
                    .attr('fill', 'none')
                    .attr('pointer-events', 'all')
            },
            update => {
                update
                    .attr('height', rectHeight)
                    .attr('width', this.#cScale.step())
                    .attr('x', d => this.#cScale(d[0]) - this.#cScale.step()/2)
                    .attr('y', this.#height - this.#margins.b - rectHeight)
            },
            exit => {
                exit.remove()
            }
        )
        
        let hoverLine = this.#hoverGroup.select('line.hover').empty() 
            ? this.#hoverGroup.append('line')
                .attr('class', 'hover')
                .attr('y1', this.#margins.t)
                .attr('y2', this.#height - this.#margins.b)
                .attr('x1', 100)
                .attr('x2', 100)
                .attr('stroke-width', 2)
                .attr('stroke', 'black')
                .style("stroke-dasharray", 4)
                .attr('pointer-events', 'none')
                .attr('visibility', 'hidden')
            : this.#hoverGroup.select('line.hover')
        
        hoverLine
        
        let hoverRects = this.#hoverGroup.selectAll('rect.hover');
        hoverRects.on('mouseover', (e, d) => {
            let html;
            
            const tooltipEl = tooltip.node()
            const tooltipWidth = tooltipEl.offsetWidth
            const tooltipTextWidth = tooltipEl.offsetWidth

            const rect = that.#wrapper.node().getBoundingClientRect() //this is the wrapper, which is positioned relative
            const pageX = e.clientX - rect.left
            const pageY = e.clientY - rect.top

            const { left, top } = getToolTipPos(e.clientX, pageX, pageY, tooltipWidth)

            tooltip
                .style("position", "absolute")
                .style("left", left)
                .style("top", top)
                .style('min-width', tooltipTextWidth > that.#tooltipMaxWidth ? `${that.#tooltipMaxWidth}px` : `${tooltipTextWidth}px`)
            
            html = `<div style="font-weight:bold; margin-bottom:5px; border-bottom:1px solid #555; padding-bottom:3px;">${d[0]}</div></hr/>`
            
            d[1]
            .filter(el => this.#selectedCategories.length > 0 ? this.#selectedCategories.includes(el[this.#categoryKey]) : true)
            .map(el => {
                html += `<div style="display:flex; align-items:center; gap:8px; font-size:13px; line-height:1.1; margin: 5px 0;">
                            <span style="color:${this.#colourScale(el[this.#categoryKey])}; font-size:16px;">●</span> 
                            <span>${el[this.#categoryKey]}</span>
                            <span class="tooltip-value" style="margin-left:auto; font-weight:bold;">${this.#formatTooltipValue(el)}${this.#displayUncertainties ? ` (${d3.format(`,.${this.#decimalPlaces}f`)(el[this.#lowerUncertainty])} – ${d3.format(`,.${this.#decimalPlaces}f`)(el[this.#upperUncertainty])})` : ''}</span>
                        </div>`
            })            
            
            // hover line
            hoverLine
                .attr('x1', this.#cScale(d[0]))
                .attr('x2', this.#cScale(d[0]))
                .attr('visibility', 'visible')
            
            tooltip.html(html)
                    .style('opacity', 1)
                    .style("display", "block")
        })
        .on('mouseout', function(e, d) {
            hoverLine
                .attr('visibility', 'hidden')
            tooltip
                .style("display", "none")
        })
        .on('mousemove', function(e, d) {
            const tooltipEl = tooltip.node()
            const tooltipWidth = tooltipEl.offsetWidth
            const tooltipTextWidth = tooltipEl.offsetWidth

            const rect = that.#wrapper.node().getBoundingClientRect() //this is the wrapper, which is positioned relative
            const pageX = e.clientX - rect.left
            const pageY = e.clientY - rect.top

            const { left, top } = getToolTipPos(e.clientX, pageX, pageY, tooltipWidth)

            tooltip
                .style("position", "absolute")
                .style("left", left)
                .style("top", top)
                .style('min-width', tooltipTextWidth > that.#tooltipMaxWidth ? `${that.#tooltipMaxWidth}px` : `${tooltipTextWidth}px`)
        })
    }
    #renderTooltips(selection) {
        const that = this;
        const data = this.#data;

        const getToolTipPos = (clientX, pageX, pageY, tooltipWidth) => {
            const tooCloseToRight = (clientX + 0 + tooltipWidth) > window.innerWidth
            const leftPos = tooCloseToRight ? (pageX - 5 - tooltipWidth) : (pageX + 15)
            return {
                left: `${leftPos}px`,
                top: `${pageY - 10}px`
            }
        }

        let tooltip;
        // let testTooltip;
        if (this.#wrapper.select(".tooltip").empty()) {
            tooltip = this.#wrapper
                .append('div')
                .attr('class', 'tooltip')
                .style('max-width', `${this.#tooltipMaxWidth}px`)
                .style('opacity', 0)
            // testTooltip = this.#wrapper
            //     .append('div')
            //     .attr('class', 'test-tooltip')
            //     .style('display', 'inline')
            //     .style('position', 'absolute')
            //     .style('visibility', 'hidden')
        }
        else {
            tooltip = this.#wrapper.select(".tooltip")
            // testTooltip = this.#wrapper.select(".test-tooltip")
        }
        selection
            .on('mouseover', (e, d) => {
                let html = "";
                
                const tooltipEl = tooltip.node()
                const tooltipWidth = tooltipEl.offsetWidth
                const tooltipTextWidth = tooltipEl.offsetWidth

                const rect = that.#wrapper.node().getBoundingClientRect() //this is the wrapper, which is positioned relative
                const pageX = e.clientX - rect.left
                const pageY = e.clientY - rect.top

                const { left, top } = getToolTipPos(e.clientX, pageX, pageY, tooltipWidth)

                tooltip
                    .attr('style', null)
                    .style("position", "absolute")
                    .style("left", left)
                    .style("top", top)
                    .style('min-width', tooltipTextWidth > that.#tooltipMaxWidth ? `${that.#tooltipMaxWidth}px` : `${tooltipTextWidth}px`)

                let key = d[this.#categoryKey]
                let colour = this.#colourScale(key)
                let keyString = "";
                if (d[this.#categoryKey]) {
                    keyString = `${key}${this.#isFrench ? " : " : ": "}`;
                }


                if (this.#tooltipFunction) {
                    html = this.#tooltipFunction(d, colour);
                }
                else {
                    let spanAttr = `style="border-left:5px solid ${colour}; padding-left:3px; display:block"`;
                    // html += `` + this.#getDisplayValue(this.#data, d);
                    html += `<span ${spanAttr}>` + keyString + this.#formatTooltipValue(d);
                    html += '</span>';
                }

                // testTooltip
                //     .html(html)
                tooltip.html(html)
                    .style('opacity', 1)
                    .style("display", "block")
            })
            .on('mouseout', function(e, d) {
                tooltip
                    .style('opacity', 0)
                    .style("display", "none")
            })
            .on('mousemove', function(e, d) {
                const tooltipEl = tooltip.node()
                const tooltipWidth = tooltipEl.offsetWidth
                const tooltipTextWidth = tooltipEl.offsetWidth

                const rect = that.#wrapper.node().getBoundingClientRect() //this is the wrapper, which is positioned relative
                const pageX = e.clientX - rect.left
                const pageY = e.clientY - rect.top

                const { left, top } = getToolTipPos(e.clientX, pageX, pageY, tooltipWidth)

                tooltip
                    .style("position", "absolute")
                    .style("left", left)
                    .style("top", top)
                    .style('min-width', tooltipTextWidth > that.#tooltipMaxWidth ? `${that.#tooltipMaxWidth}px` : `${tooltipTextWidth}px`)
            })
            .on('focus.tooltip', function(e, d) {
                // console.log('focus', e, d)
                let html = "";

                let key = d[that.#categoryKey]
                let colour = that.#colourScale(key)
                let keyString = "";
                if (d[that.#categoryKey]) {
                    keyString = `${key}${that.#isFrench ? " : " : ": "}`;
                }
                if (that.#tooltipFunction) {
                    html = that.#tooltipFunction(d, colour);
                }
                else {
                    let spanAttr = `style="border-left:5px solid ${colour}; padding-left:3px; display:block"`;
                    // html += `` + this.#getDisplayValue(this.#data, d);
                    html += `<span ${spanAttr}>` + keyString + that.#formatTooltipValue(d);
                    html += '</span>';
                }

                // testTooltip
                //     .html(html)

                tooltip.html(html)
                    .style('opacity', 1)
                    .style("display", "block")

                const tooltipEl = tooltip.node()
                // const tooltipTextWidth = testTooltip.node().offsetWidth
                const tooltipWidth = tooltipEl.offsetWidth

                const rect = that.#wrapper.node().getBoundingClientRect() //this is the wrapper, which is positioned relative                
                let bounds = this.getBoundingClientRect()
                let pageX = bounds.left - rect.left
                let pageY = bounds.top - rect.top

                const { left, top } = getToolTipPos(bounds.left, pageX, pageY, tooltipWidth)

                tooltip
                    .style("position", "absolute")
                    .style("left", left)
                    .style("top", top)
                    // .style('min-width', tooltipTextWidth > that.#tooltipMaxWidth ? `${that.#tooltipMaxWidth}px` : null)
            })
            .on('focusout.tooltip', function(e, d) {
                tooltip
                    .style('opacity', 0)
                    .style("display", "none")
            })
        window.addEventListener('touchstart', function(e, d) {
            console.log('touchstart', e, d)
            tooltip
                .style('opacity', 0)
                .style("display", "none")
            // focusout(e);
        })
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
    #centerTSpans(text) {
        // console.log('centerTSpans', text)
        text.each(function() {
            let text = d3.select(this)
            let tspans = text.selectAll('tspan')
            // console.log(tspans.size())
            if (tspans.size() > 1) {
                let bounds = this.getBBox()
                let fontSize = parseFloat(window.getComputedStyle(tspans.node(), null)["fontSize"]);
                text.attr("transform", `translate(0,${-bounds.height/2 + fontSize})`)
            }
        })
    }
    #round(number) {
        let multiplier = Math.pow(10, this.#decimalPlaces)
        return Math.round(number * multiplier) / multiplier
    }
    #addTable() {
        let data = this.#tableData ? this.#tableData : this.#data;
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
            .html(this.#tableCaption)

        const tableContainer = tableDetails.append("div").attr("class", "table-responsive")
        const table = tableContainer.append("table")
            // .attr('id', tableID)
            .attr("class", "wb-table table table-bordered table-striped table-hover")

        if (this.#tableCaption) {
            let caption = table.append('caption')
                .html(this.#tableCaption)

            caption.classed('wb-inv', this.#captionAbove)
        }

        const tr = table.append('thead').append('tr').attr('class', 'bg-primary')
        let tableArr;
        if (this.#tableColumns) {
            tableArr = this.#tableColumns;
        }
        else {
            tableArr = [this.#cKey]

            if (this.#categoryKey) {

                tableArr.push(this.#categoryKey)
            }

            tableArr.push(this.#nKey);

            if (this.#displayUncertainties) {
                tableArr.push(this.#upperUncertainty)
                tableArr.push(this.#lowerUncertainty)
            }
            // tableArr.push(this.#cKey)
            // tableArr = tableArr.concat(this.#categories)
        }

        tableArr.map(el => {
            tr.append('th')
                // .style("vertical-align", "top").attr('scope', 'col')
                .text(() => {
                    return this.#tableHeaderFunction ? this.#tableHeaderFunction(el) : el
                })
        })

        let language = d3.select('html').attr('lang');

        const tbody = table.append("tbody")

        data.map(row => {
            let tr = tbody.append("tr")
                .datum(row)

            tableArr.map(el => {
                let td = tr.append('td')
                td
                    .attr('data-sort', () => {
                        let text = row[el]
                        if (this.#tableDataSortFunction) {
                            return this.#tableDataSortFunction(text, row, el, td)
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
                            text = this.#tableCellFunction(text, row, el)
                        }
                        else if (!isNaN(text) && el === this.#nKey) {
                            let value = parseFloat(text)
                            value = this.#round(value)
                            if (this.#decimalType == "fixed" && !isNaN(this.#decimalPlaces)) {
                                // value = value.toFixed(this.#decimalPlaces)
                                value = d3.format(`,.${this.#decimalPlaces}f`)(value)
                            }
                            else {
                                value = d3.format(',')(value);
                            }

                            return language == 'fr' ? (value + "").replace('.', ',') : value;
                        }

                        return text
                    })
            })
            if (this.#tableRowFunction) {
                this.#tableRowFunction(tr, row)
            }
        })

        let tableOrder;
        if (this.#tableOrder) {
            tableOrder = this.#tableOrder;
        }
        else {
            // tableOrder = [];
            tableOrder = [0, 'asc'];
            // tableArr.map((el, i) => tableOrder.push([i, 'asc']))
        }

        if (this.#isDataTable) {
            if (language == 'en') {
                $(table.node()).DataTable({
                    "order": tableOrder,
                });
            }
            else {
                $(table.node()).DataTable({
                    "order": tableOrder,
                    "language": {
                        "sProcessing": "Traitement en cours...",
                        "sSearch": "Rechercher&nbsp;:",
                        "sLengthMenu": "Afficher _MENU_ &eacute;l&eacute;ments",
                        "sInfo": "Affichage de l'&eacute;l&eacute;ment _START_ &agrave; _END_ sur _TOTAL_ &eacute;l&eacute;ments",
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
    }
    //#endregion
}
