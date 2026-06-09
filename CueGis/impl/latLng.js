
OpenLayerMap.prototype.createLatLng = function(latitude, longitude) {
    return new ol.proj.transform([longitude, latitude], 'EPSG:4326', 'EPSG:3857')
}

OpenLayerMap.prototype.transformLatLng = function(latitude, longitude) {
    return new ol.proj.transform ([longitude, latitude],'EPSG:3857','EPSG:4326')
}

/**
 * This fn will return an array as [latitude, longitude]
 */
OpenLayerMap.prototype.getLatLngFromEvent = function(event) {
    return this.getLatLngFromCoordinate(event.coordinate);
}

/**
 * This fn will return an array as [latitude, longitude]
 */
OpenLayerMap.prototype.getLatLngFromCoordinate = function(coordinate) {
    var latLng = [];
    var temp = this.transformLatLng(coordinate[1],coordinate[0]);
    latLng[0] = temp[1];
    latLng[1] = temp[0];
    return latLng;
}

OpenLayerMap.prototype.getCuecentEventObject = function(coordinates) {
    var CueEvents = {};
    var latLng = this.getLatLngFromCoordinate(coordinates);
    CueEvents.lat = latLng[0];
    CueEvents.lng = latLng[1];
    CueEvents._coords = coordinates;
    return CueEvents;
}

OpenLayerMap.prototype.createCoordinate = function(lat, lng) {
    return [lng, lat];
}

/**
 * Method to get pixel from the coordinate
 * @vm111445
 */
OpenLayerMap.prototype.getPixelFromCoordinate = function(latitude,longitude) {
    var coordinatesArray = [latitude,longitude];
    return this.map.getPixelFromCoordinate(coordinatesArray);
}