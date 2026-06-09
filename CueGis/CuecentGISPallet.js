/**
 * Cuecent GIS Map Provider
 * @param palletOptions - (JSON OBJECT) {
 * 	container : (HTML NODE) div element where the map is going to be dispalyed
 *  zoomContainer : (HTML NODE) Element Whose click event will enable Select area and zoom option in Map
 *  printLogs - (BOOLEAN) Enable Logging for this class
 *  mapOptions - (JSON OBJECT) Options for Map
 *  enablePallet - (BOOLEAN) true to enable CuecentGISPallet Menu
 * }
 * @param implObject - Map Implementation - Eg : Google Maps Adapter object
 * @returns
 */
function CuecentGISPallet(palletOptions, implObject) {
	
	if(palletOptions === null && implObject === null) {
		console.log("palletOptions and implObject cannot be null");
		return null;
	}
	
	this.container = null;
	
	this.map = null;
	
	this.selectElement = null;
	
	this.elementObjectList = [];
	
	this.zoomContainer = undefined;
	
	this.implObject = implObject;

	this._isGetLatLngMode = false;
	
	this.isDrawTextMode = false;
	
	for(var key in palletOptions) {
		this[key] = palletOptions[key];
	}
	
	this.printLogs = (this.printLogs===null)?false:true;
	
	if(this.container === null || this.mapOptions === null) {
		console.log("container and mapOptions in palletOptions cannot be null");
		return null;
	}
	
	if(this.printLogs) {
		console.log("Creating map based on mapOptions");
	}
	
	// Disabling default UI
	if(this.mapOptions) {
		this.mapOptions.disableDefaultUI = true;
		this.mapOptions.zoomControl = true;		
	}
		
	this.map = this.implObject.createMap(this.container, this.mapOptions, this.mapEventHandler(this), this);
	
	var that = this;
		
	if((this.map === null || this.map === undefined) && this.printLogs) {
		console.log("Map Creation failed");
		return null;
	}
	
	if(this.printLogs) {
		console.log("Map Creation completed successfully");
	}
}

/**
 * Event Handler for events from Map
 */
CuecentGISPallet.prototype.mapEventHandler = function(palletObject) {
	 return function(event) {

	 	if(palletObject._isGetLatLngMode === true) {	 		
	 		if(palletObject.mapClickListener !== undefined) {
	 			palletObject.mapClickListener.call(null, palletObject.implObject.getCuecentEventObject(event.coordinate));
	 		}	 		
	 		//palletObject.disableGetLatLng();
	 		return;
	 	}
		
		if(palletObject.isDrawTextMode) {			
			if(palletObject.drawTextHandler) {
				palletObject.drawTextHandler.call(this, [event.browserEvent.clientX, event.browserEvent.clientY]);
				palletObject._drawTextPosition = event.coordinate;
			}
			palletObject.isDrawTextMode = false;
			return;
		}

		if(palletObject.selectElement !== null &&
			palletObject.selectElement !== undefined) {
			if(palletObject.selectElement.mapEventHandler !== null &&
				palletObject.selectElement.mapEventHandler !== undefined) {
				if(this.printLogs) {
					console.log("Invoking the mapEventHandler method of the currently selected Element");
				}
				palletObject.selectElement.mapEventHandler(event, palletObject);
			}
		}
	};
};

/**
 * Event Handler for the DIV Element attached
 * palletObject - CuecentGISPallet
 * elementObject - (POI/Fencing/Event element)
 */
CuecentGISPallet.prototype.elementEventHandler = function(palletObject, elementObject) {
	return function(event) {
	
		if(palletObject.selectElement !== null && 
			palletObject.selectElement !== undefined) {
			if(palletObject.selectElement.mapCompletedEvent !== null &&
				palletObject.selectElement.mapCompletedEvent !== undefined) {
				if(this.printLogs) {
					console.log("Invoking the mapCompletedEvent method of the previously selected Element");
				}
				palletObject.selectElement.mapCompletedEvent(event, palletObject);
			}
		}
		
		palletObject.selectElement = null;
		
		if(elementObject.eventHandler !== null && 
			elementObject.eventHandler !== undefined) {
			if(this.printLogs) {
				console.log("Invoking the eventHandler method of the currently selected Element");
			}
			elementObject.eventHandler(event, elementObject);
		}
		
		palletObject.selectElement = elementObject;
	};
};

/**
 * Add the element to the CuecentGISPallet
 * Element can be FencingElement, POIElement, EventElement etc
 */
CuecentGISPallet.prototype.addElement = function(elementObject, skipElementPush) {	
	
    elementObject._cuecentGisPallet = this;
	if(this.printLogs) {
		console.log("Adding a Element to CuecentGISPallet");
	}
	
	if(skipElementPush === undefined) {
		this.elementObjectList.push(elementObject);
	}
	
	var targetElement = elementObject.getTargetElement();
		
	if(targetElement !== null && targetElement !== undefined) {
		if(this.printLogs) {
			console.log("Adding click Event to the target Element ");
		}
		
		if(targetElement.addEventListener) {
			targetElement.addEventListener('click', this.elementEventHandler(this, elementObject), false);
		} else if (targetElement.attachEvent) {
			targetElement.attachEvent('onclick', this.elementEventHandler(this, elementObject));
		}
	}
	
	if(elementObject.createLayer) {
		elementObject.createLayer.call(elementObject, this);
	}
	
	if(elementObject.isClusteringEnabled) {
		elementObject.initClusterer(this.map, this.implObject);						
	}
	
};


/**
 * Returns the Map Adapter ( Example: Google Maps adapter)
 */
CuecentGISPallet.prototype.getImplObject = function() {
	return this.implObject;
};

/**
 * Set the Map Type
 * @param type - Available Inputs are HYBRID, ROADMAP, SATELLITE, TERRAIN
 * @param palletObject
 */
CuecentGISPallet.prototype.setMapType = function(type) {
	var mapImpl = this.getImplObject();
	mapImpl.setMapType(type);
};


/**
 *  Stop the GIS Palette Element Selection
 */
CuecentGISPallet.prototype.stopElementSelection = function() {
	this.selectElement = null;
	if(this.implObject.isDrawMode === true) {
		this.implObject.stopDrawing();
	}
};

/**
 * Clear All elements in this Palette from the Map
 */
CuecentGISPallet.prototype.clearElementsInMap = function() {

	var elements = this.elementObjectList;
	for(var index in elements) {
		var element = elements[index];
		if(element.clearAll) {
			//try {
				element.clearAll(this);
			//} catch(e) {
			//	console.log("Error while processing ");
			//	console.log(element);
		//	}
			
		}
	}	
};

/*
* Updates the current element in Cuecent GIS Pallet
* @param elementObject - Instance of FencingElement || POiElement || TrackingElement || LineBufferElement
*/
CuecentGISPallet.prototype.updateCurrentElement = function(elementObject) {
	if(elementObject._cuecentGisPallet === undefined) {
		elementObject._cuecentGisPallet = this;
	}

	if(this.selectElement !== null && this.selectElement !== undefined) {
		if(this.selectElement.mapCompletedEvent !== null &&
			this.selectElement.mapCompletedEvent !== undefined) {
			if(this.printLogs) {
				console.log("Invoking the mapCompletedEvent method of the previously selected Element");
			}
			this.selectElement.mapCompletedEvent(null, this);
		}
	}
	this.selectElement = null;
	if(elementObject.eventHandler !== null &&
		elementObject.eventHandler !== undefined) {
		if(this.printLogs) {
			console.log("Invoking the eventHandler method of the currently selected Element");
		}
		elementObject.eventHandler(undefined, elementObject);
	}		
	this.selectElement = elementObject;
};

CuecentGISPallet.prototype.enableDragZoom = function() {
	if(this.zoomContainer) {
		this.implObject.initDragZoom(this.zoomContainer);
	}
};

CuecentGISPallet.prototype.refreshMap = function() {	
	this.implObject.refreshMap();
};

CuecentGISPallet.prototype.geoCode = function(config) {	
	this.implObject.geoDecode(config.address, config.callBack, config.limit, config.filters);
};

CuecentGISPallet.prototype.enableGetLatLng = function() {
	this._isGetLatLngMode = true;
};

CuecentGISPallet.prototype.disableGetLatLng = function() {
	this._isGetLatLngMode = false;
};

CuecentGISPallet.prototype.setMapClickListener = function(callBack) {
	this.mapClickListener = callBack;
};

CuecentGISPallet.prototype.reverseGeoCode = function(latitude, longitude, callBack) {
    this.implObject.reverseGeoDecode({
        lat : latitude,
        lng : longitude
    }, callBack);
};

CuecentGISPallet.prototype.fitView = function() {
	var extent = this.map.getView().calculateExtent(this.map.getSize());
	var elements = this.elementObjectList;
	var currentViewExtent = ol.extent.createEmpty();
	for(i=0;i<elements.length;i++) {
		var element = elements[i];
		if(element.getExtent) {
			element.getExtent(currentViewExtent);
		}
	}
	if(currentViewExtent.indexOf(Infinity) == -1) {
		this.implObject.fitExtent(currentViewExtent, this.map.getSize());			
	} else {
		console.log("Invalid Extent");
	}
};

CuecentGISPallet.prototype.focus = function(feature) {
	this.implObject.focus(feature);
};

CuecentGISPallet.prototype.unfocus = function(feature) {
	this.implObject.unfocus(feature);
};

CuecentGISPallet.prototype.showLayer = function(type) {
	this.implObject.showLayer(type);
};

CuecentGISPallet.prototype.hideLayer = function(type) {
	this.implObject.hideLayer(type);
};

CuecentGISPallet.prototype.loadBookMarks = function(config) {
	this.implObject.loadBookMarks(config);
};

CuecentGISPallet.prototype.getBookMarks = function() {
	return this.implObject.getBookMarks();
};

CuecentGISPallet.prototype.getZoomLevel = function() {
	return this.implObject.getZoomLevel();
};

CuecentGISPallet.prototype.setZoomLevel = function(zoomLevel) {
	this.implObject.setZoomLevel(zoomLevel);
};

CuecentGISPallet.prototype.setOpacity = function(opacity) {
	this.implObject.updateMapOpacity(opacity);
};

CuecentGISPallet.prototype.showMap = function() {
	this.implObject.showMap();
};

CuecentGISPallet.prototype.hideMap = function() {
	this.implObject.hideMap();
};

CuecentGISPallet.prototype.updateContainer = function(container) {
	this.implObject.updateMapContainer(container);
	this.refreshMap();
};

CuecentGISPallet.prototype.addZoomHandler = function(handler) {
	this.implObject.addZoomHandler(handler);	
};

CuecentGISPallet.prototype.removeZoomHandler = function(handler) {
	this.implObject.removeZoomHandler(handler);
};

CuecentGISPallet.prototype.addDragHandler = function(handler) {
	this.implObject.addDragHandler(handler);
};

CuecentGISPallet.prototype.removeDragHandler = function(handler) {
	this.implObject.removeDragHandler(handler);
};

CuecentGISPallet.prototype.showWeather = function() {
	this.implObject.showWeather();
};

CuecentGISPallet.prototype.hideWeather = function() {
	this.implObject.hideWeather();
};

/**
 * Initialize the ToolBar(Palette)
 */
CuecentGISPallet.prototype.initPallet = function() {
	if(this.enablePallet) {
		CueGis.Pallete.init(this);
	}
};

CuecentGISPallet.prototype.search = function(config) {
	if(config.type === null || config.type === undefined) {
		return;
	}
	var result = [];
	var mapElements = this.elementObjectList;
	var propChain = undefined;
	switch(config.type) {
		case "PID" : 
			var searchBy = config.searchBy || "toolTip";			
			if(searchBy.indexOf(".")!= -1) {
				propChain = searchBy.split(".");
			}
			for(var index=0;index<mapElements.length;index++) {
				var mapElement = mapElements[index];
				if(mapElement.constructor === TrackingElement) {
					var pids = mapElement.trackingElementList;
					for(var pidIndex = 0; pidIndex<pids.length;pidIndex++) {
						var pid = pids[pidIndex];
						var pidMeta = pid.metaData.metaData;					
						if(pidMeta === undefined || pidMeta === null) {
							continue;
						}						
						if(propChain == undefined) {							
							if(pidMeta[searchBy]!=undefined && ((pidMeta[searchBy].indexOf(config.searchText))!=-1)) {							
								result.push(pid);
								if(config.singleResult) {
									return result;
								}
							}
						} else {							
							var prop;
							var prop = pidMeta;
							for(var pcIndex=0;pcIndex<propChain.length;pcIndex++) {
								prop = prop[propChain[pcIndex]];
							//}
							if(prop.indexOf(config.searchText) != -1) {
								result.push(pid);
								if(config.singleResult) {
									return result; 
								}
							}
							}
						}						
					}
				}
			}
			break;
	}
	return result;
}