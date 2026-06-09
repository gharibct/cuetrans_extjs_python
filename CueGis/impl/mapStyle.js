OpenLayerMap.prototype.createStyle = function(fenceOptions) {
    var fillColor = 'rgba(255, 255, 255, 0.2)';
    if(fenceOptions.fillColor != undefined) {
        fillColor = CueGis.utils.HexToRGBA(fenceOptions.fillColor, (fenceOptions.fillOpacity != undefined ? fenceOptions.fillOpacity : 0.5)); 
    }
    var strokeColor = 'RED';
    if(fenceOptions.strokeColor != undefined) {
        strokeColor = CueGis.utils.HexToRGBA(fenceOptions.strokeColor, (fenceOptions.strokeOpacity != undefined ? fenceOptions.strokeOpacity : 0.5)) 
    }

    var strokeObj = {
            color: strokeColor,
            width: fenceOptions.strokeWidth != undefined ? fenceOptions.strokeWidth : 2
    };

    if(fenceOptions.lineDash) {
        strokeObj.lineDash = fenceOptions.lineDash;
    }	
    return new ol.style.Style({
        fill: new ol.style.Fill({
            color: fillColor
        }),
        stroke: new ol.style.Stroke(strokeObj),
        image: new ol.style.Circle({
            radius: 5,
            fill: new ol.style.Fill({
                color: fillColor
            })	
        })
    })
}

OpenLayerMap.prototype._createIcon = function(icon) {
    return new ol.style.Style ({
        image: new ol.style.Icon (({
            anchor: [0.5, 1],
            anchorXUnits: 'fraction',
            anchorYUnits: 'fraction',
            src: icon
        }))
    });
}