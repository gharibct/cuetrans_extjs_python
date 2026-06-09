OpenLayerMap.prototype.clearClusterMarker = function(clusterer, feature) {
    if(feature != undefined) {
        clusterer.getSource().getSource().removeFeature(feature);
    }
}

/**
 * To create marker clusterer
 */
OpenLayerMap.prototype.createMarkerClusterer = function(markerClustererConfig) {

    var source = new ol.source.Vector({
        features: []
    });

    var clusterSource = new ol.source.Cluster({
        distance: 32,
        source: source
    });

    var clusterLayer = new ol.layer.Vector({
        source: clusterSource
    });
	var this_ = this;
    clusterLayer.markerList = [];
    clusterLayer.markerStyleList = [];
    clusterLayer.markerHighlightStyleList = {};
    clusterLayer.styleCache = {};
	clusterLayer._source = source;
	
	if(markerClustererConfig.events) {
		clusterLayer.events = markerClustererConfig.events;
	}
	
    clusterLayer.setStyle(function(feature, res){
		if(this.dragging) {
			return;
		}
        var allFeatures = feature.get('features');
        var length = allFeatures.length;	
        var radius = 10;
		if(length>99 && length <= 999) {
			radius = 15;
		} else if(length>999){
			radius = 20;
		}
					
        if(length == 1) {
            var poi = allFeatures[0];
            var index = clusterLayer.markerList.indexOf(poi);
            if(poi._isFocussed == true && poi._highlightType == "icon") {				
                feature.setStyle(clusterLayer.markerHighlightStyleList[poi._markerId]);				
            } else {				
                if(clusterLayer.markerStyleList[index] != null) {			
                    feature.setStyle(clusterLayer.markerStyleList[index]);
                }
            }
			poi._isClustered = false;
			poi.clusterEvents = undefined;
            return ;
        } else {
            var style = clusterLayer.styleCache[length];
            if(style == undefined) {
                style = [new ol.style.Style({
                    image : new ol.style.Circle({
                        radius : radius,
                        stroke : new ol.style.Stroke({
                            color : markerClustererConfig.strokeColor
                        }),
                        fill : new ol.style.Fill({
                            color : markerClustererConfig.fillColor
                        })
                    }),
                    text : new ol.style.Text({
                        text : length == 1 ? "?" : length.toString(),
                                fill : new ol.style.Fill({
                                    color : markerClustererConfig.strokeColor
                                })
                    })			
                })];
                clusterLayer.styleCache[length] = style;
            } 
            feature.setStyle(clusterLayer.styleCache[length]);
			feature._isClustered = true;
			feature.clusterEvents = clusterLayer.events;
        }		
    });

    this.map.addLayer(clusterLayer);
    return clusterLayer;
}

OpenLayerMap.prototype.addMarker = function(clusterLayer, poi, _clustererSrc, isBulkLoading){
	
	if(poi == null || clusterLayer == null){
        return;
    }	
    var thisObject = this;
	if(!isBulkLoading) {
		if(_clustererSrc) {
		    _clustererSrc.addFeature(poi);
		} else {
			clusterLayer.getSource().getSource().addFeature(poi);	
		}
	}
    var style = poi.getStyle();   
	clusterLayer.markerList.push(poi);    
	clusterLayer.markerStyleList.push(style);
    clusterLayer.markerHighlightStyleList[poi._markerId] = style;
}


OpenLayerMap.prototype.clusterStyle = function(featureCache, featureStyleCache, styleCache) {
    return function(feature, resolution) {	
        var featureList = feature.get('features');
        var size = featureList.length;
        if(size == 1) {
            var index = featureCache.indexOf(featureList[0]);
            if(featureStyleCache[index] != null) {
                featureList[0].setStyle(featureStyleCache[index]);
            }
        } else {
            for(var i = 0; i<size;i++) {
                featureList[i].setStyle(new ol.style.Style({}));
            }
            var style = styleCache[size];
            if (!style) {
                style = [new ol.style.Style({
                    image: new ol.style.Circle({
                        radius: 10,
                        stroke: new ol.style.Stroke({color: '#fff'}),
                        fill: new ol.style.Fill({color: '#3399CC'})
                    }),
                    text: new ol.style.Text({
                        text: size.toString(),
                        fill: new ol.style.Fill({color: '#fff'})
                    })
                })];
                styleCache[size] = style;
            }
            return style;
        }
    }
}