OpenLayerMap.prototype.initRouting = function() {
    var _this = this;
    if(_this.routing === undefined) {
        if(_this.printLogs === true) {
            console.log("Routing object not found");
        }
        return;
    }
    if(_this.routing.module === undefined) {
        if(_this.printLogs === true) {
            console.log("Routing module not found");
        }
        return;
    }	
    var aj = new AjaxRequest();
    aj.getRequest('CueGis/impl/routing/'+_this.routing.module+".js", null, function() {
        if(this.readyState == 4 && this.status == 200) {
            var globalEval = eval;
            _this.routing.impl = globalEval(this.responseText);
            _this.routing.impl.init(_this.routing);
        }
        if(this.readyState == 4 && this.status == 404) {
            if(_this.printLogs === true) {
                console.error("Routing module not found in the location "+'CueGis/plugins/'+_this.routing.module+".js");
            }
        }
    });
};

OpenLayerMap.prototype.DirectionServiceResult = {
        OK : 'OK',
        INVALID_REQUEST :'INVALID_REQUEST',
        MAX_WAYPOINTS_EXCEEDED : 'MAX_WAYPOINTS_EXCEEDED',
        NOT_FOUND : 'NOT_FOUND',
        OVER_QUERY_LIMIT : 'OVER_QUERY_LIMIT',
        REQUEST_DENIED : 'REQUEST_DENIED',
        UNKNOWN_ERROR : 'UNKNOWN_ERROR',
        ZERO_RESULTS : 'ZERO_RESULTS'
};

OpenLayerMap.prototype.findRoute = function(findRouteOptions, callBack) {
    if(this.routing === undefined) {
        return false;
    }
    if(this.routing.impl === undefined) {
        return false;
    }
	if(findRouteOptions.type !== "formatRoute") {
		this._parseForNames(findRouteOptions);	
	}    
    this.routing.impl.findRoute(findRouteOptions, callBack);
};

OpenLayerMap.prototype._parseForNames = function(findRouteOptions) {
    var locations = [];
    locations.push(findRouteOptions.source);
    var wp = findRouteOptions.wayPoints;
    for(var i=0; i<wp.length; i++) {
        locations.push(wp[i].location);
    }
    locations.push(findRouteOptions.destination);	
    var updatedLocations = this.geocoding.impl.bulkGeoCode(locations);	
    findRouteOptions.source = updatedLocations[0];
    findRouteOptions.destination = updatedLocations[updatedLocations.length-1];
    var interms = updatedLocations.slice(1, updatedLocations.length-1);
    findRouteOptions.wayPoints = [];
    for(i=0;i<interms.length;i++) {
        var obj = {};
        obj.location = interms[i];
        findRouteOptions.wayPoints.push(obj);
    }	
};