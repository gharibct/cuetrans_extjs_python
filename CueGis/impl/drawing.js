
OpenLayerMap.prototype.enableDrawing = function(fencingElement, implObject, palletObject) {
    var fenceType = fencingElement.fenceType || "LINE";
    var _this = this;
    this.stopDrawing();
	implObject.isDrawMode = true;
    if(fenceType == "POLYGON") {		
        this.enablePolygonDrawing(fencingElement, implObject, palletObject);
    } else if(fenceType == "CIRCLE") {
        this.enableCircleDrawing(fencingElement, implObject, palletObject);
    } else if(fenceType == 'RECTANGLE') {	
        this.enableRectangleDrawing(fencingElement, implObject, palletObject);
    } else if(fenceType == 'LINE') {
		this.createDistanceElement(fencingElement);
	}
}

OpenLayerMap.prototype.stopDrawing = function() {	
    if(this._currentDraw != undefined) { //&& this._currentDraw.mode_ != "LineString"
		if(this._currentDraw.type && this._currentDraw.type == 'DrawText') {
			this._currentDraw.drawTool.removeTextWnd();
		} else {
			this.map.removeInteraction(this._currentDraw);
			this._currentDraw._selfDestruct();
		}        
    }	
	this.isDrawMode = false;
}

OpenLayerMap.prototype.DrawTools = function(fencingElement, implObject, palletObject, drawTool) {	

    var fenceType = fencingElement.fenceType;
    var _this = this;
    this.stopDrawing();
	implObject.isDrawMode = true;
	
    if(fenceType == "POLYGON") {		
        var draw = new ol.interaction.Draw({
            source : drawTool._layer.getSource(),
            type : 'Polygon'
        });
        implObject.map.addInteraction(draw);	
        this.map.addInteraction(this.drawDrag_);
        var callBack = function(drawEvent) {			
            _this.map.removeInteraction(_this.drawDrag_);
            var polygonFeature = drawEvent.feature;
            polygonFeature.setStyle(_this.createStyle(fencingElement.fenceOptions)); 
            //_this.annotationFeatureOverlay.addFeature(polygonFeature);	
            polygonFeature.draggable = fencingElement.fenceOptions.draggable;
            implObject.map.removeInteraction(draw); 
            draw.un('drawend', callBack);
            implObject.isDrawMode = false;
			if(drawTool.callBack) {
				drawTool.callBack(drawTool);
			}
        }

        draw.once('drawend' , callBack);
        draw._selfDestruct = function() {
            draw.un('drawend', callBack);			
        }
        this._currentDraw = draw;

    } else if(fenceType == "CIRCLE") {
        var circleDraw = new ol.interaction.Draw({
            source : drawTool._layer.getSource(),
            type : 'Circle'
        });
        implObject.map.addInteraction(circleDraw);
        this.map.addInteraction(this.drawDrag_);
        var circleDrawCallBack = function(drawEvent) {			
            _this.map.removeInteraction(_this.drawDrag_);
            var circleFence = drawEvent.feature;			
            circleFence.setStyle(_this.createStyle(fencingElement.fenceOptions));
            // _this.annotationFeatureOverlay.addFeature(circleFence);		
            circleFence.draggable = fencingElement.fenceOptions.draggable;
            implObject.map.removeInteraction(circleDraw);
            circleDraw.un('drawend', circleDrawCallBack);
            implObject.isDrawMode = false;	
			if(drawTool.callBack) {
				drawTool.callBack(drawTool);
			}
        }
        circleDraw.once('drawend' , circleDrawCallBack);
        circleDraw._selfDestruct = function() {
            circleDraw.un('drawend', circleDrawCallBack);			
        }
        this._currentDraw = circleDraw;

    } else if(fenceType == 'RECTANGLE') {	
        _this = this;
        var drawRectangle = new ol.interaction.Draw({	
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
            //  _this.annotationFeatureOverlay.addFeature(rectangleFence);		
            _this.addFeature(rectangleFence, drawTool._layer);		   
            implObject.map.removeInteraction(drawRectangle);
            drawRectangle.un('boxend', rectDrawCallBack);
            implObject.isDrawMode = false;
			if(drawTool.callBack) {
				drawTool.callBack(drawTool);
			}			

        }

        drawRectangle.once('drawend' , rectDrawCallBack);
        drawRectangle._selfDestruct = function() {
            drawRectangle.un('drawend', rectDrawCallBack);			
        }
        this._currentDraw = drawRectangle;

    } else if(fenceType == 'LINE'){	  
        _this = this;
        var drawLine = new ol.interaction.Draw({
            type : 'LineString'
        });
        implObject.map.addInteraction(drawLine);
        this.map.addInteraction(this.drawDrag_);
        var lineDrawCallBack = function(drawEvent) {			
            _this.map.removeInteraction(_this.drawDrag_);         
            var lineShape = drawEvent.feature;			
            lineShape.setStyle(_this.createStyle(fencingElement.fenceOptions));
            //  _this.annotationFeatureOverlay.addFeature(lineShape);	
            _this.addFeature(lineShape, drawTool._layer);
            implObject.map.removeInteraction(drawLine);
            drawLine.un('boxend', lineDrawCallBack);
			if(drawTool.callBack) {
				drawTool.callBack(drawTool);
			}
            implObject.isDrawMode = false;
        }
        drawLine.once('drawend' , lineDrawCallBack);
        drawLine._selfDestruct = function() {
            drawLine.un('drawend', lineDrawCallBack);			
        }
        this._currentDraw = drawLine;

    } else if(fenceType == 'POINT'){	  
        _this = this;
        var drawLine = new ol.interaction.Draw({
            type : 'Point'	
        });
        implObject.map.addInteraction(drawLine);
        this.map.addInteraction(this.drawDrag_);
        var lineDrawCallBack = function(drawEvent) {			
            _this.map.removeInteraction(_this.drawDrag_);         
            var lineShape = drawEvent.feature;			
            lineShape.setStyle(_this.createStyle(fencingElement.fenceOptions));
            //  _this.annotationFeatureOverlay.addFeature(lineShape);
            _this.addFeature(lineShape, drawTool._layer);		   
            implObject.map.removeInteraction(drawLine);
            drawLine.un('boxend', lineDrawCallBack);
            implObject.isDrawMode = false;
			if(drawTool.callBack) {
				drawTool.callBack(drawTool);
			}
        }
        drawLine.once('drawend' , lineDrawCallBack);
        drawLine._selfDestruct = function() {
            drawLine.un('drawend', lineDrawCallBack);			
        }
        this._currentDraw = drawLine;
    }
    return _this.annotationFeatureOverlay;
}

OpenLayerMap.prototype.clearDrawElement = function(drawTool) {
    var vectorSrc = drawTool._layer.getSource();
	var features = vectorSrc.getFeatures();
	var refs = [];
	
	// caching the references in another array
	for(var i=0;i<features.length;i++) {
		refs[i] = features[i];	
	}      

	for(var i=0;i<refs.length;i++) {		
		vectorSrc.removeFeature(refs[i]);
	}
	
}