OpenLayerMap.prototype.initGeoCoder = function() {
    var _this = this;
    if(_this.geocoding === undefined) {
        if(_this.printLogs === true) {
            console.log("Geocoding object not found");
        }
        return;
    }
    if(_this.geocoding.module === undefined) {
        if(_this.printLogs === true) {
            console.log("Geocoding module not found");
        }
        return;
    }	
    var aj = new AjaxRequest();
    aj.getRequest('CueGis/impl/geocoding/'+_this.geocoding.module+".js", null, function() {
        if(this.readyState == 4 && this.status == 200) {
            var globalEval = eval;
            _this.geocoding.impl = globalEval(this.responseText);
            _this.geocoding.impl.init(_this.geocoding);
        }
        if(this.readyState == 4 && this.status == 404) {
            if(_this.printLogs === true) {
                console.error("Geocoding module not found in the location "+'CueGis/plugins/'+_this.geocoding.module+".js");
            }
        }
    });
};

OpenLayerMap.prototype.geoDecode = function(address, callBack, limit, filters) {
    if(this.geocoding === undefined) {
        return false;
    }
    if(this.geocoding.impl === undefined) {
        return false;
    }
    this.geocoding.impl.geoCode(address, callBack, limit, filters);
};

OpenLayerMap.prototype.reverseGeoDecode = function(latLng, callBack) {
    if(this.geocoding === undefined) {
        return false;
    }
    if(this.geocoding.impl === undefined) {
        return false;
    }
    this.geocoding.impl.reverseGeoCode(latLng, callBack);
};
