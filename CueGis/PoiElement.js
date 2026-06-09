/**
 *@class
 *@author MS111209
 *@summary POI Element Constructor
 *@classdesc PoiElement instance is used to create POI's in map. Contains methods to work with POI.
 *@param poiElementOptions {JSONObject} - POI Element options
 *@param poiElementOptions.container {HTMLElement} - Container whose click event will enable POI mode in map.
 *@param poiElementOptions.markerOptions {JSONObject} - Options for POI 
 *@param poiElementOptions.markerOptions.icon {String} - Image URL 
 *@param poiElementOptions.markerOptions.draggable {Boolean} - true to enable draggability 
 *@param poiElementOptions.events {JSONObject} - key denotes the eventname and value is the eventHandler function
 *@param poiElementOptions.isClusteringEnabled {Boolean} - true to enable clustering
 *@param poiElementOptions.dropCallBack {Function} - callback function to be invoked after dropping a POI in map.
 *@param cuecentGisPallet {CuecentGISPallet} CuecentGISPallet instance.
 *@throws Invalid Config
 */
function PoiElement(poiElementOptions, cuecentGisPallet) {
    this.container = null;
    this.markerOptions = {};
    this.eventHandler = null;
    this.poiList = [];	    
    this.isClusteringEnabled = false;
    this.clusterConfig = {};
    this.clusterer = {};
	this.highlightIcon = undefined;
	this.clusterEvents = {};
    if(poiElementOptions === null || poiElementOptions === undefined) {		
        console.log("poiElementOptions cannot be null or undefined");
		throw "Invalid Config";
    }	

    for(var key in poiElementOptions) {
        this[key] = poiElementOptions[key];
    }
	
	if(this.highlightIcon === undefined) {
		this.highlightIcon = "CueGis/icons/marker32.png";
	}

    this.printLogs = (this.printLogs === null)?false:true;	
	this._layer = undefined;	
	this._clusterLayer = undefined;
	
	if(cuecentGisPallet) {
		this._cuecentGisPallet = cuecentGisPallet;
		cuecentGisPallet.addElement(this);
	}
	
}

/**
 * Handles click event from Map, Creates a Marker
 * @private
 * @param event 
 * @param palletObject
 */
PoiElement.prototype.mapEventHandler = function(event, palletObject) {
    var implObject = palletObject.getImplObject();
    var latLng = implObject.getLatLngFromEvent(event);
    var marker = implObject.createMarker(this, palletObject, this.markerOptions, latLng[0], latLng[1], this.events);
    marker.isNew = true;
    marker.pId = undefined;
    marker.metaData = undefined;
    this.addPoiToList(marker,implObject);
	if(this.dropCallBack && typeof this.dropCallBack == "function") {
		this.dropCallBack.call(this, marker);
	}
};

/**
 * Initialte the clusterer
 * @private
 * @param map 
 * @param implObject
 */
PoiElement.prototype.initClusterer = function(map, implObject) {
    var markerClustererConfig = {};
    if(this.clusterConfig) {			
        if(this.clusterConfig.imagePath) {
            markerClustererConfig.imagePath = this.clusterConfig.imagePath;	
        }
        if(this.clusterConfig.callBack) {
            markerClustererConfig.clustererCallBack = this.clusterConfig.callBack;	
        }
		
		if(this.clusterConfig.fillColor) {
			markerClustererConfig.fillColor = this.clusterConfig.fillColor;
		} else {
			markerClustererConfig.fillColor = '#3399CC';
		}
		
		if(this.clusterConfig.strokeColor) {
			markerClustererConfig.strokeColor = this.clusterConfig.strokeColor;
		} else {
			markerClustererConfig.strokeColor = '#fff';
		}
    } else {
		markerClustererConfig.fillColor = '#3399CC';
		markerClustererConfig.strokeColor = '#fff';
	}
	if(this.clusterEvents) {
		markerClustererConfig.events = this.clusterEvents;
	}
    this.clusterer = implObject.createMarkerClusterer(markerClustererConfig);
	this._clusterLayer = this.clusterer;
	this._clustererSrc = this.clusterer._source;
	
};

/**
 * Update the marker options of the POI Object
 *@param markerOptions {JSONObject} - Options for POI 
 *@param markerOptions.icon {String} - Image URL 
 *@param markerOptions.draggable {Boolean} - true to enable draggability 
 */
PoiElement.prototype.updateMarkerOption = function(markerOptions) {
	for(var key in markerOptions) {
		if(markerOptions.hasOwnProperty(key)) {
			this.markerOptions[key] = markerOptions[key];
		}
	}
};

/**
 * Returns the target HTML Element which is responsible to add POI from user view
 * @returns PoiContainer {HTMLElement}
 */
PoiElement.prototype.getTargetElement = function() {
    return this.container;
};

/**
 * Add the POI to the List
 * @private
 * @param marker {Object} - POI Object
 * @param implObject {Object} - OpenLayer instance
 * @param isBulkLoading {Boolean} - true to defer adding to cluster source
 */
PoiElement.prototype.addPoiToList = function(marker,implObject, isBulkLoading) {
    this.poiList.push(marker);  
    if(this.isClusteringEnabled && this.clusterer) {
        implObject.addMarker(this.clusterer, marker,this._clustererSrc, isBulkLoading);	
    }	
};

/**
 * Get LatLng object from the marker object
 * @private
 */
PoiElement.prototype.getLatLngFromMarker = function(marker, palletObject) {
    var implObject = palletObject.getImplObject();
    return implObject.getLatLngFromMarker(marker);
};


/**
 * Load POI in Map
 * @protected
 * @param config {JSONObject}- configuration object
 * @param config.latitude {NUMBER} - Latitude of POI 
 * @param config.longitude {NUMBER} -  Longitude of POI 
 * @param config.markerOptions {JSONObject} - POI Options
 * @param config.markerOptions.icon {String} - Image URL 
 * @param config.markerOptions.text {JSONObject} - Properties of the text to be displayed in place of icon. text will override the icon property
 * @param config.markerOptions.text.data {String} - String to be displayed
 * @param config.markerOptions.text.color {String} - Color of the text (Defaults to Black)
 * @param config.markerOptions.text.scale {Number} - Size of the text (Defaults to 1)
 * @param config.markerOptions.text.rotation {Number} - Rotation angle for the text (InDegrees)
 * @param config.markerOptions.draggable {Boolean} - true to enable draggability 
 * @param config.name {String} -  Text to be displayed on mouse over and mouse out 		
 * @param config.pId {String} - uniqueID for the POI
 * @param config.refHolder {ARRAY} - to hold the reference of the loaded POI
 * @param config.metaData {JSONObject} - Business data to be loaded in POI
 * @param cuecentGISPallet {CuecentGISPallet} - CuecentGISPallet instance
 * @throws "Invalid Latitude/Longitude" When the given latitude or longitude is invalid
 * @throws "Argument is missing" When any argument is missing
 */
PoiElement.prototype.loadPOI = function(config, palletObject) {
	
    if(!palletObject || !config) {
        throw "Argument is missing";
    }

    var implObject = palletObject.getImplObject();
    var markerOptions = this.markerOptions;
	this.clusterEvents=config.clusterEvents;
    
	/*if(config.markerOptions != undefined && config.markerOptions != null) {
        for(var key in config.markerOptions) {
            markerOptions[key] = config.markerOptions[key];
        }	       
    }*/
    
    var marker = implObject.createMarker(this, palletObject, config.markerOptions, config.latitude, config.longitude, this.events);


    if(config.isNew !== undefined) {
        marker.isNew = config.isNew;
    } else {
        marker.isNew = false;
    }
    marker.pId = config.pId;
    marker.metaData = config.metaData;
	
    this.addPoiToList(marker,implObject, config.isBulkLoading);  
	
    if(config.refHolder) {        
        config.refHolder.push(marker);
    }

    if(config.toolTip !== undefined && config.toolTip !== null) {
        implObject.createDisplay(marker,config.toolTip);
    }

    if(config.pan) {
        implObject.panTo(config.latitude, config.longitude);		
    }	
	
	return marker;
};

 /**
 * Load POI at given address in Map
 * @param config {JSONObject}- configuration object
 * @param config.address {String} - Address of POI 
 * @param config.markerOptions {JSONObject} - POI Options
 * @param config.markerOptions.icon {String} - Image URL 
 * @param config.markerOptions.draggable {Boolean} - true to enable draggability 
 * @param config.name {String} -  Text to be displayed on mouse over and mouse out 		
 * @param config.pId {String} - uniqueID for the POI
 * @param config.refHolder {ARRAY} - to hold the reference of the loaded POI
 * @param config.metaData {JSONObject} - Business data to be loaded in POI
 * @param cuecentGISPallet {CuecentGISPallet} - CuecentGISPallet instance
 * @throws "Argument is missing" When any argument is missing
 */
PoiElement.prototype.loadPOIAtAddress = function(config, palletObject) {

    if(!palletObject || !config) {
        throw "Argument is missing";
    }

    var implObject = palletObject.getImplObject();

    var markerOptions = this.markerOptions;

    if(config.markerOptions !== undefined && config.markerOptions !== null) {
        markerOptions = config.markerOptions;
    }

    var marker;
    if(config.address) {
        var that = this;
        implObject.geoDecode(config.address, function(results, response){			
            if(response == "OK") {
                for(var index=0; index<results.length; index++) {
                    that.loadPOI({
                        latitude : results[index].lat,
                        longitude : results[index].lng,
                        markerOptions : config.markerOptions,
                        name : config.name,
                        isNew : true,
                        pId : config.pId,
                        pan : config.pan,
                        toolTip : results[index].name,
                        refHolder : config.refHolder
                    }, palletObject);
                }				
            } else {
                throw response;
            }	
        });		
    } 
};


/**
 * Removes the POI
 * @param poi {Poi} - poi object
 * @private
 * @param _skipClusterClear - true to skip removing marker from cluster. Not for direct use. used from clearAll API only
 */
PoiElement.prototype.removePOI = function(marker, skipClusterClear) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.poiList.length; i++) {
        if(marker === this.poiList[i]) {
            index = i;
            break;
        }
    }
	if(marker._isFocussed && marker._highlightType == "animation") {
		this.unHighlight(marker);
	}

    if(index != -1) {
		try {
			implObject.removeMarker(marker, this);
		} catch(e) {
			console.log(e);
		}
        
        this.poiList.splice(index,1);
        if(this.isClusteringEnabled && this.clusterer && !skipClusterClear) {
            implObject.clearClusterMarker(this.clusterer, marker);
        }
        return true;
    } else {
        if(this.printLogs) {
            console.log("Marker not found");
        }
        return false;
    }
};

/**
* Clear All POI from Map created using this POIElement instance.
* @param {CuecentGISPallet} - CuecentGISPallet instance
*/
PoiElement.prototype.clearAll = function(cuecentGISPallet) {		
    var implObject = cuecentGISPallet.getImplObject();	
    while (this.poiList.length !== 0) {
	   var poi = this.poiList[0];
       this.removePOI(poi, true);	   
    } 
	if(this.isClusteringEnabled) {
		this._clusterLayer.getSource().getSource().clear(true);	
	}	
};

/**
* Returns the list of POI Objects loaded.
* @returns poiList {Array} - List of POI's
*/
PoiElement.prototype.getPoiList = function() {
    return this.poiList;
};

/**
* Returns the list of New POI Objects 
* @returns newPoiElements {Array} - List of new POI's
*/
PoiElement.prototype.getNewPoiElements = function() {
    var poiListRef = this.poiList;
    var newPoiElements = [];
    for(var index=0; index<poiListRef.length; index++) {
        if(poiListRef[index].isNew) {
            newPoiElements.push(poiListRef[index]);
        }
    }
    return newPoiElements;
};

/**
* Get the buffer area around a point as geoJSON
* @desc Returns the area around a point as GeoJSON
* @param config {JSONObject}
* @param config.lat {Number} - latitude
* @param config.lng {Number} - longitude
* @param config.radius {Number} - Radius of the cirle buffer aroound the point (in meters)
* @return geoJson {Object} - GeoJSON of the buffer area
*/
PoiElement.prototype.getPointBuffer = function(config) {
	var geoJsonForPolygon = {};
	geoJsonForPolygon.type = "Polygon";
	var crs = {};
	crs.type =  "name";
	crs.properties = {
			name : "EPSG:4326"
	};
	geoJsonForPolygon.crs = crs;
	var coords;
	config.radius =  config.radius / ((Math.PI/180) * 6378137);	
	var coord = new jsts.geom.Coordinate(config.lat, config.lng);
	var fact = new jsts.geom.GeometryFactory();
	var point = fact.createPoint(coord);
	coords = point.buffer(config.radius, 180, 1);
	coords = coords.getCoordinates();
	geoJsonForPolygon.coordinates = [];
	geoJsonForPolygon.coordinates.push(CueGis.utils.GeoJsonUtils.getCoordinatesArray(coords));
	
	var elements = geoJsonForPolygon.coordinates[0][0];
	var lastElement = elements.clone();
	geoJsonForPolygon.coordinates[0].push(lastElement);
	return geoJsonForPolygon;
};

/**
* Highlight a POI 
* @param poi {Object} - poi to be highlighted
* @param styleConfig {JSONObject} - Stylling properties
* @param styleConfig.icon {STRING} - URL for the icon to be used as highlight icon
* @param styleConfig.animation {BOOLEAN} - true to enable CSS Animation around the existing icon
* @param styleConfig.animationClass {STRING} - css class name to be used for animation, if not given default animation class will be used
* @desc Note : While using animation, poi should not be moved or it should be made non movable
*/
PoiElement.prototype.highlight = function(poi, styleConfig) {
	 var implObject = this._cuecentGisPallet.getImplObject();
	 implObject.focus(poi, this, styleConfig);
};

/**
* Unhighlight a POI 
* @param poi {Object} - poi to be unhighlight
* @desc Note : This will restore the old icon of the poi
*/
PoiElement.prototype.unHighlight = function(poi) {
	 var implObject = this._cuecentGisPallet.getImplObject();
	 implObject.unfocus(poi);
};

/**
* Get the extent for this element
* @private
*/
PoiElement.prototype.getExtent = function(poiExtent) {
	for(var index=0; index<this.poiList.length; index++) {
		var poi = this.poiList[index];
		var geo = poi.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(poiExtent, extent);
	}
};

/**
* Hide the poi in map
* @param {Object} - POI to hide
*/
PoiElement.prototype.hidePOI = function(marker) {
    var implObject = this._cuecentGisPallet.getImplObject();
	console.log(implObject);
	console.log(poiList);
    var index = -1;
    for(var i=0; i<this.poiList.length; i++) {
        if(marker === this.poiList[i]) {
            index = i;
            break;
        }
    }
	if(marker._isFocussed && marker._highlightType == "animation") {
		this.unHighlight(marker);
	}
    if(index != -1) {
        implObject.removeMarker(marker, this);
        if(this.isClusteringEnabled && this.clusterer) {
            implObject.clearClusterMarker(this.clusterer, marker);
        }
		marker.isHidden = true;
        return marker;
    } else {
        if(this.printLogs) {
            console.log("Marker not found");
        }
        return false;
    }
};

/**
* Hide all poi from map
*/
PoiElement.prototype.hideAll = function() {	
   this.hideLayer();
};

/**
* Show the poi in map
* @param {Object} - POI to show
*/
PoiElement.prototype.showPOI = function(marker) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.poiList.length; i++) {
        if(marker === this.poiList[i]) {
            index = i;
            break;
        }
    }
    if(index != -1) {
		
		if(this.isClusteringEnabled && this.clusterer) {
			implObject.addMarker(this.clusterer,marker);
		} else {
			implObject.enableMarker(marker, this);
		}
		marker.isHidden = false;
        return true;
    } else {
        if(this.printLogs) {
            console.log("Marker not found");
        }
        return false;
    }
};

/**
* Show all poi in map
*/
PoiElement.prototype.showAll = function() {	
   this.showLayer();
};

/**
* Create layer for this element
* @private
*/
PoiElement.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
};

/**
* Show this PoiElement layer
* @desc This will show all the POIs of this element. 
*/
PoiElement.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.showLayer(this._clusterLayer);
	}
	var list = this.poiList;
	for(var i=0;i<list.length; i++) {
		var marker = list[i];
		marker.isHidden = false;
	}
};

/**
* Hide this PoiElement layer
* @desc This will show all the POIs of this element. 
*/
PoiElement.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.hideLayer(this._clusterLayer);
	}
	var list = this.poiList;
	for(var i=0;i<list.length; i++) {
		var marker = list[i];
		marker.isHidden = true;
	}
};

/**
* Set opacity for this PoiElement layer
* @param {Number} - opacity in the range of (0-1)
*/
PoiElement.prototype.setOpacity = function(opacity) {
	
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.updateOpacity(this._clusterLayer, opacity);
	}	
};

/**
* Returns the opacity of this PoiElement layer
* @returns {Number} - opacity (0-1)
*/
PoiElement.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
};

/**
* Pan to the POI
* @param poi {Object} - POI to pan to
* @param zoom {Boolean} - true to enable zoom into poi so as it will be clearly visible
*/
PoiElement.prototype.pan = function(poi, fitView) {
	this._cuecentGisPallet.implObject.panPOI(poi);
	if(fitView === true) {
		this._cuecentGisPallet.implObject.fitGeometryInMap(poi.getGeometry());
	}
};

/**
* @private
*/
PoiElement.prototype._centerObserve = function() {
	var _this  = this;	
	return function() {
		var inViewPois = [];
		var map = _this._cuecentGisPallet.map;
		var mapExtent = map.getView().calculateExtent(map.getSize());
		if(_this._isObserve) {
			var pois = _this.poiList;
			for(var i=0;i<pois.length;i++) {
				var poi = pois[i];
				if(ol.extent.containsCoordinate(mapExtent, poi.getGeometry().getCoordinates())) {
					inViewPois.push(poi);
				}
			}
			_this._observeCallBack.call(null, inViewPois);
		}
	};
};

/**
* Used to start observing for this PoiElement as map view get changed.
* @param callBack {Function} - Function to be invoked as the map view changes(Pan/Zoom) with the list of POi's in current view as argument
*/
PoiElement.prototype.startObserve = function(callBack) {
	this._observeCallBack = callBack;
	this._isObserve = true;	
	this._cuecentGisPallet.implObject._baseView.on('change:center', this._centerObserve());
	this._cuecentGisPallet.implObject._baseView.on('change:resolution', this._centerObserve());	
};

/**
* Used to stop observing for this PoiElement a mapView changes
*/
PoiElement.prototype.stopObserve = function() {
	this._isObserve = false;
	this._cuecentGisPallet.implObject._baseView.un('change:center', this._centerObserve);
	this._cuecentGisPallet.implObject._baseView.un('change:resolution', this._zoomObserve);	
};

/**
* Returns the POI's location
* @returns position {JSONObject} - {lat : '', lng : ''}			
*/
PoiElement.prototype.getPoiLocation = function(poi) {
	return this._cuecentGisPallet.implObject.getPoiPosition(poi);
};

/**
* Set the dropCallBack function to be invoked on every poi drop in map
* @param dropCallBack {Function|Undefined} - Function to be invoked. poi object will be passed as argument. Undefined to disable dropCakkback	
*/
PoiElement.prototype.setDropCallBack = function(dropCallBack) {
	this.dropCallBack = dropCallBack;
};

/**
* Check if dropCakkback is enabled
* @returns {Boolean} 
*/
PoiElement.prototype.isDropCallBackEnabled = function() {
	if(typeof this.dropCallBack == 'function') {
		return true;
	}
	return false;
};

/**
* Insert large number of POI's in map.
* @private
* @param config {JsonObject}
* @param config.items {Array} - Array of POI Configs (Refer config of loadPOI()
* @param config.callBack {Function} - Function to be executed after every insert. POI will be passed as the argumnet for that function.
* @param config.fitView {Boolean} - boolean to enable fit view after loading elements
*/
PoiElement.prototype.loadPOIs = function(config) {
	var newElements = [];
	var items = config.items;
	var callBack = config.callBack;
	for(var index=0; index<items.length; index++) {
		var item = items[index];
		item.isBulkLoading = true;
		var poi = this.loadPOI(item, this._cuecentGisPallet);
		if(callBack)  {
			callBack.call(null, poi);
		}
		newElements.push(poi);
	}
		
	if(this.isClusteringEnabled && this._clusterLayer) {
		this._clusterLayer.getSource().getSource().addFeatures(newElements);
	}	
	if(config.fitView) {
		this._cuecentGisPallet.fitView();
	}
};

/**
* Update the icon of POI Object in map.
* @param poi {Object} - POI Object
* @param icon {String} - Icon Path
*/
PoiElement.prototype.updateIcon = function(poi, icon) {
	var implObject = this._cuecentGisPallet.getImplObject();
	var style = implObject.updateMarkerIcon(poi, icon);
	if(this.isClusteringEnabled && this.clusterer) {
		var index = this.clusterer.markerList.indexOf(poi);
        this.clusterer.markerStyleList[index] = style;
	}	
};