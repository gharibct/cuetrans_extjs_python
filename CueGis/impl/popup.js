OpenLayerMap.prototype.initInfoWindow = function(olContainer) {

    this._popUp = CueGis.utils.DOM.createElement({
        element : 'DIV',
        attr : {                
            "id" : '_popUp',
            "class" : "ol-popup"
        }
    }, olContainer);
    this._popUpContent = CueGis.utils.DOM.createElement({
        element : 'DIV',
        attr : {                
            "id" : '_popUpContent'
        }
    }, this._popUp);

    var _this = this;

    this._popUpOverLay = new ol.Overlay({
        element : this._popUp
    });
    this.map.addOverlay(this._popUpOverLay);
    this.infoOverLays.push(this._popUpOverLay);
};

OpenLayerMap.prototype.createDisplay = function(component, contentString, canUseMousePosition) {

    if(component instanceof ol.Feature) {
        component._toolTip = contentString;
        return;
    }	
    var mapFeature;
    component.getFeatures().forEach(function(item){
        mapFeature = item;
    });
    mapFeature._toolTip = contentString;    
};

OpenLayerMap.prototype.createMeasureTooltipExtended = function(className) {
    var measureTooltipElement,measureTooltip; 
    if (measureTooltipElement) {
        measureTooltipElement.parentNode.removeChild(measureTooltipElement);
    }
    measureTooltipElement = document.createElement('div');
    measureTooltipElement.className = className || 'tooltip tooltip-measure';
    measureTooltip = new ol.Overlay ({
        element: measureTooltipElement,
        offset: [0, -15],
        positioning: 'bottom-center'
    });
    this.map.addOverlay(measureTooltip);
    this.infoOverLays.push(measureTooltipElement.toolTip);

    return {
        toolTip : measureTooltip,
        toolTipDiv : measureTooltipElement
    };
};
var gloBin = [];
OpenLayerMap.prototype.saveText = function(data, position) {
	var obj = this.createMeasureTooltipExtended("dummy");
    obj.toolTipDiv.innerHTML = data;
	var positions = this.map.getPixelFromCoordinate(position);
	gloBin[0] =  positions[0];
	gloBin[1] =  positions[1];
	positions = this.map.getCoordinateFromPixel(positions);	
	obj.toolTip.setPosition(positions);
	return obj;
}

OpenLayerMap.prototype.removeText = function(txtEle) {	
	this.map.removeOverlay(txtEle.toolTip);	
}

// Setting offset for created text
OpenLayerMap.prototype.adjustText = function(tooltip) {
	var tooltipEle = tooltip.toolTipDiv;
	var hx = tooltipEle.offsetHeight;
	var hy = tooltipEle.offsetWidth;		
	tooltip.toolTip.setOffset([(hy/2), (hx/2)]);		
}

OpenLayerMap.prototype.removeAddTextWnd = function() {
	this._txtInputWnd.style.display = "none";
	this._txtInput.value='';
}