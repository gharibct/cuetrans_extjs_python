function OpenLayerMap(config) {	
    
	// base map type
	this._baseLayerType = config.map;    
	
	// logging
    this.printLogs = (config.log === null || config.log === undefined)?false:true;	
	
	// persist raw configuration
	this._rawConfig = config;
   
   for(var key in config) {
        if(config.hasOwnProperty(key)) {
            this[key]  = config[key];
        }
    }	

    this.map = null;    
    this.directionService = undefined;	    
    this.eventsMap = {
            "singleclick" : "click",
            "pointerdrag" : "drag",
            "pointermove" : "mouseover",
            "contextmenu" : "rightclick"
    };
	
    this.poiFeature = [];  

    // Used for showing popup windows
    this._popUpOverLay = undefined;	

    this.infoOverLays = [];

    this.markerCounter = 1;
    this._mouseOutContenders = [];
    this._currentDraw = undefined;    
    this.isDrawMode = false;
    this.drawDrag_ = new ol.interaction.DragPan({});
    this.wgs84Sphere = new ol.Sphere(6378137);
    this.lengthUnits = ['', 'm', 'ft', 'Km', 'mile'];
    this.styleCache = null;
    this.highlightedFeatures = [];
    this._defaultControls = this.getMapControls();
    this.defaultStyle = new ol.style.Style({
        stroke: new ol.style.Stroke({
            color: '#000000',
        }),
        fill : new ol.style.Fill({
            color : 'rgba(255, 64, 0, 0.2)'
        })
    });	
}