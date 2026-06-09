/**
 * Method for creating marker
 * @vm111445
 */
OpenLayerMap.prototype.createMarker = function(elementObject,palletObject, markerOptions, latitude, longitude, events) {
	var styleConfig = {
		image :  new ol.style.Icon (({
			anchor: [0.5, 1],
			anchorXUnits: 'fraction',
			anchorYUnits: 'fraction',
			src: "CueGis/icons/marker32.png"
		}))
	};
	var text = markerOptions.text;
	if(text) {		
		styleConfig.text = new ol.style.Text (({
			textAlign: 'center',
			textBaseline: 'middle',
			font: text.font || 'Arial',
			//fill: new ol.style.Fill({color: text.color || 'BLACK'}),				
			fill: new ol.style.Fill({color: 'WHITE'}),				
			offsetX: 0,
			offsetY: 5,
			rotation: text.rotation ? (text.rotation * 0.0174532925) : 0,
			text : text.data,
			scale : text.scale || 1,
			stroke : new ol.style.Stroke({
				color : '#58ACFA',
				width : 10
			})
		}));
		if(text.textAlone) {
			delete(styleConfig.image);
		}
	}
	
	if(markerOptions.icon) {
		styleConfig.image =  new ol.style.Icon (({
			anchor: [0.5, 1],
			anchorXUnits: 'fraction',
			anchorYUnits: 'fraction',
			src: markerOptions.icon || "CueGis/icons/marker32.png"
		}));	
	}
	
	
    
	var markerStyle = new ol.style.Style(styleConfig);
	
    var markerFeature =  new ol.Feature({
        geometry: new ol.geom.Point(this.createLatLng(latitude, longitude))
    });
    markerFeature.setStyle(markerStyle);

    if(elementObject === null || elementObject === undefined) {
        // in case of non poi elemnet or tracking element       
        this.addFeature(markerFeature, elementObject._layer);		
    }

    if(!!elementObject && elementObject.isClusteringEnabled === false) {        
        this.addFeature(markerFeature, elementObject._layer);
    }

    markerFeature.draggable = markerOptions.draggable;

    if(events !== null) {
        this.assignEvents(elementObject, palletObject, events, markerFeature, markerFeature, this.markerHandler);
    }
    markerFeature._markerId = "Marker-"+(this.markerCounter++);
    markerFeature._icon = markerOptions.icon;
    markerFeature._highlightIcon = markerOptions.highlightIcon;
	markerFeature._isClustered = false;
	
    return markerFeature;
};


/**
 * Method to remove the marker
 * @vm111445
 */
OpenLayerMap.prototype.removeMarker = function(markerFeature, mapElement) {    
    this.removeFeature(markerFeature, mapElement._layer);	
    if(markerFeature._isFocussed && markerFeature._highlightType == "animation") {
        this.unfocus(markerFeature);
        if(markerFeature._highlight) {
            this.map.removeOverlay(markerFeature._highlight);
        }
    }
};

OpenLayerMap.prototype.enableMarker = function(markerFeature, mapElement) {    
    this.addFeature(markerFeature, mapElement._layer);	
    if(markerFeature._isFocussed && markerFeature._highlightType == "animation") {
        this.focus(markerFeature, mapElement, markerFeature._styleConfig);
        if(markerFeature._highlight) {
            this.map.addOverlay(markerFeature._highlight);
        }
    }
};

OpenLayerMap.prototype.getLatLngFromMarker = function(marker) {
    var latLng = marker.getPosition();
    var latLngArray = [];
    latLngArray[0] = latLng.lat();
    latLngArray[1] = latLng.lng();
    return latLngArray;
};

OpenLayerMap.prototype.markerHandler = function(events, mapObject,mapObjectWrapper, elementObject, palletObject, callBackMethod) {
    var coordinates = mapObject.getGeometry().getCoordinates();
    var pixel = events.originalEvent;
    var that = this;
    var implObject = palletObject.getImplObject();
    var CueEvents = implObject.getCuecentEventObject(coordinates);	
    callBackMethod.call(null, CueEvents,mapObjectWrapper,elementObject, palletObject, that, pixel.clientX , pixel.clientY);
};

/**
 * Update the position of marker
 * @param marker - Marker Object
 * @param config - JSON Object with the following properties
 *                  lat - latitude
 *                  lng - longitude
 */
OpenLayerMap.prototype.updateMarker = function(marker, config) {	
    var pos = this.createLatLng(config.lat, config.lng);
    marker.getGeometry().setCoordinates(pos);
    if(marker._isFocussed && marker._highlightType == "animation") {
        marker._highlight.setPosition(pos);
    }
};

OpenLayerMap.prototype.getMarkerPosition = function(marker) {
    var coords = marker.getGeometry().getCoordinates();
    return {
        lat : coords[1],
        lng : coords[0]
    };
};

OpenLayerMap.prototype.getMarkerPosition = function(marker) {
    var coords = marker.getGeometry().getCoordinates();
    return {
        lat : coords[1],
        lng : coords[0]
    };
};

OpenLayerMap.prototype.updateMarkerIcon = function(marker, icon) {
    var markerStyle = new ol.style.Style({
			image: new ol.style.Icon (({
				anchor: [0.5, 1],
				anchorXUnits: 'fraction',
				anchorYUnits: 'fraction',
				src: icon || "CueGis/icons/marker32.png"
			}))
	});
	marker.setStyle(markerStyle);
	marker._icon = icon || "CueGis/icons/marker32.png";	
	return markerStyle;
};