function MeasureTool(config, cuecentGisPallet) {

    this.container = null;
    this.lineList = [];
    this.polygonList = [];
    this.circleList = [];

    this._defLineConfig = {
		style : '.',
		strokeColor : '#CC0033',
		strokeWidth : '',
		metricUnit : 1
    };
    this._defPolygonConfig = {
		style : '-',
		strokeColor : '',
		strokeWidth : '',
		fillColor : '',
		fillOpacity : '',
		metricUnit : 1
    };
    this._defCircleConfig = {
		style : '-',
		strokeColor : '',
		strokeWidth : '',
		fillColor : '',
		fillOpacity : '',
		metricUnit : 1
    };
    this._defMetricConfig = {
		type : 'geodisc',
		unit : 1
    };

    for(var key in config) {
        this[key] = config[key];
    }
    this.printLogs = (this.printLogs==null)?false:true;

    if(this.toolType == undefined) {
        this.toolType = "line";
    }
	var this_ = this;
	
    this._distanceElement = new DistanceElement({
        container : undefined,
        distanceOptions : {
            strokeColor : config.lineConfig.strokeColor || this._defLineConfig.strokeColor,
            strokeOpacity : 0.6,			
            draggable : false,
            editable : false
        },
        distMarkerOptions : {
            draggable : false,
            clickable : true
        },
        metricConfig : {
            unit : config.lineConfig.unit,
            type : 'geodisc'
        },
		toolTipCls : config.lineConfig.toolTipCls,
		labelCls : config.lineConfig.labelCls,
        events : undefined,
		queryOption : {
            callBack : function(elementObject, palletObject, implObject, distanceEle) {
				var distance = elementObject.getDistance(distanceEle, palletObject, {
					unit : this_.getUnit(),
					type : "geodisc"
				});			
				this_.callBack.call(null, {
					unit : this_.getUnit(),
					type : this_.toolType,
					measurement : distance
				});               
			}
		}
    });	
	cuecentGisPallet.addElement(this._distanceElement, true);
	
    this._polygonElement = new FencingElement({
        container : undefined,
        fenceOptions :{
            strokeColor : config.polygonConfig.strokeColor || this._defPolygonConfig.strokeColor,
            strokeOpacity : config.polygonConfig.strokeOpacity || this._defPolygonConfig.strokeOpacity,
            fillColor : config.polygonConfig.fillColor || this._defPolygonConfig.fillColor,
            fillOpacity : config.polygonConfig.fillOpacity || this._defPolygonConfig.fillOpacity,
            draggable : false,
            editable : false
        },
		toolTipCls : config.polygonConfig.toolTipCls,
		labelCls : config.polygonConfig.labelCls,
        metricConfig : {
            unit : config.polygonConfig.unit || 1,
            type : config.polygonConfig.type || "geodisc"
        },
        events : undefined,
        isClusteringEnabled : false,
		queryOption : {
            callBack : function(elementObject, palletObject, implObject,rectangle) {
				this_.callBack.call(null, {
					unit : this_.getUnit(),
					type : this_.toolType,
					measurement : elementObject.getArea({
						unit : this_.getUnit(),
						calcType : 2
					})
				});               
			}
		}
    });
	cuecentGisPallet.addElement(this._polygonElement, true);
	
    this._circleElement = new FencingElement({
        container : undefined,
        fenceOptions :{
            strokeColor : config.circleConfig.strokeColor || this._defCircleConfig.strokeColor,
            strokeOpacity : config.circleConfig.strokeOpacity || this._defCircleConfig.strokeOpacity,
            fillColor : config.circleConfig.fillColor || this._defCircleConfig.fillColor,
            fillOpacity : config.circleConfig.fillOpacity || this._defCircleConfig.fillOpacity,
            draggable : false,
            editable : false
        },
        metricConfig : {
            unit : config.circleConfig.unit || 1,
            type : config.circleConfig.type || "geodisc"
        },
		toolTipCls : config.circleConfig.toolTipCls,
		labelCls : config.circleConfig.labelCls,
        events : undefined,
        fenceType : 'CIRCLE',
        isClusteringEnabled : false,
		queryOption : {
            callBack : function(elementObject, palletObject, implObject,circle) {
				var rad = elementObject.getRadius(circle, palletObject);
				rad = implObject.meterToXConverter(this_.getUnit(), rad);	
				this_.callBack.call(null, {
					unit : this_.getUnit(),
					type : this_.toolType,
					measurement : rad
				});               
			}
		}
    });	
	cuecentGisPallet.addElement(this._circleElement, true);
	
    this.currentTool = this._distanceElement;
}

/**
 * Get the HTML node associated 
 */
MeasureTool.prototype.getTargetElement = function() {
    return this.container;
}

/**
 * Handler for Events from Map
 */
MeasureTool.prototype.mapEventHandler = function(event, palletObject) {}

MeasureTool.prototype.eventHandler = function(evt, elementObject) {}

/**
 * Complete event for this factory
 */
MeasureTool.prototype.mapCompletedEvent = function(event, palletObject) {	
    this.currentTool = null;
}

MeasureTool.prototype.clearAll = function(cuecentGISPallet) { 
    this.clearLines();
    this.clearPolygons();
    this.clearCircles();
}

/**
 * metricConfig is a JSON Object with the properties
 *	unit : 1-meteres 2-feet 3-kilometers 4-miles 
 */
MeasureTool.prototype.updateMetricConfig = function(metricConfig) {
    this._defMetricConfig = metricConfig;
    this._polygonElement.updateMetricConfig(metricConfig);
    this._distanceElement.updateMetricConfig(metricConfig);
    this._circleElement.updateMetricConfig(metricConfig);
}

//tool - line or polygon or circle
MeasureTool.prototype.updateTool = function(tool) {
    this.toolType = tool;
    var cueGisPallet = this._cuecentGisPallet;
    if(this.toolType == "polygon") {
        this._polygonElement._cuecentGisPallet = cueGisPallet;
        cueGisPallet.updateCurrentElement(this._polygonElement);	
        this.currentTool = this._polygonElement;		
    } else if(this.toolType == "circle") {
        this._circleElement._cuecentGisPallet = cueGisPallet;
        cueGisPallet.updateCurrentElement(this._circleElement);
        this.currentTool = this._circleElement;		
    } else {
        this._distanceElement._cuecentGisPallet = cueGisPallet;
        cueGisPallet.updateCurrentElement(this._distanceElement);
        this.currentTool = this._distanceElement;
    }	
}

MeasureTool.prototype.clearLines = function()  {
    this._distanceElement.clearAll(this._cuecentGisPallet);
}
MeasureTool.prototype.clearPolygons = function()  {
    this._polygonElement.clearAll(this._cuecentGisPallet);
}
MeasureTool.prototype.clearCircles = function()  {
    this._circleElement.clearAll(this._cuecentGisPallet);
}
MeasureTool.prototype.getUnit = function() {
    return this._defMetricConfig.unit;
}

MeasureTool.prototype.unitLabels = {
	"1" : "m",
	"2" : "ft",
	"3" : "km",
	"4" : "mile"
};

MeasureTool.prototype.getUnitLabel = function(unit) {
	if(unit !== undefined) {
		return this.unitLabels[unit];
	} 
	return this.unitLabels[this._defMetricConfig.unit];
}

MeasureTool.prototype.getExtent = function(measureToolExtent) {	
	this._distanceElement.getExtent(measureToolExtent);
	this._polygonElement.getExtent(measureToolExtent);
	this._circleElement.getExtent(measureToolExtent);
}

//tool - line or polygon or circle
MeasureTool.prototype.showLayer = function(type) {	
	if(type == "line") {
		this._distanceElement.showLayer();
	} else if(type == "polygon") {
		this._polygonElement.showLayer();
	} else if(type == "circle") {
		this._circleElement.showLayer();
	} else {
		this._distanceElement.showLayer();
		this._polygonElement.showLayer();
		this._circleElement.showLayer();	
	}	
}

MeasureTool.prototype.hideLayer = function(type) {	
	if(type == "line") {
		this._distanceElement.hideLayer();
	} else if(type == "polygon") {
		this._polygonElement.hideLayer();
	} else if(type == "circle") {
		this._circleElement.hideLayer();
	} else {
		this._distanceElement.hideLayer();
		this._polygonElement.hideLayer();
		this._circleElement.hideLayer();	
	}	
}

MeasureTool.prototype.setOpacity = function(type, opacity) {	
	if(type == "line") {
		this._distanceElement.setOpacity(opacity);		
	} else if(type == "polygon") {
		this._polygonElement.setOpacity(opacity);		
	} else if(type == "circle") {
		this._circleElement.setOpacity(opacity);		
	} else {
		this._distanceElement.setOpacity(opacity);
		this._polygonElement.setOpacity(opacity);
		this._circleElement.setOpacity(opacity);
	}
}

MeasureTool.prototype.getOpacity = function(type) {
	if(type == "line") {
		return this._cuecentGisPallet.implObject.getOpacity(this._distanceElement._layer);
	} else if(type == "polygon") {
		return this._cuecentGisPallet.implObject.getOpacity(this._polygonElement._layer);
	} else if(type == "circle") {
		return this._cuecentGisPallet.implObject.getOpacity(this._circleElement._layer);
	} else {
		return this._cuecentGisPallet.implObject.getOpacity(this._distanceElement._layer);
	}	
}