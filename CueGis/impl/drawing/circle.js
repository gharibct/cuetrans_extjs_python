OpenLayerMap.prototype.createCircle = function(elementObject, palletObject, fenceOptions, center, radius, events) {

    fenceOptions.center = center;
    fenceOptions.radius = parseInt(radius);

    var circleFence = new ol.Feature({
        geometry : new ol.geom.Circle(fenceOptions.center, fenceOptions.radius)
    });	
    circleFence.setStyle(this.createStyle(fenceOptions));  
    this.addFeature(circleFence, elementObject._layer);
    circleFence.fenceType = CueGis.utils.constants.FenceType.CIRCLE;
    circleFence.featureType = CueGis.utils.constants.Features.FENCE;
    circleFence.draggable = fenceOptions.draggable;
    if(events !== null) {
        this.assignEvents(elementObject, palletObject, events, circleFence, circleFence, this.circleHandler);		
    }
    return circleFence;
};

OpenLayerMap.prototype.enableCircleDrawing = function(fencingElement, implObject, palletObject) {
    var _this = this;
    //var measureTooltipElement;
    var measureTooltip;
    var measureFeat;
    var circleDraw = new ol.interaction.Draw({
        source : fencingElement._layer.getSource(),
        type : 'Circle'
    });
    implObject.map.addInteraction(circleDraw);
    this.map.addInteraction(this.drawDrag_);
    var circleDrawCallBack = function(drawEvent) {			
        _this.map.removeInteraction(_this.drawDrag_);

        var circleFence = drawEvent.feature;			
        circleFence.setStyle(_this.createStyle(fencingElement.fenceOptions));           
        //_this.addFeature(circleFence, fencingElement._layer);
        circleFence.fenceType = CueGis.utils.constants.FenceType.CIRCLE;			
        circleFence.featureType = CueGis.utils.constants.Features.FENCE;

        if(fencingElement.events !== null) {
            //if(fencingElement.metricConfig != undefined) {					
                if(fencingElement.events) {
                    var preDragFn = fencingElement.events.drag;
                    fencingElement.events.drag = function(evt, fence, fenceElement) {	
                        if(fence) {
                           /* if(fence.measureElement)
                                fence.measureElement.
                                setPosition(fence.getGeometry().getLastCoordinate());	*/						
                        }
                        if(preDragFn !==  undefined) {
                            preDragFn.call(null, arguments);
                        }							
                    };
                }
           // }				
            _this.assignEvents(fencingElement, palletObject, fencingElement.events, 
                    circleFence, circleFence, _this.circleHandler);		
        }			

        circleFence.draggable = fencingElement.fenceOptions.draggable;
        fencingElement.drawFence = circleFence;
        fencingElement.drawFence.pId = undefined;
        fencingElement.drawFence.isNew = true;
        fencingElement.drawFence.fenceType = "CIRCLE";
        fencingElement.fenceList.push(fencingElement.drawFence);
        fencingElement.currentFence = fencingElement.drawFence;

        implObject.map.removeInteraction(circleDraw);
        circleDraw.un('drawend', circleDrawCallBack);

        if(fencingElement.metricConfig !== undefined) {				
            if(fencingElement.metricConfig !== undefined && measureTooltip) {		
                output = implObject.getRadiusForFenceWithLabel(drawEvent.feature, 
                        fencingElement.metricConfig.unit);				
                measureTooltip.toolTipDiv.innerHTML = output;
                circleFence.radiusLine = _this.createPolyLine(fencingElement.fenceOptions, 
                        fencingElement,palletObject, fencingElement.events);
                if(circleFence.radiusLine) {
                    circleFence.radiusLine.getGeometry().appendCoordinate(circleFence.getGeometry().getCenter());
                    circleFence.radiusLine.getGeometry().appendCoordinate(circleFence.getGeometry().getLastCoordinate());
                }					
            }

            fencingElement.drawFence.measureElement = measureTooltip;
            _this.map.un('pointermove', measureMoveHandler);				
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
            if (geom instanceof ol.geom.Circle) {				
                if(fencingElement.metricConfig === undefined) {
                    fencingElement.metricConfig = {
                            unit : 1,
                            calcType : 2
                    };
                }
                output = _this.getRadiusForFenceWithLabel(measureFeat, fencingElement.metricConfig.unit);
                tooltipCoord = geom.getLastCoordinate();
            }
            measureTooltip.toolTipDiv.innerHTML = output;
            measureTooltip.toolTip.setPosition(tooltipCoord);
        }
    };
    if(fencingElement.metricConfig !== undefined) {		
        circleDraw.on('drawstart',function(evt) {
            measureFeat = evt.feature;
            measureTooltip = _this.createMeasureTooltipExtended(fencingElement.labelCls || 'tooltip');
            _this.map.on('pointermove', measureMoveHandler);
			_this._currentDraw.isCompleted = false;
        },this);
    }
    circleDraw.once('drawend' , circleDrawCallBack);
    circleDraw._selfDestruct = function() {
        circleDraw.un('drawend', circleDrawCallBack);
		if(_this._currentDraw.isCompleted === false && measureTooltip) {		
			 measureTooltip.toolTip.setPosition(undefined);
			 _this.map.un('pointermove', measureMoveHandler);
		}
    };
    this._currentDraw = circleDraw;
};

OpenLayerMap.prototype.getLatLngFromCircularFence = function(polygon) {

    var geometry = polygon.getGeometry();
    var radius = geometry.getRadius();

    geometry.transform('EPSG:3857','EPSG:4326');

    var center = geometry.getCenter();

    var coords = [];
    var distance = radius / ((Math.PI/180) * 6378137);	

    var geoJsonForPolygon = {};
    geoJsonForPolygon.type = "Polygon";
    var crs = {};
    crs.type =  "name";
    crs.properties = {
            name : "EPSG:4326"
    };
    geoJsonForPolygon.crs = crs;
    //var coords = [];

    var coord = new jsts.geom.Coordinate(center[1], center[0]);
    var fact = new jsts.geom.GeometryFactory();
    var point = fact.createPoint(coord);
    coords = point.buffer(distance, 180, 1);
    coords = coords.getCoordinates();
    geoJsonForPolygon.coordinates = [];
    geoJsonForPolygon.coordinates.push(CueGis.utils.GeoJsonUtils.getCoordinatesArray(coords));

    var elements = geoJsonForPolygon.coordinates[0][0];
    var lastElement = elements.clone();
    geoJsonForPolygon.coordinates[0].push(lastElement);

    geometry.transform('EPSG:4326', 'EPSG:3857');
    return geoJsonForPolygon;	
};

OpenLayerMap.prototype.circleHandler = function(events, mapObject, mapObjectWrapper, elementObject, palletObject, callBackMethod) {

    var implObject = palletObject.getImplObject();
    var map = palletObject.map;
    var pixel = events.originalEvent;
    var centerPixel = {x:undefined, y:undefined}; // Not implemented
    elementObject.currentFence = mapObject;

    var coordinates = events.coordinate;
    var CueEvents = implObject.getCuecentEventObject(coordinates);		
    callBackMethod.call(null, CueEvents,mapObjectWrapper,elementObject, palletObject, this, pixel.clientX , pixel.clientY, centerPixel.x, centerPixel.y);
};

OpenLayerMap.prototype.getRadius = function(polygon) {
	var  geometry = polygon.getGeometry();   
	// for geoDisc method
	var point1 = geometry.getCenter();
	var point2 = geometry.getLastCoordinate();
	var sourceProj = this.map.getView().getProjection();        
    var c1 = ol.proj.transform(point1, sourceProj, 'EPSG:4326');
    var c2 = ol.proj.transform(point2, sourceProj, 'EPSG:4326');
    var radius = this.wgs84Sphere.haversineDistance(c1, c2);    
	//radius = geometry.getRadius()
    return radius;
};

OpenLayerMap.prototype.getFenceCenter = function(polygon) {
    var  geometry;
    //polygonOverlay.getFeatures().forEach(function(item){
    //	polygon = item;
    //});
    var cen = polygon.getGeometry().getCenter();
    var center = {};
    center.lat = cen[1];
    center.lng = cen[0];
    return center;
};