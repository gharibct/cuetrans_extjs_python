Ext.define('CueGis.plugins.ExtJs.ToolBar.Controller', {
	extend : 'Ext.app.ViewController',
	alias : 'controller.CueGisToolBarController',
	onClearSelection : function() {		
		this.view._gisPallet.stopElementSelection();				
	},
	onClearAll : function() {
		this.view._gisPallet.clearElementsInMap();
	},
	onFitView : function() {
		this.view._gisPallet.fitView();
	},
	onStreetView : function() {
		this.view._gisPallet.setMapType("ROADMAP");
	},
	onSatelliteView : function() {
		this.view._gisPallet.setMapType("SATELLITE");
	},
	onTerrainView : function() {
		this.view._gisPallet.setMapType("TERRAIN");
	},
	onHybridView : function() {
		this.view._gisPallet.setMapType("HYBRID");
	},
	addPoiAtLatLng : function() {
		if(this.view._coordinatesLocator === undefined) {
			this.view._coordinatesLocator = Ext.create('CueGis.plugins.ExtJs.CoordinatesLocator.View', {
				id : this.view.mapId+"_coordinatesLocator",
				parentView : this.view
			});
		}
		this.view._coordinatesLocator.show();
	},
	addPoiAtAddress : function() {
		if(this.view._geoAddress === undefined) {
			this.view._geoAddress = Ext.create('CueGis.plugins.ExtJs.GeoAddress.View', {
				id : this.view.mapId+"_geoAddress",
				parentView : this.view
			});
		}
		this.view._geoAddress.show();
	},
	drawPolygonFence : function() {
		this.view._fencingElement.updateFenceType("POLYGON");                   
		this.view._gisPallet.updateCurrentElement(this.view._fencingElement);
	},
	drawCircleFence : function() {
		this.view._fencingElement.updateFenceType("CIRCLE");                   
		this.view._gisPallet.updateCurrentElement(this.view._fencingElement);
	},
	drawRectangleFence : function() {
		this.view._fencingElement.updateFenceType("RECTANGLE");                   
		this.view._gisPallet.updateCurrentElement(this.view._fencingElement);
	},
	drawPoi : function() {
		this.view._gisPallet.updateCurrentElement(this.view._poiElement);
	},
	drawLineBuffer : function() {
		this.view._gisPallet.updateCurrentElement(this.view._lineBufferElement);
	},
	showMeasureTool : function() {
		if(this.view._measureToolWnd === undefined) {
			this.view._measureToolWnd = Ext.create('CueGis.plugins.ExtJs.MeasureTool.View', {
				id : this.view.mapId+"_measureTool",
				parentView : this.view
			});
		}
		this.view._measureToolWnd.show();		
	},
	showAnnotationTools : function() {
		if(this.view._annotationToolWnd === undefined) {
			this.view._annotationToolWnd = Ext.create('CueGis.plugins.ExtJs.AnnotationTool.View', {
				id : this.view.mapId+"_annotationTool",
				parentView : this.view
			});
		}
		this.view._annotationToolWnd.show();
	},
	onSearchInMap : function() {
		var refs = this.getReferences();
		var searchTextValue = refs.SearchText.getValue().toUpperCase();
		if(searchTextValue && searchTextValue.trim() != "") {			
			var searchByValue = refs.SearchBy.getValue();		
			var results = this.view._gisPallet.search({
				type : 'PID',
				searchText : searchTextValue,
				searchBy : searchByValue,
				callBack : function(matchedItems) {
					console.log(matchedItems);
				},
				singleResult : true
			});
			if (results.length ==0)
			{
				Ext.Msg.alert("Error", "Invalid Search criteria");
			}
			for(var resultIndex=0;resultIndex<results.length;resultIndex++) {
				var result = results[resultIndex];			
				this.view._trackingElement.pan(result, false);
				this.view._trackingElement.highlight(result, {
					animation : true,
					animationClass : 'circleOutGreen'
				});
				this.view._gisPallet.setZoomLevel(8);
			}
			
		} else {
			Ext.Msg.alert("Error", "Search text not found");
		}
	},
	genericFunction : function() {
		console.log(this);
		/*if(toolConfig.handler.indexOf(".") != -1) {
			fn = window[toolConfig.handler];
		}*/
	}
});