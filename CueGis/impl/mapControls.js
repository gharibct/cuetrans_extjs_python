OpenLayerMap.prototype.initControls = function(mapOptions) {
    if(mapOptions.zoomSlider === true) {
        this.map.addControl(new ol.control.ZoomSlider());
    }

    if(mapOptions.scale){
        var scaleLineControl = new ol.control.ScaleLine();
        scaleLineControl.setUnits(mapOptions.scale); 
        this.map.addControl(scaleLineControl);		         
    }

    if(mapOptions.direction === true) { 
        this.map.addControl(this.getRotateNorthControl());
    } 
};

/**
 *  Creates the attributions based on the mapConfig
 */
OpenLayerMap.prototype.getMapAttributions = function(mapConfig) {

    var attributions = [];
    attributions.push(ol.source.OSM.ATTRIBUTION);

    if(mapConfig.routing) {
        if(mapConfig.routing.module.toUpperCase() == CueGis.utils.constants.OSRM) {
            attributions.push(new ol.Attribution({
                html : '&nbsp;Routing by <a href="http://project-osrm.org/"> Project OSRM </a>'
            }));
            attributions.push(new ol.Attribution({
                html : '&nbsp;OSRM hosting by <a href="http://algo2.iti.kit.edu/">KIT</a>'
            }));
        }
    }	
    if(mapConfig.geocoding) {
        if(mapConfig.geocoding.module.toUpperCase() == "NOMINATIM") {
            // 
        } else if(mapConfig.geocoding.module.toUpperCase() == "MAPQUESTNOMINATIM") {
            attributions.push(new ol.Attribution({
                html : '&nbsp;<p>Nominatim Search Courtesy of <a href="http://www.mapquest.com/">MapQuest</a> <img src="http://developer.mapquest.com/content/osm/mq_logo.png"></p>'
            }));		
        }
    }	
    return attributions;
};

OpenLayerMap.prototype.createAttribution = function(html) {
	return new ol.Attribution({
		"html" : html
	});
};

OpenLayerMap.prototype.getMapControls = function() {
    return ol.control.defaults({       
        attributionOptions:({
            collapsible: false
        }),
        rotate : false
    });
};

OpenLayerMap.prototype.getRotateNorthControl = function(opt_options) {

    var directionControl = function(opt_options) {
        var options = opt_options || {};
        var button = document.createElement('div');
        button.innerHTML = '<img src=CueGis/icons/direction.png>';

        var this_ = this;
        var handleRotateNorth = function(e) {
            this_.getMap().getView().setRotation(0);
        };

        button.addEventListener('click', handleRotateNorth, false);
        button.addEventListener('touchstart', handleRotateNorth, false);

        var element = document.createElement('div');
        element.className = 'rotate-north ol-unselectable ol-control';
        element.appendChild(button);

        ol.control.Control.call(this, {
            element: element,
            target: options.target
        });
    };
    ol.inherits(directionControl, ol.control.Control);	
    return new directionControl();	
};