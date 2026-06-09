OpenLayerMap.prototype.polyLineHandler = function(event,mapObject,mapObjectWrapper,elementObject,palletObject,callBackMethod) {
    var that = this;
    var implObject = palletObject.getImplObject();
    if(elementObject.currentDistance) {
        elementObject.currentDistance = mapObject;
    }
    if(elementObject.currentRoute) {
        elementObject.currentRoute = mapObject;
    }
    var coordinates = event.coordinate;
    var pixel = events.originalEvent; 
    var CueEvents = implObject.getCuecentEventObject(coordinates);      
    callBackMethod.call(null, CueEvents,mapObject,elementObject, palletObject, palletObject.implObject, 
    		pixel.clientX , pixel.clientY);
};

OpenLayerMap.prototype.removePolyLine = function(polylineFeature, mapElement) {    
    this.removeFeature(polylineFeature, mapElement._layer);
};

OpenLayerMap.prototype.createPolyLine = function(polylineOptions, elementObject,palletObject, events, style) {

    var polyLine = new ol.geom.LineString([]);
    var polyLineFeature =  new ol.Feature ({
        geometry: polyLine
    });
    polyLineFeature.draggable = polylineOptions.draggable;
    if(style === undefined)  {
        polyLineFeature.setStyle(this.createStyle(polylineOptions));
    } else {
        polyLineFeature.setStyle(style);
    }    
    this.addFeature(polyLineFeature, elementObject._layer);

    if(events !== null && events !== undefined) {        
        this.assignEvents(elementObject, palletObject, events, polyLineFeature,polyLineFeature, this.polyLineHandler);       
    }

    return polyLineFeature;	
};

OpenLayerMap.prototype.getLatLngFromPolyline = function(polyLineFeature) {
    polyLineFeature.getGeometry().transform('EPSG:3857','EPSG:4326');
    var polyLineGeometry = polyLineFeature.getGeometry();
    var coordinatesArray = polyLineGeometry.getCoordinates();
    var coords = [];
    for(var index = 0 ; index < coordinatesArray.length; index++) {			
        var coord = [];
        coord.push(coordinatesArray[index][1]);
        coord.push(coordinatesArray[index][0]);
        coords.push(coord);
    }
    polyLineFeature.getGeometry().transform('EPSG:4326', 'EPSG:3857');
    return coords;
};

OpenLayerMap.prototype.addPointInPolyLine = function(polyLineFeature, latitude, longitude) {

    if(polyLineFeature !== null) {
        polyLineFeature.getGeometry().appendCoordinate(this.createLatLng(latitude, longitude));
    }
};

/**
 * Returns the GeoJSON for the polyline
 */
OpenLayerMap.prototype.getLatLngsFromPolyLine = function(polyline) {
    var geometry = polyline.getGeometry();
    geometry.transform('EPSG:3857','EPSG:4326');
    var parser = new ol.format.GeoJSON();
    var geoJson = parser.writeFeatures([polyline]);
    var geoJsonObj = JSON.parse(geoJson);	
    geometry.transform('EPSG:4326', 'EPSG:3857');	
    geoJsonObj = geoJsonObj.features[0].geometry;
    var crs = {};
    crs.type =  "name";
    crs.properties = {
            name : "EPSG:4326"
    };
    geoJsonObj.crs = crs;
    return geoJsonObj;
};