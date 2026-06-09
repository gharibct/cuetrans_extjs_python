OpenLayerMap.prototype.createFeatureContainer = function(id) {
    var overLay = new ol.layer.Vector({
        map : this.map,
        source : new ol.source.Vector({
            features : new ol.Collection(),
            useSpatialIndex : false
        })		
    });
    if(id) {
        overLay._cueGisId = id;
    }
    return overLay;
};

OpenLayerMap.prototype.addFeature = function(feature, layer) {
    layer.getSource().addFeature(feature);
};

OpenLayerMap.prototype.removeFeature = function(feature, layer) {
	try {
		layer.getSource().removeFeature(feature);
	} catch(e) {
		//console.log(e);
	}    
};

OpenLayerMap.prototype.showLayer = function(layer) {
    if(layer) {
		layer.setVisible(true);
	}        
};

OpenLayerMap.prototype.hideLayer = function(layer) {
    if(layer) {
		layer.setVisible(false);
	}        
};

OpenLayerMap.prototype.updateOpacity = function(layer, opacity) {  	
    layer.setOpacity(opacity);	
};

OpenLayerMap.prototype.getOpacity = function(layer) {  
    return layer.getOpacity();	
};

OpenLayerMap.prototype.initBaseMap = function(callBack) {
	var _this = this;
    if(_this._baseLayerType === undefined) {
        if(_this.printLogs === true) {
            console.log("Base map object not found");
        }
        return;
    }  
	var baseMapPlugin = _this._baseLayerType.toLowerCase();
    var aj = new AjaxRequest();
    aj.getRequest('CueGis/impl/baseMap/'+baseMapPlugin+".js", null, function() {
        if(this.readyState == 4 && this.status == 200) {
            var globalEval = eval;
            _this.baseMapImpl = globalEval(this.responseText);
            _this.baseMapImpl.init(_this);
			if(callBack) {
				callBack.call();
			}
        }
        if(this.readyState == 4 && this.status == 404) {
            if(_this.printLogs === true) {
                console.error("BaseMap module not found in the location "+'CueGis/plugins/baseMap'+baseMapPlugin+".js");
            }
        }
    });
};

/**
 * Change the type of MAP
 * @param - mapType (STRING) - One of these Values [ HYBRID, ROADMAP, SATELLITE, TERRAIN ]
 */
OpenLayerMap.prototype.setMapType = function(mapType) {		
	if(this.currentMapType == mapType) {
		return;
	}
	this.currentMapType = mapType;
	this.baseMapImpl.updateMapType(mapType, this);	
};