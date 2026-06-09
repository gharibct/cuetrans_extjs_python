/**
 * Used to create FenceElement factory which enables to create and load different type of fences
 * @param fencingElementOptions - {container - HTML Node to which the factory is attached, fenceOptions - options for fence element, fenceRadius - radius of fence(used in circular fence) }
 * @returns
 */
function FencingElement(fencingElementOptions) {

    this.container = null;
    this.fenceOptions = null;
    this.fenceList = [];
    this.currentFence = null;
    this.drawFence = null;

    // 1 - Normal Fence Creation, 2- Free hand drawing
    this.drawMode = 2;
    this.fenceRadius = 10000;
    this.fenceHeight = 1000;
    this.fenceWidth = 1000;

    this.queryOption = undefined;

    // POLYGON, CIRCLE, RECTANGLE
    this.fenceType = "POLYGON";

    // For Fence as POI
    this.poiList = [];
    this.clusterer = undefined;

	this._layer = undefined;
	this._clusterLayer = undefined;
	
    if(fencingElementOptions == null) {
        console.log("fencingElementOptions cannot be null");
        return null;
    }

    this.metricConfig = undefined;

    for(var key in fencingElementOptions) {
        this[key] = fencingElementOptions[key];
    }

    this.printLogs = (this.printLogs==null)?false:true;

    if(this.container == null && fencingElementOptions == null) {
        console.log("container/fenceOptions cannot be null");
        return null;
    }
}

/**
 * Get the HTML node associated 
 */
FencingElement.prototype.getTargetElement = function() {
    return this.container;
}

/**
 * Handler for Events from Map
 */
FencingElement.prototype.mapEventHandler = function(event, palletObject) {

    var implObject = palletObject.getImplObject();
    var latLng = implObject.getLatLngFromEvent(event);
    if(this.drawMode == 1) {
        this._defaultDrawing(event, palletObject,implObject,latLng);
    }
};

FencingElement.prototype.eventHandler = function(evt, elementObject) {
    var implObject = this._cuecentGisPallet.getImplObject();	
    if(this.drawMode == 2) {
        if(implObject.enableDrawing == undefined) {
            return;
        }
        implObject.enableDrawing(this, implObject, this._cuecentGisPallet);
        implObject.isDrawMode = true;		
    }
}

FencingElement.prototype.updateQueryOptions = function(option) {
    this.queryOption = option;
}

FencingElement.prototype._defaultDrawing = function(event, palletObject,implObject,latLng) {
    if(this.fenceType == "POLYGON") {
        if(this.drawFence == null || this.drawFence == undefined || this.drawFence.fenceType != "POLYGON") {
            this.drawFence = implObject.createPolygon(this, palletObject, this.fenceOptions, this.events);
            this.drawFence.fenceType = "POLYGON";
            this.fenceList.push(this.drawFence);
            this.currentFence = this.drawFence;
        }
        implObject.addPointInPolygon(this.drawFence, latLng[0], latLng[1]);

    } else if(this.fenceType == "CIRCLE") {
        var center = implObject.createLatLng(latLng[0], latLng[1]);
        if(!this.events) {
            this.events = {};
        }
        this.drawFence = implObject.createCircle(this, palletObject, this.fenceOptions, center, this.fenceRadius, this.events);
        this.drawFence.fenceType = "CIRCLE";
        this.fenceList.push(this.drawFence);
        this.currentFence = this.drawFence;
    } else if(this.fenceType == "RECTANGLE") {
        this.drawFence = implObject.createRectangle(this, palletObject, 
                this.fenceOptions,implObject.createLatLng(latLng[0]+0.1, latLng[1]-0.1), 
                implObject.createLatLng(latLng[0]-0.1, latLng[1]+0.1), 
                this.events);
        this.drawFence.fenceType = "RECTANGLE";
        this.fenceList.push(this.drawFence);
        this.currentFence = this.drawFence;
    }
    this.drawFence.isNew = true;
    this.drawFence.pId = undefined;
};

/**
 * Complete event for this factory
 */
FencingElement.prototype.mapCompletedEvent = function(event, palletObject) {
    this.drawFence = null;
    this.currentFence = null;   
}

FencingElement.prototype.updateDrawMode = function(mode) {
    mode = mode.toLowerCase();
    if(mode == 'default') {
        this.drawMode = 1;
    } else if(mode == 'freehand') {
        this.drawMode = 2;
    } else {
        throw "Invalid Draw Mode, Possible values are Default or FreeHand";
    }
}

/**
 * Update the fence UI options
 * @param fenceOptions - (JSON OBJECT) Fence UI Options
 */
FencingElement.prototype.updateFenceOptions = function(fenceOptions) {
    this.fenceOptions = fenceOptions;
}

/**
 * Update the radius for circular fence
 * @param fenceRadiusInMeters - (NUMBER) Radius in Meters
 */
FencingElement.prototype.updateFenceRadius = function(fenceRadiusInMeters) {
    this.fenceRadius = fenceRadiusInMeters;
}

FencingElement.prototype.updateRectangleFenceDimension = function(height, width) {
    this.fenceHeight = height;
    this.fenceWidth = width;
}

/**
 * fenceData - JSON Object with the following properties
 *      geoJson - (JSON OBJECT)
 *      type - (STRING) CIRCLE | POLYGON | RECTANGLE
 *      config - (JSON OBJECT),
 *      cuecentGISPallet - (OBJECT)
 */
FencingElement.prototype.load = function(fenceData) {

	if(typeof fenceData.geoJson == "string") {
		fenceData.geoJson = JSON.parse(fenceData.geoJson);
	}
	
	if(fenceData.config == undefined) {
		fenceData.config  = {};
	}
	
	if(!fenceData.config.fenceOptions) {
		fenceData.config.fenceOptions = {};
	}
	var loadFenceOptions = fenceData.config.fenceOptions;
	// apply FencingElement defaults
	for(var key in this.fenceOptions) {
		if(this.fenceOptions.hasOwnProperty(key)) {
			if(loadFenceOptions[key] == undefined) {
				loadFenceOptions[key] = this.fenceOptions[key];
			}
		}
	}
	
	
    var coordinates = fenceData.geoJson.coordinates;
    if(fenceData.config.isPoiFence || fenceData.type == 'CIRCLE') {
        var geoFactory = new jsts.geom.GeometryFactory();
        var env = new jsts.geom.Envelope();
        var geo = geoFactory.createPolygon(env,null);
    }               
    var fencingElement = this;
    var palletObject = fenceData.cuecentGISPallet;
    var fence;
    var implObject = palletObject.getImplObject();
    if(coordinates != null) {
        var innerCoordinates = coordinates[0];
        var path = [];
        for(var innerCoordinatesIndex=0; innerCoordinatesIndex<innerCoordinates.length;innerCoordinatesIndex++) {
            var latLng = [];
            latLng[0] = innerCoordinates[innerCoordinatesIndex][1];
            latLng[1] = innerCoordinates[innerCoordinatesIndex][0];

            if(fenceData.config.isPoiFence || fenceData.type == 'CIRCLE') {
                var coord = new jsts.geom.Coordinate(latLng[0], latLng[1]);
                env.expandToIncludeCoordinate(coord);
            }                               

            path.push(latLng);
        }

        if(fenceData.config.isPoiFence) {
            fenceData.config.fenceOptions = {};
            fenceData.config.fenceOptions.editable = false;
            fenceData.config.fenceOptions.draggable = false;
            fenceData.config.fenceOptions.fillColor = fencingElement.fenceOptions.fillColor;
            fenceData.config.fenceOptions.fillOpacity = 0.5;
        }                           

        if(fenceData.type == "RECTANGLE") {
            fence = fencingElement.loadRectangleFence(fenceData.config.fenceId, path, fenceData.config.fenceOptions, fenceData.config.toolTip, fenceData.config.pan, palletObject, fenceData.config.isPoiFence);
        } else if(fenceData.type == "CIRCLE") {
            var centerCoord = geo.shell.centre();                                       
            var center = implObject.createLatLng(centerCoord.x, centerCoord.y);
            var radius = geo.shell.getHeight(); // need to work on that
            radius = radius/2;
            radius = radius * ((Math.PI/180) * 6378137);
            fence = fencingElement.loadCircleFence(fenceData.config.fenceId, center, radius, fenceData.config.fenceOptions, fenceData.config.toolTip, fenceData.config.pan, palletObject, fenceData.config.isPoiFence);
        } else {
            fence = fencingElement.loadFence(fenceData.config.fenceId, path, fenceData.config.fenceOptions, fenceData.config.toolTip, fenceData.config.pan, palletObject, fenceData.config.isPoiFence);  
        }                           

        fence.isNew = !!fenceData.config.isNew;

        if(fenceData.config.isPoiFence) {

            if(fenceData.config.hideFence == true) {               
                implObject.removePolygon(fencingElement.currentFence, fencingElement);
            }

            fence.isPoiFence = true;

            var centerCoord = geo.shell.centre();
            var point = geoFactory.createPoint(centerCoord);
            var poi = undefined;

            poi = implObject.createMarker(this, palletObject, {
                title : fenceData.config.fenceName,
                draggable : false
            }, centerCoord.x, centerCoord.y, null);
            fence.poi = poi;
            fencingElement.poiList.push(poi);
            if(fencingElement.isClusteringEnabled && fencingElement.clusterer) {
                implObject.addMarker(this.clusterer,poi, this.clusterer._source, true);
            }                           
        }
    }
	
	return fence;
}


/**
 * Load Fence for the given LatLng points
 * Used for Polygon
 */
FencingElement.prototype.loadFence = function(fenceId, latLNGs, fenceOptions, toolTip, pan, palletObject) {

    if(fenceOptions == undefined || fenceOptions == null) {
        fenceOptions = this.fenceOptions;
    } 

    var implObject = palletObject.getImplObject();	
    var currentFence = implObject.createPolygon(this, palletObject, fenceOptions,this.events);
    currentFence.fenceId = fenceId;
    currentFence.fenceType = "POLYGON";
    this.currentFence = currentFence;
    for(var index = 1; index < latLNGs.length; index++) {
        implObject.addPointInPolygon(currentFence, latLNGs[index][0], latLNGs[index][1]);
    }
    if(toolTip) {
        implObject.createDisplay(currentFence, toolTip, true);
    }	
    this.fenceList.push(currentFence);
    if(pan) {
        implObject.panTo(latLNGs[0][0], latLNGs[0][1]);		
    }
    return currentFence;
}

/**
 * Load Rectangle Fence
 */
FencingElement.prototype.loadRectangleFence = function(fenceId, paths, fenceOptions, toolTip, pan, palletObject) {
    var implObject = palletObject.getImplObject();


    if(fenceOptions == undefined || fenceOptions == null) {
        fenceOptions = this.fenceOptions;
    } 

    var currentFence = implObject.createRectangle(this, palletObject, 
            fenceOptions,
            implObject.createLatLng(paths[1][0], paths[1][1]), 
            implObject.createLatLng(paths[3][0], paths[3][1]), 
            this.events);
    currentFence.fenceId = fenceId;
    currentFence.fenceType = "RECTANGLE";
    this.currentFence = currentFence;
    if(toolTip) {
        implObject.createDisplay(currentFence,toolTip, true);
    }	
    this.fenceList.push(currentFence);
    if(pan) {
        implObject.panTo(paths[0][0], paths[0][1]);		
    }
    return currentFence;
};

/**
 * Load Circular Fence
 */
FencingElement.prototype.loadCircleFence = function(fenceId, center, radius, fenceOptions, toolTip, pan, palletObject) {

    if(fenceOptions == undefined || fenceOptions == null) {
        fenceOptions = this.fenceOptions;
    } 

    var implObject = palletObject.getImplObject();
    var currentFence = implObject.createCircle(this, palletObject, fenceOptions, center, radius, this.events);
    currentFence.fenceId = fenceId;
    currentFence.fenceType = "CIRCLE";
    this.currentFence = currentFence;
    if(toolTip != undefined) {
        implObject.createDisplay(currentFence, toolTip, true);
    }
    this.fenceList.push(currentFence);

    if(pan) {
        var center = implObject.getFenceCenter(currentFence);
        implObject.panTo(center.lat, center.lng);		
    }
    return currentFence;
};

/**
 * Get the LatLng from fence
 * @param fence - (OBJECT) Fence Object
 * @param palletObject - (CuecentGISPallet) CuecentGISPallet Object
 */
FencingElement.prototype.getLatLngFromFence = function(fence, palletObject) {
    var implObject = palletObject.getImplObject();
    if(fence.fenceType == "RECTANGLE") {
        return implObject.getLatLngFromRectangleFence(fence);
    } else if(fence.fenceType == "CIRCLE") {
        return implObject.getLatLngFromCircularFence(fence);
    } else {
        return implObject.getLatLngFromFence(fence);
    }	
}

/**
 * Update the fence Type
 * @param type - (STRING) Fence Type, Allowed types are POLYGON, CIRCLE, RECTANGLE
 */
FencingElement.prototype.updateFenceType = function(type) {
    this.fenceType = type;
}

/**
 * Remove the fence
 * @param fence - (OBJECT) Fence Object
 * @param palletObject - (CuecentGISPallet) CuecentGISPallet Object
 */
FencingElement.prototype.removeFence = function(fence) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.fenceList.length; i++) {
        if(fence === this.fenceList[i]) {
            index = i;
            break;
        }
    }
    if(index != -1) {
        if(fence.measureElement) {
            implObject.removeFenceDistanceElement(fence.measureElement);
            if(fence.radiusLine) {
                implObject.removePolyLine(fence.radiusLine, this);
            }
        }
        implObject.removePolygon(fence, this);
        if(fence.isPoiFence) {
            var poi = fence.poi;
            implObject.removeMarker(poi, this);
            if(this.isClusteringEnabled != undefined && this.isClusteringEnabled == true) {
                if(this.clusterer != undefined) {
                    implObject.clearClusterMarker(this.clusterer, poi);
                }       
            }
            this.poiList.splice(0,1);
        }
        this.fenceList.splice(index,1);

        return true;
    } else {
        if(this.printLogs) {
            console.log("fence not found");
        }
        return false;
    }
}


FencingElement.prototype.initClusterer = function(map, implObject) {
    var markerClustererConfig = {};
    if(this.clusterConfig) {			
        if(this.clusterConfig.imagePath) {
            markerClustererConfig.imagePath = this.clusterConfig.imagePath;	
        }
        if(this.clusterConfig.callBack) {
            markerClustererConfig.clustererCallBack = this.clusterConfig.callBack;	
        }			
    }
    this.clusterer = implObject.createMarkerClusterer(map, this.poiList, markerClustererConfig);
	this._clusterLayer = this.clusterer;
}

FencingElement.prototype.exportGeoJson = function(fence, palletObject) {	
    var geoJson = this.exportGeoJsonObject(fence, palletObject);	
    return JSON.stringify(geoJson);
}

FencingElement.prototype.exportGeoJsonObject = function(fence, palletObject) {
    var implObject = palletObject.getImplObject();
    var geoJson = undefined;
    if(fence.fenceType == "RECTANGLE") {
        geoJson =  implObject.getLatLngFromRectangleFence(fence);
    } else if(fence.fenceType == "CIRCLE") {
        geoJson =  implObject.getLatLngFromCircularFence(fence);
    } else {
        geoJson =  implObject.getLatLngFromFence(fence);
    }
    return geoJson;
}

FencingElement.prototype.clearAll = function(cuecentGISPallet) {
    var implObject = cuecentGISPallet.getImplObject();
    while (this.fenceList.length != 0) {
        this.removeFence(this.fenceList[0]);
    }    
}

FencingElement.prototype.getRadius = function(fence, CuecentGISPallet) {
    if(fence.fenceType != "CIRCLE") {		
        throw "Invalid request for this type of fence";
    }
    var implObject = CuecentGISPallet.getImplObject();	
    return implObject.getRadius(fence);
}

FencingElement.prototype.getDrawMode = function() {
    if(this.drawMode == 1) {
        return "DEFAULT";
    }
    if(this.drawMode == 2) {
        return "FREEHAND"
    }
}

FencingElement.prototype.getFenceCenter = function(fence) {
    return this._cuecentGisPallet.getImplObject().getFenceCenter(fence);
}

FencingElement.prototype.getFenceList = function() {
    return this.fenceList;
}

FencingElement.prototype.getNewFenceElements = function() {
    var fenceListRef = this.fenceList;
    var newFenceElements = [];
    for(var index=0; index<fenceListRef.length; index++) {
        if(fenceListRef[index].isNew) {
            newFenceElements.push(fenceListRef[index]);
        }
    }
    return newFenceElements;
}

FencingElement.prototype.getArea = function(config) {
    var fence = config.fence;
    if(fence == undefined) {
        fence = this.currentFence;
    }
    var implObject = this._cuecentGisPallet.getImplObject();	
    return implObject.getAreaForFence(fence, config.unit, config.calcType);
}

FencingElement.prototype.updateMetricConfig = function(metricConfig) {
    this.metricConfig = metricConfig;
}

FencingElement.prototype.getExtent = function(fenceExtent) {
	for(var index=0; index<this.fenceList.length; index++) {
		var fence = this.fenceList[index];
		var geo = fence.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(fenceExtent, extent);
	}
}

FencingElement.prototype.highLightFence = function(fence,style) {
	var implObject = this._cuecentGisPallet.getImplObject();	
	implObject.highLightFence(fence,style);
}

FencingElement.prototype.UnHighLightFence = function(fence) {
	var implObject = this._cuecentGisPallet.getImplObject();
	implObject.UnHighLightFence(fence);
}
FencingElement.prototype.showFence = function(fence) {
	var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
	var fenceData = {};
    for(var i=0; i<this.fenceList.length; i++) {
        if(fence === this.fenceList[i]) {
            index = i;
            break;
        }
    }
	
	if(index != -1) {
		fence.isHidden = false;
		implObject.addPolygonFeature(fence, this);
	}
}

FencingElement.prototype.showAll = function() {
  this.showLayer(); 
}

FencingElement.prototype.HideAll = function() {
    this.hideLayer();    
}

FencingElement.prototype.hideFence = function(fence) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.fenceList.length; i++) {
        if(fence === this.fenceList[i]) {
            index = i;
            break;
        }
    }
    if(index != -1) {
		fence.isHidden = true;
        if(fence.measureElement) {
            implObject.removeFenceDistanceElement(fence.measureElement);
            if(fence.radiusLine) {
                implObject.removePolyLine(fence.radiusLine, this);
            }
        }
        implObject.removePolygon(fence, this);
        if(fence.isPoiFence) {
            var poi = fence.poi;
            implObject.removeMarker(poi, this);
            if(this.isClusteringEnabled != undefined && this.isClusteringEnabled == true) {
                if(this.clusterer != undefined) {
                    implObject.clearClusterMarker(this.clusterer, poi);
                }       
            }
        }
        return fence;
    } else {
        if(this.printLogs) {
            console.log("fence not found");
        }
        return false;
    }
}

FencingElement.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
}

FencingElement.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.showLayer(this._clusterLayer);
	}
	
	var fenceList = this.fenceList;
	for(var i=0;i<fenceList.length;i++) {
		var fence = fenceList[i];
		fence.isHidden = false;		
		if(this.metricConfig) {
			if(fence.measureElement) {
				fence.measureElement.toolTipDiv.style.display = "block";				
			}
			if(fence.toolTips != undefined) {
				for(var f=0;f<fence.toolTips.length;f++) {
					fence.toolTips[f].toolTipDiv.style.display = "block";
				}
			}
		}		
	}	
}

FencingElement.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.hideLayer(this._clusterLayer);
	}	
	var fenceList = this.fenceList;
	for(var i=0;i<fenceList.length;i++) {
		var fence = fenceList[i];
		fence.isHidden = true;	
		if(this.metricConfig) {
			if(fence.measureElement) {
				fence.measureElement.toolTipDiv.style.display = "none";				
			}
			if(fence.toolTips != undefined) {
				for(var f=0;f<fence.toolTips.length;f++) {
					fence.toolTips[f].toolTipDiv.style.display = "none";
				}
			}
		}
	}	
}

FencingElement.prototype.setOpacity = function(opacity) {
	
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.updateOpacity(this._clusterLayer, opacity);
	}
	if(this.metricConfig) {
		var fenceList = this.fenceList;
		for(var i=0;i<fenceList.length;i++) {
			var fence = fenceList[i];
			if(fence.measureElement) {
				fence.measureElement.toolTipDiv.style.opacity = opacity;				
			}
			if(fence.toolTips != undefined) {
				for(var f=0;f<fence.toolTips.length;f++) {
					fence.toolTips[f].toolTipDiv.style.opacity = opacity;
				}
			}
		}
	}
}

FencingElement.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
}

FencingElement.prototype.pan = function(fence, fitView) {
	this._cuecentGisPallet.implObject.panFence(fence);
	if(fitView == true) {
		this._cuecentGisPallet.implObject.fitGeometryInMap(fence.getGeometry());
	}
}

FencingElement.prototype.setFenceDrawCallBack = function(fn) {
	if(!this.queryOption) {
		return;
	}
	this.queryOption.callBack = fn;
}