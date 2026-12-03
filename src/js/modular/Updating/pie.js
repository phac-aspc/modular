export class PieChart {
    #data;
    #pieData;
    #cKey;
    #cValues;
    #nKey;

    #selectedCategories;
    #categories;
    #categoryLookup = {};
    #categoryReverseLookup = {};


    #wrapper;
    #container;
    #pieGroup;
    #invisPieGroup;

    #htmlLegend;

    #table;
    #tableCaption;
    #tableSummary = d3.select('html').attr('lang') == "fr" ? "Texte descriptif" : "Text description";
    #tableHeaderFunction;
    #tableCellFunction;
    #figureAriaLabel = d3.select('html').attr('lang') == "fr" ? "Diagramme circulaire" : "Pie chart";
    #figureAriaDescription = d3.select('html').attr('lang') == "fr" ?
        "Contient une diagramme circulaire. Appuyez sur la touche « Retour » pour parcourir les groupes. Pour quitter le graphique, parcourez tous les groupes ou appuyez sur la touche « Échap »." :
        'Contains a pie chart. Press the "Return" key to tab through the pie groups. To exit the graph, either tab through all the groups or press the "Escape" key.';

    #isFrench = d3.select('html').attr('lang') == "fr";

    //add labels, add legend, add interaction, in that order

    #width = 720;
    #height = 480;
    #margins = { l: 100, r: 60, t: 60, b: 100 };
    #graphPosition;

    #minLabelDistance = 15;

    //pie values
    #pie;
    #radius = Math.min(this.#width, this.#height) / 2 * 0.9;
    #inner;
    #innerRadius = 0.4;
    #outer;
    #outerRadius = 0.8;
    #arc;
    #outerArc;

    #legendGroup;
    #legendRadius = 8;
    #legendTextOffset = 15;
    #legendCircleSpacing = 28;
    #legendSpacingFromGraph = 20;
    #legendOrientation = 'v';
    #legendPosition;
    #displayLegend = true;

    #decimalPlaces = 0;
    #decimalType = "round";


    #colourSeries = ["#4e79a7", "#f28e2c", "#e15759", "#76b7b2", "#37A86F", "#edc949", "#af7aa1", "#ff9da7", "#9c755f", "#bab0ab"];
    #colourScale;

    #graphTitle;

    #transitionDuration = 1000;

    #hasRendered = false;

    #captionAbove = false;
    #isDataTable = true;
    #tooltips = false;

    #interactive = false;
    #hoverFade = false;

    #htmlLegendHideSingle = false;
    #nudge = false;

    #nudgePadding = 0;
    
    //formatters
    #tooltipFunction;
    #labelFormat;
    #hideSmallLabels = false;

    //#region =============== CHAINING METHODS (get/set) ================= 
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
                        Object.keys(v).length <= 1) {

                        validElements = false;
                        break;
                    }
                }
            }

            // Set field
            if (nonEmptyArray && validElements) {
                this.#data = inputData;
                return this;
            }
            else {
                console.error('Data must be an array of object(s) with at least 2 fields');
            }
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
    transitionDuration(input) {
        if (arguments.length === 0) {
            return this.#transitionDuration;
        }
        else {
            const validNum = (typeof input === "number") &&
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
            const validNum = (typeof inputWidth === "number") &&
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
            const validNum = (typeof inputHeight === "number") &&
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
    radius(input) {
        /*
        Parameters 
        ----------------
        inputHeight (type: number)
          - A non-negative number for the height of the bar graph. 
        */

        if (arguments.length === 0) {
            return this.#radius;
        }
        else {
            const validNum = (typeof input === "number") &&
                (input >= 0);

            if (validNum) {
                this.#radius = input;
                return this;
            }
            else {
                console.error('radius must be a non-negative number');
            }
        }
    }
    innerRadius(input) {
        if (arguments.length === 0) {
            return this.#innerRadius;
        }
        else {
            const validNum = (typeof input === "number") &&
                (input >= 0);

            if (validNum) {
                this.#innerRadius = input;
                return this;
            }
            else {
                console.error('innerRadius must be a non-negative number');
            }
        }
    }
    outerRadius(input) {
        if (arguments.length === 0) {
            return this.#outerRadius;
        }
        else {
            const validNum = (typeof input === "number") &&
                (input >= 0);

            if (validNum) {
                this.#outerRadius = input;
                return this;
            }
            else {
                console.error('outerRadius must be a non-negative number');
            }
        }
    }
    graphPosition(input) {
        /*
        Parameters 
        ----------------
        input (type: array)
          - [x, y] position of legend
        */
        if (arguments.length === 0) {
            return this.#graphPosition;
        }
        else {
            this.#graphPosition = input;
            return this;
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
                if (typeof n !== "number") {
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
    legendGroup(input) {
        if (arguments.length === 0) {
            return this.#legendGroup;
        }
        else {
            this.#legendGroup = input;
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
            const validString = input === undefined || ((typeof input == typeof 'abc') && input);

            if (validString) {
                this.#figureAriaDescription = input
                return this;
            }
            else {
                console.error('figureAriaDescription must be a non-empty string');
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

    tooltipFunction(input) {
        if (arguments.length === 0) {
            return this.#tooltipFunction;
        }
        else {
            this.#tooltipFunction = input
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

    labelFormat(input) {
        if (arguments.length === 0) {
            return this.#labelFormat;
        }
        else {
            this.#labelFormat = input;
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

    hideSmallLabels(inputToggle) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph hide labels for small pie slices.
        */

        if (arguments.length === 0) {
            return this.#hideSmallLabels;
        }
        else {
            const validBool = (typeof inputToggle == typeof true);

            if (validBool) {
                this.#hideSmallLabels = inputToggle;
                return this;
            }
            else {
                console.error('hideSmallLabels must be a boolean');
            }
        }
    }
    nudge(inputToggle) {
        /*
        Parameters 
        ----------------
        inputToggle (type: bool)
          - True to make the graph nudge the labels around to avoid overlaps.
        */

        if (arguments.length === 0) {
            return this.#nudge;
        }
        else {
            const validBool = (typeof inputToggle == typeof true);

            if (validBool) {
                this.#nudge = inputToggle;
                return this;
            }
            else {
                console.error('nudge must be a boolean');
            }
        }
    }
    
    nudgePadding(input) {
        if (arguments.length === 0) {
            return this.#nudgePadding;
        }
        else {
            this.#nudgePadding = input;
            return this;
        }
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

        let x;
        let y;

        if (this.#graphPosition) {
            x = this.#graphPosition[0];
            y = this.#graphPosition[1];
        }
        else {
            x = this.#width / 2;
            y = this.#height / 2;
        }

        this.#pieGroup = this.#pieGroup ?? this.#container.append('g')
            .attr('class', 'pie-group')
            .attr("transform", `translate(${x}, ${y})`);

        this.#invisPieGroup = this.#invisPieGroup ?? this.#container.append('g')
            .attr('class', 'invis-pie-group')
            .attr("transform", `translate(${x}, ${y})`);
    }
    initCValues() {
        this.#cValues = this.#data.map(el => el[this.#cKey])
    }
    initColourScale() {
        /*
        Initializes a scaleOrdinal for the colours of the bars.
        */
        this.#colourScale = d3
            .scaleOrdinal()
            .domain(this.#cValues)
            .range(this.#colourSeries)
    }
    initCategories() {
        let categories = [];
        this.#data.map(el => {
            let cat = el[this.#cKey];
            if (!categories.includes(cat)) {
                categories.push(cat)
            }
        })
        this.#categoryLookup = {};
        this.#categoryReverseLookup = {};

        categories.map((el, i) => {
            this.#categoryLookup[el] = "val" + i;
            this.#categoryReverseLookup["val" + i] = el;
        })
        this.#categories = categories;
    }
    initPie() {
        this.#pie = d3.pie()
            .sort(null)
            .value(d => d[this.#nKey])

        this.#inner = this.#radius * this.#innerRadius;
        this.#outer = this.#radius * this.#outerRadius;

        //used for donut/pie
        this.#arc = d3.arc()
            .outerRadius(this.#outer)
            .innerRadius(this.#inner);

        //to be used for outside labels
        this.#outerArc = d3.arc()
            .innerRadius(this.#radius)
            .outerRadius(this.#radius);
    }
    init() {
        this.initContainer();
        this.initCategories();
        this.initCValues();
        this.initColourScale();
        this.initPie();

        return this;
    }
    render() {
        this.#renderInvisPie();
        this.#renderPie();
        this.#renderLegend();
        
        if (this.#hoverFade) {
            this.#addHoverFadeout();
        }

        this.#setTabbing();
        if (this.#htmlLegend) {
            this.#setHtmlTabbing();
        }

        if (this.#interactive) {
            this.#addInteraction();
        }

        if (this.#table) {
            this.#addTable();
        }

        this.#hasRendered;

        return this;
    }
    update() {
        this.#renderInvisPie();
        this.#renderPie();
        this.#renderLegend();
        
        if (this.#hoverFade) {
            this.#addHoverFadeout();
        }

        if (this.#interactive) {
            this.#addInteraction();
        }

        if (this.#table) {
            this.#addTable();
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
    
    #checkCollision(bbox1, bbox2, padding = -5) {
        // padding = this.#nudgePadding + padding;
        return !(bbox1.x + bbox1.width + padding < bbox2.x ||
            bbox2.x + bbox2.width + padding < bbox1.x ||
            bbox1.y + bbox1.height + padding < bbox2.y ||
            bbox2.y + bbox2.height + padding < bbox1.y);
    }

    #getLabelBBox(textElement) {
        const bbox = textElement.getBBox();
        const transform = textElement.getAttribute('transform');
        if (transform) {
            const translate = transform.match(/translate\(([^,]+),\s*([^)]+)\)/);
            if (translate) {
                const x = parseFloat(translate[1]);
                const y = parseFloat(translate[2]);

                // Account for text-anchor positioning
                const textAnchor = textElement.getAttribute('text-anchor');
                let anchorOffset = 0;
                if (textAnchor === 'end') {
                    anchorOffset = bbox.width;
                }
                else if (textAnchor === 'middle') {
                    anchorOffset = bbox.width / 2;
                }

                return {
                    x: bbox.x + x - anchorOffset,
                    y: bbox.y + y,
                    width: bbox.width,
                    height: bbox.height
                };
            }
        }
        return bbox;
    }

    #nudgeLabels(textElements) {
        const labels = Array.from(textElements);
        const nudgedLabels = [];

        // console.log(`Processing ${labels.length} labels for collision detection`);

        // First pass: collect all label positions and bounding boxes
        labels.forEach((label, index) => {
            const bbox = this.#getLabelBBox(label);
            // console.log(`Label ${index}: bbox =`, bbox);
            nudgedLabels.push({
                element: label,
                originalBBox: bbox,
                currentBBox: { ...bbox },
                nudged: false,
                index: index
            });
        });

        // Second pass: check for collisions and nudge
        let hasCollisions = true;
        let iterations = 0;
        const maxIterations = 15;
        const nudgeDistance = 4;
        let collisionCount = 0;

        while (hasCollisions && iterations < maxIterations) {
            hasCollisions = false;
            iterations++;

            for (let i = 0; i < nudgedLabels.length; i++) {
                for (let j = i + 1; j < nudgedLabels.length; j++) {
                    const label1 = nudgedLabels[i];
                    const label2 = nudgedLabels[j];

                    if (this.#checkCollision(label1.currentBBox, label2.currentBBox)) {
                        hasCollisions = true;
                        collisionCount++;
                        // console.log(`Collision detected between labels ${i} and ${j} at iteration ${iterations}`);

                        // Calculate nudge direction based on relative positions
                        const center1 = {
                            x: label1.currentBBox.x + label1.currentBBox.width / 2,
                            y: label1.currentBBox.y + label1.currentBBox.height / 2
                        };
                        const center2 = {
                            x: label2.currentBBox.x + label2.currentBBox.width / 2,
                            y: label2.currentBBox.y + label2.currentBBox.height / 2
                        };

                        const dy = center2.y - center1.y;

                        // Only nudge vertically to avoid disrupting label-line alignment
                        // Nudge labels apart based on their vertical positions
                        const nudgeY = dy > 0 ? nudgeDistance : -nudgeDistance;

                        // Update the actual text element position (only Y coordinate)
                        const transform1 = label1.element.getAttribute('transform');
                        const transform2 = label2.element.getAttribute('transform');

                        if (transform1) {
                            const translate1 = transform1.match(/translate\(([^,]+),\s*([^)]+)\)/);
                            if (translate1) {
                                const originalX1 = translate1[1];
                                const newY1 = parseFloat(translate1[2]) - nudgeY / 2;
                                label1.element.setAttribute('transform', `translate(${originalX1}, ${newY1})`);
                            }
                        }

                        if (transform2) {
                            const translate2 = transform2.match(/translate\(([^,]+),\s*([^)]+)\)/);
                            if (translate2) {
                                const originalX2 = translate2[1];
                                const newY2 = parseFloat(translate2[2]) + nudgeY / 2;
                                label2.element.setAttribute('transform', `translate(${originalX2}, ${newY2})`);
                            }
                        }
                    }
                }
            }

            // Re-read bounding boxes from DOM after each iteration to ensure accuracy
            for (let i = 0; i < nudgedLabels.length; i++) {
                nudgedLabels[i].currentBBox = this.#getLabelBBox(nudgedLabels[i].element);
            }
        }

        // console.log(`Completed nudging after ${iterations} iterations with ${collisionCount} total collisions`, hasCollisions);
        return nudgedLabels;
    }
    
    #applyNudge(textElements) {
        // console.log(`Found ${textElements.size()} text elements`);

        if (textElements.size() > 1) {
            // console.log('Starting label nudging...');
            const nudgedLabels = this.#nudgeLabels(textElements);
            // console.log(`Nudged ${nudgedLabels.length} labels`);

            // Update polyline endpoints to match nudged label positions
            textElements.each(function(d, i) {
                const textElement = d3.select(this);
                const polylineElement = textElement.node().parentNode.querySelector('polyline');

                if (polylineElement) {
                    const transform = textElement.attr('transform');
                    const translate = transform.match(/translate\(([^,]+),\s*([^)]+)\)/);

                    if (translate) {
                        const labelX = parseFloat(translate[1]);
                        const labelY = parseFloat(translate[2]);

                        // Update polyline endpoint to match nudged label position
                        const pointsStr = polylineElement.getAttribute('points');
                        const points = pointsStr.split(',').map(p => Number(p));

                        if (points.length >= 6) {
                            const p1 = [points[0], points[1]];
                            const p2 = [points[2], labelY];
                            const p3 = [points[4], labelY]; // Updated endpoint

                            polylineElement.setAttribute('points', [p1, p2, p3]);
                        }
                    }
                }
            });
        }
    }
    
    #midAngle(d) {
        return d.startAngle + (d.endAngle - d.startAngle) / 2;
    }
    #isTextRightSide(d) {
        const midAngle = this.#midAngle(d);
        // console.log(midAngle, Math.PI)
        let rightSide;
        if (this.#hideSmallLabels)
            rightSide = midAngle < Math.PI;
        else rightSide = this.#midAngle(d) < Math.PI;
        return rightSide;
    }
    #renderPie() {
        const that = this;

        function arcTween(d) {
            var i = d3.interpolate(this._current, d);
            this._current = i(0);
            return function(t) {
                return that.#arc(i(t));
            };
        }

        function tweenText(selection, d) {
            let oldVal = selection.attr('data-raw-value') ?? 0;
            let newVal = d.value;
            const i = d3.interpolate(+oldVal, newVal);
            return function(t) {
                selection.text(that.#getLabel(i(t), d));
            };
        }

        this.#pieData = this.#pie(this.#data).map((el, i) => {
            el["order"] = i
            return el;
        })

        const arcs = this.#pieGroup
            .selectAll('.arc-group')
            .data(this.#pieData)
            .join(
                enter => {
                    let g = enter.append('g')
                        .attr('class', 'arc-group')
                        .attr('tabindex', -1)
                        .attr('data-remove', 1)
                        .attr('data-category', (d, i) => this.#categoryLookup[d.data[this.#cKey]])

                    //arc paths
                    g.append('path')
                        .each(function(d) {
                            this._current = {
                                startAngle: d.endAngle,
                                endAngle: d.endAngle
                            };
                        })
                        .attr('opacity', 0)
                        .attr('fill', d => this.#colourScale(d.data[this.#cKey]))
                        .transition()
                        .duration(this.#transitionDuration)
                        .attrTween("d", arcTween)
                        // .attr('d', this.#arc)
                        .attr('opacity', 1)

                    //labels
                    let text = g.append('text');

                    text
                        .attr("transform", function(d) {
                            // let pos = that.#outerArc.centroid(d);
                            // const extendDistance = that.#radius;
                            // pos[0] = extendDistance * (that.#isTextRightSide(d) ? 1 : -1);
                            // return "translate(" + pos + ")";
                            let category = that.#categoryLookup[d.data[that.#cKey]]
                            return that.#invisPieGroup.select(`g[data-category='${category}']`).select('text').attr('transform');
                        })
                        .attr("text-anchor", function(d) {
                            return that.#isTextRightSide(d) ? "start" : "end";
                        })
                        .attr('dominant-baseline', 'middle')
                        .attr('opacity', 0)
                        .attr('data-raw-value', d => {
                            return d.value;
                        })
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', d => {
                            if (this.#hideSmallLabels) return Number((d.endAngle - d.startAngle) > 0.18);
                            else return 1;
                        })

                    text
                        .text(function(d) {
                            return that.#getLabel(d.value, d);
                        });

                    //label lines
                    let polyline = g.append('polyline')
                        .attr("points", function(d) {
                            // let pos = that.#outerArc.centroid(d);
                            // const midAngle = that.#midAngle(d);

                            // let rightSide;
                            // if (that.#hideSmallLabels)
                            //     rightSide = midAngle < (Math.PI + 0.1500005) || midAngle > (Math.PI * 2 - 0.1500005);
                            // else rightSide = that.#midAngle(d) < Math.PI;

                            // const extendDistance = that.#radius;

                            // pos[0] = extendDistance * 0.95 * (rightSide ? 1 : -1);
                            // let p1 = that.#arc.centroid(d);
                            // let p2 = that.#outerArc.centroid(d);
                            // p2 = [p2[0] * 0.95, p2[1]]
                            // let p3 = pos;
                            // return [p1, p2, p3];
                            let category = that.#categoryLookup[d.data[that.#cKey]]
                            return that.#invisPieGroup.select(`g[data-category='${category}']`).select('polyline').attr('points');
                        })
                        .attr('fill', 'none')
                        .attr('stroke', 'black')
                        .attr('opacity', 0)
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', d => {
                            if (this.#hideSmallLabels) return Number((d.endAngle - d.startAngle) > 0.18);
                            else return 1;
                        })
                },
                update => {
                    update.transition().duration(this.#transitionDuration)
                        .attr('data-remove', 1)
                        .attr('data-category', (d, i) => this.#categoryLookup[d.data[this.#cKey]])

                    //arc paths
                    update.select('path')
                        .transition()
                        .duration(this.#transitionDuration)
                        .attrTween("d", arcTween)
                        .attr('fill', d => this.#colourScale(d.data[this.#cKey]))
                        .attr('opacity', 1)
                    // .attr('d', this.#arc)

                    //?
                    //labels
                    let text = update.select('text');

                    text
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr("transform", function(d) {
                            // let pos = that.#outerArc.centroid(d);
                            // const extendDistance = that.#radius;
                            // pos[0] = extendDistance * (that.#isTextRightSide(d) ? 1 : -1);
                            // return "translate(" + pos + ")";
                            let category = that.#categoryLookup[d.data[that.#cKey]]
                            return that.#invisPieGroup.select(`g[data-category='${category}']`).select('text').attr('transform');
                        })
                        .attr("text-anchor", function(d) {
                            return that.#isTextRightSide(d) ? "start" : "end";
                        })
                        .attr('dominant-baseline', 'middle')
                        .attr('opacity', d => {
                            if (this.#hideSmallLabels) return Number((d.endAngle - d.startAngle) > 0.18);
                            else return 1;
                        })
                        .tween('text', function(d) {
                            let selection = d3.select(this)
                            return tweenText(selection, d)
                        })
                        // .attr('data-raw-value', function(d) {
                        //     let selection = d3.select(this);
                        //     let val = d.value;
                        //     if (!isNaN(val) && isNaN(selection.attr('data-raw-value'))) {
                        //         selection.attr('data-raw-value', 0)
                        //     }
                        //     return val
                        // })
                        .attr('data-raw-value', d => {
                            return d.value
                        });

                    // text.attr('data-raw-value', d => {
                    //     console.log('update raw value')
                    //     return d.value
                    // });


                    //label line
                    let polyline = update.select('polyline')
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr("points", function(d) {
                            // let pos = that.#outerArc.centroid(d);

                            // const midAngle = that.#midAngle(d);
                            // let rightSide;
                            // if (that.#hideSmallLabels)
                            //     rightSide = midAngle < (Math.PI + 0.1500005) || midAngle > (Math.PI * 2 - 0.1500005);
                            // else rightSide = that.#midAngle(d) < Math.PI;

                            // const extendDistance = that.#radius;
                            // pos[0] = extendDistance * 0.95 * (rightSide ? 1 : -1);
                            // let p1 = that.#arc.centroid(d);
                            // let p2 = that.#outerArc.centroid(d);
                            // p2 = [p2[0] * 0.95, p2[1]]
                            // let p3 = pos;
                            // return [p1, p2, p3];
                            let category = that.#categoryLookup[d.data[that.#cKey]]
                            return that.#invisPieGroup.select(`g[data-category='${category}']`).select('polyline').attr('points');
                        })
                        .attr('opacity', d => {
                            if (this.#hideSmallLabels) return Number((d.endAngle - d.startAngle) > 0.18);
                            else return 1;
                        });
                    //?
                },
                exit => {
                    //path
                    exit.select('path')
                        .datum(function(d, i) {
                            return {
                                startAngle: d.endAngle,
                                endAngle: d.endAngle
                            };
                        })
                        .transition()
                        .duration(this.#transitionDuration)
                        .attrTween("d", arcTween)

                    exit
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('data-remove', 0)
                        .remove()

                    //label
                    exit.select('text')
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', 0)

                    //label line
                    exit.select('polyline')
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', 0)
                }
            )
    }
    #renderInvisPie() {
        //render invisible (no transition) overlay of the piechart for tabbing/focus reasons (currently, tabbing to a pie region has clipping issues with focus)
        const that = this;

        // function arcTween(d) {
        //     var i = d3.interpolate(this._current, d);
        //     this._current = i(0);
        //     return function(t) {
        //         return that.#arc(i(t));
        //     };
        // }

        const arcs = this.#invisPieGroup
            .selectAll('.arc-group')
            .data(this.#pie(this.#data).map((el, i) => {
                el["order"] = i
                return el;
            }))
            .join(
                enter => {
                    let g = enter.append('g')
                        .attr('class', 'arc-group')
                        .attr('tabindex', -1)
                        .attr('aria-label', d => `${d.data[this.#cKey]}: ${d.value}`)
                        .attr('data-category', (d, i) => this.#categoryLookup[d.data[this.#cKey]])

                    //arc paths
                    g.append('path')
                        .each(function(d) {
                            this._current = {
                                startAngle: d.endAngle,
                                endAngle: d.endAngle
                            };
                        })
                        .attr('opacity', 0)
                        .attr('d', this.#arc)
                    // .transition()
                    // .duration(this.#transitionDuration)
                    // .attr('opacity', 0)
                    // .attrTween("d", arcTween)

                    //labels
                    let text = g.append('text');
                    text
                        .attr("transform", function(d) {
                            let pos = that.#outerArc.centroid(d);
                            const extendDistance = that.#radius;
                            pos[0] = extendDistance * (that.#isTextRightSide(d) ? 1 : -1);
                            return "translate(" + pos + ")";
                        })
                        .attr("text-anchor", function(d) {
                            return that.#isTextRightSide(d) ? "start" : "end";
                        })
                        .attr('dominant-baseline', 'middle')
                        .attr('opacity', 0)
                        // .attr('fill', 'blue')
                    // .transition()
                    // .duration(this.#transitionDuration)
                    // .attr('opacity', 0)

                    text
                        .text(function(d) {
                            return that.#getLabel(d.value, d);
                        });

                    //label lines
                    let polyline = g.append('polyline')
                        .attr("points", function(d) {
                            let pos = that.#outerArc.centroid(d);
                            pos[0] = that.#radius * 0.95 * (that.#isTextRightSide(d) ? 1 : -1);
                            let p1 = that.#arc.centroid(d);
                            let p2 = that.#outerArc.centroid(d);
                            p2 = [p2[0] * 0.95, p2[1]]
                            let p3 = pos;
                            return [p1, p2, p3];
                        })
                        .attr('fill', 'none')
                        .attr('stroke', 'black')
                        .attr('opacity', 0)
                    // .transition()
                    // .duration(this.#transitionDuration)
                    // .attr('opacity', 0)

                    // //nudge labels and polylines
                    // if (this.#nudge) {
                    //     this.#applyNudge(text)
                    // }
                },
                update => {
                    update
                        .attr('aria-label', d => `${d.data[this.#cKey]}: ${d.value}`)
                        .attr('data-category', (d, i) => this.#categoryLookup[d.data[this.#cKey]])

                    //arc paths
                    update.select('path')
                        .attr('d', this.#arc)
                    // .transition()
                    // .duration(this.#transitionDuration)
                    // .attrTween("d", arcTween)

                    //labels
                    let text = update.select('text');
                    text
                        // .transition()
                        // .duration(this.#transitionDuration)
                        .attr("transform", function(d) {
                            let pos = that.#outerArc.centroid(d);
                            const extendDistance = that.#radius;
                            pos[0] = extendDistance * (that.#isTextRightSide(d) ? 1 : -1);
                            return "translate(" + pos + ")";
                        })
                        .attr("text-anchor", function(d) {
                            return that.#isTextRightSide(d) ? "start" : "end";
                        })
                        .attr('dominant-baseline', 'middle')

                    text
                        .text(function(d) {
                            return that.#getLabel(d.value, d);
                        });

                    //label line
                    let polyline = update.select('polyline')
                        // .transition()
                        // .duration(this.#transitionDuration)
                        .attr("points", function(d) {
                            let pos = that.#outerArc.centroid(d);
                            pos[0] = that.#radius * 0.95 * (that.#isTextRightSide(d) ? 1 : -1);
                            let p1 = that.#arc.centroid(d);
                            let p2 = that.#outerArc.centroid(d);
                            p2 = [p2[0] * 0.95, p2[1]]
                            let p3 = pos;
                            return [p1, p2, p3];
                        })
                    
                    // //nudge labels and polylines
                    // if (this.#nudge) {
                    //     this.#applyNudge(text)
                    // }
                },
                exit => {
                    exit.remove();
                    // //path
                    // exit.select('path')
                    //     .datum(function(d, i) {
                    //         return {
                    //             startAngle: d.endAngle,
                    //             endAngle: d.endAngle
                    //         };
                    //     })
                    //     .transition()
                    //     .duration(this.#transitionDuration)
                    //     .attrTween("d", arcTween)
                    //     .on('end', () => {
                    //         //if exit transition ends, remove whole exit group
                    //         exit.remove()
                    //     })

                    // //label
                    // exit.select('text')
                    //     .transition()
                    //     .duration(this.#transitionDuration)
                    //     .attr('opacity', 0)

                    // //label line
                    // exit.select('polyline')
                    //     .transition()
                    //     .duration(this.#transitionDuration)
                    //     .attr('opacity', 0)
                }
            )
        
        //nudge labels and polylines
        if (this.#nudge) {
            this.#applyNudge(this.#invisPieGroup
            .selectAll('.arc-group text'))
        }

        //add tooltips
        if (this.#tooltips) {
            this.#renderTooltips(this.#invisPieGroup
                .selectAll('.arc-group'));
        }
    }
    #renderTooltips(selection) {
        const data = this.#data;

        const tooltip = this.#wrapper.select(".tooltip").empty() ?
            this.#wrapper
            .append('div')
            .attr('class', 'tooltip')
            .attr('opacity', 0) :
            this.#wrapper.select(".tooltip")
        selection
            .on('mouseenter', (e, d) => {
                let html = '';
                // let myRegionId;
                // // if (typeof d === 'object') {
                // myRegionId = this.#data[d.properties[regionId]];
                // // } else {
                // //     myRegionId = d;
                // // }

                let colour = this.#colourScale(d.data[this.#cKey])
                if (this.#tooltipFunction) {
                    html = this.#tooltipFunction(d, colour);
                }
                else {
                    let spanAttr = `style="border-left:5px solid ${colour}; padding-left:3px; display:block"`;
                    // html += `` + this.#getDisplayValue(this.#data, d);
                    html += `<span ${spanAttr}>` + this.#getLabel(d.value, d);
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
                tooltip
                    .style("transform", `translateX(25px)`)
                    .style("left", `${(e.clientX)}px`)
                    .style("top", `${(e.clientY)}px`)
            })
        window.addEventListener('touchstart', function(e, d) {
            tooltip
                .style('opacity', 0)
                .style("display", "none")
        })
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
    #getLabel(value, d) {
        let newValue;

        if (this.#labelFormat) {
            return this.#labelFormat(value, d)
        }
        newValue = this.#round(value)
        if (isNaN(newValue)) {
            return value;
        }
        // d3.format(`,.${this.#decimalPlaces}f`)()
        // if (this.#decimalType == "fixed") {
        //     newValue = newValue.toFixed(this.#decimalPlaces)
        // }
        newValue = d3.format(`,.${this.#decimalPlaces}f`)(newValue)
        if (this.#isFrench) {
            // newValue = newValue.replaceAll(',', ' ').replaceAll('.', ',')
        }

        return newValue;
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
                let lineGroups = this.#pieGroup.selectAll(groupSelector)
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

            let lineGroups = this.#pieGroup.selectAll(groupSelector)
            let legendGroups = this.#legendGroup.selectAll(groupSelector);

            lineGroups
                .attr('opacity', 1)
            legendGroups
                .attr('opacity', 1)
            if (this.#htmlLegend) {
                this.#htmlLegend.selectAll(htmlSelector).style('opacity', 1)
            }
        }

        this.#invisPieGroup.selectAll('.arc-group')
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


        this.#legendGroup.selectAll('.legend-group')
            .on('mouseover.hoverFade', function(d) {
                fadeOut(d3.select(this))
            })
            .on('mouseout.hoverFade', function(d) {
                fadeIn(d3.select(this))
            })
    }
    #setTabbing() {
        //set tabbing and focus based rules like other modular versions
        this.#container.on('keydown', e => {
                const isContainer = e.target.id == this.#container.attr('id');
                let pieGroups = this.#invisPieGroup.selectAll('.arc-group')
                let pieArr = Array.from(pieGroups._groups[0]);
                if (e.key == 'Enter') {
                    if (isContainer) {
                        pieGroups.attr('tabindex', 0);
                        pieGroups.node().focus();
                    }
                }
                else if (e.key == 'Escape') {
                    pieGroups.attr('tabindex', -1);
                    this.#invisPieGroup.node().focus();
                }
                else if (e.key == "Tab") {
                    let decompIndex = pieArr.indexOf(e.target)
                    if (!e.shiftKey && decompIndex == pieArr.length - 1) {
                        pieGroups.attr('tabindex', -1);
                    }
                    else if (e.shiftKey && decompIndex == 0) {
                        pieGroups.attr('tabindex', -1);
                    }
                }
            })
            .on('click', (e) => {
                let pieGroups = this.#invisPieGroup.selectAll('.arc-group')
                let pieArr = Array.from(pieGroups._groups[0]);
                if (pieArr.includes(e.target.parentNode)) {
                    pieGroups.attr('tabindex', 0);
                }
            })
            .on('focusout', (e) => {
                let pieGroups = this.#invisPieGroup.selectAll('.arc-group')
                let pieArr = Array.from(pieGroups._groups[0]);
                if (!pieArr.includes(e.relatedTarget)) {
                    pieGroups.attr('tabindex', -1);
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
    #renderLegend() {
        if (!this.#legendGroup)
            this.#legendGroup = this.#container.append('g').attr('class', 'legend')
        const legend = this.#legendGroup;

        let that = this;

        let legendPosition = this.#legendPosition ? this.#legendPosition : [0, 0];
        
        this.#legendGroup.attr('display', this.#displayLegend ? "block" : "none")

        legend.selectAll('g.legend-group')
            .data(this.#data)
            .join(
                (enter) => {
                    let g = enter.append('g')
                        .attr('class', 'legend-group selected')
                        .attr('data-category', (d, i) => this.#categoryLookup[d[this.#cKey]])
                        .attr('tabindex', -1)
                        .attr('opacity', 1);

                    //circle
                    let circle = g.append('circle')
                        .attr('r', this.#legendRadius)
                        .attr('cx', (d, i) => {
                            return legendPosition[0] + (this.#legendOrientation == 'v' ? 0 : this.#legendCircleSpacing * i)

                        })
                        .attr('cy', (d, i) => {
                            return legendPosition[1] + (this.#legendOrientation == 'v' ? this.#legendCircleSpacing * i : 0)
                        })
                        // .attr('class', d => categoryLookup[d])
                        .attr('opacity', 0)
                        .attr('fill-opacity', 0)
                        .attr('fill', (d, i) => {
                            let myColour = this.#colourScale(d[this.#cKey]);
                            // if (this.#textures && this.#textureSeries[i] != 'solid') {
                            //     return this.#textureSeries[i].url();
                            // }
                            return myColour;
                        })
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', 1)
                        .attr('fill-opacity', 1)

                    //text
                    let text = g.append('text')
                        // .attr('class', d => categoryLookup[d])
                        .attr('alignment-baseline', 'middle')
                        .attr('dominant-baseline', 'middle')
                        .attr('x', (d, i) => {

                            let spacing
                            if (i == 0) {
                                spacing = 0;
                            }
                            else {
                                spacing = this.#legendCircleSpacing * i
                                // + legendGroupBoundings.filter((el, index) => index < i).reduce((partialSum, el) => partialSum + el.width, 0)
                            }
                            return legendPosition[0] + this.#legendTextOffset + (this.#legendOrientation == 'v' ? 0 : spacing)

                        })
                        .attr('y', (d, i) => legendPosition[1] + (this.#legendOrientation == 'v' ? this.#legendCircleSpacing * i : 0))
                        .attr('opacity', 0)
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', 1)

                    text.text(d => d[this.#cKey])
                    // if (this.#interactive) {
                    //     circle.attr('cursor', 'pointer')
                    //     text.attr('cursor', 'pointer')
                    // }
                },
                (update) => {
                    update
                        .attr('class', 'legend-group selected')
                        .attr('data-category', (d, i) => this.#categoryLookup[d[this.#cKey]])
                    //circle
                    let circle = update.select('circle')
                        // .attr('class', d => categoryLookup[d])
                        // .classed('selected', true)
                        // .attr('opacity', 0)
                        .attr('opacity', function(d) {
                            // console.log(d)
                            let selection = d3.select(this.parentNode)
                            if (selection.text() == d[that.#cKey]) {
                                return d3.select(this).attr('opacity')
                            }
                            return 0
                        })
                        .attr('fill-opacity', 1)
                        .attr('fill', (d, i) => {
                            let myColour = this.#colourScale(d[this.#cKey]);
                            // if (this.#textures && this.#textureSeries[i] != 'solid') {
                            //     return this.#textureSeries[i].url();
                            // }
                            return myColour
                        })
                        .attr('r', this.#legendRadius)
                        .attr('cx', (d, i) => {
                            let spacing
                            if (i == 0) {
                                spacing = 0;
                            }
                            else {
                                spacing = this.#legendCircleSpacing * i
                            }
                            return legendPosition[0] + (this.#legendOrientation == 'v' ? 0 : spacing)
                        })
                        .attr('cy', (d, i) => {
                            return legendPosition[1] + (this.#legendOrientation == 'v' ? this.#legendCircleSpacing * i : 0)

                        })
                        .transition().duration(this.#transitionDuration)
                        .attr('opacity', 1)


                    //text
                    let text = update.select('text')
                        // .attr('class', function(d) {
                        //     return categoryLookup[d];
                        // })
                        .attr('opacity', function(d) {
                            let selection = d3.select(this)
                            if (selection.text() == d[that.#cKey]) {
                                return selection.attr('opacity')
                            }
                            return 0
                        })
                        // .attr('opacity', 0)
                        .text(d => d[this.#cKey])

                    text
                        .attr('x', (d, i) => {

                            let spacing
                            if (i == 0) {
                                spacing = 0;
                            }
                            else {
                                spacing = this.#legendCircleSpacing * i
                                // + legendGroupBoundings.filter((el, index) => index < i).reduce((partialSum, el) => partialSum + el.width, 0)
                            }
                            return legendPosition[0] + this.#legendTextOffset + (this.#legendOrientation == 'v' ? 0 : spacing)

                        })
                        .attr('y', (d, i) => legendPosition[1] + (this.#legendOrientation == 'v' ? this.#legendCircleSpacing * i : 0))
                        .transition()
                        .duration(this.#transitionDuration)
                        .attr('opacity', 1)


                    // if (this.#interactive) {
                    //     circle.attr('cursor', 'pointer')
                    //     text.attr('cursor', 'pointer')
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
                            .style("display", this.#legendOrientation == "v" ? "block" : "inline-block")
                            .style("margin-right", "15px")
                            .style("margin-left", "15px")
                            .style("text-align", "left")
                            // .classed(`val${i}`, true)
                            .classed(this.#categoryLookup[text], true)
                        // .attr('class', d => categoryLookup[d])

                        //simulate the click, and the opacity
                        // if (this.#interactive) {
                        li.on('click', function() {
                            if (that.#interactive) {
                                legend.select(`text.${this.#categoryLookup[text]}`).dispatch('click')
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
                        
                        li.on('mouseover', function() {
                            that.#legendGroup.select(`.legend-group[data-category='val${i}']`).dispatch('mouseover')
                        })
                        li.on('mouseout', function() {
                            that.#legendGroup.select(`.legend-group[data-category='val${i}']`).dispatch('mouseout')
                        })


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
                                return this.#colourScale(text);
                            })

                        div.append('span')
                            .attr('class', 'legend-text')
                            .text(text)
                    })
            }
        }
    }
    #findSelectedCategories(dataCategory = true) {
        let that = this;
        let selectedValues = [];
        this.#container.select('.legend').selectAll(`g.selected`).each(function(d) {
            let current = d3.select(this);
            if (dataCategory) {
                selectedValues.push(current.data()[0][that.#cKey])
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

        function arcTween(d) {
            var i = d3.interpolate(this._current, d);
            this._current = i(0);
            return function(t) {
                return that.#arc(i(t));
            };
        }

        let fadeLegendCenter = (category, group) => {
            //fade out legend group and unselect it
            let gSelection = group ? group : this.#legendGroup.select(`g[data-category='${category}']`)
            gSelection
                .transition()
                .duration(this.#transitionDuration)
                .attr("opacity", 0.5);

            gSelection
                .classed('selected', false);

            this.#selectedCategories = this.#findSelectedCategories();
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
        }

        let updateSlices = (category, group) => {
            let pieData = getSelectedPieData();
            
            this.#invisPieGroup
                .selectAll('.arc-group')
                .data(pieData)
                .join(
                    enter => {

                    },
                    update => {
                        //arc paths
                        update.select('path')
                            // .transition()
                            // .duration(this.#transitionDuration)
                            // .attr('fill', d => this.#colourScale(d.data[this.#cKey]))
                            // .attrTween("d", arcTween)
                            .attr('d', this.#arc)
                        // .attr('opacity', 1)


                        //labels
                        let text = update.select('text');

                        text
                            // .transition()
                            // .duration(this.#transitionDuration)
                            .attr("transform", function(d) {
                                let pos = that.#outerArc.centroid(d);
                                const extendDistance = that.#radius;
                                pos[0] = extendDistance * (that.#isTextRightSide(d) ? 1 : -1);
                                return "translate(" + pos + ")";
                            })
                            .attr("text-anchor", function(d) {
                                return that.#isTextRightSide(d) ? "start" : "end";
                            })
                            .attr('dominant-baseline', 'middle')

                        text
                            .text(function(d) {
                                // return that.#getLabel(d.value, d);
                                return that.#selectedCategories.includes(d.data[that.#cKey]) ? that.#getLabel(d.value, d) : d3.select(this).text();
                            });

                        //label line
                        let polyline = update.select('polyline')
                            // .transition()
                            // .duration(this.#transitionDuration)
                            .attr("points", function(d) {
                                let pos = that.#outerArc.centroid(d);
                                pos[0] = that.#radius * 0.95 * (that.#isTextRightSide(d) ? 1 : -1);
                                let p1 = that.#arc.centroid(d);
                                let p2 = that.#outerArc.centroid(d);
                                p2 = [p2[0] * 0.95, p2[1]]
                                let p3 = pos;
                                return [p1, p2, p3];
                            })

                    },
                    remove => {

                    }
                )
            
            //nudge labels and polylines
            if (this.#nudge) {
                this.#applyNudge(this.#invisPieGroup
                .selectAll('.arc-group text'))
            }

            this.#pieGroup
                .selectAll('.arc-group')
                .data(pieData)
                .join(
                    enter => {

                    },
                    update => {
                        //arc paths
                        update.select('path')
                            .transition()
                            .duration(this.#transitionDuration)
                            // .attr('fill', d => this.#colourScale(d.data[this.#cKey]))
                            .attrTween("d", arcTween)
                        // .attr('opacity', 1)


                        //labels
                        let text = update.select('text');

                        text
                            .transition()
                            .duration(this.#transitionDuration)
                            .attr("transform", function(d) {
                                // let pos = that.#outerArc.centroid(d);
                                // const extendDistance = that.#radius;
                                // pos[0] = extendDistance * (that.#isTextRightSide(d) ? 1 : -1);
                                // return "translate(" + pos + ")";
                                let category = that.#categoryLookup[d.data[that.#cKey]]
                                return that.#invisPieGroup.select(`g[data-category='${category}']`).select('text').attr('transform');
                            })
                            .attr("text-anchor", function(d) {
                                return that.#isTextRightSide(d) ? "start" : "end";
                            })
                            .attr('dominant-baseline', 'middle')
                            .attr('opacity', d => this.#selectedCategories.includes(d.data[this.#cKey]) ? 1 : 0)

                        text
                            .text(function(d) {
                                // return that.#getLabel(d.value, d);
                                return that.#selectedCategories.includes(d.data[that.#cKey]) ? that.#getLabel(d.value, d) : d3.select(this).text();
                            });

                        //label line
                        let polyline = update.select('polyline')
                            .transition()
                            .duration(this.#transitionDuration)
                            .attr("points", function(d) {
                                // let pos = that.#outerArc.centroid(d);
                                // pos[0] = that.#radius * 0.95 * (that.#midAngle(d) < Math.PI ? 1 : -1);
                                // let p1 = that.#arc.centroid(d);
                                // let p2 = that.#outerArc.centroid(d);
                                // p2 = [p2[0] * 0.95, p2[1]]
                                // let p3 = pos;
                                // return [p1, p2, p3];
                                let category = that.#categoryLookup[d.data[that.#cKey]]
                                return that.#invisPieGroup.select(`g[data-category='${category}']`).select('polyline').attr('points');
                            })
                            .attr('opacity', d => this.#selectedCategories.includes(d.data[this.#cKey]) ? 1 : 0)

                    },
                    remove => {

                    }
                )

            
        }

        let getSelectedPieData = () => {
            this.#selectedCategories = this.#findSelectedCategories();
            let pie = d3.pie()
                .sort(null)
                .value(d => this.#selectedCategories.includes(d[this.#cKey]) ? d[this.#nKey] : 0)
            let pieData = pie(this.#data).map((el, i) => {
                el["order"] = i
                return el;
            })
            return pieData;
        }

        let isolated = false;

        this.#legendGroup.selectAll('.legend-group').on('click.interactive', function(e, d) {
            isolated = false;
            let clickedG = d3.select(this);
            let dataCat = clickedG.attr('data-category');
            //remove group
            if (clickedG.classed('selected')) {
                fadeLegendCenter(null, clickedG)
                updateSlices()
                // removeSlice(dataCat)
                // updateSelectedLines()
            }
            //add group
            else {
                reverseFadeCenter(null, clickedG)
                updateSlices()
                // addLine(dataCat)
                // updateSelectedLines()
            }
        })


    }
    #addTable() {
        let data = this.#data;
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
        // let tableArr = this.#data.columns;
        let tableArr = []
        tableArr.push(this.#cKey)
        // if (this.#categoryKey) {
        //   tableArr.push(this.#categoryKey)
        // }
        tableArr.push(this.#nKey)
        // if (this.#displayUncertainties) {
        //   tableArr.push(this.#upperUncertainty)
        //   tableArr.push(this.#lowerUncertainty)
        // }
        // tableArr.push(this.#cKey)
        // tableArr = tableArr.concat(this.#categories)

        tableArr.map(el => {
            tr.append('th')
                // .style("vertical-align", "top").attr('scope', 'col')
                .text(() => {
                    return this.#tableHeaderFunction ? this.#tableHeaderFunction(el) : el
                })
        })

        const tbody = table.append("tbody")

        let language = d3.select('html').attr('lang');

        this.#data.map(row => {
            let tr = tbody.append("tr")

            tableArr.map(el => {
                tr.append('td')
                    .attr('data-sort', () => {
                        let text = row[el]
                        let number = parseFloat(text)
                        if (!isNaN(number)) {
                            return number
                        }
                    })
                    .html(() => { //security would be better as .text, but want to be able to insert html
                        let text = row[el]
                        if (this.#tableCellFunction) {
                            text = this.#tableCellFunction(text, row, el)
                        }

                        if (!isNaN(text)) {
                            let value = parseFloat(text)
                            if (!isNaN(this.#decimalPlaces)) {
                                value = this.#round(value)
                                // if (this.#decimalType == "fixed") {
                                //     value = value.toFixed(this.#decimalPlaces)
                                // }
                                if (this.#decimalType == "fixed" && !isNaN(this.#decimalPlaces)) {
                                    // value = value.toFixed(this.#decimalPlaces)
                                    value = d3.format(`,.${this.#decimalPlaces}f`)(value)
                                }
                                else {
                                    value = d3.format(',')(value);
                                }
                            }

                            return language == 'fr' ? (value + "").replace('.', ',') : value;
                            // return value
                        }

                        return text
                    })
            })
        })
        // $('#' + tableID).DataTable();

        if (this.#isDataTable) {
            if (language == 'en') {
                $(table.node()).DataTable();
            }
            else {
                $(table.node()).DataTable({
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
    //#endregion
}
