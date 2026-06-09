/**
 * Creates a Map
 * @param container - Node of DIV where map will be placed. Note : Height of the div should be set explicitly to view the Map
 * @param mapOptions - Same as Google Maps - Map Object
 *      center - [0] Latitude
 *               [1] Longitude
 * @param eventHandler - Event Handlers to be added on Google Map
 * @returns
 */
OpenLayerMap.prototype.createMap = function(container, mapOptions, eventHandler, cuecentGISPallet) {

    if(mapOptions.center === null && mapOptions.center.length == 2) {
        this.logMsg("The value of the center may be null or its is not an array of length 2", 2);      
        return null;
    }	
    if(container === null) {
        this.logMsg("Container cannot be null", 2);
        return null;
    }

    var _this = this;
    var latLng = mapOptions.center;
	this._mapOptions = mapOptions;
    var centerPoint = this.createLatLng(latLng[0],latLng[1]);
    var googleMap;
    this._baseLayerType = this._baseLayerType.toUpperCase();    
    this._baseView = this.createView(centerPoint, mapOptions);
	this._zoomHandlers = [];
	this._dragHandlers = [];
	
	var cueGisContainer = CueGis.utils.DOM.createElement({
        element : 'DIV',
        attr : {				
            "id" : 'cueGisContainer',
            "style" : "height:100%;width:100%!important"
        }
    }, container, true);
	this._parentContainer = cueGisContainer;
	cuecentGISPallet._parentContainer = cueGisContainer;
	
    var olContainer = CueGis.utils.DOM.createElement({
        element : 'DIV',
        attr : {				
            "id" : 'olContainer',
            "style" : "height:100%;width:100%!important"
        }
    }, cueGisContainer, true);
	this._olContainer = olContainer;
	
    this.map = new ol.Map({			
        target : olContainer,
        view : this._baseView,
        interactions: ol.interaction.defaults().extend([new ol_drag.Drag()]),
        controls: this.getMapControls(),
        layers : []
    });

	cueGisContainer.addEventListener('mousedown', function() {		
		_this.dragging = true;
		_this.map._cueGisDragging = true;
	});
	
	cueGisContainer.addEventListener('mouseup', function() {		
		_this.dragging = false;
		_this.map._cueGisDragging = false;
	});
	this.cueGisContainer = cueGisContainer;
	this.initBaseMap(function() {
		cuecentGISPallet.initPallet();
	});
	
    this.initControls(mapOptions);
    this.initInfoWindow(container);
    this.initEventHandlers();
    this.initGeoCoder();
    this.initRouting();
	this.initWeatherAPI(cuecentGISPallet);
    this.map.on('click', eventHandler);

    this._baseView.on('change:center', function() {	
		for(var i=0;i<_this._dragHandlers.length;i++) {						
			_this._dragHandlers[i].call(null);
		}		
	});
	this._baseView.on('change:resolution', function() {	
		for(var i=0;i<_this._zoomHandlers.length;i++) {		
			_this._zoomHandlers[i].call(null);
		}
	}); 

    this.logMsg("Map Created Successfully");
    return this.map;
};

OpenLayerMap.prototype.getMapOptions = function() {
	return this._mapOptions;
};

OpenLayerMap.prototype.fitExtent = function(extent, size) {
    this.map.getView().fit(extent, size);
};

OpenLayerMap.prototype.updateMapOpacity = function(opacity) {
	var baseMapType = this._baseLayerType.toUpperCase();
	if(baseMapType == CueGis.utils.constants.OpenLayersBaseMaps.GOOGLE) {
		this.googleContainer.style.opacity = opacity;
	} else {
		if(this._baseLayer) {
			this._baseLayer.setOpacity(opacity);
		}
	}
};

OpenLayerMap.prototype.showMap = function() {
	
	var baseMapType = this._baseLayerType.toUpperCase();
    if(baseMapType == CueGis.utils.constants.OpenLayersBaseMaps.GOOGLE) {
		this.googleContainer.style.display = "block";
	} else {
		if(this._baseLayer) {
			this._baseLayer.setVisible(true);
		}
	}    
};

OpenLayerMap.prototype.hideMap = function() {
	var baseMapType = this._baseLayerType.toUpperCase();
	if(baseMapType == CueGis.utils.constants.OpenLayersBaseMaps.GOOGLE) {
		this.googleContainer.style.display = "none";
	} else {
		if(this._baseLayer) {
			this._baseLayer.setVisible(false);
		}
	}    
};

OpenLayerMap.prototype.isMapVisible = function() {
    if(this._baseLayer) {
        return this._baseLayer.getVisible();
    }
};

OpenLayerMap.prototype.updateMapContainer = function(container) {
    if(container === null || container === undefined) {
		throw {
			name : 'Invalid Container',
			message : 'Container supplied for CuecentGISPallet:updateContainer() is invalid'
		};
	}	
	if(typeof container == 'string') {
		container = document.getElementById(container);
	}	
	 
	container.appendChild(this._parentContainer);
	
	//this.map.setTarget(container);
};


OpenLayerMap.prototype.addZoomHandler = function(handler) {
	this._zoomHandlers.push(handler);
};

OpenLayerMap.prototype.removeZoomHandler = function(handler) {
	var index = this._zoomHandlers.indexOf(handler);
	if(index>-1) {
		this._zoomHandlers.splice(index, 1);
	}
};

OpenLayerMap.prototype.addDragHandler = function(handler) {
	this._dragHandlers.push(handler);
};

OpenLayerMap.prototype.removeDragHandler = function(handler) {
	var index = this._dragHandlers.indexOf(handler);
	if(index>-1) {
		this._dragHandlers.splice(index, 1);
	}
};