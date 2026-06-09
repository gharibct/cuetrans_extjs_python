/**
 * To find the distance between the two latlong
 */
OpenLayerMap.prototype.distance = function(paths,polyLine) {
    var prevLatLng = paths[0];
    var distance = 0;
    var latLng = {};
    for (var i = 1; i < paths.length; i++) {
        distance = this.distanceBetweenPoints(polyLine,latLng);
    }
    return distance;
}

/**
 * To find the distance between the two latlong
 * Note : Deprecated
 */
OpenLayerMap.prototype._distanceBetweenPoints_ = function(polyLine,latLng) {
    var polyLine = polyLine.getGeometry();
    var length = Math.round(polyLine.getLength() * 100) / 100;
    var output;
    if (length > 100) {
        output = (Math.round(length / 1000 * 100) / 100) +' ' + 'km';
    } else {
        output = (Math.round(length * 100) / 100) +' ' + 'm';
    }
    return output;
}

/**
 * unit - 1 : mtr sqr,  2 : sq ft, 3 : sq km, 4 : sq miles
 * calcType - 1 : simple, 2 : geodisc
 */
OpenLayerMap.prototype.getAreaForFence = function(fence, unit, calcType) {
    if(fence.getGeometry().getArea == undefined) {
        return null;
    }
    if(unit == undefined) {
        unit = 1;
    }
    if(calcType == undefined) {
        calcType = 2;
    }

    var area, result;	
    if(calcType == 1) {
        area = fence.getGeometry().getArea();
    } else if(calcType == 2) {
        var sourceProj = this.map.getView().getProjection();
        var geom = (fence.getGeometry().clone().transform(
                sourceProj, 'EPSG:4326'));
        var coordinates = geom.getLinearRing(0).getCoordinates();		
        area = Math.abs(this.wgs84Sphere.geodesicArea(coordinates));
    }
    var m2 = (Math.round(area*100)/100);
    if(unit == 1) {
        result = m2;
    } else if(unit == 2) {
        result = m2*10.764;
    } else if(unit == 3) {
        result =  m2/1000000;
    } else if(unit == 4) {
        result = (m2/1000000) * 0.38610;
    }
    return parseFloat(result).toFixed(3);
}

/**
 * Get the area for fence with metric label
 * fence - (ol.Feature) fenceObject
 * unit - (NUMBER) 1-m, 2-ft, 3-km, 4-miles
 * calcType - "simple" or "geodisc"
 */
OpenLayerMap.prototype.getAreaForFenceWithLabel = function(fence, unit, calcType) {
    var area = this.getAreaForFence(fence, unit, calcType);
    if(unit == undefined) {
        unit = 1;		
    }
    return area+this.lengthUnits[unit]+"<sup>2</sup>";
}

/**
 * Get the radius for fence with metric label
 * fence - (ol.Feature) fenceObject
 * unit - (NUMBER) 1-m, 2-ft, 3-km, 4-miles
 */
OpenLayerMap.prototype.getRadiusForFenceWithLabel = function(fence, unit) {
    var radius = this.getRadius(fence);
    if(unit == undefined) {
        unit = 1;		
    }
    radius = this.meterToXConverter(unit, radius);	
    return radius+this.lengthUnits[unit];
}

/**
 * Convert measurement in meter to X (feet, kilometer, miles)
 * unit : (NUMBER) 1-meter, 2-feet, 3-kilometer, 4-miles
 * length : (NUMBER) measurement in meter
 */
OpenLayerMap.prototype.meterToXConverter = function(unit, length) {
    switch(unit) {
    case 1 :
        output = length;
        break;
    case 2 :
        output = (length * 3.2808);
        break;
    case 3 :
        output = (length/1000);
        break;
    case 4 :
        output = (length * 0.00062137);
        break;		
    }
    return parseFloat(output).toFixed(3);
}

OpenLayerMap.prototype.getLineLengthForLabel = function(line, metricConfig) {
    var unit = 1, type="geodisc", firstCoord,lastCoord;
    if(metricConfig) {
        if(metricConfig.unit)
            unit = metricConfig.unit;
        if(metricConfig.type)
            type = metricConfig.type.toLowerCase();
    }	
    var coordinates = line.getCoordinates();
    var sourceProj = this.map.getView().getProjection();        
    var len = coordinates.length;
    if(len>=3) {
        firstCoord = coordinates[len-3];  
        lastCoord = coordinates[len-2];	
        var c1 = ol.proj.transform(firstCoord, sourceProj, 'EPSG:4326');
        var c2 = ol.proj.transform(lastCoord, sourceProj, 'EPSG:4326');
        length = this.wgs84Sphere.haversineDistance(c1, c2);
        length = this.meterToXConverter(unit, length);
        return length +  this.lengthUnits[unit];			 
    }
}

OpenLayerMap.prototype.createDistanceElement = function(distanceElement) {

    var thisObject = this;
    var draw = new ol.interaction.Draw({
        source: distanceElement._layer.getSource(),
        type: 'LineString',
        style: new ol.style.Style ({
            fill: new ol.style.Fill({
                color: 'rgba(255, 255, 255, 0.2)'
            }),
            stroke: new ol.style.Stroke({
                color: 'rgba(0, 0, 0, 0.5)',
                lineDash: [10, 10],
                width: 2
            }),
            image: new ol.style.Circle({
                radius: 5,
                stroke: new ol.style.Stroke({
                    color: 'rgba(0, 0, 0, 0.7)'
                }),
                fill: new ol.style.Fill({
                    color: 'rgba(255, 255, 255, 0.2)'
                })
            })
        })
    });
    this.map.addInteraction(draw);
    var polyLineOverlay = this.createSketch(draw, distanceElement);
    return polyLineOverlay;
}

OpenLayerMap.prototype.createSketch = function(draw, distanceElement) {
    var _this = this;
    this._currentDraw = draw;
    this.isDrawMode = true;
    var measureToolTip;
    this.map.addInteraction(this.drawDrag_);  
    var sketch = null;
    var lineStart;
    var thisObject = this;
    var isClick;

    var pointerMoveHandler = function(evt) {
        if (evt.dragging) { return; }
        var tooltipCoord = evt.coordinate;
        if (sketch) {
            var output;
            var geom = (sketch.getGeometry());
            if (geom instanceof ol.geom.LineString) {				
                output = thisObject.getLineLengthWithLabel(geom, distanceElement.metricConfig);
                tooltipCoord = geom.getLastCoordinate();
                var pixel = evt.pixel;
                pixel[0] = pixel[0]+50;
                pixel[1] = pixel[1]+50;
                tooltipCoord = thisObject.map.getCoordinateFromPixel(pixel);
            }
            measureToolTip.toolTipDiv.innerHTML = output;
            measureToolTip.toolTip.setPosition(tooltipCoord);           
        }
    }

    var pointerClickHandler = function(evt) {
        if (evt.dragging) { return; }  	   	 
        var tooltipCoord = evt.coordinate;
        if (sketch) {
            if(isClick == false) {
                isClick = true;
                return ;
            }
            var output;
            var geom = (sketch.getGeometry());
            if (geom instanceof ol.geom.LineString) {				
                output = thisObject.getLineLengthForLabel(geom, distanceElement.metricConfig);
                var coordArray = geom.getCoordinates();
                var len = coordArray.length;
                if(len>=3) {
                    var firstCoord = coordArray[len-3]; var lastCoord = coordArray[len-2];				
                    var midX = (firstCoord[0] + lastCoord[0])/2; var midY = (firstCoord[1] + lastCoord[1])/2;
                    var midCoord = [midX,midY];
                    tooltipCoord = midCoord;
                }
            }
            var obj = thisObject.createMeasureTooltipExtended(distanceElement.toolTipCls);
            obj.toolTipDiv.innerHTML = output;
            obj.toolTip.setPosition(tooltipCoord);
            if(sketch.toolTips == undefined) {
                sketch.toolTips = [];
            }				
            sketch.toolTips.push(obj)
        }
    }
    draw.on('drawstart',function(evt) {
        sketch = evt.feature;
        sketch.draggable = false;	
        isClick = false;
        measureToolTip = thisObject.createMeasureTooltipExtended(distanceElement.labelCls);
        lineStart = sketch.getGeometry().getFirstCoordinate();
        thisObject.map.on('pointermove', pointerMoveHandler);
        thisObject.map.on('singleclick', pointerClickHandler); 
		thisObject._currentDraw.isCompleted = false;
    },this);

    var feature;
    var distanceCallBack = function(evt) {		
        //updating the value
        output = thisObject.getLineLengthWithLabel(evt.feature.getGeometry(), distanceElement.metricConfig);
        measureToolTip.toolTipDiv.innerHTML = output;
        measureToolTip.toolTip.setPosition(evt.feature.getGeometry().getLastCoordinate());

        _this.map.removeInteraction(_this.drawDrag_);
        feature = evt.feature;
        var markerOverLay = distanceElement._layer;
        feature._markerOverLay = markerOverLay;  
        //_this.addFeature(feature, markerOverLay);		

        thisObject.isDrawMode = false;
        if(distanceElement.events != null) {        
            thisObject.assignEvents(distanceElement, distanceElement._cuecentGisPallet, distanceElement.events, feature,feature, thisObject.polyLineHandler);       
        }

        feature.setStyle(_this.createStyle(distanceElement.distanceOptions));
        feature.measureToolTip = measureToolTip;
        measureToolTip.toolTipDiv.className = distanceElement.labelCls || 'tooltip tooltip-static';
        measureToolTip.toolTip.setOffset([0, -7]);
        sketch = null;
        measureTooltipElement = null;
        thisObject.map.un('pointermove', pointerMoveHandler);
        thisObject.map.un('singleclick', pointerClickHandler);
        thisObject.map.removeInteraction(draw);
        distanceElement.draw = feature;
        distanceElement.list.push(feature);
        distanceElement.currentDistance = feature;
		thisObject._currentDraw.isCompleted = true;
        if(distanceElement.queryOption != undefined) {
            distanceElement.queryOption.callBack.call(null, distanceElement, distanceElement._cuecentGisPallet, distanceElement._cuecentGisPallet.getImplObject(), distanceElement.currentDistance);
        }				
    }

    draw.once('drawend',distanceCallBack);

    draw._selfDestruct = function() {		
		if(thisObject._currentDraw.isCompleted == false && measureToolTip) {
			measureToolTip.toolTipDiv = null;
			measureToolTip.toolTip.setPosition(undefined); 
			if(sketch) {
				var tps = sketch.toolTips;
				if(tps) {
					for(var i=0;i<tps.length;i++) {
						tps[i].toolTip.setPosition(undefined);
					}
				}				
			}
		} 
		sketch = null;
        thisObject.map.un('pointermove', pointerMoveHandler);
        thisObject.map.un('singleclick', pointerClickHandler);
    }

    this._currentDraw = draw;
    return distanceElement;
}

OpenLayerMap.prototype.getLineLength = function(line, metricConfig) {

    if(line instanceof ol.Feature)	 {
        line = line.getGeometry();
    }
    var length = 0, output, unit = 1, type="geodisc";
    if(metricConfig) {
        if(metricConfig.unit)
            unit = metricConfig.unit;
        if(metricConfig.type)
            type = metricConfig.type.toLowerCase();
    }	
    if(type == "simple") {
        length = Math.round(line.getLength() * 100) / 100;				
    } else if(type == 'geodisc') {
        var coordinates = line.getCoordinates();
        length = 0;
        var sourceProj = this.map.getView().getProjection();
        var wgs84Sphere = new ol.Sphere(6378137);
        for (var i = 0, ii = coordinates.length - 1; i < ii; ++i) {
            var c1 = ol.proj.transform(coordinates[i], sourceProj, 'EPSG:4326');
            var c2 = ol.proj.transform(coordinates[i + 1], sourceProj, 'EPSG:4326');
            length += wgs84Sphere.haversineDistance(c1, c2);
        }
        length = (Math.round(length * 100) / 100);
    }
    length = this.meterToXConverter(unit, length)

    return length;
}

OpenLayerMap.prototype.getLineLengthWithLabel = function(line, metricConfig) {

    var length = this.getLineLength(line, metricConfig);	
    var unit = 1;
    if(metricConfig && metricConfig.unit) {
        unit = metricConfig.unit;
    }
    output = length + this.lengthUnits[unit];
    return output;
}

//Will be used later

OpenLayerMap.prototype.removeDistanceElement = function(feature, mapElement) {    
    this.removeFeature(feature, mapElement._layer);
    feature.measureToolTip.toolTip.setPosition(undefined);

    if(feature.toolTips != undefined) {
        for(var f=0;f<feature.toolTips.length;f++) {
            feature.toolTips[f].toolTip.setPosition(undefined);
        }
    }

    if(feature._markerOverLay) {
        this.removeFeature(feature._startMarker, feature._markerOverLay);
        this.removeFeature(feature._endMarker, feature._markerOverLay);     
        this.map.removeLayer(feature._markerOverLay);
    }
}

/**
 * Remove fence distanceElement (in case of find area tool)
 */
OpenLayerMap.prototype.removeFenceDistanceElement = function(feature) {	
    feature.toolTip.setPosition(undefined);
    this.map.removeOverlay(feature.toolTip);
}