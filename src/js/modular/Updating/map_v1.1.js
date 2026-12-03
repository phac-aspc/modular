export class Map {
    //FIELDS
    #wrapper;
    #container;
    #ptGroup;
    #rvGroup;
    #invisGroup;
    #legendGroup;
    #canadaGroup;
    #markerGroup;

    //region identifiers
    #regionId = "PRUID";
    #regionName = "PRENAME";
    #markerRegionId = "Province";
    
    #lastClicked;

    //
    #hasRendered = false;

    //toggles
    #interactive = false;
    #tabbable = true;
    #displayValues = false;
    #tooltips = false;
    #suppressed = false;
    #notApplicable = false;
    #percent = false;
    #canadaBubble = false;
    #zoomable = false;
    #SINotation = false;
    #legendGradient = false;
    #recalculateLegendIntervals = false;
    
    #regionValueOpacity = 1;

    #legendGradientScale;
    
    #autoTabClick = true;
    
    //zoom related stuff
    #zoomAction;
    // 1 = no zoom in, larger number more zoom
    #zoomMultiplier = 6;

    #numberSeperator = d3.select('html').attr('lang') == "fr" ? " " : ",";
    #numberFormat;
    #defaultNumberFormat = d3.format(",");

    #canadaValue;
    #canadaRadius;
    #canadaPosition = [225, 75];
    #canadaText = "Canada";

    //callbacks
    #callbackClick;
    #callbackHover;
    #callbackZoom;
    #callbackFocus;
    #callbackZoomReset;
    #overwriteZoomClick;
    
    #triggerZoomTo;
    
    #regionFillFunction;
    #markerColourFunction;
    #markerSymbolFunction;

    //custom interaction types in highlight
    #clickInteractionType = 'click.highlight';
    #mouseoverInteractionType = 'mouseover';
    #mouseoutInteractionType = 'mouseout';
    
    #splitPattern = /(\s+)/;
    
    //formatters
    #tooltipFunction;
    #labelFormat;

    //Accessibility
    #figureAriaLabel = "Map of Canada";
    #figureAriaDescription = 'Contains different regions within Canada. Press the "Enter" key to tab through the regions. To exit the map, either tab through all the regions or press the "Escape" key';

    //legend
    #legendIntervals;
    #legendValues;
    #legendRectangleWidth = 100;
    #legendRectangleWidthReduction = 15;
    #legendRectangleHeight = 16;
    #legendSpacing = [15, 22];
    #legendPosition = [650, 60];
    #legendTitleHeight = 50;
    #legendTitleWidth = 300;
    #legendTitleX = 0;
    #legendTitleY = 0;
    #legendTitle = "Legend title";
    #decimalPlaces = 0;
    #suppressedText = d3.select('html').attr('lang') == "fr" ? "Supprimé" : "Suppressed";
    #suppressedLabel = 'suppr.'
    #notApplicableText = d3.select('html').attr('lang') == 'fr' ? "Non disponible" : "Not available";
    #notApplicableLabel = 'n/a';
    #legendMoreText = d3.select('html').attr('lang') == 'fr' ? " et plus" : " and higher";

    #customLegendTextSeries;
    
    //markers
    #pointSize = 100;
    #pointSymbolDefault = d3.symbol().type(d3.symbolCircle).size(100);
    #defaultSymbol = 'circle';
    #pointSymbolMap;

    //map
    #xMap = -500;
    #yMap = 800;
    #mapScale = 0.00015;
    #projection;
    #path;

    #currentZoomScale;
    #currentZoomTransform;

    #transitionDuration = 1000;

    #mapData; //to draw the map
    #data; //to add values to map
    #markerData;

    #markerRadius = 10;
    #markerOpacity = 0.5;
    #markerColour = 'black';
    #markerZoomScaler = 0.5;

    #width = 900;
    #height = 700;
    #colourSeries = ["#0868ac", "#43a2ca", "#7bccc4", "#bae4bc", "#f0f9e8", "#D3D3D3", 'white'];
    #defaultColour = "#43a2ca";
    #borderColour = "gray";
    #borderHighlightColour = 'black';
    #borderWidth = 1;
    #borderHighlightWidth = 2;

    //region values
    #minRadius = 20;
    #maxRadius = 100;
    #fontSize = 15;
    #offsetNB = [0, 55] //NB
    #offsetNS = [55, 20] //NS
    #offsetPEI = [65, -15] //PEI

    //lookups
    #provinceLookupByAbbr = {
        "QC": "Quebec",
        "NL": "Newfoundland and Labrador",
        "BC": "British Columbia",
        "NU": "Nunavut",
        "NT": "Northwest Territories",
        "NB": "New Brunswick",
        "NS": "Nova Scotia",
        "SK": "Saskatchewan",
        "AB": "Alberta",
        "PE": "Prince Edward Island",
        "YT": "Yukon",
        "MB": "Manitoba",
        "ON": "Ontario"
    };
    #provinceLookupByPRUID = {
        "24": "QC",
        "10": "NL",
        "59": "BC",
        "62": "NU",
        "61": "NT",
        "13": "NB",
        "12": "NS",
        "47": "SK",
        "48": "AB",
        "11": "PE",
        "60": "YT",
        "46": "MB",
        "35": "ON"
    };

    //region Chain methods
    wrapper(input) {
        if (arguments.length === 0) {
            return this.#wrapper;
        }
        else {
            this.#wrapper = input
            return this;
        }
    }
    container(input) {
        if (arguments.length === 0) {
            return this.#container;
        }
        else {
            this.#container = input
            return this;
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
    labelFormat(input) {
        if (arguments.length === 0) {
          return this.#labelFormat;
        }
        else {
          this.#labelFormat = input;
          return this;
        }
    }
    lastClicked(input) {
        if (arguments.length === 0) {
            return this.#lastClicked;
        }
        else {
            this.#lastClicked = input
            return this;
        }
    }
    regionId(input) {
        if (arguments.length === 0) {
            return this.#regionId;
        }
        else {
            this.#regionId = input
            return this;
        }
    }
    regionName(input) {
        if (arguments.length === 0) {
            return this.#regionName;
        }
        else {
            this.#regionName = input
            return this;
        }
    }
    markerRegionId(input) {
        if (arguments.length === 0) {
            return this.#markerRegionId;
        }
        else {
            this.#markerRegionId = input
            return this;
        }
    }
    xMap(input) {
        if (arguments.length === 0) {
            return this.#xMap;
        }
        else {
            this.#xMap = input
            return this;
        }
    }
    yMap(input) {
        if (arguments.length === 0) {
            return this.#yMap;
        }
        else {
            this.#yMap = input
            return this;
        }
    }
    mapScale(input) {
        if (arguments.length === 0) {
            return this.#mapScale;
        }
        else {
            this.#mapScale = input
            return this;
        }
    }
    projection(input) {
        if (arguments.length === 0) {
            return this.#projection;
        }
        else {
            this.#projection = input
            return this;
        }
    }
    path(input) {
        if (arguments.length === 0) {
            return this.#path;
        }
        else {
            this.#path = input
            return this;
        }
    }
    zoomMultiplier(input) {
        if (arguments.length === 0) {
            return this.#zoomMultiplier;
        }
        else {
            this.#zoomMultiplier = input
            return this;
        }
    }
    mapData(input) {
        if (arguments.length === 0) {
            return this.#mapData;
        }
        else {
            this.#mapData = input
            return this;
        }
    }
    data(input) {
        if (arguments.length === 0) {
            return this.#data;
        }
        else {
            this.#data = input
            return this;
        }
    }
    markerData(input) {
        if (arguments.length === 0) {
            return this.#markerData;
        }
        else {
            this.#markerData = input
            return this;
        }
    }
    markerRadius(input) {
        if (arguments.length === 0) {
            return this.#markerRadius;
        }
        else {
            this.#markerRadius = input
            return this;
        }
    }
    markerOpacity(input) {
        if (arguments.length === 0) {
            return this.#markerOpacity;
        }
        else {
            this.#markerOpacity = input
            return this;
        }
    }
    markerColour(input) {
        if (arguments.length === 0) {
            return this.#markerColour;
        }
        else {
            this.#markerColour = input
            return this;
        }
    }
    markerColourFunction(input) {
        if (arguments.length === 0) {
            return this.#markerColourFunction;
        }
        else {
            this.#markerColourFunction = input
            return this;
        }
    }
    markerSymbolFunction(input) {
        if (arguments.length === 0) {
            return this.#markerSymbolFunction;
        }
        else {
            this.#markerSymbolFunction = input
            return this;
        }
    }
    markerZoomScaler(input) {
        if (arguments.length === 0) {
            return this.#markerZoomScaler;
        }
        else {
            this.#markerZoomScaler = input
            return this;
        }
    }
    regionValueOpacity(input) {
        if (arguments.length === 0) {
            return this.#regionValueOpacity;
        }
        else {
            this.#regionValueOpacity = input
            return this;
        }
    }
    width(input) {
        if (arguments.length === 0) {
            return this.#width;
        }
        else {
            this.#width = input
            return this;
        }
    }
    height(input) {
        if (arguments.length === 0) {
            return this.#height;
        }
        else {
            this.#height = input
            return this;
        }
    }
    ptGroup(input) {
        if (arguments.length === 0) {
            return this.#ptGroup;
        }
        else {
            this.#ptGroup = input
            return this;
        }
    }
    legendGroup(input) {
        if (arguments.length === 0) {
            return this.#legendGroup;
        }
        else {
            this.#legendGroup = input
            return this;
        }
    }
    rvGroup(input) {
        if (arguments.length === 0) {
            return this.#rvGroup;
        }
        else {
            this.#rvGroup = input
            return this;
        }
    }
    invisGroup(input) {
        if (arguments.length === 0) {
            return this.#invisGroup;
        }
        else {
            this.#invisGroup = input
            return this;
        }
    }
    canadaGroup(input) {
        if (arguments.length === 0) {
            return this.#canadaGroup;
        }
        else {
            this.#canadaGroup = input
            return this;
        }
    }
    markerGroup(input) {
        if (arguments.length === 0) {
            return this.#markerGroup;
        }
        else {
            this.#markerGroup = input
            return this;
        }
    }
    currentZoomScale(input) {
        if (arguments.length === 0) {
            return this.#currentZoomScale;
        }
        else {
            this.#currentZoomScale = input
            return this;
        }
    }
    currentZoomTransform(input) {
        if (arguments.length === 0) {
            return this.#currentZoomTransform;
        }
        else {
            this.#currentZoomTransform = input
            return this;
        }
    }


    // #currentZoomScale;
    // #currentZoomTransform;

    canadaValue(input) {
        if (arguments.length === 0) {
            return this.#canadaValue;
        }
        else {
            this.#canadaValue = input
            return this;
        }
    }
    canadaText(input) {
        if (arguments.length === 0) {
            return this.#canadaText;
        }
        else {
            this.#canadaText = input
            return this;
        }
    }
    canadaRadius(input) {
        if (arguments.length === 0) {
            return this.#canadaRadius;
        }
        else {
            this.#canadaRadius = input
            return this;
        }
    }
    canadaPosition(input) {
        if (arguments.length === 0) {
            return this.#canadaPosition;
        }
        else {
            const nonEmptyArray = (typeof input == typeof []) &&
                (input.length == 2);
            let allInts = true;

            if (nonEmptyArray) {
                for (let element of input) {
                    if (typeof element != typeof 5) {
                        allInts = false;
                        break;
                    }
                }
            }

            // Set field
            if (nonEmptyArray && allInts) {
                this.#canadaPosition = input
                return this;
            }
            else {
                console.error('canadaPosition must be an array of 2 numbers, where the array [x, y] represent the x and y position of the canada region value group');
            }
        }
    }
    legendIntervals(input) {
        //expects input = array of 4 int numbers
        //TODO: Allow non-integer numbers, of varying sizes.
        if (arguments.length === 0) {
            return this.#legendIntervals;
        }
        else {
            const nonEmptyArray = input === undefined || ((typeof input == typeof []))
            // &&
            //     (input.length == 4);
            let allInts = true;
            let decrementing = true;
            let lastElement;

            if (nonEmptyArray && input) {
                for (let element of input) {
                    if (typeof element != typeof 5) {
                        allInts = false;
                        break;
                    }
                    if (lastElement && lastElement < element) {
                        decrementing = false;
                        break;
                    }
                    lastElement = element;
                }
            }

            // Set field
            if (nonEmptyArray && allInts && decrementing) {
                this.#legendIntervals = input
                return this;
            }
            else {
                console.error('legendIntervals must be an array of decrementing integers');
            }
        }
    }
    customLegendTextSeries(input) {
        if (arguments.length === 0) {
            return this.#customLegendTextSeries;
        }
        else {
            this.#customLegendTextSeries = input
            return this;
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
    minRadius(input) {
        if (arguments.length === 0) {
            return this.#minRadius;
        }
        else {
            const validNum = (typeof input == typeof 5) &&
                (input > 0);

            if (validNum) {
                this.#minRadius = input
                return this;
            }
            else {
                console.error('minRadius must be a number greater than 0');
            }
        }
    }
    maxRadius(input) {
        if (arguments.length === 0) {
            return this.#maxRadius;
        }
        else {
            const validNum = (typeof input == typeof 5) &&
                (input > 0);

            if (validNum) {
                this.#maxRadius = input
                return this;
            }
            else {
                console.error('maxRadius must be a number greater than 0');
            }
        }
    }
    fontSize(input) {
        if (arguments.length === 0) {
            return this.#fontSize;
        }
        else {
            const validNum = (typeof input == typeof 5) &&
                (input > 0);

            if (validNum) {
                this.#fontSize = input
                return this;
            }
            else {
                console.error('fontSize must be a number greater than 0');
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
                this.#transitionDuration = input
                return this;
            }
            else {
                console.error('transitionDuration must be a non-negative number');
            }
        }
    }
    numberFormat(input) {
        if (arguments.length === 0) {
            return this.#numberFormat;
        }
        else {
            this.#numberFormat = input
            return this;
        }
    }
    numberSeperator(input) {
        if (arguments.length === 0) {
            return this.#numberSeperator;
        }
        else {
            this.#numberSeperator = input
            return this;
        }
    }
    legendRectangleWidth(input) {
        if (arguments.length === 0) {
            return this.#legendRectangleWidth;
        }
        else {
            const validNum = (typeof input == typeof 5) &&
                (input > 0);

            if (validNum) {
                this.#legendRectangleWidth = input
                return this;
            }
            else {
                console.error('legendRectangleWidth must be a number greater than 0');
            }
        }
    }
    legendRectangleWidthReduction(input) {
        if (arguments.length === 0) {
            return this.#legendRectangleWidthReduction;
        }
        else {
            const validNum = (typeof input == typeof 5) &&
                (input >= 0);

            if (validNum) {
                this.#legendRectangleWidthReduction = input
                return this;
            }
            else {
                console.error('legendRectangleWidthReduction must be a non-negative number');
            }
        }
    }
    legendRectangleHeight(input) {
        if (arguments.length === 0) {
            return this.#legendRectangleHeight;
        }
        else {
            const validNum = (typeof input == typeof 5) &&
                (input >= 0);

            if (validNum) {
                this.#legendRectangleHeight = input
                return this;
            }
            else {
                console.error('legendRectangleHeight must be a non-negative number');
            }
        }
    }
    legendSpacing(input) {
        if (arguments.length === 0) {
            return this.#legendSpacing;
        }
        else {
            const nonEmptyArray = (typeof input == typeof []) &&
                (input.length == 2);
            let allInts = true;

            if (nonEmptyArray) {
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
                console.error('legendSpacing must be an array of 2 numbers, where the numbers represent the x and y spacing of the legend rectangles');
            }
        }
    }
    legendPosition(input) {
        if (arguments.length === 0) {
            return this.#legendPosition;
        }
        else {
            const nonEmptyArray = (typeof input == typeof []) &&
                (input.length == 2);
            let allInts = true;

            if (nonEmptyArray) {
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
    legendTitleHeight(input) {
        if (arguments.length === 0) {
            return this.#legendTitleHeight;
        }
        else {
            const validNum = (typeof input == typeof 5);

            if (validNum) {
                this.#legendTitleHeight = input
                return this;
            }
            else {
                console.error('legendTitleHeight must be a number');
            }
        }
    }
    legendTitleWidth(input) {
        if (arguments.length === 0) {
            return this.#legendTitleWidth;
        }
        else {
            const validNum = (typeof input == typeof 5) &&
                (input > 0);

            if (validNum) {
                this.#legendTitleWidth = input
                return this;
            }
            else {
                console.error('legendTitleWidth must be a number greater than 0');
            }
        }
    }
    legendTitleX(input) {
        if (arguments.length === 0) {
            return this.#legendTitleX;
        }
        else {
            const validNum = (typeof input == typeof 5);

            if (validNum) {
                this.#legendTitleX = input
                return this;
            }
            else {
                console.error('legendTitleX must be a number');
            }
        }
    }
    legendTitleY(input) {
        if (arguments.length === 0) {
            return this.#legendTitleY;
        }
        else {
            const validNum = (typeof input == typeof 5);

            if (validNum) {
                this.#legendTitleY = input
                return this;
            }
            else {
                console.error('legendTitleY must be a number');
            }
        }
    }
    legendTitle(input) {
        if (arguments.length === 0) {
            return this.#legendTitle;
        }
        else {
            const validString = (typeof input == typeof 'abc') && input;

            if (validString) {
                this.#legendTitle = input
                return this;
            }
            else {
                console.error('legendTitle must be a non-empty string');
            }
        }
    }
    legendMoreText(input) {
        if (arguments.length === 0) {
            return this.#legendMoreText;
        }
        else {
            this.#legendMoreText = input;
            return this;
        }
    }
    notApplicableLabel(input) {
        if (arguments.length === 0) {
            return this.#notApplicableLabel;
        }
        else {
            const validString = (typeof input == typeof 'abc') && input;

            if (validString) {
                this.#notApplicableLabel = input
                return this;
            }
            else {
                console.error('notApplicableLabel must be a non-empty string');
            }
        }
    }
    suppressedLabel(input) {
        if (arguments.length === 0) {
            return this.#suppressedLabel;
        }
        else {
            const validString = (typeof input == typeof 'abc') && input;

            if (validString) {
                this.#suppressedLabel = input
                return this;
            }
            else {
                console.error('suppressedLabel must be a non-empty string');
            }
        }
    }
    decimalPlaces(input) {
        if (arguments.length === 0) {
            return this.#decimalPlaces;
        }
        else {
            const validNum = (typeof input == typeof 5) &&
                (input >= 0);

            if (validNum) {
                this.#decimalPlaces = parseInt(input)
                return this;
            }
            else {
                console.error('decimalPlaces must be an integer number greater or equal to 0');
            }
        }
    }
    offsetNB(input) {
        if (arguments.length === 0) {
            return this.#offsetNB;
        }
        else {
            const nonEmptyArray = (typeof input == typeof []) &&
                (input.length == 2);
            let allInts = true;

            if (nonEmptyArray) {
                for (let element of input) {
                    if (typeof element != typeof 5) {
                        allInts = false;
                        break;
                    }
                }
            }

            // Set field
            if (nonEmptyArray && allInts) {
                this.#offsetNB = input
                return this;
            }
            else {
                console.error('offsetNB must be an array of 2 numbers, where the array [x, y] represent the x and y offset of the value circle from the New Brunswick group');
            }
        }
    }
    offsetNS(input) {
        if (arguments.length === 0) {
            return this.#offsetNS;
        }
        else {
            const nonEmptyArray = (typeof input == typeof []) &&
                (input.length == 2);
            let allInts = true;

            if (nonEmptyArray) {
                for (let element of input) {
                    if (typeof element != typeof 5) {
                        allInts = false;
                        break;
                    }
                }
            }

            // Set field
            if (nonEmptyArray && allInts) {
                this.#offsetNS = input
                return this;
            }
            else {
                console.error('offsetNB must be an array of 2 numbers, where the array [x, y] represent the x and y offset of the value circle from the New Brunswick group');
            }
        }
    }
    offsetPEI(input) {
        if (arguments.length === 0) {
            return this.#offsetPEI;
        }
        else {
            const nonEmptyArray = (typeof input == typeof []) &&
                (input.length == 2);
            let allInts = true;

            if (nonEmptyArray) {
                for (let element of input) {
                    if (typeof element != typeof 5) {
                        allInts = false;
                        break;
                    }
                }
            }

            // Set field
            if (nonEmptyArray && allInts) {
                this.#offsetPEI = input
                return this;
            }
            else {
                console.error('offsetNB must be an array of 2 numbers, where the array [x, y] represent the x and y offset of the value circle from the New Brunswick group');
            }
        }
    }
    defaultColour(input) {
        if (arguments.length === 0) {
            return this.#defaultColour;
        }
        else {
            this.#defaultColour = input
            return this;
        }
    }
    borderColour(input) {
        if (arguments.length === 0) {
            return this.#borderColour;
        }
        else {
            this.#borderColour = input
            return this;
        }
    }
    borderHighlightColour(input) {
        if (arguments.length === 0) {
            return this.#borderHighlightColour;
        }
        else {
            this.#borderHighlightColour = input
            return this;
        }
    }
    borderWidth(input) {
        if (arguments.length === 0) {
            return this.#borderWidth;
        }
        else {
            this.#borderWidth = input
            return this;
        }
    }
    borderHighlightWidth(input) {
        if (arguments.length === 0) {
            return this.#borderHighlightWidth;
        }
        else {
            this.#borderHighlightWidth = input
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
    callbackZoom(input) {
        if (arguments.length === 0) {
            return this.#callbackZoom;
        }
        else {
            this.#callbackZoom = input
            return this;
        }
    }
    callbackFocus(input) {
        if (arguments.length === 0) {
            return this.#callbackFocus;
        }
        else {
            this.#callbackFocus = input
            return this;
        }
    }
    callbackZoomReset(input) {
        if (arguments.length === 0) {
            return this.#callbackZoomReset;
        }
        else {
            this.#callbackZoomReset = input
            return this;
        }
    }
    overwriteZoomClick(input) {
        if (arguments.length === 0) {
            return this.#overwriteZoomClick;
        }
        else {
            this.#overwriteZoomClick = input
            return this;
        }
    }

    clickInteractionType(input) {
        if (arguments.length === 0) {
            return this.#clickInteractionType;
        }
        else {
            this.#clickInteractionType = input;
            return this;
        }
    }
    mouseoverInteractionType(input) {
        if (arguments.length === 0) {
            return this.#mouseoverInteractionType;
        }
        else {
            this.#mouseoverInteractionType = input;
            return this;
        }
    }
    mouseoutInteractionType(input) {
        if (arguments.length === 0) {
            return this.#mouseoutInteractionType;
        }
        else {
            this.#mouseoutInteractionType = input;
            return this;
        }
    }

    //formatters
    tooltipFunction(input) {
        if (arguments.length === 0) {
            return this.#tooltipFunction;
        }
        else {
            this.#tooltipFunction = input
            return this;
        }
    }
    
    regionFillFunction(input) {
        if (arguments.length === 0) {
            return this.#regionFillFunction;
        }
        else {
            this.#regionFillFunction = input
            return this;
        }
    }
    triggerZoomTo(input) {
        if (arguments.length === 0) {
            return this.#triggerZoomTo;
        }
        else {
            this.#triggerZoomTo = input
            return this;
        }
    }

    //Chaining toggle methods
    interactive(input) {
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
            const validBool = (typeof input == typeof true);

            if (validBool) {
                this.#interactive = input;
                return this;
            }
            else {
                console.error('interactive must be a boolean');
            }
        }
    }
    tabbable(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph interactive. False otherwise.
        */
        if (arguments.length === 0) {
            return this.#tabbable;
        }
        else {
            const validBool = (typeof input == typeof true);

            if (validBool) {
                this.#tabbable = input;
                return this;
            }
            else {
                console.error('tabbable must be a boolean');
            }
        }
    }
    displayValues(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph display region values. False otherwise.
        */
        if (arguments.length === 0) {
            return this.#displayValues;
        }
        else {
            const validBool = (typeof input == typeof true);

            if (validBool) {
                this.#displayValues = input;
                return this;
            }
            else {
                console.error('displayValues must be a boolean');
            }
        }
    }
    tooltips(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph display region values. False otherwise.
        */
        if (arguments.length === 0) {
            return this.#tooltips;
        }
        else {
            const validBool = (typeof input == typeof true);

            if (validBool) {
                this.#tooltips = input;
                return this;
            }
            else {
                console.error('tooltips must be a boolean');
            }
        }
    }
    notApplicable(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the legend display the notApplicable.
        */
        if (arguments.length === 0) {
            return this.#notApplicable;
        }
        else {
            const validBool = (typeof input == typeof true);

            if (validBool) {
                this.#notApplicable = input;
                return this;
            }
            else {
                console.error('notApplicable must be a boolean');
            }
        }
    }
    notApplicableText(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the legend display the notApplicable.
        */
        if (arguments.length === 0) {
            return this.#notApplicableText;
        }
        else {
            const validString = (typeof input == typeof 'abc') && input;

            if (validString) {
                this.#notApplicableText = input;
                return this;
            }
            else {
                console.error('notApplicableText must be a non-empty string');
            }
        }
    }
    suppressed(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the legend display the suppressed.
        */
        if (arguments.length === 0) {
            return this.#suppressed;
        }
        else {
            const validBool = (typeof input == typeof true);

            if (validBool) {
                this.#suppressed = input;
                return this;
            }
            else {
                console.error('suppressed must be a boolean');
            }
        }
    }
    suppressedText(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the legend display the notApplicable.
        */
        if (arguments.length === 0) {
            return this.#suppressedText;
        }
        else {
            const validString = (typeof input == typeof 'abc') && input;

            if (validString) {
                this.#suppressedText = input;
                return this;
            }
            else {
                console.error('suppressedText must be a non-empty string');
            }
        }
    }
    percent(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph display region values. False otherwise.
        */
        if (arguments.length === 0) {
            return this.#percent;
        }
        else {
            const validBool = (typeof input == typeof true);

            if (validBool) {
                this.#percent = input;
                return this;
            }
            else {
                console.error('percent must be a boolean');
            }
        }
    }
    canadaBubble(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph display region values. False otherwise.
        */
        if (arguments.length === 0) {
            return this.#canadaBubble;
        }
        else {
            const validBool = (typeof input == typeof true);

            if (validBool) {
                this.#canadaBubble = input;
                return this;
            }
            else {
                console.error('canadaBubble must be a boolean');
            }
        }
    }
    zoomable(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph zoomable.
        */
        if (arguments.length === 0) {
            return this.#zoomable;
        }
        else {
            const validBool = (typeof input == typeof true);

            if (validBool) {
                this.#zoomable = input;
                return this;
            }
            else {
                console.error('zoomable must be a boolean');
            }
        }
    }
    SINotation(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph zoomable.
        */
        if (arguments.length === 0) {
            return this.#SINotation;
        }
        else {
            const validBool = (typeof input == typeof true);

            if (validBool) {
                this.#SINotation = input;
                return this;
            }
            else {
                console.error('SINotation must be a boolean');
            }
        }
    }
    legendGradient(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph zoomable.
        */
        if (arguments.length === 0) {
            return this.#legendGradient;
        }
        else {
            const validBool = (typeof input == typeof true);

            if (validBool) {
                this.#legendGradient = input;
                return this;
            }
            else {
                console.error('legendGradient must be a boolean');
            }
        }
    }
    autoTabClick(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the map act like it was clicked instantly on tabbing.
        */
        if (arguments.length === 0) {
            return this.#autoTabClick;
        }
        else {
            const validBool = (typeof input == typeof true);

            if (validBool) {
                this.#autoTabClick = input;
                return this;
            }
            else {
                console.error('autoTabClick must be a boolean');
            }
        }
    }
    recalculateLegendIntervals(input) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to recalculate the legend intervals based on data everytime, this will overwrite manually set legendIntervals though.
        */
        if (arguments.length === 0) {
            return this.#recalculateLegendIntervals;
        }
        else {
            const validBool = (typeof input == typeof true);

            if (validBool) {
                this.#recalculateLegendIntervals = input;
                return this;
            }
            else {
                console.error('recalculateLegendIntervals must be a boolean');
            }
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
    //endregion

    //region PUBLIC
    init() {
        this.#initProjection();
        this.#initPath();
        this.#initNumberFormat();
        this.#initSymbols();

        this.#initContainer();
        this.#initPtGroup(); // bottom layer
        this.#initRvGroup();
        this.#initMarkerGroup();
        this.#initCanadaGroup();
        this.#initInvisGroup(); //interactive layer

        return this;
    }

    render() {
        if (this.#data) {
            this.#renderLegend();
        }
        this.#renderMap();
        if (this.#data) {
            this.#renderRegionValues();
        }
        if (this.#markerData) {
            this.#renderMarkers();
        }
        if (this.#canadaBubble) {
            this.#renderCanadaBubble()
        }
        this.#renderInvisMap();

        if (this.#markerData) {
            this.#renderMarkers(this.#invisGroup, true)
        }
        
        if (this.#zoomable)
            this.#zoom();
        
        if (this.#tabbable)
            this.#setTabbing(this.#container);
        

        this.#hasRendered = true;

        return this;
    }

    updateValues(newData) {
        const that = this;
        const mapScale = this.#mapScale;
        const data = this.#data;
        this.#data = newData;
        const minRadius = this.#minRadius;
        const maxRadius = this.#maxRadius;

        const regionId = this.#regionId;

        //#region updateLegend
        if (this.#data) {
            this.#renderLegend();
        }
        //#endregion

        //#region updateRegionValues
        this.#container.selectAll(".region")
            .transition()
            .duration(this.#transitionDuration)
            .style("fill", d => {
                // console.log(d.properties[regionId], this.#data)
                // console.log(d.properties[regionId], this.#data[d.properties[regionId]])
                return this.getRegionColour(this.#data[d.properties[regionId]]);
            })

        let regionValues = this.#container.selectAll(".regionValue")
        regionValues
            .transition()
            .duration(this.#transitionDuration)
            .attr('opacity', this.#displayValues ? 1 : 0)

        let text = regionValues
            .selectAll('text')
            .transition()
            .duration(this.#transitionDuration)
            .tween("text", function(d) {
                var selection = d3.select(this);
                
                var oldVal = parseFloat(selection.text().replaceAll('%', '').replaceAll(that.#numberSeperator, '').replaceAll(',', '.'));
                let newVal = that.#round(newData[d.properties[regionId]])
                
                // console.log(oldVal, newVal)

                if (!isNaN(oldVal) && !isNaN(newVal)) {
                    const i = d3.interpolate(oldVal, newVal);
                    return function(t) {
                        if (newVal % 1 == 0)
                            selection.html(that.#formatNumber(Math.round(i(t)), d));
                        else
                            selection.html(that.#formatNumber(that.#round(i(t)), d));
                    };
                }
                // else if(isNaN(oldVal) && !isNaN(newVal)) {
                //     const i = d3.interpolate(0, newVal);
                //     return function(t) {
                //         if (newVal % 1 == 0)
                //             selection.text(that.#formatNumber(Math.round(i(t)), d));
                //         else
                //             selection.text(that.#formatNumber(that.#round(i(t)), d));
                //     };
                // }
                else {
                    // console.log(oldVal, newVal, newData[d.properties[regionId]])
                    // console.log(newData[d.properties[that.#regionId]], d, that.#getDisplayValue(newData, d))
                    selection
                        .attr('opacity', (isNaN(oldVal) && isNaN(newVal)) ? 1 : 0)
                        .html(that.#getDisplayValue(newData, d))
                    // selection
                    //     .transition()
                    //     .duration(that.#transitionDuration)
                    //     .attr('opacity', 1)
                }
            })
            .attr('opacity', 1)
        
        let circles = regionValues
            .selectAll("circle")
            .transition()
            .duration(this.#transitionDuration)
            .attr("r", function(d) {
                let textVal = that.#getDisplayValue(that.#data, d)
                return  that.#calculateRadius(text.node(), textVal)
            })

        //#endregion

        //#region updateCanadaValue
        if (this.#canadaBubble) {
            let canadaValue = this.#calculateCanadaValue();
            // console.log('canadaValue', canadaValue)
            //configure the display text
            let textVal;
            //configure the display text
            if (typeof canadaValue === 'string') {
                textVal = canadaValue;
            }
            else {
                textVal = this.#formatNumber(canadaValue)
            }
            // console.log('textVal', textVal)

            let canadaCircle = this.#canadaGroup.select("circle.canadaCircle")
            let canadaCircleText = this.#canadaGroup.select("text.canadaCircleText");
            canadaCircleText
                .datum(textVal)
                .transition()
                .duration(this.#transitionDuration)
                .tween("text", function(d) {
                    var selection = d3.select(this);
                    let preParse = selection.text().replaceAll('%', '').replaceAll(that.#numberSeperator, '').replaceAll("−", "-").replaceAll(',', '.')
                    // console.log("preParse", preParse)
                    var oldVal = parseFloat(preParse);
                    // console.log(oldVal, parseFloat("-9"), parseFloat("−9"))
                    let newVal = canadaValue
                    if (!isNaN(oldVal) && !isNaN(newVal)) {
                        const i = d3.interpolate(oldVal, newVal);
                        return function(t) {
                            if (newVal % 1 == 0)
                                selection.html(that.#formatNumber(Math.round(i(t))));
                            else
                                selection.html(that.#formatNumber(that.#round(i(t))));
                        };
                    }
                    else {
                        // console.log('NaN', oldVal, newVal)
                        selection.html(newVal)
                    }
                })
            let canadaRadius = this.#calculateCanadaRadius(canadaCircleText.node(), textVal)

            canadaCircle
                .transition()
                .duration(this.#transitionDuration)
                .attr("r", canadaRadius)

            //shift 'Canada' text to accomodate the radius
            this.#canadaGroup.select("text.canadaText")
                .transition()
                .duration(this.#transitionDuration)
                .attr("transform", `translate(${-(canadaRadius + 10)}, 0)`)

        }
        //#endregion

        //#region updateMarkers
        if (this.#markerData) {
            this.#renderMarkers();
            this.#renderMarkers(this.#invisGroup, true)
        }
        //#endregion
        
        //update listeners and tooltips
        if (this.#interactive) {
            this.#highlightRegion(this.#invisGroup.selectAll(".region"));
            this.#highlightRegion(regionValues);
        }
        if (this.#tooltips) {
            this.#renderTooltips(this.#invisGroup.selectAll(".region"));
            this.#renderTooltips(regionValues);
        }
        
        return this;
    }

    magic() {
        this.init()
        if (this.#hasRendered == true) {
            this.updateValues(this.#data)
        } else {
            this.render()
        }

        return this
    }
    //endregion

    //region PRIVATE
    #initSymbols() {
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
    }
    #formatNumber(num, d) {
        if (this.#numberFormat) {
            return this.#numberFormat(num, d)
        }
        return this.#defaultNumberFormat(this.#round(num)).replaceAll(',', this.#numberSeperator) + (this.#percent ? '%' : '')
    }
    #getDisplayValue(data, d) {
        if (!this.#data) {
            return "N/A"
        }
        let value = data[d.properties[this.#regionId]];

        let displayValue;

        if (value == this.#suppressedLabel && this.#suppressed)
            displayValue = value;
        else if (isNaN(value)) {
            displayValue = this.#notApplicableLabel;
        }
        else {
            displayValue = this.#formatNumber(data[d.properties[this.#regionId]], d)
        }

        if (this.#labelFormat) {
            return this.#labelFormat(displayValue, d, value)
        }
        return displayValue;
    }
    #initProjection() {
        this.#projection = d3
            .geoIdentity(function(x, y) {
                return [x, -y];
            })
            .reflectY(true)
            .scale(this.#mapScale)
            .translate([this.#xMap, this.#yMap]);
    }
    #initPath() {
        this.#path = d3.geoPath().projection(this.#projection);
    }
    #initContainer() {
        if (!this.#container) {
          this.#container = this.#wrapper.append('svg')
        }
        // console.log(this.#container)
        this.#container
            .attr('width', '100%')
            .attr("viewBox", `0 0 ${this.#width} ${this.#height}`)
            .attr("preserveAspectRatio", "xMinYMin meet")
            .attr('aria-label', this.#figureAriaLabel)
            .attr('aria-description', this.#figureAriaDescription)
            .attr('tabindex', 0)
    }
    #initPtGroup() {
        //create container for pt paths
        this.#ptGroup = this.#container.select('.ptGroup').empty() 
            ? this.#container
                .append('g')
                .attr('class', 'ptGroup')
            : this.#container.select('.ptGroup')
    }
    #initRvGroup() {
        //create container for region value annotation over the map
        this.#rvGroup = this.#container.select('.rvGroup').empty() 
            ? this.#container
                .append('g')
                .attr('class', 'rvGroup')
            : this.#container.select('.rvGroup')
    }
    #initMarkerGroup() {
        this.#markerGroup = this.#container.select('.markerGroup').empty() 
            ? this.#container
                .append('g')
                .attr('class', 'markerGroup')
            : this.#container.select('.markerGroup')
    }
    #initInvisGroup() {
        //create invisible interaction layer that will overlay the map
        this.#invisGroup = this.#container.select('.invisGroup').empty() 
            ? this.#container
                .append('g')
                .attr('class', 'invisGroup')
            : this.#container.select('.invisGroup')
    }
    #initCanadaGroup() {
        this.#canadaGroup = this.#container.select('.canadaGroup').empty() 
            ? this.#container
                .append('g')
                .attr('class', 'canadaGroup')
            : this.#container.select('.canadaGroup')
    }
    #initNumberFormat() {
        if (this.#SINotation) {
            this.#numberFormat = number => {
                // console.log(d3.formatPrefix(".2s", 1e-2)(number))

                return d3.format(`.2s`)(number).replace('G', 'B');
            }

        }
    }

    getRegionColour(value) {
        const legendValues = this.#legendValues;

        if (!isNaN(value))
            value = this.#round(value)
        // console.log(value)
        
        
        let colour;
        let found = false;
        for (let i = 0; i < legendValues.length && !found; i++) {
            if (isNaN(value)) {
                if (value == this.#suppressedLabel && legendValues[i].value == this.#suppressedText && this.#suppressed) {
                    //suppr.
                    found = true;
                    colour = legendValues[i].colour;
                }
                else if (value != this.#suppressedLabel && legendValues[i].value == this.#notApplicableText && this.#notApplicable) {
                    //n/a
                    found = true;
                    colour = legendValues[i].colour;
                }
            }
            else if (value >= legendValues[i].value) {
                found = true;
                if (this.#legendGradient) {
                    colour = this.#legendGradientScale(value)
                }
                colour = legendValues[i].colour;
            }
            else {
                if (this.#legendGradientScale) {
                    let minVal = d3.min(this.#legendGradientScale.domain())

                    if (value < minVal) {
                        // console.log(value, minVal)
                        found = true;
                        colour = this.#legendGradientScale(minVal)
                    }
                }
            }
        }
        
        if (this.#regionFillFunction) {
            colour = this.#regionFillFunction(value, colour);
        }
        
        return colour;
    }
    #round(number) {
        let multiplier = Math.pow(10, this.#decimalPlaces)
        return Math.round(number * multiplier) / multiplier
    }
    #renderMap() {
        const mapData = this.#mapData;
        const data = this.#data;
        const path = this.#path;
        const legendValues = this.#legendValues;
        const ptGroup = this.#ptGroup

        const regionId = this.#regionId

        // let fake = {}
        // let fake = "pt,region,cars,houses,pets\n";

        //create map paths for different pt's
        var regionPaths = ptGroup
            .selectAll(".region")
            .data(mapData.features)
            .enter()
            .append("g")
            .attr("class", function(d) {
                return "region";
            })
            .attr("data-id", d => d.properties[regionId])
            // .attr("data-taborder", function(d, i) {
            //     // console.log(d.properties)
            //     return d.properties.TABORDER ? d.properties.TABORDER : i
            // })
            .attr("data-pt", d => d.properties["PRNAME"])
            .attr("tabindex", d => -1)
            // .attr("focusable", "true")
            .attr("fill", (d, i) => {
                if (this.#data) {
                    return this.getRegionColour(this.#data[d.properties[regionId]]);
                }
                else {
                    return this.#defaultColour;
                }

            })
            .attr("opacity", 1)

        // console.log('fakeDataGen', fake)

        regionPaths
            .append("path")
            .attr("d", path)
            .attr('stroke', this.#borderColour)
            .attr('stroke-width', this.#borderWidth)

    }
    #highlightRegion(selection) {
        const that = this;
        const ptGroup = this.#ptGroup;
        // const borderWidth = this.#borderWidth;
        // const borderHighlightWidth = this.#borderHighlightWidth;
        const borderColour = this.#borderColour;
        const borderHighlightColour = this.#borderHighlightColour;

        const callbackClick = this.#callbackClick;
        const callbackHover = this.#callbackHover;
        const callbackFocus = this.#callbackFocus;

        if (this.#clickInteractionType) {
            selection
                .on(this.#clickInteractionType, function(e, d) {
                    let selection = d3.select(this)
                    let dataId = selection.attr('data-id')

                    if (callbackClick) {
                        callbackClick(dataId, d)
                    }
                })
        }
        if (this.#mouseoverInteractionType) {
            selection
                .on(this.#mouseoverInteractionType, function(e, d) {
                    let selection = d3.select(this)
                    let dataId = selection.attr('data-id')

                    let gs = ptGroup.select(`.region[data-id='${dataId}']`).raise()
                    gs.select('path')
                        .attr('stroke-width', that.#calculateRegionBorderWidth(that.#borderHighlightWidth))
                        .attr('stroke', borderHighlightColour)
                        // .attr('stroke', 'purple')
                        .attr('class', 'active')

                    if (callbackHover) {
                        callbackHover(dataId, gs.attr('fill'))
                    }
                })
        }
        if (this.#mouseoutInteractionType) {
            selection
                .on(this.#mouseoutInteractionType, function(e, d) {
                    let selection = d3.select(this)
                    let dataId = selection.attr('data-id')

                    ptGroup
                        .selectAll(`.region[data-id='${dataId}']`)
                        .select('path')
                        .attr('stroke-width', that.#calculateRegionBorderWidth(that.#borderWidth))
                        .attr('stroke', borderColour)
                        .attr('class', null)
                })
        }
        if (callbackFocus) {
            selection
                .on('focus.highlightRegion', function(e, d) {
                    let selection = d3.select(this)
                    let dataId = selection.attr('data-id')
                    let gs = ptGroup.select(`.region[data-id='${dataId}']`).raise()
                    
                    if (callbackFocus) {
                        callbackFocus(dataId, gs.attr('fill'))
                    }
                })
        }
    }
    #calculateMarkerRadius() {
        if (this.#currentZoomScale) {
            let scaleFraction = this.#currentZoomScale * this.#markerZoomScaler;
            let markerSize = scaleFraction >= 1 ? this.#markerRadius / scaleFraction : this.#markerRadius;
            return markerSize;
        }
        return this.#markerRadius;
    }
    #calculateMarkerSize() {
        if (this.#currentZoomScale) {
            let scaleFraction = this.#currentZoomScale * this.#markerZoomScaler;
            let markerSize = scaleFraction >= 1 ? this.#pointSize / scaleFraction : this.#pointSize;
            return markerSize;
        }
        return this.#pointSize;
    }
    #calculateRegionBorderWidth(borderWidth) {
        if (this.#currentZoomScale) {
            let scaleFraction = 1 / this.#currentZoomScale;
            let calcBorderWidth = borderWidth * scaleFraction;
            return calcBorderWidth;
        }
        return borderWidth;
    }
    #calculateOutlineWidth() {
        let baseStrokeWidth = 5;
        if (this.#currentZoomScale) {
            let scaleFraction = 1 / this.#currentZoomScale;
            let calcOutlineWidth = baseStrokeWidth * scaleFraction;
            return calcOutlineWidth;
        }
        return baseStrokeWidth;
    }
    zoomTo(selection, triggerZoomCallback = false) {
        const that = this;
        let trigger = true;
        if (this.#triggerZoomTo) {
            trigger = this.#triggerZoomTo()
        }
        
        // Convert single selection to array if needed
        const selections = [...(Array.isArray(selection) ? selection : [selection])];
        // Store the last clicked selections
        this.#lastClicked = selections.map(d => d.properties[that.#regionId]);
        
        //if trigger resolves to true, do the zoomTo logic
        if (trigger){
            
            
            // Calculate combined bounds across all selections
            let combinedBounds = selections.reduce((bounds, d) => {
                const [[x0, y0], [x1, y1]] = that.#path.bounds(d);
                return [
                    [Math.min(bounds[0][0], x0), Math.min(bounds[0][1], y0)],
                    [Math.max(bounds[1][0], x1), Math.max(bounds[1][1], y1)]
                ];
            }, [[Infinity, Infinity], [-Infinity, -Infinity]]);
            
            const [[x0, y0], [x1, y1]] = combinedBounds;
            
            that.#container.transition().duration(that.#transitionDuration).call(
                that.#zoomAction.transform,
                d3.zoomIdentity
                    .translate(that.#width / 2, that.#height / 2)
                    .scale(Math.min(that.#zoomMultiplier, 0.9 / Math.max((x1 - x0) / that.#width, (y1 - y0) / that.#height)))
                    .translate(-(x0 + x1) / 2, -(y0 + y1) / 2)
            ).on('end', () => {
                selections.forEach(d => {
                    const dataId = d.properties[that.#regionId];
                    let g = that.#invisGroup.select(`g[data-id="${dataId}"]`);
                    g.node().focus();
                });
                this.#invisGroup.selectAll('g.region').attr('tabindex', 0);
            });
            
            if (this.#callbackZoom && triggerZoomCallback) {
                const regionIds = selections.map(d => d.properties[that.#regionId]);
                that.#callbackZoom(regionIds.length == 1 ? regionIds[0] : regionIds, selections);
            }
        }
    }
    resetZoom() {
        // console.log('reset zoom')
        const that = this;
        that.#container.transition().duration(that.#transitionDuration).call(
            that.#zoomAction.transform,
            d3.zoomIdentity,
            d3.zoomTransform(that.#container.node()).invert([that.#width / 2, that.#height / 2])
        );
        this.#lastClicked = null;
        if (that.#callbackZoomReset) {
            that.#callbackZoomReset();
        }
    }
    #zoom() {
        const that = this;

        this.#container.on('click.zoomContainer', function(e) {
            // console.log('zoomContainer', e.target)
            if (e.target.nodeName === 'path') {
                let targetSelection = d3.select(e.target)
                clicked(e, targetSelection.datum())
            }
            else {
                that.resetZoom()
            }
        })
        
        // this.#canadaGroup.on('click.zoomCanada', function() {
        //     resetZoom()
        // })
        let paths = this.#invisGroup.selectAll('path')
        // .on('click.zoomPaths', clicked)

        this.#zoomAction = d3.zoom()
            // .extent([
            //     [0, 0],
            //     [this.#width, this.#height]
            // ])
            .scaleExtent([1, this.#zoomMultiplier])
            .translateExtent([
                [0, 0],
                [this.#width, this.#height]
            ])
            .on("zoom", zoomed)

        this.#container
            .call(this.#zoomAction)
            .on("wheel", function(event) { event.preventDefault(); })
            .on("dblclick.zoom", null)

        function clicked(event, d) {
            if (that.#overwriteZoomClick) {
                that.#overwriteZoomClick(d.properties[that.#regionId], d);
            } else {
                if (that.#lastClicked == d.properties[that.#regionId]) {
                    that.resetZoom();
                }
                else {                
                    that.zoomTo(d);
                }
            }            
        }

        function zoomed(e) {
            let transform = e.transform;
            that.#currentZoomScale = transform.k;
            that.#currentZoomTransform = transform;

            that.#ptGroup.attr("transform", transform);
            that.#rvGroup.attr("transform", transform);
            that.#canadaGroup.attr("transform", transform);
            that.#markerGroup.attr("transform", transform);
            if (that.#markerData) {
                // that.#markerGroup.selectAll('circle').attr('transform', transform) //funky 3d effect
                // that.#markerGroup.selectAll('circle.marker')
                    // .attr('r', that.#calculateMarkerRadius())
                that.#markerGroup.selectAll('path.marker')
                    .attr('d', d => that.#getMarkerSymbol(d)(d))

                that.#invisGroup.selectAll('path.marker')
                    .attr('d', d => that.#getMarkerSymbol(d)(d))
                    // .attr('r', that.#calculateMarkerRadius())
                    .attr('stroke-width', that.#calculateOutlineWidth())

                //CSS NEEDED FOR MARKERS OUTLINE ON FOCUS (aka tabbing through)
                // .marker:focus {
                //     outline: none;
                //     opacity: 1;
                // }

                that.#invisGroup.selectAll('circle')
            }
            that.#ptGroup.selectAll('path')
                .attr('stroke-width', function(d) {
                    if (d3.select(this).classed('active')) {
                        return that.#calculateRegionBorderWidth(that.#borderHighlightWidth)
                    }
                    else {
                        return that.#calculateRegionBorderWidth(that.#borderWidth)
                    }
                })

            // if (that.#callbackZoom) {
            //     that.#callbackZoom();
            // }
            that.#invisGroup.attr("transform", transform);
        }

    }
    #setTabbing(selection) {
        const that = this;
        const invisGroup = this.#invisGroup;
        const container = this.#container;
        const canadaGroup = this.#canadaGroup;
        
        // let tabableIds = this.#mapData.features.map(el => el.properties[this.#regionId])
        // console.log('ids', tabableIds)

        selection
            .on('keydown', function(e) {
                const isContainer = e.target.id == container.attr('id');
                const targetSelection = d3.select(e.target)
                // const currSelection = isContainer ? invisGroup : e.target


                if (e.key == 'Enter') {
                    //begin inner tabbing between regions
                    if (isContainer) {
                        let children = invisGroup.selectAll('g.region')
                        if (!children.empty()) {
                            children
                                .attr('tabindex', 0);

                            if (that.#canadaBubble) {
                                canadaGroup.attr('tabindex', 0);
                                // children
                                canadaGroup
                                    ._groups[0][0].focus(); //first child
                                if (that.#autoTabClick) {
                                    d3.select(canadaGroup._groups[0][0]).dispatch('click');
                                }
                            }
                            else {
                                children._groups[0][0].focus(); //first child
                                if (that.#autoTabClick) {
                                    d3.select(children._groups[0][0]).select('path').dispatch('click');
                                }
                            }

                        }
                    }
                    // //enter on a region
                    else if (targetSelection.attr('class') == 'region') {

                        if (!that.#autoTabClick) {
                            // console.log('enter, should be a click', targetSelection.select('path'))
                            targetSelection.dispatch('click');
                        }

                        //if it contains a marker, select it
                        if (that.#markerData) {
                            let markers = targetSelection.selectAll('.marker')
                            markers.attr('tabindex', 0)

                            markers._groups[0][0].focus();
                        }

                    }

                }
                //get out of inner indexes, reset to svg, zoom out
                else if (e.key == 'Escape' && !isContainer) {
                    invisGroup.selectAll('g.region').attr('tabindex', -1);
                    invisGroup.selectAll('.marker').attr('tabindex', -1);
                    canadaGroup.attr('tabindex', -1);
                    container._groups[0][0].focus();
                    container.dispatch('click')
                }

                //check where in dom. If leaving regions, hide indexes from order. If staying in, zoom
                else if (e.key == "Tab") {
                    let targetSelection = d3.select(e.target);
                    let isMarker = targetSelection.attr('class') == 'marker'
                    let regions = invisGroup.selectAll('g.region')
                    let allMarkers = invisGroup.selectAll('.marker')
                    let subMarkers = isMarker ?
                        d3.select(e.target.parentNode).selectAll('.marker') :
                        targetSelection.selectAll('.marker');
                    let regionArr = Array.from(regions._groups[0])
                    let markerArr = Array.from(allMarkers._groups[0])
                    let subMarkerArr = Array.from(subMarkers._groups[0])
                    if (that.#canadaBubble) {
                        regionArr.unshift(canadaGroup.node())
                    }
                    let index = regionArr.indexOf(e.target);
                    let markerIndex = markerArr.indexOf(e.target);
                    let subMarkerIndex = subMarkerArr.indexOf(e.target);

                    //if currently on a region, hide markers
                    if (index != -1) {
                        allMarkers.attr('tabindex', -1)
                    }


                    //if at end of subMarkers and you are about to leave, find the next region
                    //forwards leave
                    if (!e.shiftKey && subMarkerIndex != -1 && subMarkerIndex == subMarkerArr.length - 1) {

                        let parentIndex = regionArr.indexOf(e.target.parentNode);
                        //if next group exists, zoom to it
                        if (parentIndex + 1 < regionArr.length && that.#autoTabClick) {
                            d3.select(regionArr[parentIndex + 1]).select('path').dispatch('click')
                        }
                        //else you left the container
                        else {
                            regions.attr('tabindex', -1)
                            allMarkers.attr('tabindex', -1)
                            canadaGroup.attr('tabindex', -1)
                            container.dispatch('click')
                        }
                    }

                    //backwards leave
                    else if (e.shiftKey && subMarkerIndex == 0) {
                        let parentIndex = regionArr.indexOf(e.target.parentNode);
                    }

                    //checks for leaving the container
                    else if (
                        !e.shiftKey &&
                        (
                            (index != -1 && index == regionArr.length - 1) ||
                            (markerIndex != -1 && markerIndex == markerArr.length - 1)
                        )
                    ) {
                        regions.attr('tabindex', -1)
                        allMarkers.attr('tabindex', -1)
                        canadaGroup.attr('tabindex', -1)
                        container.dispatch('click')

                    }
                    else if (e.shiftKey && ((index != -1 && index == 0) || (markerIndex != -1 && markerIndex == 0))) {
                        regions.attr('tabindex', -1)
                        canadaGroup.attr('tabindex', -1)
                        container.dispatch('click')

                    }

                    //checks to zoom into the next tab object
                    if (!e.shiftKey && regionArr[index + 1] && index != -1) {
                        allMarkers.attr('tabindex', -1)
                        if (that.#autoTabClick) {
                            let path = d3.select(regionArr[index + 1]).select('path');
                            // path.dispatch('click')
                            
                            if (that.#zoomable){
                                e.preventDefault()
                                that.zoomTo(path.datum(), true)
                            }
                            
                        }
                    }
                    else if (e.shiftKey && regionArr[index - 1] && that.#autoTabClick) {

                        let path = d3.select(regionArr[index - 1]).select('path');
                        if (path.empty()) {
                            //if no path, either going back to the canada bubble or the container
                            if (that.#canadaBubble) {
                                d3.select(regionArr[index - 1]).dispatch('click')
                            }
                            else {
                                container.dispatch('click')
                            }
                        }
                        else {
                            //zoom in to the next path that the tab goes to
                            // path.dispatch('click')
                            if (that.#zoomable){
                                e.preventDefault()
                                that.zoomTo(path.datum(), true)
                            }
                        }
                    }
                }
            })
            .on('click.tab', function(e) {
                // console.log(e)
                const isContainer = e.target.id == container.attr('id');

                if (isContainer) {
                    invisGroup.selectAll('g.region').attr('tabindex', -1);
                    canadaGroup.attr('tabindex', -1)
                }
                else {
                    invisGroup.selectAll('g.region').attr('tabindex', 0);
                    if (that.#canadaBubble) {
                        canadaGroup.attr('tabindex', 0)
                    }
                }
            })
            .on('focusout', function(e) {

                let regions = invisGroup.selectAll('g.region')
                let regionArr = Array.from(regions._groups[0])
                let allMarkers = invisGroup.selectAll('.marker')
                let markerArr = Array.from(allMarkers._groups[0])
                if (that.#canadaBubble) {
                    regionArr.unshift(canadaGroup.node())
                }

                if (!regionArr.includes(e.relatedTarget) && !markerArr.includes(e.relatedTarget)) {
                    invisGroup.selectAll('g.region').attr('tabindex', -1)
                    canadaGroup.attr('tabindex', -1)
                }
            })
    }
    #renderTooltips(selection) {
        const regionId = this.#regionId;
        const regionName = this.#regionName;
        const data = this.#data;

        // console.log('tooltipSelection', selection)
        
        const getToolTipPos = (pageX, pageY, tooltipWidth) => {
          const tooCloseToRight = (pageX + 100 + tooltipWidth) > window.innerWidth
          const leftPos = tooCloseToRight ? (pageX - 10 - tooltipWidth) : (pageX + 10)
          return {
            left: `${leftPos}px`,
            top: `${pageY - 10}px`
          }
        }
        
        const tooltip = this.#wrapper.select(".tooltip").empty() ?
            this.#wrapper
            .append('div')
            .attr('class', 'tooltip')
            .attr('opacity', 0) :
            this.#wrapper.select(".tooltip")
        selection
            .on('mouseenter', (e, d) => {
                let html;
                // console.log(e, d, regionId, this.#data)

                let myRegionId;
                // if (typeof d === 'object') {
                myRegionId = this.#data[d.properties[regionId]];
                // } else {
                //     myRegionId = d;
                // }

                let colour = this.#data ? this.getRegionColour(myRegionId) : this.#defaultColour;
                if (this.#tooltipFunction) {
                    html = this.#tooltipFunction(d, colour);
                }
                else {

                    let spanAttr = `style="border-left:5px solid ${colour}; padding-left:3px; display:block"`;
                    html = `<span ${spanAttr}>` + d.properties[regionName] + '<br />';


                    html += `` + this.#getDisplayValue(this.#data, d);
                    html += '</span>';
                }


                tooltip.html(html)
                    .style('opacity', 1)
                    .style("display", "block")
            })
            .on('mouseleave', function(e, d) {
                tooltip
                    .style('opacity', 0)
                    .style("display", "none")
            })
            .on('mousemove', function(e, d) {
                const tooltipEl = tooltip.node()
                  const tooltipWidth = tooltipEl.offsetWidth
                  const { left, top } = getToolTipPos(e.clientX, e.clientY, tooltipWidth)
                
                tooltip
                    // .style("transform", `translateX(25px)`)
                    // .style("left", `${(e.clientX)}px`)
                    // .style("top", `${(e.clientY)}px`)
                    .style("left", left)
                    .style("top", top)
            })
        window.addEventListener('touchstart', function(e, d) {
                tooltip
                    .style('opacity', 0)
                    .style("display", "none")
            })
    }
    #renderInvisMap() {
        const that = this;
        const mapData = this.#mapData;
        const path = this.#path;
        const invisGroup = this.#invisGroup;
        const ptGroup = this.#ptGroup;
        const borderWidth = this.#borderWidth;
        const borderColour = this.#borderColour;
        const regionId = this.#regionId;
        const regionName = this.#regionName;
        // console.log('InvisMapData', mapData)

        var invisPaths = invisGroup
            .selectAll(".region")
            .data(mapData.features)
            .enter()
            .append("g")
            .attr("class", function(d) {
                return "region";
            })
            .attr("data-id", d => d.properties[regionId])
            .attr("data-taborder", function(d, i) {
                // console.log(d.properties)
                return d.properties.TABORDER ? d.properties.TABORDER : i
            })
            .attr("data-pt", d => d.properties["PRNAME"])
            .attr("tabindex", d => -1)
            .attr("focusable", "true")
            .attr("aria-label", d => `${d.properties[regionName]}: ${this.#getDisplayValue(this.#data, d)}`)

        if (this.#interactive) {
            this.#highlightRegion(invisPaths);
        }
        if (this.#tooltips) {
            this.#renderTooltips(invisPaths);
        }

        invisPaths.sort((a, b) => {
            return (+a.properties.TABORDER) - (+b.properties.TABORDER)
        })

        invisPaths
            .append("path")
            .attr("d", path)
            .attr('stroke', this.#borderColour)
            .attr('stroke-width', this.#borderWidth)
            .attr('opacity', 0)
    }
    #renderRegionValues() {
        let that = this;
        const mapScale = this.#mapScale;
        const xMap = this.#xMap;
        const yMap = this.#yMap;
        const data = this.#data;
        const mapData = this.#mapData;
        const regionId = this.#regionId;

        // let pt = topojson.feature(mapData, mapData.objects.Can_PR2016);

        const offsetNB = this.#offsetNB;
        const offsetNS = this.#offsetNS;
        const offsetPEI = this.#offsetPEI;

        let regionValues = this.#rvGroup
            .selectAll(".regionValue")
            .data(mapData.features)
            .enter()
            .append("g")
            .attr("class", 'regionValue')
            .attr("data-id", d => d.properties[regionId])
            .attr("data-pt", d => d.properties["PRNAME"])
            .attr("tabindex", d => -1)
            .attr('transform', function(d, i) {
                // get the largest sub-polygon's coordinates
                try {
                    let coord = d.geometry.coordinates;

                    if (d.geometry.type == 'MultiPolygon') {
                        const u = d3.scan(coord.map(function(p) {
                            return -d3.polygonArea(p[0]);
                        }));
                        if (u == undefined) {
                            coord = [coord];
                        }
                        else {
                            coord = coord[u];
                        }
                    }
                    const n = polylabel(coord, 0.01)
                    // if (d.properties[regionId] == 10) {
                    //     d3.select(this.parentNode.parentNode).raise();
                    // }
                    return "translate(" + ((n[0] * (mapScale)) + xMap) + "," + (+n[1] * (-1 * mapScale) + yMap) + ")";
                }catch (e) {
                    console.error(e)
                    console.warn(d)
                    return "translate(0,0)";
                }
            })
            .attr('opacity', this.#displayValues ? 1 : 0)
            .attr('display', this.#displayValues ? 'auto' : "none")


        if (this.#interactive) {
            this.#highlightRegion(regionValues);
        }
        if (this.#tooltips) {
            this.#renderTooltips(regionValues);
        }

        

        let text = regionValues
            .append("text")
            .attr('class', "regionValuesText")
            .attr('opacity', 1)
            // .attr("stroke", "white")
            .attr("fill", "white")
            .attr("font-size", `${this.#fontSize}px`)
            .attr('alignment-baseline', 'middle')
            .attr('dominant-baseline', 'middle')
            .attr('text-anchor', 'middle')
            .style('user-select', 'none')
            .text((d) => {
                return this.#getDisplayValue(this.#data, d);
            })
        
        let circles = regionValues
            .append("circle")
            .attr("class", "regionValuesCircle")
            .attr("r", function(d) {
                let textVal = that.#getDisplayValue(that.#data, d)
                return  that.#calculateRadius(text.node(), textVal)
            })
            .attr("fill", "rgb(54, 54, 54)")
            .attr("stroke", "none")
        
        text.raise()


        //Tweak positioning and size of text for regions whos circles cannot fit inside. EX: PEI, NB, NS
        regionValues.each(function(d) {
            let selection = d3.select(this);
            const currentTransform = selection.attr('transform')
            const transformVals = currentTransform.substring(currentTransform.indexOf("(") + 1, currentTransform.indexOf(")")).split(/[\s,]+/);

            function applyOffset(offsetInput) {
                selection.attr("transform", "translate(" + ((+transformVals[0]) + (+offsetInput[0])) + "," + ((+transformVals[1]) + (+offsetInput[1])) + ")");

                selection.insert("line", "circle")
                    .attr("class", "regionDeathsLine")
                    .attr("x1", 0)
                    .attr("y1", 0)
                    .attr("x2", -offsetInput[0])
                    .attr("y2", -offsetInput[1])
                    .attr("stroke-width", 2)
                    .attr("stroke", "rgb(54, 54, 54)")
            }

            if (d.properties[regionId] == 13) {
                applyOffset(offsetNB) //Shift the value circle for New Brunswick
            }
            else if (d.properties[regionId] == 12) {
                applyOffset(offsetNS) //Nova Scotia
            }
            else if (d.properties[regionId] == 11) {
                applyOffset(offsetPEI) //Prince Edward Island
            }
        });
    }
    #getMarkerColour(d) {
        if (this.#markerColourFunction) {
            return this.#markerColourFunction(d);
        }
        return this.#markerColour;
    }
    #getMarkerSymbol(d) {
        let symbolSize = this.#calculateMarkerSize()
        if (this.#markerSymbolFunction) {
            let symbol_txt = this.#markerSymbolFunction(d);
            let symbol = this.#pointSymbolMap[symbol_txt.toLowerCase()]
            if (symbol == undefined){
                console.warn(`Symbol is defaulting, markerSymbolFunction expects one of the following returned: "circle", "square", "diamond", "triangle"\nYou passed in: "${symbol_txt}"`)
            }
            else {
                symbol.size(symbolSize)
                return symbol;
            }
        }
        this.#pointSymbolDefault.size(symbolSize)
        return this.#pointSymbolDefault;
    }
    #renderMarkers(markerGroup = this.#markerGroup, invis = false) {
        const that = this;
        // let myGroup = !invis ? markerGroup : markerGroup.selectAll('g.region');
        let myGroup = markerGroup
        myGroup
            .selectAll('circle.marker')
            // .data(d => !invis ?
            //     this.#markerData :
            //     this.#markerData.filter(md => md.properties[this.#markerRegionId] == d.properties[this.#regionId])
            // )
            .data(this.#markerData)
            .join(
                enter => {
                    enter
                        // .append('circle')
                        // .attr("cx", (d) => {
                        //     // if (this.#markerProjection)
                        //     //     return this.#markerProjection([d.coordinates[0], d.coordinates[1]])[0];
                        //     return this.#projection([d.coordinates[0], d.coordinates[1]])[0]; // Put coordinates from the circle here
                        // })
                        // .attr("cy", (d) => {
                        //     // if (this.#markerProjection)
                        //     //     return this.#markerProjection([d.coordinates[0], d.coordinates[1]])[1];
                        //     return this.#projection([d.coordinates[0], d.coordinates[1]])[1]; // And here
                        // })
                        // .attr('r', (d) => {
                        //     return this.#calculateMarkerRadius()
                        //     // return Math.ceil(Math.random() * 20)
                        // })
                        .append('path')
                        .attr('d', d => this.#getMarkerSymbol(d)(d))
                        .attr("transform", d => {
                            return `translate(${this.#projection([d.coordinates[0], d.coordinates[1]])[0]}, ${this.#projection([d.coordinates[0], d.coordinates[1]])[1]})`
                        })
                        
                        
                        .attr('tabindex', -1)
                        .attr('fill', d => invis ? 'none' : this.#getMarkerColour(d))
                        .attr('stroke', invis ? 'black' : 'none')
                        .attr('stroke-width', invis ? 2 : 0)
                        .attr('class', 'marker')
                        .attr('opacity', 0)
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', invis ? 0 : this.#markerOpacity)
                },
                update => {
                    update
                        .transition()
                        .duration(this.#transitionDuration / 2)
                        .attr('opacity', 0)
                        .on('end', function(d, i) {
                            d3.select(this)
                                // .attr("cx", (d) => {
                                //     return that.#projection([d.coordinates[0], d.coordinates[1]])[0]; // Put coordinates from the circle here
                                // })
                                // .attr("cy", (d) => {
                                //     return that.#projection([d.coordinates[0], d.coordinates[1]])[1]; // And here
                                // })
                                .attr('d', d => this.#getMarkerSymbol(d)(d))
                                .attr("transform", d => {
                                    return `translate(${this.#projection([d.coordinates[0], d.coordinates[1]])[0]}, ${this.#projection([d.coordinates[0], d.coordinates[1]])[1]})`
                                })
                                
                                .transition()
                                .duration(that.#transitionDuration / 2)
                                // .attr('r', (d) => {
                                //     return that.#calculateMarkerRadius()
                                // })
                                .attr('opacity', invis ? 0 : that.#markerOpacity)
                        })

                },
                exit => {
                    exit.transition().duration(this.#transitionDuration / 2).attr('opacity', 0).remove()
                }
            )
    }
    #calculateCanadaValue() {
        let canadaValue = this.#canadaValue ?? 0;

        //calculate the canada value by default if one is not provided
        if (!this.#canadaValue) {
            let count = 0;
            for (let regionValue in this.#data) {
                let val = +this.#data[regionValue]
                if (!isNaN(val)) {
                    canadaValue += val;
                    count++;
                }
            }

            if (this.#percent && count !== 0) {
                canadaValue /= count
            }
        }
        else {

        }
        return canadaValue;
    }
    #calculateCanadaRadius(node, value) {
        if (this.#canadaRadius) {
            return this.#canadaRadius;
        }
        
        // console.log(node,value)
        // let canadaTextFont = parseFloat(window.getComputedStyle(element.node(), null)["fontSize"])
        // let padding = this.#SINotation ? 5 : 0
        // let newRadius = this.#calculateRadius(value.toString().length, canadaTextFont) + padding
        return this.#calculateRadius(node, value)
    }
    #renderCanadaBubble() {
        let canadaGroupContainer = this.#canadaGroup.append('g')
            .attr("transform", `translate(${this.#canadaPosition[0]},${this.#canadaPosition[1]})`);

        let canadaValue = this.#calculateCanadaValue();

        let textVal;
        //configure the display text
        if (typeof canadaValue === 'string') {
            textVal = canadaValue;
        }
        else {
            textVal = this.#formatNumber(canadaValue)
        }
        // console.log('canadaTextVal', textVal)

        // let canadaBackground = canadaGroupContainer.append('rect')
        //canadaCircle renders first to get the proper overlap. attributes come later so that we can modify the radius to accomodate the fully rendered text in the circle
        let canadaCircle = canadaGroupContainer.append("circle")
        let canadaCircleText = canadaGroupContainer.append("text")
            .datum(textVal)
            .attr('class', "canadaCircleText")
            .attr("fill", "white")
            // .attr("stroke", "white")
            .attr('alignment-baseline', 'middle')
            .attr('dominant-baseline', 'middle')
            .attr('text-anchor', 'middle')
            .text(textVal)
        let canadaRadius = this.#calculateCanadaRadius(canadaCircleText.node(), textVal)

        canadaCircle
            .attr("class", "canadaCircle")
            .attr("r", canadaRadius)
            .attr("fill", "rgb(54, 54, 54)")
            .attr("stroke", "none")

        //shift 'Canada' text to accomodate the radius
        canadaGroupContainer.append("text")
            .attr("class", "canadaText")
            .attr("transform", `translate(${-(canadaRadius + 10)}, 0)`)
            .attr('text-anchor', 'end')
            .attr('alignment-baseline', 'middle')
            .attr('dominant-baseline', 'middle')
            .text(this.#canadaText) //Canada

        // let bounding = canadaGroupContainer.node().getBBox();
        // let rectPadding = 5
        // canadaBackground
        //     .attr('opacity', 0.8)
        //     .attr('fill', 'white')
        //     .attr('rx', 10)
        //     .attr('ry', 10)
        //     .attr('x', bounding.x - rectPadding)
        //     .attr('y', -bounding.height / 2 - rectPadding)
        //     .attr('width', bounding.width + rectPadding * 2)
        //     .attr('height', bounding.height + rectPadding * 2)
    }
    #stripHtmlTags(htmlString) {
      const temporaryDiv = document.createElement("div");
      temporaryDiv.innerHTML = htmlString;
      // Use textContent (standard) or innerText (older IE compatibility)
      let text = temporaryDiv.textContent || temporaryDiv.innerText || "";
      temporaryDiv.remove()
      return text;
    }
    #calculateRadius(node, value) {
        // if (textLength == 1)
        //     return textLength * (textSize / 1.5)
        // else if (textLength == 2)
        //     return textLength * (textSize / 2.5)
        // else
        //     return textLength * (textSize / 3)
        let fullFont = this.#getFullFont(node);
        // console.log('fullFont', fullFont)
        
        value = this.#stripHtmlTags(value);
        // console.log(value)
        let dimensions = this.#calculateTextDimensions(value, fullFont)
        let newRadius = dimensions.width/2 + 8//half the text size, plus a padding
        // console.log(node)
        // console.log(d3.select(node).text(), newRadius)
        // return newRadius < this.#minRadius ? this.#minRadius : newRadius;
        return Math.min(Math.max(newRadius, this.#minRadius), this.#maxRadius);
    }
    #calculateLegendIntervals() {
        // Determining legend breaks from data. Use decimalPlaces so narrow
        // ranges (e.g. rates ~1.8–3.3) do not collapse to duplicate bins like
        // "3.0 and higher" / "3.0" from integer Math.ceil.
        let maxVal = 0;
        let minVal = 0;
        for (let i in this.#data) {
            let value = this.#data[i];
            value = isNaN(value) ? value : +value;
            if (typeof value !== "number" || Number.isNaN(value)) continue;
            if (maxVal < value) maxVal = value;
            if (minVal > value) minVal = value;
        }

        const step = Math.pow(10, -this.#decimalPlaces);
        const mult = Math.pow(10, this.#decimalPlaces);
        const ceilDec = (x) => Math.ceil(x * mult - 1e-9) / mult;

        let topInterval = ceilDec(maxVal * 0.75);
        if (topInterval <= 0 && maxVal > 0) topInterval = ceilDec(maxVal);

        const legendIntervals = [topInterval];
        for (const frac of [0.75, 0.5, 0.25]) {
            let next = ceilDec(topInterval * frac);
            const prev = legendIntervals[legendIntervals.length - 1];
            // Keep breaks strictly decreasing by at least one display step.
            if (next >= prev) next = this.#round(prev - step);
            legendIntervals.push(next);
        }
        legendIntervals.push(minVal);

        this.#legendIntervals = legendIntervals;
    }
    #setLegendValues() {
        const legendIntervals = this.#legendIntervals;
        const colourSeries = this.#colourSeries;

        let count = 0;
        this.#legendValues = []
        this.#legendIntervals.map((el, i) => {
            this.#legendValues.push({ "value": legendIntervals[i], "colour": colourSeries[i] })
            count++;
        })

        if (this.#notApplicable) {
            this.#legendValues.push({ "value": this.#notApplicableText, "colour": colourSeries[count++] })
        }
        if (this.#suppressed) {
            this.#legendValues.push({ "value": this.#suppressedText, "colour": colourSeries[count] }, )
        }

        // console.log(this.#legendValues)
    }
    #renderLegend() {
        let language = d3.select('html').attr('lang');

        const colourSeries = this.#colourSeries;
        if (!this.#legendIntervals || this.#recalculateLegendIntervals) {
            this.#calculateLegendIntervals();
        }
        this.#setLegendValues();

        const that = this;

        this.#legendValues;

        const rectWidth = this.#legendRectangleWidth;
        const rectReduction = this.#legendRectangleWidthReduction;
        const rectHeight = this.#legendRectangleHeight;
        const legendSpacing = this.#legendSpacing;
        const legendPosition = this.#legendPosition;
        const titleHeight = this.#legendTitleHeight;
        const titleWidth = this.#legendTitleWidth;
        const titleX = this.#legendTitleX;
        const titleY = this.#legendTitleY;
        const title = this.#legendTitle;
        const notApplicableText = this.#notApplicableText;
        const suppressedText = this.#suppressedText;

        let joiningWord;
        let moreWord = this.#legendMoreText;

        if (language == "fr") {
            joiningWord = 'à';
            // moreWord = ' et plus';
        }
        else {
            joiningWord = 'to'
            // moreWord = ' and higher'
        }

        function wrap(text, width) {
            text.each(function() {
                var text = d3.select(this),
                    words = text.text().split(that.#splitPattern).reverse(),
                    word,
                    line = [],
                    alignmentBaseline = text.attr('alignment-baseline'),
                    lineNumber = 0,
                    lineHeight = 1.1, // ems
                    x = text.attr("x"),
                    y = text.attr("y"),
                    dy = 0, //parseFloat(text.attr("dy")),
                    tspan = text
                    .text(null)
                    .append("tspan")
                    .attr("x", x)
                    .attr("y", y)
                    .attr('alignment-baseline', alignmentBaseline)
                    .attr("dy", dy + "em");
                while ((word = words.pop())) {
                    line.push(word);
                    tspan.text(line.join(""));
                    if (tspan.node().getComputedTextLength() > width) {
                        line.pop();
                        tspan.text(line.join(""));
                        line = [word];
                        tspan = text
                            .append("tspan")
                            .attr("x", x)
                            .attr("y", y)
                            .attr('alignment-baseline', alignmentBaseline)
                            .attr("dy", ++lineNumber * lineHeight + dy + "em")
                            .text(word);
                    }
                }
            });
        }

        //legend for interactive map, check if it already exists for update
        let legend = this.#container.select('g.legend');
        if (legend.empty()) {
            legend = this.#container
                .append("g")
                .attr("class", "legend")
                .attr("transform", `translate(${legendPosition[0]}, ${legendPosition[1]})`)
        }
        this.#legendGroup = legend;

        //background rectangle of legend, check if it exists, remove if it does. add background and lower so its behind always
        let legendBackground = legend.select('rect.background')
        if (!legendBackground.empty()) {
            legendBackground.remove();
        }
        legendBackground = legend.append('rect')
            .attr('class', 'background')
            .lower();

        //legend-title, check if it exists. update text if it does
        let legendTitle = legend.select("text.legend-title")
        if (legendTitle.empty()) {
            legendTitle = legend.append("text")
                .attr("class", "legend-title")
                .attr("y", titleY)
                .attr("x", titleX)
                .attr("alignment-baseline", 'hanging')
                .text(title ? title : "")

            wrap(legendTitle, titleWidth)
        }
        else {
            legendTitle
                .attr("y", titleY)
                .attr("x", titleX)
                .attr("alignment-baseline", 'hanging')
                .text(title ? title : "")

            wrap(legendTitle, titleWidth)
        }



        //create legend gradient piece for each part of legendValues
        if (this.#legendGradient) {
            legend.selectAll('.legend-group').remove()
            let legendGroup = legend.append("g")
                .attr("class", "legend-group")
                .attr("transform", "translate(0, " + (titleHeight + legendSpacing[1]) + ")")
            let gradientLegendValues = [...this.#legendValues]
            if (this.#notApplicable) {
                gradientLegendValues.pop();
            }
            if (this.#suppressed) {
                gradientLegendValues.pop();
            }

            let extent = d3.extent(gradientLegendValues, d => d.value);
            let dataValues = [];
            for (let i in this.#data) {
                if (!isNaN(this.#data[i]))
                    dataValues.push(this.#data[i]);
            }
            // let dataMax = d3.max(dataValues);
            // extent[1] = extent[1] > dataMax ? extent[1] : dataMax;

            // console.log(extent)

            //A color scale
            this.#legendGradientScale = d3.scaleLinear()
                .domain(this.#legendIntervals.reverse())
                .range(gradientLegendValues.map(el => el.colour).reverse())

            let defs = legendGroup.append("defs");
            let linearGradient = defs.append("linearGradient").attr("id", `${this.#container.attr('id')}-urlGradient`);

            // horizontal gradient
            linearGradient
                .attr("x1", "0%")
                .attr("y1", "0%")
                .attr("x2", "100%")
                .attr("y2", "0%");

            linearGradient.selectAll("stop")
                .data(gradientLegendValues)
                .enter().append("stop")
                .attr("offset", (d, i) => {
                    // return ((d.value - extent[1]) / (extent[0] - extent[1]) * 100) + "%"
                    return 100 * (i / (gradientLegendValues.length - 1)) + "%"
                })
                .attr("stop-color", (d, i) => gradientLegendValues[gradientLegendValues.length - 1 - i].colour);

            legendGroup.append("rect")
                .attr("width", rectWidth)
                .attr("height", rectHeight)
                .attr('stroke', 'black')
                .attr("fill", `url(#${this.#container.attr('id')}-urlGradient)`);

            legendGroup.selectAll('text.legendLabel')
                .data(extent)
                .enter().append('text').attr('class', 'legendLabel')
                .attr('text-anchor', (d, i) => i == 0 ? 'start' : 'end')
                .attr('alignment-baseline', 'hanging')
                .attr('x', (d, i) => i == 0 ? 0 : rectWidth)
                .attr('y', (d, i) => rectHeight + 3)
                .text(d => {
                    return this.#formatNumber(d);
                })
        }
        //legend with buckets
        else {
            legend.selectAll('g.legend-group')
                .data(this.#legendValues)
                .join(
                    enter => {
                        let legendGroup = enter.append("g")
                            .attr("class", "legend-group ")
                            .attr("transform", (d, i) => "translate(0, " + (titleHeight + legendSpacing[1] * i) + ")")

                        legendGroup.append('text')
                            .attr("text-anchor", "end")
                            .text((d, i) => {
                                let str = ""
                                let value = this.#round(d.value)
                                if (this.#customLegendTextSeries && this.#customLegendTextSeries[i]) {
                                    str = this.#customLegendTextSeries[i];
                                }
                                else if (i === 0) {
                                    str = this.#formatNumber(value) + `${moreWord}`;
                                }
                                else if (d.value === notApplicableText || d.value === suppressedText) {
                                    str = d.value
                                }
                                else {
                                    let v1 = this.#round(this.#legendValues[i-1].value);
                                    let v2 = Math.pow(10, -this.#decimalPlaces);
                                    let calcValue = this.#round(v1 - v2);
                                    if (calcValue <= value){
                                        str = this.#formatNumber(value);
                                    } else {
                                        str = `${this.#formatNumber(value)} ${joiningWord} ${this.#formatNumber(calcValue)}`;
                                    }
                                }
                                return str;
                            });

                        legendGroup.append("rect")
                            .attr("width", (d, i) => rectWidth - rectReduction * i)
                            .attr("height", rectHeight)
                            .attr("fill", (d, i) => d.colour)
                            .attr("stroke", "gray")
                            .attr("x", legendSpacing[0])
                            .attr("y", -rectHeight)
                    },
                    update => {
                        update
                            .transition()
                            .duration(this.#transitionDuration)
                            .attr("transform", (d, i) => "translate(0, " + (titleHeight + legendSpacing[1] * i) + ")")

                        update.select('text')
                            .attr("text-anchor", "end")
                            .text((d, i) => {
                                let str = ""
                                let value = this.#round(d.value)
                                if (this.#customLegendTextSeries && this.#customLegendTextSeries[i]) {
                                    str = this.#customLegendTextSeries[i];
                                }
                                else if (i === 0) {
                                    str = this.#formatNumber(value) + `${moreWord}`;
                                }
                                else if (d.value === notApplicableText || d.value === suppressedText) {
                                    str = d.value
                                }
                                else {
                                    let v1 = this.#round(this.#legendValues[i-1].value);
                                    let v2 = Math.pow(10, -this.#decimalPlaces);
                                    let calcValue = this.#round(v1 - v2);
                                    if (calcValue <= value){
                                        str = this.#formatNumber(value);
                                    } else {
                                        str = `${this.#formatNumber(value)} ${joiningWord} ${this.#formatNumber(calcValue)}`;
                                    }
                                }
                                return str;
                            });

                        update.select("rect")
                            .transition()
                            .duration(this.#transitionDuration)
                            .attr("width", (d, i) => rectWidth - rectReduction * i)
                            .attr("height", rectHeight)
                            .attr("fill", (d, i) => d.colour)
                            .attr("stroke", "gray")
                            .attr("x", legendSpacing[0])
                            .attr("y", -rectHeight)

                    },
                    exit => {
                        exit.remove()
                    }
                )
        }

        //change background rect position and size to fit text/rect/title
        let bounding = legend.node().getBBox();
        let rectPadding = 10
        legendBackground
            .attr('opacity', 0.8)
            .attr('fill', 'white')
            .attr('rx', 10)
            .attr('ry', 10)
            .attr('x', bounding.x - rectPadding)
            .attr('y', bounding.y - rectPadding)
            .attr('width', bounding.width + rectPadding * 2)
            .attr('height', bounding.height + rectPadding * 2)
    }

    #getCssProperty(element, property) {
        return window.getComputedStyle(element, null).getPropertyValue(property);
    }
    #getFullFont(element) {
        let fontWeight = this.#getCssProperty(element, 'font-weight') || 'normal';
        let fontSize = this.#getCssProperty(element, 'font-size') || '16px';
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
    //endregion
}
