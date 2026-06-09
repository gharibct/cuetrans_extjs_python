/*
 * LineBufferElement used to draw LineBuffer in Map
 * lineBufferElementOptions - JSON Object
 *	@param container - HTML Element which holds the trigger for this element
 *	@param lineOptions - UI Properties for line( draggable, editable, strokeColor, strokeOpacity(0.0 to 1.0), strokeWeight, visible, zIndex)
 *	@param bufferOptions - UI properties for buffer (fillColor, fillOpacity, strokeColor, strokeOpacity, strokeWeight) 
 *	@param bufferWidth - Width of buffer in meters
 *	@param events
 */
function LineBufferElement(lineBufferElementOptions) {

    if(lineBufferElementOptions == null) {
        console.log("lineBufferElementOptions cannot be null");
        return null;
    }

    for(var key in lineBufferElementOptions) {
        this[key] = lineBufferElementOptions[key];
    }

    this.printLogs = (this.printLogs==null)?false:true;

    if(this.container == null && lineBufferElementOptions == null) {
        console.log("container/fenceOptions cannot be null");
        return null;
    }

    this.lineBuffer = null;	
    this.lineBufferList = [];
	this._layer = undefined;
    this.setDefaultUIProperties();
}

LineBufferElement.prototype.setDefaultUIProperties = function() {

    if(this.lineOptions == undefined) {
        this.lineOptions = {};
        this.lineOptions.strokeColor = 'RED';
        this.lineOptions.strokeOpacity = 0.6;
        this.lineOptions.strokeWeight = 3;
    }
    this.lineOptions.draggable = false;
    this.lineOptions.editable = false;

    if(this.bufferOptions == undefined) {
        this.bufferOptions = {};
        this.bufferOptions.strokeColor = 'GREEN';
        this.bufferOptions.strokeOpacity = 0.6;
        this.bufferOptions.strokeWeight = 1;
    }
    this.bufferOptions.draggable = false;
    this.bufferOptions.editable = false;
}

LineBufferElement.prototype.updateLineBufferOptions = function(lineBufferOptions) {
    this.lineBufferOptions = lineBufferOptions;
}

LineBufferElement.prototype.updateLineOptions = function(lineOptions) {
    this.lineOptions = lineOptions;
    this.lineOptions.draggable = false;
    this.lineOptions.editable = false;
}

LineBufferElement.prototype.updateBufferOptions = function(bufferOptions) {
    this.bufferOptions = bufferOptions;
    this.bufferOptions.draggable = false;
    this.bufferOptions.editable = false;
}

LineBufferElement.prototype.updateLineBufferWidth = function(width) {
    this.bufferWidth = width;
}

/**
 * Get the HTML node associated 
 */
LineBufferElement.prototype.getTargetElement = function() {
    return this.container;
}

/**
 * Handler for Events from Map
 */
LineBufferElement.prototype.mapEventHandler = function(event, palletObject) {

    var implObject = palletObject.getImplObject();
    var latLng = implObject.getLatLngFromEvent(event);

    if(this.lineBuffer == null) {
        this.lineBuffer = {};
        this.lineBuffer.line = implObject.createPolyLine(this.lineOptions, this, palletObject, this.events);
        this.lineBuffer.buffer = implObject.createPolygon(this, palletObject, this.bufferOptions, this.events);
        this.lineBufferList.push(this.lineBuffer);
    }
    implObject.addPointInPolyLine(this.lineBuffer.line, latLng[0], latLng[1]);
    this.refreshCurrentPolygon(implObject);
}

/**
 * Complete event for this factory
 */
LineBufferElement.prototype.mapCompletedEvent = function(event, palletObject) {
    this.lineBuffer = null;
}

LineBufferElement.prototype.removeLineBuffer = function(buffer) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    var lineBuffer = undefined;
    for(i=0;i<this.lineBufferList.length;i++) {
        if(buffer === this.lineBufferList[i].buffer) {
            lineBuffer = this.lineBufferList[i];
            index = i;
        }
    }

    if(index != -1) {
        implObject.removePolyLine(lineBuffer.line, this);	
        implObject.removePolygon(lineBuffer.buffer, this);
        this.lineBufferList.splice(index,1);
        return true;
    } else {
        if(this.printLogs) {
            console.log("Line Buffer not found");
        }
        return false;
    }
}

LineBufferElement.prototype.exportAsGeoJson = function(width, buffer) {

    var distance = width || this.bufferWidth || 100;
    distance = distance / ((Math.PI/180) * 6378137);

    var lineBuffer = undefined;
    for(i=0;i<this.lineBufferList.length;i++) {
        if(buffer === this.lineBufferList[i].buffer) {
            lineBuffer = this.lineBufferList[i];
            index = i;
        } else if(buffer == this.lineBufferList[i].line) {
            // user may click on line instead of polygon
            console.log("Line was clicked");
            lineBuffer = this.lineBufferList[i];
            index = i;
        }
    }

    if(lineBuffer == undefined) {
        return;
    }
    this.lineBuffer = lineBuffer;
    var points = this._cuecentGisPallet.getImplObject().getLatLngFromPolyline(this.lineBuffer.line);
    var pArr = [];
    for(pIndex=0;pIndex<points.length;pIndex++) {		
        var temp = points[pIndex];		
        pArr.push(new jsts.geom.Coordinate(temp[0], temp[1]));
    }

    var fact = new jsts.geom.GeometryFactory();
    var ls = fact.createLineString(pArr);
    var pol = ls.buffer(distance,4,1);
    var coords = pol.getCoordinates();

    try{
        return JSON.stringify(CueGis.utils.GeoJsonUtils.generateGeoJsonForPolygon(coords));
    } catch(e) {
        throw "Invalid coordinated from line buffer";
    }	
}

LineBufferElement.prototype.refreshCurrentPolygon = function(implObject) {

    var distance = this.bufferWidth || 100;
    distance = distance / ((Math.PI/180) * 6378137);

    var points = implObject.getLatLngFromPolyline(this.lineBuffer.line);
    var pArr = [];
    for(pIndex=0; pIndex<points.length; pIndex++) {		
        pArr.push(new jsts.geom.Coordinate(points[pIndex][0], points[pIndex][1]));
    }

    var fact = new jsts.geom.GeometryFactory();
    var ls = fact.createLineString(pArr);
    var pol = ls.buffer(distance,4,1);
    var coords = pol.getCoordinates();

    var latLngs = []
    for(i=0;i<coords.length;i++) {
        latLngs.push([coords[i].x, coords[i].y]);
    }
    implObject.updatePointsInPolygon(this.lineBuffer.buffer, latLngs);
}

LineBufferElement.prototype.clearAll = function() {

    while (this.lineBufferList.length != 0) {
        var element = this.lineBufferList[0];
        this.removeLineBuffer(element.buffer);
    }
}

LineBufferElement.prototype.getLineGeoJson = function() {	
    var lineGeoJson = this._cuecentGisPallet.getImplObject().getLatLngsFromPolyLine(this.lineBuffer.line);
    return lineGeoJson;
}

LineBufferElement.prototype.getExtent = function(lbExtent) {
	for(var index=0; index<this.lineBufferList.length; index++) {
		var lb = this.lineBufferList[index];
		var geo = lb.buffer.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(lbExtent, extent);
	}
}

LineBufferElement.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
}

LineBufferElement.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.showLayer(this._clusterLayer);
	}	
}

LineBufferElement.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.hideLayer(this._clusterLayer);
	}	
}

LineBufferElement.prototype.setOpacity = function(opacity) {
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.updateOpacity(this._clusterLayer, opacity);
	}	
}

LineBufferElement.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
}