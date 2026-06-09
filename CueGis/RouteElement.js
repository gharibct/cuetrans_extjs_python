/**
 * Construction function used to create RouteElement
 * @param routeElementOptions is a JSONObject with the following properties  
 * 	 events : {eventName : handlerName} 
 * @returns
 */
function RouteElement(routeElementOptions) {
    this.drawnRoutes = [];
    this.currentRoute = null;
    this.eventHandler = null;
    this.points = [];
	this._layer = undefined;
    for(var key in routeElementOptions) {
        this[key] = routeElementOptions[key];
    }
	this._directionIcon = 'CueGis/icons/arrowD.png';
	this._defaultRouteOption = {
			useRouteFinder : false,
			strokeColor : "#8000FF",
			strokeWidth : 3,
			showDirection : false,
			fitView : true
	};   
}

/**
 * Find the route and return geoJSON of the route
 * @param locations - Array - containing the list of places, First item represent the source, last item represent  destination and intermediate
 * items represents the way points used for determining the route
 * @param callBack - function to be called after finding the route. this function will receive "routeResult" object
 * which is a JSON Object
 * @param palletObject - Cuecent GIS Pallet object
 */
RouteElement.prototype.findRoute = function(config, palletObject) {

    var implObject = palletObject.getImplObject();
	var locations = config.locations || [];
	var callBack = config.callBack || function(){};
	var type = config.type || "findRoute";
	
    if(locations.length<2) {
        throw "Atleast two locations are required";
    }

    var source = locations[0];
    var destination = locations[locations.length-1];
    var wayPoints = [];
    if(locations.length >2) {
        for(var wayPointIndex=1;wayPointIndex<(locations.length-1); wayPointIndex++) {
            wayPoints.push({
                location : locations[wayPointIndex]
            });
        }
    }

    var routeOptions = {
            source : source,
            destination : destination,
            wayPoints : wayPoints,
            getSingleResult : true,
			type : type
    };

    implObject.findRoute(routeOptions, function(routeResult) {
        callBack.call(null, routeResult);
    });
}

/**
 * Draw route for the given GeoJSON data
 * @param routeGeoJson - Geo JSON of route
 * @param routeOptions - JSON Object with properties {
 * 	useRouteFinder : (BOOLEAN) true to enable intelligent route detection. (defaults to true)
 *  callBack : (FUNCTION) to be excuted, after route is drawn
 * 	strokeColor : HTML Color code,
 * 	strokeWidth : Width of route in pixels
 *  showDirection : (BOOLEAN) true to show direction markers 
 *  fitView : (BOOLEAN) true to fit the entire route in map view
 * } 
 * @param palletObject - Cuecent GIS Pallet object
 * @throws "Invalid GeoJSon"
 */
RouteElement.prototype.drawRoute = function(routeGeoJson, routeOptions, palletObject, callBack) {

	this._applyDefaultValues(routeOptions); 
	if(palletObject == undefined) {
        palletObject = this._cuecentGisPallet;
    }
    var implObject = palletObject.getImplObject();
	
    var geoJson, route;
	
    try {
        if(Object.prototype.toString.call(routeGeoJson) == '[object String]') {
            geoJson = JSON.parse(routeGeoJson);
        } else if(Object.prototype.toString.call(routeGeoJson) == '[object Object]') {
            geoJson = routeGeoJson;
        }	
    } catch(e) {
		implObject.logMsg("Invalid GeoJSON", 2);
        throw "Invalid GeoJSon";
    }	
    
    var latLngs = geoJson.coordinates;
    var points = [];	
	/* DEV LOG  implObject.logMsg("Total Points in GeoJSON : "+latLngs.length, 4);  */
    for(var latLngIndex=0; latLngIndex<latLngs.length; latLngIndex++) {
        var latLng = latLngs[latLngIndex];		
        points.push(latLng[1]+" "+latLng[0]);
    }	
    var this_ = this;	
    var originalCoords = latLngs;
    
	if(routeOptions.lineDash == undefined) {
		routeOptions.lineDash = [1, 10];
	}
	
	if(routeOptions.useRouteFinder == false) {      	
		if(routeOptions.showDirection) {
			route  = implObject.createPolyLine(routeOptions,this_,palletObject, this_.events, this_.getStyleFunction(routeOptions));
		} else {
			route  = implObject.createPolyLine(routeOptions,this_,palletObject, this_.events);
		}
     
        route.geoJson = geoJson;
        route.draggable = false;
        var coords = route.geoJson.coordinates;			
        for(var latLngIndex=0; latLngIndex<coords.length; latLngIndex++) {
            var latLng = coords[latLngIndex];		
            implObject.addPointInPolyLine(route, latLng[1], latLng[0]);				
        }
		// Fit route in map view
		if(routeOptions.fitView) {
			this.fitRouteToView(route);
		}
        this_.drawnRoutes.push(route);
        this_.currentRoute = route;
        if(callBack != undefined) {
            callBack.call(null, this_);
        }		
        return;		
    }

    this.findRoute({
		locations : points,
		type : 'formatRoute',
		callBack : function(routeResult) {
			if(routeResult.status == true) {
				/*if(pan == true) {
					implObject.panTo(latLngs[0][1],latLngs[0][0]);
				}*/				
				if(routeOptions.showDirection) {
					route  = implObject.createPolyLine(routeOptions,this_,palletObject, this_.events, this_.getStyleFunction(routeOptions));
				} else {
					route  = implObject.createPolyLine(routeOptions,this_,palletObject, this_.events);
				}
				route.geoJson = routeResult.routes[0].geoJson;
				route.draggable = false;
				var coords = route.geoJson.coordinates;
				
				/* DEV LOG */ implObject.logMsg("Total Points in GeoJSON : "+latLngs.length, 4);
				
				for(var latLngIndex=0; latLngIndex<coords.length; latLngIndex++) {
					var latLng = coords[latLngIndex];		
					implObject.addPointInPolyLine(route, latLng[1], latLng[0]);				
				}
				
				if(routeOptions.fitView) {
					this_.fitRouteToView(route);
				}		
				
				this_.drawnRoutes.push(route);
				this_.currentRoute = route;
				if(callBack != undefined) {
					callBack.call(null, this_);
				}
			}		
		} 
	},palletObject);
};

/**
 * Remove the route
 */
RouteElement.prototype.remove = function(route, palletObject) {

    var implObject = palletObject.getImplObject();
    var index = -1;
    for(var i=0; i<this.drawnRoutes.length; i++) {
        if(route === this.drawnRoutes[i]) {
            index = i;
            break;
        }
    }

    if(index != -1) {
       // this._removeStartEndMarkers(index, implObject);
        implObject.removePolyLine(route, this);
        this.drawnRoutes.splice(route,1);		
        return true;
    } else {
        if(this.printLogs) {
            console.log("Route Element not found");
        }
        return false;
    }
};

RouteElement.prototype.clearAll = function(palletObject) {
    if(palletObject == undefined) {
        palletObject = this._cuecentGisPallet;
    }
    var implObject = palletObject.getImplObject();
    var that = this;
    implObject.clearAllElements(this.drawnRoutes, function(route) {
        //that._removeStartEndMarkers(route, implObject);
    }, this);   
}

RouteElement.prototype.getTargetElement = function() {
    return null;
}

RouteElement.prototype._removeStartEndMarkers = function(route, implObject) {
    if(route.srcMarker) {
        implObject.removeMarker(route.srcMarker);
    }
    if(route.dstMarker) {
        implObject.removeMarker(route.dstMarker);
    }
}

RouteElement.prototype.getStyleFunction = function(routeOptions) {
	var this_ = this;
    return function(feature, resolution) {
        feature = this;
		var geometry = feature.getGeometry();
		var mileStones = this_._getMileStones(geometry);	
		var required = true;
		if(mileStones == 0) {
			required = false;
		}
        var styles = [
                      // linestring
                      new ol.style.Style({
                          stroke: new ol.style.Stroke({
                              color: routeOptions.strokeColor || '#ffcc33',
                              width: routeOptions.strokeWidth || 2,
							  lineDash: routeOptions.lineDash,
                          })
                      })
                      ];	
		var index = 1;	
		
        geometry.forEachSegment(function(start, end) {				
			
			if(index%mileStones == 0 || !required) {				
				var dx = end[0] - start[0];
				var dy = end[1] - start[1];
				var rotation = Math.atan2(dy, dx);				
				styles.push(new ol.style.Style({
					geometry: new ol.geom.Point(end),
					image: new ol.style.Icon({
						src: this_._directionIcon,
						anchor: [0.75, 0.5],
						rotateWithView: false,
						rotation: -rotation
					})
				}));
				index++;
				return;
			}
			index++;
			return false;
        });		
        return styles;
    }
};

RouteElement.prototype.fitRouteToView = function(route) {
    var implObject = this._cuecentGisPallet.getImplObject();
	implObject.fitGeometryInMap(route.getGeometry())
}

RouteElement.prototype._applyDefaultValues = function(routeOptions) {
	if(routeOptions == undefined) {
		routeOptions = this._defaultRouteOption;
		return;
	}	
	if(routeOptions.useRouteFinder == undefined) {
		routeOptions.useRouteFinder = this._defaultRouteOption.useRouteFinder;
	}
	if(routeOptions.strokeColor == undefined) {
		routeOptions.strokeColor = this._defaultRouteOption.strokeColor;
	}
	if(routeOptions.strokeWidth == undefined) {
		routeOptions.strokeWidth = this._defaultRouteOption.strokeWidth;
	}
	if(routeOptions.showDirection == undefined) {
		routeOptions.showDirection = this._defaultRouteOption.showDirection;
	}
	if(routeOptions.fitView == undefined) {
		routeOptions.fitView = this._defaultRouteOption.fitView;
	}
}

RouteElement.prototype._updateDirectionIcon = function(iconPath) {
	this._directionIcon = iconPath;
}

RouteElement.prototype._getMileStones = function(geometry) {	
	var km = Math.floor((geometry.getLength())/1000);
	var points = geometry.getCoordinates().length;         
	var mileStones = points/km;   // mileStones
	if(points<20){
		return 0;
	}
	
	var resolution = this._cuecentGisPallet.map.getView().getResolution();
	var map = this._cuecentGisPallet.map;
	var size = this._cuecentGisPallet.map.getSize();	
	var hbox = (size[0]*resolution)/1000;
	var vbox = (size[1]*resolution)/1000;
	var avgValue = Math.ceil((hbox+vbox)/2);
	var bestViewPoints = avgValue/10;
	
	mileStones = mileStones * bestViewPoints;
	mileStones = Math.floor(mileStones);
	
	return mileStones;
}


RouteElement.prototype.getExtent = function(routeExtent) {
	for(var index=0; index<this.drawnRoutes.length; index++) {
		var route = this.drawnRoutes[index];
		var geo = route.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(routeExtent, extent);
	}
}

/**
 * Creates a new layer for he mapElement. Should be used internally by the framework only
 */
RouteElement.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
}

/**
 * Shows the layer used for this mapElement.
 */
RouteElement.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.showLayer(this._clusterLayer);
	}	
}


/**
 * Hides the layer used for this mapElement
 */
RouteElement.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.hideLayer(this._clusterLayer);
	}	
}

/**
 * Sets the opacity of the layer used for this mapElement
 * opacity - NUMBER from 0-1
 *  Eg : 0.5
 */
RouteElement.prototype.setOpacity = function(opacity) {	
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.updateOpacity(this._clusterLayer, opacity);
	}	
}

/**
 * Returns the opacity of the layer used for this mapElement
 */
RouteElement.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
}