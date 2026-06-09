OpenLayerMap.prototype.createRectangle = function(elementObject, palletObject, fenceOptions, sw, ne, events) {

    var coords = [];
    var coord1 = [sw[0], ne[1]];
    var coord2 = [sw[0], sw[1]];
    var coord3 = [ne[0], sw[1]];
    var coord4 = [ne[0], ne[1]];
    var coord5 = [sw[0], ne[1]];
    coords.push(coord1, coord2, coord3, coord4, coord5);

    var _geom = new ol.geom.Polygon([coords]);	
    var polygon = new ol.Feature({
        geometry: _geom
    });
    polygon.featureType = CueGis.utils.constants.Features.FENCE;
    polygon.setStyle(this.createStyle(fenceOptions));    
    this.addFeature(polygon, elementObject._layer);
    polygon.fenceType = CueGis.utils.constants.FenceType.RECTANGLE;
    polygon.draggable = fenceOptions.draggable;
    if(events != null) {		
        this.assignEvents(elementObject, palletObject, events, polygon,polygon, this.polygonHandler);		
    }
    return polygon;

}

OpenLayerMap.prototype.getLatLngFromRectangleFence = function(polygonFeature) {
    return this.getLatLngFromFence(polygonFeature);
};

OpenLayerMap.prototype.enableRectangleDrawing = function(fencingElement, implObject, palletObject) {
    _this = this;
    var drawRectangle = new ol.interaction.Draw({	
        //condition : ol.events.condition.mouseOnly,
        type : 'LineString',
        geometryFunction : function(coordinates, geometry) {
            if (!geometry) {
                geometry = new ol.geom.Polygon(null);
            }
            var start = coordinates[0];
            var end = coordinates[1];
            geometry.setCoordinates([
                                     [start, [start[0], end[1]], end, [end[0], start[1]], start]
                                     ]);
            return geometry;
        },
        maxPoints : 2        
    });
    implObject.map.addInteraction(drawRectangle);
    this.map.addInteraction(this.drawDrag_);
    var rectDrawCallBack = function(drawEvent) {			
        _this.map.removeInteraction(_this.drawDrag_);       

        var rectangleFence = drawEvent.feature;			
        rectangleFence.setStyle(_this.createStyle(fencingElement.fenceOptions));           
        _this.addFeature(rectangleFence, fencingElement._layer);
        rectangleFence.featureType = CueGis.utils.constants.Features.FENCE;
        rectangleFence.fenceType = CueGis.utils.constants.FenceType.RECTANGLE;
        rectangleFence.draggable = fencingElement.fenceOptions.draggable;

        if(fencingElement.events != null) {		
            _this.assignEvents(fencingElement, palletObject, fencingElement.events, rectangleFence,rectangleFence, _this.polygonHandler);	
        }
        fencingElement.drawFence = rectangleFence;
        fencingElement.drawFence.pId = undefined;
        fencingElement.drawFence.isNew = true;
        fencingElement.drawFence.fenceType = "RECTANGLE";
        fencingElement.fenceList.push(fencingElement.drawFence);
        fencingElement.currentFence = fencingElement.drawFence;

        implObject.map.removeInteraction(drawRectangle);
        drawRectangle.un('boxend', rectDrawCallBack);
        implObject.isDrawMode = false;	

        if(fencingElement.queryOption != undefined) {
            fencingElement.queryOption.callBack.call(null, fencingElement, palletObject, implObject, fencingElement.currentFence);
        }
    }

    drawRectangle.once('drawend' , rectDrawCallBack);
    drawRectangle._selfDestruct = function() {
        drawRectangle.un('drawend', rectDrawCallBack);			
    }
    this._currentDraw = drawRectangle;
}