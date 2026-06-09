
OpenLayerMap.prototype.createPolygon = function(elementObject, palletObject, polygonOptions, events) {

    var polygon = new ol.geom.Polygon([]);
    var polygonFeature = new ol.Feature({
        geometry: polygon
    });
    polygonFeature.setStyle(this.createStyle(polygonOptions));
    polygonFeature.draggable = polygonOptions.draggable;    
    this.addFeature(polygonFeature, elementObject._layer);
    if(events !== null) {
        this.assignEvents(elementObject, palletObject, events, polygonFeature, polygonFeature, this.polygonHandler);		
    }
    return polygonFeature;
};

OpenLayerMap.prototype.addPolygonFeature = function(feature, elementObject) {
    if(feature instanceof ol.Feature) {
        //	this.polygonFeatureOverlay.addFeature(feature);
        this.addFeature(feature, elementObject._layer);
    }
};

OpenLayerMap.prototype.enablePolygonDrawing = function(fencingElement, implObject, palletObject) {
    var draw = new ol.interaction.Draw({
        source : fencingElement._layer.getSource(),
        type : 'Polygon'
    });
    var _this = this;		
    var measureTooltip;
    var measureFeat;
    implObject.map.addInteraction(draw);		
    this.map.addInteraction(this.drawDrag_);
    var isClick = false;

    var callBack = function(drawEvent) {			
        _this.map.removeInteraction(_this.drawDrag_);
        var polygonFeature = drawEvent.feature;
        polygonFeature.setStyle(_this.createStyle(fencingElement.fenceOptions));             
        //_this.addFeature(polygonFeature, fencingElement._layer);
        if(fencingElement.events !== null) {
            if(fencingElement.metricConfig !== undefined) {					
                if(fencingElement.events) {
                    var preDragFn = fencingElement.events.drag;
                    fencingElement.events.drag = function(evt, fence, fenceElement) {	
                        if(fence) {
                            if(fence.measureElement)
                                fence.measureElement.toolTip.
                                setPosition(fence.getGeometry().getLastCoordinate());							
                        }
                        if(preDragFn !== undefined) {
                            preDragFn.call(null, arguments);
                        }							
                    };
                }
            }				
            _this.assignEvents(fencingElement, palletObject, fencingElement.events, 
                    polygonFeature, polygonFeature, _this.polygonHandler);		
        }			
        polygonFeature.draggable = fencingElement.fenceOptions.draggable;
        fencingElement.drawFence = polygonFeature;
        fencingElement.drawFence.pId = undefined;
        fencingElement.drawFence.isNew = true;
        fencingElement.drawFence.fenceType = "POLYGON";
        fencingElement.fenceList.push(fencingElement.drawFence);
        fencingElement.currentFence = fencingElement.drawFence;
        implObject.map.removeInteraction(draw); 

        if(fencingElement.metricConfig !== undefined) {		
            var output = _this.getAreaForFenceWithLabel(drawEvent.feature,fencingElement.metricConfig.unit, fencingElement.metricConfig.calcType);
            measureTooltip.toolTipDiv.innerHTML = output;
            var extent = drawEvent.feature.getGeometry().getExtent();
            var midX = (extent[0] + extent[2])/2; var midY = (extent[1] + extent[3])/2;
            var coord = [midX,midY];
            measureTooltip.toolTip.setPosition(coord);
            fencingElement.drawFence.measureElement = measureTooltip;
            _this.map.un('pointermove', measureMoveHandler);	
            _this.map.un('singleclick', measureClickHandler);
        }

        if(fencingElement.queryOption !== undefined) {
            fencingElement.queryOption.callBack.call(null, fencingElement, palletObject, implObject, fencingElement.currentFence);
        }
		_this._currentDraw.isCompleted = true;
        implObject.isDrawMode = false;
    };

    var measureMoveHandler = function(evt) {
        if (evt.dragging) { return; }
        var tooltipCoord = evt.coordinate;
        if (measureFeat) {
            var output;
            var geom = (measureFeat.getGeometry());
            if (geom instanceof ol.geom.Polygon) {
                //output = geom.getArea();
                if(fencingElement.metricConfig === undefined) {
                    fencingElement.metricConfig = {
                            unit : 1,
                            calcType : 2
                    };
                }               
                output =  _this.getLineLengthForLabel(geom.getLinearRing(0),fencingElement.metricConfig.unit);
                tooltipCoord = geom.getLastCoordinate();
            }
            if(output !== undefined) {
				if(measureTooltip.toolTipDiv)
                measureTooltip.toolTipDiv.innerHTML = output;
                measureTooltip.toolTip.setPosition(tooltipCoord);
            }               
        }
    };

    var measureClickHandler = function(evt) {
        if (evt.dragging) { return; }
        var tooltipCoord = evt.coordinate;
        if (measureFeat) {
            if(isClick === false) {
                isClick = true;
                return ;
            }
            var output;
            var length;
            var geom = (measureFeat.getGeometry());
            if (geom instanceof ol.geom.Polygon) {
                if(fencingElement.metricConfig === undefined) {
                    fencingElement.metricConfig = {
                            unit : 1,
                            calcType : 2
                    };
                }
                length = _this.getLineLengthForLabel(geom.getLinearRing(0),fencingElement.metricConfig);
                var coordArray = geom.getLinearRing(0).getCoordinates();
                var len = coordArray.length;
                if(len>=3) {
                    var firstCoord = coordArray[len-3]; var lastCoord = coordArray[len-2];				
                    var midX = (firstCoord[0] + lastCoord[0])/2; var midY = (firstCoord[1] + lastCoord[1])/2;
                    var midCoord = [midX,midY];
                    tooltipCoord = midCoord;
                }
            }

            var obj = _this.createMeasureTooltipExtended(fencingElement.toolTipCls);
            obj.toolTipDiv.innerHTML = length;
            obj.toolTip.setPosition(tooltipCoord);

            if(measureFeat.toolTips == undefined) {
                measureFeat.toolTips = [];
            }				
            measureFeat.toolTips.push(obj);
        }
    };

    draw._selfDestruct = function() {
		if(_this._currentDraw.isCompleted == false && measureTooltip) {
			_this.map.un('pointermove', measureMoveHandler);	
            _this.map.un('singleclick', measureClickHandler);
			measureTooltip.toolTipDiv = null;
			measureTooltip.toolTip.setPosition(undefined); 
			if(measureFeat) {
				var tps = measureFeat.toolTips;
				for(var i=0;i<tps.length;i++) {
					tps[i].toolTip.setPosition(undefined);
				}
			}
		}  
        draw.un('drawend', callBack);			
    };

    if(fencingElement.metricConfig != undefined) {        	
        draw.on('drawstart',function(evt) {
            measureFeat = evt.feature;
            measureTooltip = _this.createMeasureTooltipExtended(fencingElement.labelCls || 'tooltip');
            _this.map.on('pointermove', measureMoveHandler);
            _this.map.on('singleclick', measureClickHandler);
			_this._currentDraw.isCompleted = false;
        },this);
    }
    draw.once('drawend' , callBack);		
    this._currentDraw = draw;
};

OpenLayerMap.prototype.removePolygon = function(polygon, mapElement) {

    if(polygon instanceof ol.Feature) {
        this.removeFeature(polygon, mapElement._layer);      
        if(polygon.toolTips != undefined) {
            for(var p =0; p<polygon.toolTips.length;p++){
                polygon.toolTips[p].toolTip.setPosition(undefined);
            }
        }
        return;
    }
};

OpenLayerMap.prototype.getLatLngFromFence = function(polygonFeature) {

    geometry = polygonFeature.getGeometry();
    geometry.transform('EPSG:3857','EPSG:4326');

    var parser = new ol.format.GeoJSON();
    var geoJson = parser.writeFeatures([polygonFeature]);
    var geoJsonObj = JSON.parse(geoJson);

    // **  Back to Original Projection
    geometry.transform('EPSG:4326', 'EPSG:3857');	
    geoJsonObj = geoJsonObj.features[0].geometry;
    geoJsonObj.crs = {type : "name",properties:{name : "EPSG:4326"}};
    var elements = geoJsonObj.coordinates[0][0];
    var lastElement = elements.clone();
    geoJsonObj.coordinates[0].push(lastElement);

    return geoJsonObj;
};

OpenLayerMap.prototype.addPointInPolygon = function(polygonFeature, latitude, longitude) {	
    var polygon = polygonFeature.getGeometry();
    var arrayToAdd = polygon.getCoordinates()[0];
    if(arrayToAdd == null) {
        arrayToAdd = [];
    }
    arrayToAdd.push(this.createLatLng(latitude, longitude));	
    polygon.setCoordinates([arrayToAdd.clone()]);	
};

OpenLayerMap.prototype.updatePointsInPolygon = function(polygonFeature, latLngs) {
    var geometry = polygonFeature.getGeometry();
    var coordinatesArray = [];
    for(var index = 0 ; index < latLngs.length; index++) {
        coordinatesArray.push(this.createLatLng(latLngs[index][0],latLngs[index][1]));
    }
    geometry.setCoordinates([coordinatesArray]);
};

OpenLayerMap.prototype.polygonHandler = function(events, mapObject, mapObjectWrapper, elementObject, palletObject, callBackMethod) {
    var implObject = palletObject.getImplObject();
    var map = palletObject.map;
    var pixel = events.originalEvent;
    var centerPixel = {x:undefined, y:undefined}; // ToDO : Need to compute the center pixel for the given geometry
    elementObject.currentFence = mapObject;
    var coordinates = events.coordinate;
    var CueEvents = implObject.getCuecentEventObject(coordinates);		
    callBackMethod.call(null, CueEvents,mapObjectWrapper,elementObject, palletObject, this, pixel.clientX , pixel.clientY, centerPixel.x, centerPixel.y);
};