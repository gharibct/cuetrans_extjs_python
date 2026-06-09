/**
 * This class is implemented to find the distance between two markers.
 * @vm111445
 */
function DistanceElement(distanceElementOptions) {

	this.container = null;
	this.distanceOptions = null;
	this.distMarkerOptions = null;
	this.currentDistance = null;
	this.list = [];
	this.metricConfig = null;
	this.queryOption = undefined;
	this._layer = undefined;
		
	if(distanceElementOptions == null) {
		console.log("distanceElementOptions cannot be null");
		return null;
	}

	for(var key in distanceElementOptions) {
		this[key] = distanceElementOptions[key];
	}

	this.printLogs = (this.printLogs==null)?false:true;

	if(this.metricConfig == undefined) {
		this.metricConfig = {
			type : 'geodisc',
			unit : 1
		};
	}
		
	if(this.container == null && distanceElementOptions == null) {
		console.log("container/distanceElementOptions cannot be null");
		return null;
	}
}

/**
 * Get the HTML node associated 
 */
DistanceElement.prototype.getTargetElement = function() {
	return this.container;
}

/**
 * Handler for Events from Map
 */
DistanceElement.prototype.mapEventHandler = function(event, palletObject) {
	//
}

DistanceElement.prototype.eventHandler = function(evt, elementObject) {
   var implObject = elementObject._cuecentGisPallet.getImplObject();
	// implObject.createDistanceElement(this);   
   implObject.enableDrawing(this, implObject, this._cuecentGisPallet);
   implObject.isDrawMode = true;	
   
}

/**
 * Complete event for this factory
 */
DistanceElement.prototype.mapCompletedEvent = function(event, palletObject) {	
	this.currentDistance = null;
}


/**
* Return the diatance of DistanceElement
*/
DistanceElement.prototype.getDistance = function(marker, palletObject, metricConfig) {
	if(metricConfig == undefined) {
		metricConfig = this.metricConfig;
	}
	var implObject = palletObject.getImplObject();
	return implObject.getLineLength(marker, metricConfig);
}



DistanceElement.prototype.remove = function(item) {
	var implObject = this._cuecentGisPallet.getImplObject(); 
	implObject.removeDistanceElement(item, this);  
}

DistanceElement.prototype.clearAll = function(cuecentGISPallet) { 
    var implObject = cuecentGISPallet.getImplObject();  
	if(this.list){
		for(var i=0;i<this.list.length; i++) {
			this.remove(this.list[i]);
		}
	}    
}
/**
* metricConfig is a JSON Object with the properties
*	unit : 1-meteres 2-feet 3-kilometers 4-miles 
/
*/
DistanceElement.prototype.updateMetricConfig = function(metricConfig) {
	this.metricConfig = metricConfig;
}

DistanceElement.prototype.updateQueryOptions = function(option) {
    this.queryOption = option;
}

DistanceElement.prototype.getExtent = function(distEleExtent) {
	for(var index=0; index<this.list.length; index++) {
		var distEle = this.list[index];
		var geo = distEle.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(distEleExtent, extent);
	}
}

DistanceElement.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
}

DistanceElement.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.showLayer(this._clusterLayer);
	}
	var features = this.list  ;
	for(var index=0; index<features.length; index++) {
		var feature = features[index];
		feature.measureToolTip.toolTipDiv.style.display = "block";
		if(feature.toolTips != undefined) {
			for(var f=0;f<feature.toolTips.length;f++) {
				feature.toolTips[f].toolTipDiv.style.display = "block";
			}
		}
	}
}

DistanceElement.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.hideLayer(this._clusterLayer);
	}
	
	var features = this.list  ;
	for(var index=0; index<features.length; index++) {
		var feature = features[index];
		feature.measureToolTip.toolTipDiv.style.display = "none";
		if(feature.toolTips != undefined) {
			for(var f=0;f<feature.toolTips.length;f++) {
				feature.toolTips[f].toolTipDiv.style.display = "none";
			}
		}
	}	
	
}

DistanceElement.prototype.setOpacity = function(opacity) {
	
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.updateOpacity(this._clusterLayer, opacity);
	}
	
	var features = this.list;
	for(var index=0; index<features.length; index++) {
		var feature = features[index];
		feature.measureToolTip.toolTipDiv.style.opacity = opacity;
		if(feature.toolTips != undefined) {
			for(var f=0;f<feature.toolTips.length;f++) {
				feature.toolTips[f].toolTipDiv.style.opacity = opacity;
			}
		}
	}
}

DistanceElement.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
}