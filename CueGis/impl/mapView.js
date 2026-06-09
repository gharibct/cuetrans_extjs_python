OpenLayerMap.prototype.createView = function(center, mapOptions) {
    return new ol.View({
        center : center, 
        zoom : mapOptions.zoom || 5,
        maxZoom : mapOptions.maxZoom || 21,
		minZoom : mapOptions.minZoom || 3
    });
}

/**
 * For loading bookmarks
 */
OpenLayerMap.prototype.loadBookMarks = function(bookMarkObj) {
    var map = this.map;var coord = []
    if(bookMarkObj != null) {
        var lat = Number(bookMarkObj.latitude);
        var lng = Number(bookMarkObj.longitude);
        var zoomLvl = Number(bookMarkObj.zoomLevel);
        if(lat.isLatitude() && lng.isLongitude()) {
            coord = this.createLatLng(lat, lng);
        }	
        map.getView().setCenter(coord);
        map.getView().setZoom(zoomLvl);
    }
}

/**
 *
 * For getting bookmarks
 */
OpenLayerMap.prototype.getBookMarks = function() {
    var jsonStruct = {};
    var map = this.map;
    var coord = map.getView().getCenter();
    var lat = coord[0]; var lng = coord[1];
    var tmpCoord = this.transformLatLng(lng,lat);
    var zoomLvl = map.getView().getZoom();
    jsonStruct.latitude = tmpCoord[1];
    jsonStruct.longitude = tmpCoord[0];
    jsonStruct.zoomLevel = zoomLvl;	
    return jsonStruct;
}

/**
 * For getting the zoomlevel
 *
 */
OpenLayerMap.prototype.getZoomLevel = function() {
    return this.map.getView().getZoom();
}

/**
 *
 * For setting the zoomLevel
 */
OpenLayerMap.prototype.setZoomLevel = function(zoomLevel) {
    if (zoomLevel!= null && zoomLevel!= "" && zoomLevel!= undefined){
        var zoomLvl = Number(zoomLevel);
        return this.map.getView().setZoom(zoomLvl);
    }
}

/**
 * Pan to the given position
 * @params (NUMBER) latitude, (NUMBER) longitude
 */
OpenLayerMap.prototype.panTo = function(latitude, longitude) { 
    var coord = [longitude, latitude];
    if(latitude.isLatitude() && longitude.isLongitude()) {
        coord = this.createLatLng(latitude, longitude);
    }
	this.pan(coord);
}

OpenLayerMap.prototype.pan = function(coords) {  
    this.map.getView().setCenter(coords);
}


OpenLayerMap.prototype.initDragZoom = function(zoomContainer) {
    CueGis.utils.DOM.addEvent(zoomContainer, 'click', function(){

    });
};

OpenLayerMap.prototype.isPointInBound = function(map, latLng) {
    var extent = map.getView().calculateExtent(map.getSize())
    var bool = ol.extent.containsCoordinate(extent, [latLng.lng, latLng.lat]);
    return bool;
}

/**
 * Refresh the map UI
 */
OpenLayerMap.prototype.refreshMap = function(area) {
    var this_ = this;
    if(this_._googleMap != undefined) {
        var center = this_._googleMap.getCenter();			
        google.maps.event.trigger(this_._googleMap, "resize");			
        this_._googleMap.setCenter(center); 			
    }	
    // For OL
    var view = this_.map.getView();
    view.setCenter(view.getCenter());
    this_.map.updateSize();		
}

OpenLayerMap.prototype.fitGeometryInMap = function(geometry) {
    this.map.getView().fit(geometry, this.map.getSize());
}


OpenLayerMap.prototype.getExtent = function() {
	return this.map.getView().calculateExtent(this.map.getSize());
}