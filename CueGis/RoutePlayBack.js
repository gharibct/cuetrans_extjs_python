/**
 * @class
 * @author MS111209
 * @summary RoutePlayBack Constructor
 * @classdesc RoutePlayBack is used to create a Route PlayBack functionality for a route. 
 * @param config {JSONObject} - Configuration properties
 * @param config.routeGeoJson {JSONObject} - GeoJSON of Route.  
 * @param config.routeElement {Object} - Either routeGeoJson or routeElement is required.
 * @param config.duration {NUMBER} - Minimun duration for play back in milliseconds, defaults to 10 seconds.
 * @param config.icon {STRING} - Path of image to be used in play back.
 * @param config.title {STRING} - Tool tip displayed over the playback icon.
 * @param config.sliderContainer {HTMLElement} - which will holds the slider associated with the route play back.
 * @param config.palletObj {CuecentGISPallet} - CuecentGISPallet object
 * @param config.markerEvents {JSONObject} - JsonObject with key as event name and handler function as value.
 *  	Each handler function will receive the following arguments " event, markerObj, nullObj, gisPallet, windowObj , x, y "
 * @param config.playBackHandler {JSONObject} - playBack state handler object.
 * @param config.playBackHandler.play {Function} - Function to be invoked when "play" state is reached
 * @param config.playBackHandler.pause {Function} - Function to be invoked when "pause" state is reached 
 * @param config.playBackHandler.stop {Function} - Function to be invoked when "stop" state is reached
 * @param config.doEveryFrame {Function} - Function to be invoked during every frame of callBack. This function will be 
 * 										   called with  position object with lat and lng properties. Inside the function "this" refers to 
 * 										   RoutePlayBack instance.
 *  note : routeGeoJson or routeElement is required to draw route.	

 */
function RoutePlayBack(config) {
	this.routeGeoJson = undefined;
    this.duration = 10000;
    this.icon = undefined;
    this.title  = undefined;
    this.sliderContainer = undefined;
    this.palletObj = undefined;
    for(var prop in config) {
        if(config.hasOwnProperty(prop)) {
            this[prop] = config[prop];
        }	
    }

    this._state = undefined;
    this._timerId = undefined;
    this._marker = undefined;
    this._index = 1;
    this._points = undefined;
    this._timeForEachFrame = undefined;
    this._slider = undefined;
    this._playBackMarkers = [];
    this.implObject = this.palletObj.getImplObject();
	this.poiEle = new PoiElement({	
	});
	this.palletObj.addElement(this.poiEle);
    if(this.routeGeoJson === undefined) {
        if(this.routeElement && this.routeElement.currentRoute.geoJson) {
            this.routeGeoJson = this.routeElement.currentRoute.geoJson;
        } else {
            throw "Route Data is not available";            
        }		
    }
		
	this.initDuration();
	
    if(this.sliderContainer !== undefined) {
		
		var pbs = document.getElementById('PlayBackSlider');
		if(pbs != undefined) {
			var inputs = pbs.getElementsByTagName("input");
			for(var i=0;i<inputs.length;i++) {
				var inputElement = inputs[i];
				if(inputElement.name == "playbackRange") {
					pbs.removeChild(inputElement);
				}				
			}
		}
		
        this._slider = CueGis.utils.DOM.createElement({
            element : 'input',
            attr : {
                type : 'range',
                name : 'playbackRange',
                min : 1,
                max : (this.routeGeoJson.coordinates.length),
                value : 1,
                step : 1
            }
        }, this.sliderContainer, true);
        var that = this;
        CueGis.utils.DOM.addEvent(this._slider, 'mouseup', function() {	
            if(that._state === undefined || that._state == 'STOP') {
                return;
            }
            that._index = this.value;
            if(that._state === 'PLAY') {
                that.play(that.palletObj);
            }			
        });
        CueGis.utils.DOM.addEvent(this._slider, 'mousedown', function() {	
            if(that._state === undefined || that._state === 'STOP') {
                return;
            }		
            //that.pause();
        });	
        CueGis.utils.DOM.addEvent(this._slider, 'input', function() {			
            if(that._state === undefined || that._state === 'STOP') {
                return;
            }
            that._index = this.value;
            that._stepOver(this.value);
        });
    }
}


/**
 *  
 * @private  
 */
RoutePlayBack.prototype._action = function(scope, implObject) {
    return function() {	
        if(scope._points.length<scope._index ||  scope._points[scope._index] === undefined) {
            scope.stop();
        } else {
            scope._stepInto();		
        }		
    };
};

/**
 * 
 * @private  
 */
RoutePlayBack.prototype._stepInto = function() {
		
	var pos = {
        lat : this._points[this._index][1],
        lng : this._points[this._index][0],
		rotate : true
    };
    this.implObject.updateMarker(this._marker, pos);
	
	if(this.doEveryFrame !== undefined) {
		this.doEveryFrame.call(this, pos);
	}
	
    var position = this.implObject.getMarkerPosition(this._marker);
    var isInside = this.implObject.isPointInBound(this.palletObj.map, position);

    if(!isInside) {	    
        this.implObject.panTo(position.lat, position.lng);
    }
    if(this._slider) {
        this._slider.value = this._index;
    }    
    this._index++;
};

/**
 * 
 * @private  
 */
RoutePlayBack.prototype._stepOver = function(position) {

    if(this._points.length <= position ||  this._points[position] === undefined) {
        //this.stop();
    } else {
        this._index = position;	
        this.implObject.updateMarker(this._marker, {
            lat : this._points[this._index][1],
            lng : this._points[this._index][0]
        });      

        position = this.implObject.getMarkerPosition(this._marker);
        var isInside = this.implObject.isPointInBound(this.palletObj.map, position);	
        if(!isInside) {	    
            this.implObject.panTo(position.lat, position.lng);
        }
        if(this._slider) {
            this._slider.value = this._index;
        }        
        this._index++;
    }	
};

/**
 * Clear the current playBackInstance. 
 * @private  
 */
RoutePlayBack.prototype._selfDestruct  =function() {
    if(this._timerId !== undefined) {
        clearInterval(this._timerId);
    }
    this._state = undefined;
    this._timerId = undefined;
    this._marker = undefined;
    this._index = 1;
    this._points = undefined;
    this._timeForEachFrame = undefined;
    this.routeGeoJson = 0;
    this.duration = 10000;
    this.icon = undefined;
    this.title  = undefined;	
};

/**
 * Returns html elememt associated with this element. 
 * @private 
 * @return target {HTMLElement}
 */
RoutePlayBack.prototype.getTargetElement = function() {
    return null;
};

/**
 * Returns the extent based on the geomentries this element contains
 * @private
 * @param pbMarkerExtent - Object where the extent based on this elements geomentries will append to
 */
RoutePlayBack.prototype.getExtent = function(pbMarkerExtent) {
	for(var index=0; index<this._playBackMarkers.length; index++) {
		var pbMarker = this._playBackMarkers[index];
		var geo = pbMarker.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(pbMarkerExtent, extent);
	}
};


RoutePlayBack.prototype.initDuration = function() {
	this.duration = Number(this.duration);
	// if non integer value is used in duration, then default value will be used
	this.duration = isNaN(this.duration) ? 10000 : this.duration;
};

// End of private methods


/**
 * Starts the Route Play Back from start position
 * @param {CuecentGISPallet} - CuecentGISPallet instance
 */
RoutePlayBack.prototype.play = function(palletObject) {	

    if(this._state === "PLAY") {
        return;
    }	

    if(this.routeElement) {
        this.routeGeoJson = this.routeElement.currentRoute.geoJson;
    } 

    var implObject = palletObject.getImplObject();
    this.implObject = implObject;
    this._points = this.routeGeoJson.coordinates;

    if(this._state === "PAUSE") {
        this._timerId = setInterval(this._action(this, implObject), this._timeForEachFrame);
        this._state="PLAY";
		if(this.playBackHandler && this.playBackHandler.play) {
			this.playBackHandler.play.call(null);
		}
        return;
    }

    if(this._marker === undefined) {
        this._marker = implObject.createMarker(this.poiEle, palletObject, {
            icon : this.icon,
            title : this.title,
            draggable : false
        },this._points[0][1], this._points[0][0], this.markerEvents);
		
		this.poiEle.poiList.push(this._marker);
		
        this._marker.routePlayBackObj = this;
        this._playBackMarkers.push(this._marker);
		if(this.animation) {
			implObject.focus(this._marker, {} , {
				animation : true,
				animationClass : this.animationClass
			});
		}
		
    } else {
        implObject.updateMarker(this._marker, {
            lat : this._points[0][1],
            lng : this._points[0][0]
        });
    }

    if(this._points.length>0) {
        this._timeForEachFrame = this.duration/this._points.length;	
		console.log(this._timeForEachFrame);
        this._timerId = setInterval(this._action(this, implObject), this._timeForEachFrame);
        this._state="PLAY";
    }
	
	if(this.playBackHandler && this.playBackHandler.play) {
		this.playBackHandler.play.call(null);
	}
};

/**
 * Pause the Route Play Back 
 */
RoutePlayBack.prototype.pause = function() {
    this._state="PAUSE";
    clearInterval(this._timerId);
	if(this.playBackHandler && this.playBackHandler.pause) {
		this.playBackHandler.pause.call(null);
	}
};

/**
 * Resume the Route Play Back 
 * @param {CuecentGISPallet} - cuecentGisPallet instance
 */
RoutePlayBack.prototype.resume = function(palletObject) {	
    this.play(palletObject);
	if(this.playBackHandler && this.playBackHandler.resume) {
		this.playBackHandler.resume.call(null);
	}
};

/**
 * Stops the Route Play Back 
 */
RoutePlayBack.prototype.stop = function() {
	
	if(this._state === "STOP") {
        return;
    }
	
    this._state="STOP";
	if(this.playBackHandler && this.playBackHandler.stop) {
		this.playBackHandler.stop.call(null);
	}
    this._index = 1;
    clearInterval(this._timerId);
};

/**
 * Remove the Route Play Back
 */
RoutePlayBack.prototype.clear = function() {	
    var index = this._playBackMarkers.indexOf(this._marker);
    if(index != -1) {
        this._playBackMarkers.splice(index,1);
		this.poiEle.removePOI(this._marker);        
        this._selfDestruct();
    }    
};

/**
 * Returns the current state of Play Back. 
 * <br/> Possible values are PLAY, PAUSE, STOP
 * @returns State{String} - PLAY || PAUSE || STOP
 */ 
RoutePlayBack.prototype.getState = function() {
    if(this._state === undefined) {
        return "STOP";
    }
    return this._state;
};

/**
 * Clear all available play backs
 */
RoutePlayBack.prototype.clearAll = function() {
	this.poiEle.clearAll(this.palletObj);
	return;
};

/**
 * Update the routeElement used in this playBack
 * @param routeElement {RouteElement}  -routeElement instance
 */
RoutePlayBack.prototype.updateRouteElement = function(routeElement) {
    if(routeElement) {
        this.routeGeoJson = routeElement.currentRoute.geoJson;
    } 
};

/**
 * Update the duration of playBack
 * @param duration {Number}  - duration in milliseconds
 */
RoutePlayBack.prototype.updateDuration = function(duration) {
	this.duration = duration;
	this.initDuration();
};