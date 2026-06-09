/**
 * Tracking Element Factory
 * This method used a create a TrackingElement Factory which is used to load Tracking Elements in vehicle
 * @param trackingElementOptions - (JSON OBJECT) {
 * 	container : (HTML NODE) to which this element is linked to
 *  markerOptions : UI Options - same as markerOptions of POI Element
 * }
 * @returns
 */
function TrackingElement(trackingElementOptions) {

    this.container == null;
    this.markerOptions = {};
    this.eventHandler = null;
    this.trackingElementList = [];
    this.currentEvent = null;
    this.highlightIcon = undefined;
    this.isClusteringEnabled = false;
    this.clusterer = {};
    this.clusterConfig = {};
	this._layer = undefined;
	this._clusterLayer = undefined;
	
    if(trackingElementOptions == null || trackingElementOptions == undefined) {
        console.log("trackingElementOptions cannot be null or undefined");
        return null;
    }

    for(var key in trackingElementOptions) {
        this[key] = trackingElementOptions[key];
    }

    if(this.highlightIcon == undefined) {
        this.highlightIcon = "CueGis/icons/marker32.png";
    }
    
    this.printLogs = (this.printLogs==null)?false:true;

    if(this.container == null && this.markerOptions == null) {
        console.log("container/markerOptions cannot be null");
        return null;
    }
}

TrackingElement.prototype.initClusterer = function(map, implObject) {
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
}

/**
 * Update the marker options of the Event Object
 * @param markerOptions
 */
TrackingElement.prototype.updateMarkerOption = function(markerOptions) {
    this.markerOptions = markerOptions;
};

/**
 * Returns the target HTML Element which is responsible to add Events from user view
 * @returns
 */
TrackingElement.prototype.getTargetElement = function() {
    return this.container;
};

TrackingElement.prototype.createEvent = function(config, palletObject) {
    var implObject = palletObject.getImplObject();	
    var markerOptions = this.markerOptions;
    if(config.markerOptions != undefined && config.markerOptions != null) {
        markerOptions = config.markerOptions;
    }	
    var event = implObject.createMarker(this, palletObject, markerOptions, parseFloat(config.latitude), parseFloat(config.longitude), this.events);
    event.pId = config.eventId;
	event.metaData = config;
    this.addEventsToList(event,implObject, config.isBulkLoading);

    if(config.toolTip != undefined && config.toolTip != null) {
        implObject.createDisplay(event,config.toolTip);
    }

    if(config.pan) {
        implObject.panTo(config.latitude, config.longitude);		
    }
	return event;
};

/**
 * Load a Tracking Element in Map
 * @param config - (JSON OBJECT) 
 * 		markerOptions - (JSON OBJECT) Same as POI Marker Options
 * 		latitude - (NUMBER)
 * 		longitude - (NUMBER)
 * 		eventId - (STRING) Unique Identifier, pID
 * 		toolTip - (STRING) Tool tip to be displayed on hovering over the Tracking element
 * 		pan - (BOOLEAN) true to pan to that Tracking Element
 * @param palletObject - CuecentGISPallet object
 * 		
 */
TrackingElement.prototype.loadTrackingElement = function(config, palletObject) {
    return this.createEvent(config, palletObject);
}


TrackingElement.prototype.addEventsToList = function(marker,implObject, isBulkLoading) {
    this.trackingElementList.push(marker);	
    if(this.isClusteringEnabled && this.clusterer) {
        implObject.addMarker(this.clusterer,marker, this._clustererSrc, isBulkLoading);
    }
}

TrackingElement.prototype.getLatLngFromMarker = function(event, palletObject) {
    var implObject = palletObject.getImplObject();
    return implObject.getLatLngFromMarker(event);
};

/**
 * Remove the TrackingElement from Map
 * @param trackingElement - Element to be removed from Map
 * @param - Cuecent GIS Pallet Object
 */
TrackingElement.prototype.remove = function(trackingElement, skipClusterClear) {

    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.trackingElementList.length; i++) {
        if(trackingElement === this.trackingElementList[i]) {
            index = i;
            break;
        }
    }

    if(index != -1) {
		
		if(trackingElement.route != undefined) {
			implObject.removePolyLine(trackingElement.route, this);
		}	
        implObject.removeMarker(trackingElement, this);
		this.trackingElementList.splice(index,1);  
		if(this.isClusteringEnabled && this.clusterer && !skipClusterClear) {          
			implObject.clearClusterMarker(this.clusterer, trackingElement);
        }		
        return true;
    } else {
        if(this.printLogs) {
            console.log("Tracking Element not found");
        }
        return false;
    }
};

TrackingElement.prototype.loadRoute = function(config) {
	
	if(config.geoJson == undefined) {
		console.error("GeoJSON is missing");
		return;
	}

	var implObject = this._cuecentGisPallet.getImplObject();
	
	if(config.routeOptions && config.routeOptions.lineDash == undefined) {
	    config.routeOptions.lineDash = [1, 10];	    
	}	
	
	var route  = implObject.createPolyLine(config.routeOptions,this,this._cuecentGisPallet, config.events);    
    var latLngs = config.geoJson.coordinates;
    for(var latLngIndex=0; latLngIndex<latLngs.length; latLngIndex++) {
        var latLng = latLngs[latLngIndex];		
        implObject.addPointInPolyLine(route, latLng[1], latLng[0]);
    }
	config.trackingElement.route = route;			
}


TrackingElement.prototype.clearAll = function(cuecentGISPallet) {
    var implObject = cuecentGISPallet.getImplObject();  
    while (this.trackingElementList.length != 0) {
       this.remove(this.trackingElementList[0], true);
    }  
	this._clusterLayer.getSource().getSource().clear(true);	
}

/**
* Highlight a POI 
* poi - poi to be highlighted
* styleConfig - JSON Object with the following properties
* 	icon - (STRING) URL for the icon to be used as highlight icon
*   animation - (BOOLEAN) true to enable CSS Animation around the existing icon
*   animationClass - (STRING) css class name to be used for animation, if not given default animation class will be used
* Note 1 : While using animation, poi should not be moved or it should be made non movable
*/
TrackingElement.prototype.highlight = function(poi, styleConfig) {
	 var implObject = this._cuecentGisPallet.getImplObject();
	 implObject.focus(poi, this, styleConfig);
}

/**
* Unhighlight a POI 
* poi - poi to be highlighted
* This will restore the old icon of the poi
*/
TrackingElement.prototype.unHighlight = function(poi) {
	 var implObject = this._cuecentGisPallet.getImplObject();
	 implObject.unfocus(poi);
}

TrackingElement.prototype.getExtent = function(trackingElementExtent) {
	for(var index=0; index<this.trackingElementList.length; index++) {
		var trackingElement = this.trackingElementList[index];
		var geo = trackingElement.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(trackingElementExtent, extent);
	}
}

TrackingElement.prototype.hidePOI = function(marker) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.trackingElementList.length; i++) {
        if(marker === this.trackingElementList[i]) {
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

TrackingElement.prototype.hideAll = function() {	
    this.hideLayer();
}

TrackingElement.prototype.showPOI = function(marker) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.trackingElementList.length; i++) {
        if(marker === this.trackingElementList[i]) {
            index = i;
            break;
        }
    }
    if(index != -1) {
        implObject.addMarker(this.clusterer,marker);
		marker.isHidden = false;
        return true;
    } else {
        if(this.printLogs) {
            console.log("Marker not found");
        }
        return false;
    }
}

TrackingElement.prototype.showAll = function() {	
  this.showLayer();
}

/**
 * Creates a new layer for he mapElement. Should be used internally by the framework only
 */
TrackingElement.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
}

/**
 * Shows the layer used for this mapElement.
 */
TrackingElement.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.showLayer(this.clusterer);
	}	
	var list = this.trackingElementList;
	for(var i=0;i<list.length; i++) {
		var marker = list[i];
		marker.isHidden = false;
	}
}

/**
 * Hides the layer used for this mapElement
 */
TrackingElement.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.hideLayer(this.clusterer);
	}	
	var list = this.trackingElementList;
	for(var i=0;i<list.length; i++) {
		var marker = list[i];
		marker.isHidden = true;
	}
}

/**
 * Sets the opacity of the layer used for this mapElement
 * opacity - NUMBER from 0-1
 *  Eg : 0.5
 */
TrackingElement.prototype.setOpacity = function(opacity) {	
		
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.updateOpacity(this.clusterer, opacity);
	}	
}

/**
 * Returns the opacity of the layer used for this mapElement
 */
TrackingElement.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
}

TrackingElement.prototype.pan = function(trackingElement, fitView) {
	this._cuecentGisPallet.implObject.panPOI(trackingElement);
	if(fitView == true) {
		this._cuecentGisPallet.implObject.fitGeometryInMap(trackingElement.getGeometry());
	}
}

TrackingElement.prototype._centerObserve = function() {
	var _this  = this;	
	return function() {
		var inViewPois = [];
		var map = _this._cuecentGisPallet.map;
		var mapExtent = map.getView().calculateExtent(map.getSize());
		if(_this._isObserve) {
			var pois = _this.trackingElementList;
			for(var i=0;i<pois.length;i++) {
				var poi = pois[i];
				if(ol.extent.containsCoordinate(mapExtent, poi.getGeometry().getCoordinates())) {
					inViewPois.push(poi);
				}
			}
			_this._observeCallBack.call(null, inViewPois);
		}
	}
}

TrackingElement.prototype.startObserve = function(callBack) {
	this._observeCallBack = callBack;
	this._isObserve = true;	
	this._cuecentGisPallet.implObject._baseView.on('change:center', this._centerObserve());
	this._cuecentGisPallet.implObject._baseView.on('change:resolution', this._centerObserve());	
}

TrackingElement.prototype.stopObserve = function() {
	this._isObserve = false;
	this._cuecentGisPallet.implObject._baseView.un('change:center', this._centerObserve);
	this._cuecentGisPallet.implObject._baseView.un('change:resolution', this._centerObserve);	
}

/**
* Insert large number of TrackingElements's in map.
* @param config {JsonObject}
* @param config.items {Array} - Array of POI Configs (Refer config of loadTrackingElement()
* @param config.callBack {Function} - Function to be executed after every insert. POI will be passed as the argumnet for that function.
* @param config.fitView {Boolean} - boolean to enable fit view after loading elements
*/
TrackingElement.prototype.loadTrackingElements = function(config) {
	var newElements = [];
	var items = config.items;
	var callBack = config.callBack;
	for(var index=0; index<items.length; index++) {
		var item = items[index];
		item.isBulkLoading = true;
		var poi = this.loadTrackingElement(item, this._cuecentGisPallet);
		if(callBack)  {
			callBack.call(null, poi);
		}
		newElements.push(poi);
	}
	this._clusterLayer.getSource().getSource().addFeatures(newElements);
	if(config.fitView) {
		this._cuecentGisPallet.fitView();
	}
}