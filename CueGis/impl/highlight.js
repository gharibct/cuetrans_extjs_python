OpenLayerMap.prototype.focus = function(mapFeature, poiElement, styleConfig) {

    if(styleConfig.animation) {	
        var cssClass = styleConfig.animationClass || "circleOut";
        var hlt = document.getElementById('markerHighlight'+mapFeature._markerId);
        if(hlt == undefined) {
            hlt = CueGis.utils.DOM.createElement({
                element : 'div',
                attr : {                
                    "id" : 'markerHighlight'+mapFeature._markerId,
                    "class" : cssClass
                }
            }, document.body);
        } else {
            if(mapFeature._animeClass != cssClass) {
                hlt.className = cssClass;
            }
        }
        var featOverlay = mapFeature._highlight;
        if(featOverlay == undefined) {
            featOverLay = new ol.Overlay({
                element : hlt
            });
            mapFeature._highlight = featOverLay;
            this.map.addOverlay(featOverLay);
        }			
        var coords = mapFeature.getGeometry().getCoordinates();			
        //var pixels = this.map.getPixelFromCoordinate(coords);
        //var newPixels = [pixels[0]-16, pixels[1]-32];
        //var newCoord = this.map.getCoordinateFromPixel(newPixels)
        featOverLay.setPosition(coords);		
        mapFeature._isFocussed = true;	
        mapFeature._highlightType = "animation";
        mapFeature._animeClass = cssClass;
    } else {
        //console.log("While creating icon");
        //console.log(styleConfig.icon || mapFeature._highlightIcon || poiElement.highlightIcon);
        var style = this._createIcon(styleConfig.icon || mapFeature._highlightIcon || poiElement.highlightIcon);
        if(poiElement.clusterer.markerHighlightStyleList) {
            poiElement.clusterer.markerHighlightStyleList[mapFeature._markerId] = style;
        }	
        mapFeature.setStyle(style);	
        mapFeature._isFocussed = true;
        mapFeature._highlightType = "icon";
    }
	mapFeature._styleConfig = styleConfig;
}

OpenLayerMap.prototype.unfocus = function(feature) {

    if(feature._isFocussed == true) {
        if(feature._highlightType == "icon") {
            feature.setStyle(this._createIcon(feature._icon));
        } else if(feature._highlightType == "animation") {
            if(feature._highlight) {
                feature._highlight.setPosition(undefined);
            }
        }
        feature._isFocussed = false;
    }	
}








OpenLayerMap.prototype.highLightFence = function(fence,style) {

    if(fence != null && fence != "" && fence != undefined){
        var tempStyle = fence.getStyle();
        this.styleCache = tempStyle;
        if(style != null && style != "" && style != undefined) {
            fence.setStyle(this.createStyle(style));
        } else {
            fence.setStyle(this.defaultStyle);
        }
        this.highlightedFeatures.push(fence);
    }
}

/**
 *
 * Unhighlighting the fence
 */
OpenLayerMap.prototype.UnHighLightFence = function(fence) {
    if(fence != null && fence != "" && fence != undefined){
        if(this.styleCache == undefined){
            fence.setStyle(this.defaultStyle);
        } else {
            fence.setStyle(this.styleCache);
        }
        var i = this.highlightedFeatures.indexOf(fence);
        if(i!=-1) {
            this.highlightedFeatures.splice(i,1);
        }
    }
}