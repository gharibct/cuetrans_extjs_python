CueGis = {};
CueGis.version = "5.2.36.0";
CueGis.buildDate = "31-07-2015";

function CueGisInit(CueGis) {
	
		if(!CueGis.library) {
			CueGis.library = {};
		}	
		CueGis.library._utils = [
										"CueGis/utils/Constants.js",
										"CueGis/utils/Utils.js",
										"CueGis/utils/DOM.js", 
										"CueGis/utils/AjaxRequest.js",
										"CueGis/utils/GeoJsonUtils.js",
										"CueGis/utils/HexToRGBAConverter.js",
										"CueGis/GisApi.js"];
		CueGis.library._impl = [
										"CueGis/impl/OpenLayerMap.js",
										"CueGis/impl/map.js",
										"CueGis/impl/mapControls.js",
										"CueGis/impl/mapEvents.js",
										"CueGis/impl/mapLayers.js",
										"CueGis/impl/mapStyle.js",
										"CueGis/impl/mapView.js",
										"CueGis/impl/metric.js",
										"CueGis/impl/poi.js",
										"CueGis/impl/popup.js",
										"CueGis/impl/clusterer.js",
										"CueGis/impl/drawing.js",
										"CueGis/impl/fence.js",
										"CueGis/impl/geocoder.js",
										"CueGis/impl/highlight.js",
										"CueGis/impl/weather.js",
										"CueGis/impl/latLng.js",
										"CueGis/impl/router.js",
										"CueGis/impl/utils.js",
										"CueGis/impl/drawing/circle.js",
										"CueGis/impl/drawing/line.js",
										"CueGis/impl/drawing/point.js",
										"CueGis/impl/drawing/polygon.js",
										"CueGis/impl/drawing/rectangle.js"
		];
		CueGis.library._core = [																			
										"CueGis/CuecentGISPallet.js", 
			                			"CueGis/PoiElement.js", 
			                			"CueGis/FencingElement.js", 
			                			"CueGis/TrackingElement.js", 
			                			"CueGis/LineBufferElement.js",
			                			"CueGis/RouteElement.js",
										"CueGis/RoutePlayBack.js",
										"CueGis/DistanceElement.js",	
										"CueGis/MeasureTool.js",
										"CueGis/DrawingTools.js", 
										"CueGis/ui/CueGisMenus.json",
										"CueGis/ui/Implementation.js",
				                        "CueGis/plugins/CueGisCRUD.js",
										"CueGis/Loader.js"];						
		
		CueGis.library._filesToLoad = [];	
		var cssFiles = ["CueGis/lib/ol/ol.css"];
		if(CueGis.isProduction) {
			CueGis.library._thirdParty = [
										"CueGis/lib/draggabilly.pkgd.min.js", 
		               					"CueGis/lib/javascript.util.js", 
		                				"CueGis/lib/jsts.js",
		                				"CueGis/lib/ol/ol.js",
										"CueGis/lib/ol/ol-drag.js"];
			CueGis.library._filesToLoad =  CueGis.library._filesToLoad.concat(				
				CueGis.library._thirdParty				
			);
		} else {
			CueGis.library._thirdParty = [
										"CueGis/lib/draggabilly.pkgd.min.js", 
		               					"CueGis/lib/javascript.util.js", 
		                				"CueGis/lib/jsts.js",
		                				"CueGis/lib/ol/ol-debug.js",
										"CueGis/lib/ol/ol-drag.js"];
			CueGis.library._filesToLoad =  CueGis.library._filesToLoad.concat(
				CueGis.library._utils,
				CueGis.library._thirdParty,
				CueGis.library._impl,
				CueGis.library._core
			);
			cssFiles.push("CueGis/lib/ol/ol-ext.css");
		}
		
			
		CueGis.library.dynamicScriptLoader = function(filesToLoad) {		
			if(filesToLoad != undefined && filesToLoad.length>0) {
				for(var index = 0; index < filesToLoad.length; index++) {		
					document.write('<script type="text/javascript" src="'+filesToLoad[index]+'" ></script>');	
				}			
			}		
		};

		CueGis.library.asyncScriptLoader = function(filesToLoad, callBack) {
			if(filesToLoad != undefined && filesToLoad.length>0) {
				for(var index = 0; index < filesToLoad.length; index++) {
					var ajReq = new AjaxRequest();		
					ajReq.getRequest(filesToLoad[index], "", function() {
						if(this.readyState == 4){						
							eval(this.responseText);									
						}
					}, ' text/plain', false);				
				}
				if(callBack != undefined) {
					callBack.call(null);	
				}	
			}	
		};

		CueGis.library.dynamicCssLoader = function(filesToLoad) {
			if(filesToLoad != undefined && filesToLoad.length>0) {
				for(var index=0; index<filesToLoad.length; index++) {
					document.write('<link rel="stylesheet" href="'+filesToLoad[index]+'">');
				}
			}
		};

		CueGis.library.initConfigs = function(callBack) {
			/*var ajReq = new AjaxRequest();
			ajReq.getRequest('CueGis/config.json', "", function() {
				if(this.readyState == 4){
					CueGis._configurations = JSON.parse(this.responseText);
					if(callBack != undefined) {
						callBack.call(null);	
					}			
				}
			}, 'text/plain');		*/
			if(callBack != undefined) {
				callBack.call(null);	
			}	
		};

		CueGis.getConfiguration = function(configId) {
			if(configId != undefined && CueGis._configurations != undefined) {			
				return CueGis._configurations[configId];
			}
			return undefined;
		}

		CueGis.getImplementation = function(options, callBack) {
			
			CueGis.utils.DOM.addEvent(document, 'WaitForGoogleLoadingCompleted', function() {
				if(callBack != undefined) {						
					callBack.call(null, new OpenLayerMap(config));
				}								
			});
			
			var config = CueGis.getConfiguration(options.dataSource);
			for(var key in options) {
				if(options.hasOwnProperty(key)) {
					config[key] = options[key];
				}
			}
			
			config.map = config.map.toUpperCase() ;

			if(config.map == "GOOGLE") {				
				CueGis.utils.DOM.createElement({
					element : 'script',
					attr : {
						"type" : "text/javascript",
						"src" : config.mapSrc
					}
				}, document.body);				
			} else {
				CueGis.googleHandler.call(null);
			}			
			
		};
		
		CueGis.library.dynamicCssLoader(cssFiles);
		CueGis.library.dynamicScriptLoader(CueGis.library._filesToLoad);	
		
	CueGis.googleHandler = function() {		
		CueGis.utils.DOM.fireEvent({
			target : document,
			eventName : 'WaitForGoogleLoadingCompleted',
			bubbles : true,
			cancelable : true,
			details : undefined
		});
    }
	
}
document.write('<script type="text/javascript" src="CueGis/config.json" ></script>');


if(!CueGis) {
	var CueGis = {};	
}
if(!CueGis.utils) {
	CueGis.utils = {};
}
if(!CueGis.utils.constants) {
	CueGis.utils.constants = {};
}

// Note : Have all constants in CAPS

CueGis.utils.constants.FenceType = {
	'POLYGON' : 'POLYGON',
	'RECTANGLE' : 'RECTANGLE',
	'CIRCLE' : 'CIRCLE'
};

CueGis.utils.constants.Features = {
	'POI' : 'POI',
	'FENCE' : 'FENCE',
	'TRACKINGELEMENT' : 'TRACKINGELEMENT'
};

CueGis.utils.constants.OpenLayersBaseMaps = {
    'GOOGLE' : 'GOOGLE',
    'OSM' : 'OSM',
    'MAPQUEST' : 'MAPQUEST',
    'BING' : 'BING',
	'CATRODB' : 'CARTODB',
	'HERE' : 'HERE'
};

CueGis.utils.constants.OSRM = "OSRM";

if(!CueGis) {
    var CueGis = {};	
}
if(!CueGis.utils) {
    CueGis.utils = {};
}
CueGis.utils.clearAllElements = function(elements, callBack) {
    for(index in elements)	 {
        var element = elements[index];
        if(Object.prototype.toString(element) !== "[object Function]") {
            if(element.setMap) {
                element.setMap(null);
                if(callBack!=undefined) {
                    callBack.call(null, element);
                }
            }				
        }
    }
    elements = [];
}

CueGis.utils.isNonEmpty = function(value) {
	if(value == undefined || value == null) {
		return false;
	}
	return true;
}

//JS Core Object Enhancements

(function(){

    Number.prototype.isLatitude = function(){
        return this >= -90 && this <= 90;
    };  

    Number.prototype.isLongitude = function(){
        return this >= -180 && this <= 180;
    };

    Array.prototype.clone = function() {
        var self = this;
        var clone = [];
        for(var index=0; index<self.length;index++) {
            clone.push(self[index]);
        }
        return clone;
    };
    
    Array.prototype.pushIfNotPresent = function(object) {
        if(this.indexOf(object) == -1) {
            this.push(object);			
        }
    };
	
	JSUtils = {
		isArray : function(suspect) {		
			if(JSUtils.findType(suspect) == "[object Array]") {
				return true;
			} else {
				return false;
			}
		},
		findType : function(obj) {
			return Object.prototype.toString.call(obj);			
		}
	};

}());

/**
 * Inherit the properties of parent into child
 * @param child
 * @param parent
 */
function Inherito(child, parent) {
	child.prototype = Object.create(parent.prototype);
	child.prototype.constructor = child;
}
if(!CueGis) {
	var CueGis = {};	
}
if(!CueGis.utils) {
	CueGis.utils = {};
}
CueGis.utils.DOM = {
		
		init : function() {
					
		},
		
		/**
		 * Add Event to a Object
		 * obj - Node
		 * type - Event Type
		 * fn - callback function invoked when the event occurs
		 */
		addEvent : function(obj, type, fn) {
		    obj.addEventListener(type, fn, false);
		},
		
		/**
		 * Remove the event from the Object
		 * obj - Node
		 * type - Event Type
		 * fn - callback function invoked when the event occurs
		 */
		removeEvent : function(obj, type, fn) {
			if(obj.detachEvent) {
				obj.detachEvent('on'+type, obj[type+fn]);
				obj[type+fn] = null;
			} else {
				obj.removeEventListener(type, fn, false);
			}
		},
		
		/**
		 * Creates a HTML Element and attach it as child to the specified parent
		 * elementOptions - {element : '', attrs : {}}
		 * parent : NODE
		 */
		createElement : function(elementOptions, parent, isFirst) {
			
			if(elementOptions.hasOwnProperty("element")) {
				var element = document.createElement(elementOptions.element);
				if(elementOptions.hasOwnProperty("attr")) {
					for(var prop in elementOptions.attr) {
						if(prop == "style") {
							element.style.cssText = elementOptions.attr[prop];				
						} else if(prop == "class") {
							if(element.classList == undefined) {
								continue;
							}
							element.classList.add(elementOptions.attr[prop]);					
						} else {
							var attr = document.createAttribute(prop);
							attr.value = elementOptions.attr[prop];
							element.attributes.setNamedItem(attr);
						}
					}
				}
				if(elementOptions.hasOwnProperty("text")) {
					var textElement = document.createTextNode(elementOptions.text);
					element.appendChild(textElement);
				}
				
				if(parent != null) {
					if(isFirst != undefined && isFirst == true) {
						if(parent.childNodes.length > 0) {
							parent.insertBefore(element, parent.children[0]);
						} else {
							parent.appendChild(element);
						}						
					} else {
						parent.appendChild(element);
					}					
				}
				return element;
			}			
		},

		fireEvent : function(config) {
		
			if(typeof CustomEvent == "function") {
				var event = new CustomEvent(config.eventName,{			
					bubbles : config.bubbles,
					cancelable : config.cancelable
				});
				if(config.details != undefined) {
					event.details = config.details;
				}						
			}
			if(typeof CustomEvent == "object") {
				var event = document.createEvent("Event");
				event.initEvent(config.eventName, config.bubbles, config.cancelable);
				document.dispatchEvent(event);
				return;
			}
			
			config["target"].dispatchEvent(event);	
			
		},
		
		removeElement : function(element) {
			element.parentElement.removeChild(element);
		},
		
		getElement : function(id) {
			return document.getElementById(id);
		},
		
		getParent : function(element) {
			return element.parentElement;
		}
};
(function() {
	CueGis.utils.DOM.init();
});


function AjaxRequest() {
	this.xmlhttp = null;
	if (window.XMLHttpRequest) {
		this.xmlhttp=new XMLHttpRequest();
	}
	else {
		this.xmlhttp=new ActiveXObject("Microsoft.XMLHTTP");
	}	
}

/**
 * Send POST Ajax request
 */
AjaxRequest.prototype.postRequest = function(url, data, callBack, contentType, sync) {
	
	if(this.xmlhttp === null) {
		console.log("xmlhttp is null unable to proceed");
		return;
	}
	this.xmlhttp.open("POST",url,!sync);
	this.xmlhttp.setRequestHeader("Content-Type",contentType);
	this.xmlhttp.send(data);
	this.xmlhttp.onreadystatechange=callBack;
};


/**
 * Send GET Ajax request
 */
AjaxRequest.prototype.getRequest = function(url, data, callBack, contentType, sync) {
	
	if(this.xmlhttp === null) {
		console.log("xmlhttp is null unable to proceed");
		return;
	}	
	this.xmlhttp.open("GET",url+"?"+data,!sync);
	if(contentType !== undefined) {
		this.xmlhttp.setRequestHeader("Content-Type",contentType);
	}	
	this.xmlhttp.send();
	this.xmlhttp.onreadystatechange=callBack;
};
CueGis.utils.GeoJsonUtils = {
	
	/*
	* coords : [{x:lat,y:lng}]
	*/
	generateGeoJsonForPolygon : function(coords) {
		//var geoJson = {};
		//geoJson.type = "FeatureCollection";
		//geoJson.features = [];
		//var feature1 = {};
		//feature1.type = "Feature";
		//feature1.properties = {};

		var geometry = {};
		geometry.type = "Polygon";

		var crs = {};
		crs.type = "name";
		crs.properties = {};
		crs.properties.name = "EPSG:4326";
		geometry.crs = crs;

		geometry.coordinates = [];		
		geometry.coordinates.push(CueGis.utils.GeoJsonUtils.getCoordinatesArray(coords));
		
		//feature1.geometry = geometry;
		//geoJson.features.push(feature1);
		return geometry;
	},

	getCoordinatesArray : function(coords) {
		var temp = [];
		for(i=0;i<coords.length;i++) {
			var arr = [];
			arr.push(coords[i].y);
			arr.push(coords[i].x);
			temp.push(arr);
		}
		return temp;
	},

	getCoordinatesArrayGoogle : function(coords) {
		var temp = [];
		for(i=0;i<coords.length;i++) {
			var arr = [];
			arr.push(coords[i].lng());
			arr.push(coords[i].lat());
			temp.push(arr);
		}
		return temp;
	}		
};
(function(window){	
	var  colors = {'aliceblue': '#f0f8ff', 'antiquewhite': '#faebd7', 'aqua': '#00ffff', 'aquamarine': '#7fffd4', 'azure': '#f0ffff', 'beige': '#f5f5dc', 'bisque': '#ffe4c4', 'black': '#000000', 'blanchedalmond': '#ffebcd', 'blue': '#0000ff', 'blueviolet': '#8a2be2', 'brown': '#a52a2a', 'burlywood': '#deb887', 'cadetblue': '#5f9ea0', 'chartreuse': '#7fff00', 'chocolate': '#d2691e', 'coral': '#ff7f50', 'cornflowerblue': '#6495ed', 'cornsilk': '#fff8dc', 'crimson': '#dc143c', 'cyan': '#00ffff', 'darkblue': '#00008b', 'darkcyan': '#008b8b', 'darkgoldenrod': '#b8860b', 'darkgray': '#a9a9a9', 'darkgreen': '#006400', 'darkkhaki': '#bdb76b', 'darkmagenta': '#8b008b', 'darkolivegreen': '#556b2f', 'darkorange': '#ff8c00', 'darkorchid': '#9932cc', 'darkred': '#8b0000', 'darksalmon': '#e9967a', 'darkseagreen': '#8fbc8f', 'darkslateblue': '#483d8b', 'darkslategray': '#2f4f4f', 'darkturquoise': '#00ced1', 'darkviolet': '#9400d3', 'deeppink': '#ff1493', 'deepskyblue': '#00bfff', 'dimgray': '#696969', 'dodgerblue': '#1e90ff', 'firebrick': '#b22222', 'floralwhite': '#fffaf0', 'forestgreen': '#228b22', 'fuchsia': '#ff00ff', 'gainsboro': '#dcdcdc', 'ghostwhite': '#f8f8ff', 'gold': '#ffd700', 'goldenrod': '#daa520', 'gray': '#808080', 'green': '#008000', 'greenyellow': '#adff2f', 'honeydew': '#f0fff0', 'hotpink': '#ff69b4', "indianred ": '#cd5c5c', "indigo ": '#4b0082', 'ivory': '#fffff0', 'khaki': '#f0e68c', 'lavender': '#e6e6fa', 'lavenderblush': '#fff0f5', 'lawngreen': '#7cfc00', 'lemonchiffon': '#fffacd', 'lightblue': '#add8e6', 'lightcoral': '#f08080', 'lightcyan': '#e0ffff', 'lightgoldenrodyellow': '#fafad2', 'lightgrey': '#d3d3d3', 'lightgreen': '#90ee90', 'lightpink': '#ffb6c1', 'lightsalmon': '#ffa07a', 'lightseagreen': '#20b2aa', 'lightskyblue': '#87cefa', 'lightslategray': '#778899', 'lightsteelblue': '#b0c4de', 'lightyellow': '#ffffe0', 'lime': '#00ff00', 'limegreen': '#32cd32', 'linen': '#faf0e6', 'magenta': '#ff00ff', 'maroon': '#800000', 'mediumaquamarine': '#66cdaa', 'mediumblue': '#0000cd', 'mediumorchid': '#ba55d3', 'mediumpurple': '#9370d8', 'mediumseagreen': '#3cb371', 'mediumslateblue': '#7b68ee', 'mediumspringgreen': '#00fa9a', 'mediumturquoise': '#48d1cc', 'mediumvioletred': '#c71585', 'midnightblue': '#191970', 'mintcream': '#f5fffa', 'mistyrose': '#ffe4e1', 'moccasin': '#ffe4b5', 'navajowhite': '#ffdead', 'navy': '#000080', 'oldlace': '#fdf5e6', 'olive': '#808000', 'olivedrab': '#6b8e23', 'orange': '#ffa500', 'orangered': '#ff4500', 'orchid': '#da70d6', 'palegoldenrod': '#eee8aa', 'palegreen': '#98fb98', 'paleturquoise': '#afeeee', 'palevioletred': '#d87093', 'papayawhip': '#ffefd5', 'peachpuff': '#ffdab9', 'peru': '#cd853f', 'pink': '#ffc0cb', 'plum': '#dda0dd', 'powderblue': '#b0e0e6', 'purple': '#800080', 'red': '#ff0000', 'rosybrown': '#bc8f8f', 'royalblue': '#4169e1', 'saddlebrown': '#8b4513', 'salmon': '#fa8072', 'sandybrown': '#f4a460', 'seagreen': '#2e8b57', 'seashell': '#fff5ee', 'sienna': '#a0522d', 'silver': '#c0c0c0', 'skyblue': '#87ceeb', 'slateblue': '#6a5acd', 'slategray': '#708090', 'snow': '#fffafa', 'springgreen': '#00ff7f', 'steelblue': '#4682b4', 'tan': '#d2b48c', 'teal': '#008080', 'thistle': '#d8bfd8', 'tomato': '#ff6347', 'turquoise': '#40e0d0', 'violet': '#ee82ee', 'wheat': '#f5deb3', 'white': '#ffffff', 'whitesmoke': '#f5f5f5', 'yellow': '#ffff00', 'yellowgreen': '#9acd32'};
	
	if(!window.CueGis) {
		window.CueGis = {};
	}
	if(!window.CueGis.utils) {
		window.CueGis.utils = {};
	}
	CueGis.utils.HexToRGBA = function(hex, opacity) {
		hex = hex.toLowerCase();
		if(colors.hasOwnProperty(hex)) {
			hex = colors[hex].substr(1);
			return _calculateFull(hex, opacity);		
		} else if ( ! hex.match(/^#?([0-9A-Fa-f]){3}\s*$|^#?([0-9A-Fa-f]){6}\s*$/) ) {
			throw 'Invalid HEX value or color name';    
		} else {      
			hex = ( hex.charAt(0) === "#" ? hex.substr(1) : hex );
			// check if 6 letters are provided
			if (hex.length === 6) {
				return _calculateFull(hex, opacity);
			}
			else if (hex.length === 3) {
				return _calculatePartial(hex, opacity);
			}
		}
	}
	
	function _calculateFull(hex, opacity) {
		var r = parseInt(hex.substring(0, 2), 16);
		var g = parseInt(hex.substring(2, 4), 16);
		var b = parseInt(hex.substring(4, 6), 16);		
		return _getResult( r, g, b, opacity );
	}

  // function for calculating 3 letters hex value
	function _calculatePartial(hex, opacity) {
		var r = parseInt(hex.substring(0, 1) + hex.substring(0, 1), 16);
		var g = parseInt(hex.substring(1, 2) + hex.substring(1, 2), 16);
		var b = parseInt(hex.substring(2, 3) + hex.substring(2, 3), 16);		 
		return _getResult( r, g, b, opacity );
	}
	
	function  _getResult(r,g,b,opacity) {
		return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + opacity + ')'
	}
	
})(this);
if(!CueGis) {
	var CueGis = {};
}

(function(){
	
	CueGis.GisApi = {
			
			POI : {
				
				save : "/createPOI",
				
				get : "/getPOI",
				
				remove : "",
				
				getUnderCategory : '/getPOIByCategory/'
				
			},
			
			Fence : {
				
				get : "/getFence",
				
				save : "/createFence",
				
				remove : ""
			},
			
			TrackingElement : {
				
				get : "/getGISPID/",
				
				getWithRoute : "/getFeeds",
				
				save : "/createGISEvent",
				
				remove : "",
				
				loadWithInArea : "/getGISPIDNearByGeoFence"
				
			}		
			
	};
	
	return CueGis.GisApi;
	
}());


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
OpenLayerMap.prototype.assignEvents = function(elementObject, palletObject, events, mapObject,mapObjectWrapper, handler) {

	if(events === undefined || events === null) {
		return;
	}

    mapObject._eventHandlers = {};

    if (events.hasOwnProperty("click")) {
        var clickCallBack = events.click;
        clickCallBack = this.getCallBackMethod(clickCallBack);
        mapObject._eventHandlers.click = function(evt) {
            handler.call(null, evt,mapObject,mapObjectWrapper,elementObject,palletObject,clickCallBack);
        };		
    }

    if (events.hasOwnProperty("drag")) {
        var dragCallBack = events.drag;
        dragCallBack = this.getCallBackMethod(dragCallBack);		
        mapObject._eventHandlers.drag = function(evt) {
            handler.call(null, evt,mapObject,mapObjectWrapper,elementObject,palletObject,dragCallBack);
        };		
    }

    if (events.hasOwnProperty("mouseover")) {
        var mouseOverCallBack = events.mouseover;
        mouseOverCallBack = this.getCallBackMethod(mouseOverCallBack);
        mapObject._eventHandlers.mouseover = function(evt) {
            handler.call(null, evt,mapObject,mapObjectWrapper,elementObject,palletObject,mouseOverCallBack);
        };	
    }

    if (events.hasOwnProperty("mouseout")) {
        var mouseOutCallBack = events.mouseout;
        mouseOutCallBack = this.getCallBackMethod(mouseOutCallBack);
        mapObject._eventHandlers.mouseout = function(evt) {
            handler.call(null, evt,mapObject,mapObjectWrapper,elementObject,palletObject,mouseOutCallBack);
        };	
    }

    if(events.hasOwnProperty("rightclick")) {
        var rClickCallBack = events.rightclick;
        rClickCallBack = this.getCallBackMethod(rClickCallBack);
        mapObject._eventHandlers.rightclick = function(evt) {
            handler.call(null, evt,mapObject,mapObjectWrapper,elementObject,palletObject,rClickCallBack);
        };
    }

};

OpenLayerMap.prototype.initEventHandlers = function() {

    if(this.map === undefined ){
        throw "Map is not defined";
    }	
    this.map.on('singleclick', this._eventHandler(this, "click"));	
    this.map.on('dblclick', this._eventHandler(this, "dblclick"));	
    this.map.on('pointerdrag', this._eventHandler(this, 'drag'));	
    this.map.on('pointermove', this._pointerMoveHandler(this, "mouseover"));	
    this.map.getViewport().addEventListener('contextmenu', this._contextMenuEventHandler(this));
};

//For Mouse Move event - Here mouse over and mouse out will get simulated
OpenLayerMap.prototype._pointerMoveHandler = function(implObj, evtKey){

    return function(evt) {

		if(implObj.dragging) {
			return;
		}

        if(implObj.isDrawMode === true) {
            return;
        }	
        var features = [];
        implObj.map.forEachFeatureAtPixel(evt.pixel, function(feature){		
            features.push(feature);
        });	
        
        if(evt.type == "pointermove") {
            for(var i=0;i<implObj._mouseOutContenders.length; i++) {
                var mouseOutContender = implObj._mouseOutContenders[i];
                var mouseOutContenderIndex = features.indexOf(mouseOutContender);
                if(mouseOutContenderIndex == -1) {  
                	var mouseOutHandler;
                    if(mouseOutContender.clusterEvents || mouseOutContender._eventHandlers !== undefined) {	
						if(mouseOutContender.clusterEvents) {
							mouseOutHandler = mouseOutContender.clusterEvents.mouseout;
						} else {
							mouseOutHandler = mouseOutContender._eventHandlers.mouseout;
						}
                        if(mouseOutHandler !== undefined) {
							if(mouseOutHandler.clusterEvents) {
								//  mouseout
								mouseOutHandler.call(null, evt, mouseOutContender.get("features"), mouseOutContender);
							} else {
								mouseOutHandler.call(null, evt);
							}                            
                        }
                        implObj._mouseOutContenders.splice(mouseOutContenderIndex, 1);
                    }else {
						var inFeature = mouseOutContender.get("features");
						if(inFeature && inFeature.length >0) {
							var currentFeature = inFeature[0];
							if(currentFeature._eventHandlers) {
								mouseOutHandler = currentFeature._eventHandlers.mouseout;
								if(mouseOutHandler) {
									mouseOutHandler.call(null, evt);
									 implObj._mouseOutContenders.splice(mouseOutContenderIndex, 1);
								}
							}					
						}				
					}
					
                }
            }
        }
	
		if(!Array.isArray(features)) {
			implObj._popUpOverLay.setPosition(undefined);
			return;
		}
		if(features.length === 0) {
			implObj._popUpOverLay.setPosition(undefined);
			return;
		}
        for(var index=0; index<features.length; index++) {		
            var feature = features[index];
			// if feature exist in the mouseOutContender then continue, dont need to do anything
            if(implObj._mouseOutContenders.indexOf(feature) != -1) {
                continue;
            }			
			
			 if(feature !== undefined) {
				if(!feature._isClustered && !feature.isHidden) {						
					if(feature._toolTip !== undefined) {
						implObj._popUpContent.innerHTML = feature._toolTip;
						implObj._popUpOverLay.setPosition(evt.coordinate);						
					} else {
						var featuresList = feature.get('features');
						if(featuresList) {
							if(featuresList[0] && featuresList[0]._toolTip) {
								implObj._popUpContent.innerHTML = featuresList[0]._toolTip;
								implObj._popUpOverLay.setPosition(evt.coordinate);	
							}	
						}											
					}			
				}				        
			} else {
				//clearing old popUp
				implObj._popUpOverLay.setPosition(undefined);
				continue;
			}
			
            if(feature.clusterEvents  || feature._eventHandlers !== undefined) {
            	var handler;
				if(feature.clusterEvents) {					
					handler = feature.clusterEvents[evtKey];	
				} else {
					handler = feature._eventHandlers[evtKey];	
				}			
                			
                if(handler !== undefined && handler !== null) {
					if(feature.clusterEvents) {
						// mouse over
						handler.call(null, evt, feature.get("features"), feature);
					} else {
						handler.call(null, evt);
					}				
					
                    if(evt.type == "pointermove") {					  
                        implObj._mouseOutContenders.pushIfNotPresent(feature);						
                    }
                }				
            } else {
				var tmpFeatures = feature.get("features");
				if(tmpFeatures && tmpFeatures.length >0) {
					var tmpFeature = tmpFeatures[0];
					if(tmpFeature._eventHandlers) {
						var tmpFeatureHandler = tmpFeature._eventHandlers[evtKey];
						if(tmpFeatureHandler) {
							tmpFeatureHandler.call(null, evt);
							implObj._mouseOutContenders.pushIfNotPresent(feature);
						}
					}					
				}				
			}
        }
    };
};

OpenLayerMap.prototype._eventHandler = function(implObj, evtKey){

    return function(evt) {
		
		if(implObj.dragging) {		
			if((evtKey =='drag') && !CueGis.dragListener) {
				return;
			}
		}		
        if(implObj.isDrawMode === true) {
            return;
        }	
        var features = [];
        implObj.map.forEachFeatureAtPixel(evt.pixel, function(feature){
			if(features[features.length-1] == feature) {
				return false;
			}
			if(feature._isClustered) {				
				if(feature.clusterEvents) {
					var eventHandler = feature.clusterEvents[evtKey];
					if(eventHandler)
						eventHandler.call(null, evt, feature.get("features"), feature);
				}
				return;
			}
            features.push(feature);
        });
		
        for(var index=0; index<features.length; index++) {
            var feature = features[index];
            var handler;
            if(feature._eventHandlers !== undefined) {
                handler = feature._eventHandlers[evtKey];				
                if(handler !== undefined && handler !== null) {
                    handler.call(null, evt);					
                }				
            } else {
                if(feature.getProperties().features === undefined) {
                    continue;
                }
                feature = feature.getProperties().features[0];
                if(feature._eventHandlers !== undefined) {
                    handler = feature._eventHandlers[evtKey];				
                    if(handler !== undefined && handler !== null) {
                        handler.call(null, evt);						
                    }				
                }
            }
        }
    };
};

OpenLayerMap.prototype._contextMenuEventHandler = function(implObj){
    return function(evt) {
        evt.preventDefault();
        var evtObj = {};
        evtObj.map = implObj.map;
        evtObj.pixel = implObj.map.getEventPixel(evt);
        evtObj.coordinate = implObj.map.getEventCoordinate(evt);
        evtObj.type = "rightclick";
        var features = [];
        implObj.map.forEachFeatureAtPixel(evtObj.pixel, function(feature){
			if(feature._isClustered === true) {				
				if(feature.clusterEvents) {
					var eventHandler = feature.clusterEvents[evtObj.type];
					eventHandler.call(null, evtObj, feature.get("features"));
				}
				return;
			}			
            features.push(feature);
        });
        for(var index=0; index<features.length; index++) {
            var feature = features[index];
            var handler;
            if(feature._eventHandlers !== undefined) {
                handler = feature._eventHandlers[evtObj.type];
                if(handler !== undefined && handler !== null) {
                    handler.call(null, evtObj);
                }				
            } else {
                if(feature.getProperties().features === undefined) {
                    continue;
                }
                feature = feature.getProperties().features[0];
                if(feature._eventHandlers !== undefined) {
                    handler = feature._eventHandlers[evtObj.type];
                    if(handler !== undefined && handler !== null) {
                        handler.call(null, evtObj);
                    }				
                }
            }
        }
    };
};
OpenLayerMap.prototype.createFeatureContainer = function(id) {
    var overLay = new ol.layer.Vector({
        map : this.map,
        source : new ol.source.Vector({
            features : new ol.Collection(),
            useSpatialIndex : false
        })		
    });
    if(id) {
        overLay._cueGisId = id;
    }
    return overLay;
};

OpenLayerMap.prototype.addFeature = function(feature, layer) {
    layer.getSource().addFeature(feature);
};

OpenLayerMap.prototype.removeFeature = function(feature, layer) {
	try {
		layer.getSource().removeFeature(feature);
	} catch(e) {
		//console.log(e);
	}    
};

OpenLayerMap.prototype.showLayer = function(layer) {
    if(layer) {
		layer.setVisible(true);
	}        
};

OpenLayerMap.prototype.hideLayer = function(layer) {
    if(layer) {
		layer.setVisible(false);
	}        
};

OpenLayerMap.prototype.updateOpacity = function(layer, opacity) {  	
    layer.setOpacity(opacity);	
};

OpenLayerMap.prototype.getOpacity = function(layer) {  
    return layer.getOpacity();	
};

OpenLayerMap.prototype.initBaseMap = function(callBack) {
	var _this = this;
    if(_this._baseLayerType === undefined) {
        if(_this.printLogs === true) {
            console.log("Base map object not found");
        }
        return;
    }  
	var baseMapPlugin = _this._baseLayerType.toLowerCase();
    var aj = new AjaxRequest();
    aj.getRequest('CueGis/impl/baseMap/'+baseMapPlugin+".js", null, function() {
        if(this.readyState == 4 && this.status == 200) {
            var globalEval = eval;
            _this.baseMapImpl = globalEval(this.responseText);
            _this.baseMapImpl.init(_this);
			if(callBack) {
				callBack.call();
			}
        }
        if(this.readyState == 4 && this.status == 404) {
            if(_this.printLogs === true) {
                console.error("BaseMap module not found in the location "+'CueGis/plugins/baseMap'+baseMapPlugin+".js");
            }
        }
    });
};

/**
 * Change the type of MAP
 * @param - mapType (STRING) - One of these Values [ HYBRID, ROADMAP, SATELLITE, TERRAIN ]
 */
OpenLayerMap.prototype.setMapType = function(mapType) {		
	if(this.currentMapType == mapType) {
		return;
	}
	this.currentMapType = mapType;
	this.baseMapImpl.updateMapType(mapType, this);	
};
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
OpenLayerMap.prototype.createView = function(center, mapOptions) {
    return new ol.View({
        center : center, 
        zoom : mapOptions.zoom || 5,
        maxZoom : mapOptions.maxZoom || 21,
		minZoom : mapOptions.minZoom || 3
    });
}

/**
 * For loading bookmarks
 */
OpenLayerMap.prototype.loadBookMarks = function(bookMarkObj) {
    var map = this.map;var coord = []
    if(bookMarkObj != null) {
        var lat = Number(bookMarkObj.latitude);
        var lng = Number(bookMarkObj.longitude);
        var zoomLvl = Number(bookMarkObj.zoomLevel);
        if(lat.isLatitude() && lng.isLongitude()) {
            coord = this.createLatLng(lat, lng);
        }	
        map.getView().setCenter(coord);
        map.getView().setZoom(zoomLvl);
    }
}

/**
 *
 * For getting bookmarks
 */
OpenLayerMap.prototype.getBookMarks = function() {
    var jsonStruct = {};
    var map = this.map;
    var coord = map.getView().getCenter();
    var lat = coord[0]; var lng = coord[1];
    var tmpCoord = this.transformLatLng(lng,lat);
    var zoomLvl = map.getView().getZoom();
    jsonStruct.latitude = tmpCoord[1];
    jsonStruct.longitude = tmpCoord[0];
    jsonStruct.zoomLevel = zoomLvl;	
    return jsonStruct;
}

/**
 * For getting the zoomlevel
 *
 */
OpenLayerMap.prototype.getZoomLevel = function() {
    return this.map.getView().getZoom();
}

/**
 *
 * For setting the zoomLevel
 */
OpenLayerMap.prototype.setZoomLevel = function(zoomLevel) {
    if (zoomLevel!= null && zoomLevel!= "" && zoomLevel!= undefined){
        var zoomLvl = Number(zoomLevel);
        return this.map.getView().setZoom(zoomLvl);
    }
}

/**
 * Pan to the given position
 * @params (NUMBER) latitude, (NUMBER) longitude
 */
OpenLayerMap.prototype.panTo = function(latitude, longitude) { 
    var coord = [longitude, latitude];
    if(latitude.isLatitude() && longitude.isLongitude()) {
        coord = this.createLatLng(latitude, longitude);
    }
	this.pan(coord);
}

OpenLayerMap.prototype.pan = function(coords) {  
    this.map.getView().setCenter(coords);
}


OpenLayerMap.prototype.initDragZoom = function(zoomContainer) {
    CueGis.utils.DOM.addEvent(zoomContainer, 'click', function(){

    });
};

OpenLayerMap.prototype.isPointInBound = function(map, latLng) {
    var extent = map.getView().calculateExtent(map.getSize())
    var bool = ol.extent.containsCoordinate(extent, [latLng.lng, latLng.lat]);
    return bool;
}

/**
 * Refresh the map UI
 */
OpenLayerMap.prototype.refreshMap = function(area) {
    var this_ = this;
    if(this_._googleMap != undefined) {
        var center = this_._googleMap.getCenter();			
        google.maps.event.trigger(this_._googleMap, "resize");			
        this_._googleMap.setCenter(center); 			
    }	
    // For OL
    var view = this_.map.getView();
    view.setCenter(view.getCenter());
    this_.map.updateSize();		
}

OpenLayerMap.prototype.fitGeometryInMap = function(geometry) {
    this.map.getView().fit(geometry, this.map.getSize());
}


OpenLayerMap.prototype.getExtent = function() {
	return this.map.getView().calculateExtent(this.map.getSize());
}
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
OpenLayerMap.prototype.panPOI = function(poi) {
	var coords = poi.getGeometry().getCoordinates();
	this.pan(coords);
}

OpenLayerMap.prototype.getPoiPosition = function(poi) {
	if(poi && (geo = poi.getGeometry()) instanceof ol.geom.Point) {
		return this.getCuecentEventObject(poi.getGeometry().getCoordinates());
	}	
}
OpenLayerMap.prototype.initInfoWindow = function(olContainer) {

    this._popUp = CueGis.utils.DOM.createElement({
        element : 'DIV',
        attr : {                
            "id" : '_popUp',
            "class" : "ol-popup"
        }
    }, olContainer);
    this._popUpContent = CueGis.utils.DOM.createElement({
        element : 'DIV',
        attr : {                
            "id" : '_popUpContent'
        }
    }, this._popUp);

    var _this = this;

    this._popUpOverLay = new ol.Overlay({
        element : this._popUp
    });
    this.map.addOverlay(this._popUpOverLay);
    this.infoOverLays.push(this._popUpOverLay);
};

OpenLayerMap.prototype.createDisplay = function(component, contentString, canUseMousePosition) {

    if(component instanceof ol.Feature) {
        component._toolTip = contentString;
        return;
    }	
    var mapFeature;
    component.getFeatures().forEach(function(item){
        mapFeature = item;
    });
    mapFeature._toolTip = contentString;    
};

OpenLayerMap.prototype.createMeasureTooltipExtended = function(className) {
    var measureTooltipElement,measureTooltip; 
    if (measureTooltipElement) {
        measureTooltipElement.parentNode.removeChild(measureTooltipElement);
    }
    measureTooltipElement = document.createElement('div');
    measureTooltipElement.className = className || 'tooltip tooltip-measure';
    measureTooltip = new ol.Overlay ({
        element: measureTooltipElement,
        offset: [0, -15],
        positioning: 'bottom-center'
    });
    this.map.addOverlay(measureTooltip);
    this.infoOverLays.push(measureTooltipElement.toolTip);

    return {
        toolTip : measureTooltip,
        toolTipDiv : measureTooltipElement
    };
};
var gloBin = [];
OpenLayerMap.prototype.saveText = function(data, position) {
	var obj = this.createMeasureTooltipExtended("dummy");
    obj.toolTipDiv.innerHTML = data;
	var positions = this.map.getPixelFromCoordinate(position);
	gloBin[0] =  positions[0];
	gloBin[1] =  positions[1];
	positions = this.map.getCoordinateFromPixel(positions);	
	obj.toolTip.setPosition(positions);
	return obj;
}

OpenLayerMap.prototype.removeText = function(txtEle) {	
	this.map.removeOverlay(txtEle.toolTip);	
}

// Setting offset for created text
OpenLayerMap.prototype.adjustText = function(tooltip) {
	var tooltipEle = tooltip.toolTipDiv;
	var hx = tooltipEle.offsetHeight;
	var hy = tooltipEle.offsetWidth;		
	tooltip.toolTip.setOffset([(hy/2), (hx/2)]);		
}

OpenLayerMap.prototype.removeAddTextWnd = function() {
	this._txtInputWnd.style.display = "none";
	this._txtInput.value='';
}
OpenLayerMap.prototype.clearClusterMarker = function(clusterer, feature) {
    if(feature != undefined) {
        clusterer.getSource().getSource().removeFeature(feature);
    }
}

/**
 * To create marker clusterer
 */
OpenLayerMap.prototype.createMarkerClusterer = function(markerClustererConfig) {

    var source = new ol.source.Vector({
        features: []
    });

    var clusterSource = new ol.source.Cluster({
        distance: 32,
        source: source
    });

    var clusterLayer = new ol.layer.Vector({
        source: clusterSource
    });
	var this_ = this;
    clusterLayer.markerList = [];
    clusterLayer.markerStyleList = [];
    clusterLayer.markerHighlightStyleList = {};
    clusterLayer.styleCache = {};
	clusterLayer._source = source;
	
	if(markerClustererConfig.events) {
		clusterLayer.events = markerClustererConfig.events;
	}
	
    clusterLayer.setStyle(function(feature, res){
		if(this.dragging) {
			return;
		}
        var allFeatures = feature.get('features');
        var length = allFeatures.length;	
        var radius = 10;
		if(length>99 && length <= 999) {
			radius = 15;
		} else if(length>999){
			radius = 20;
		}
					
        if(length == 1) {
            var poi = allFeatures[0];
            var index = clusterLayer.markerList.indexOf(poi);
            if(poi._isFocussed == true && poi._highlightType == "icon") {				
                feature.setStyle(clusterLayer.markerHighlightStyleList[poi._markerId]);				
            } else {				
                if(clusterLayer.markerStyleList[index] != null) {			
                    feature.setStyle(clusterLayer.markerStyleList[index]);
                }
            }
			poi._isClustered = false;
			poi.clusterEvents = undefined;
            return ;
        } else {
            var style = clusterLayer.styleCache[length];
            if(style == undefined) {
                style = [new ol.style.Style({
                    image : new ol.style.Circle({
                        radius : radius,
                        stroke : new ol.style.Stroke({
                            color : markerClustererConfig.strokeColor
                        }),
                        fill : new ol.style.Fill({
                            color : markerClustererConfig.fillColor
                        })
                    }),
                    text : new ol.style.Text({
                        text : length == 1 ? "?" : length.toString(),
                                fill : new ol.style.Fill({
                                    color : markerClustererConfig.strokeColor
                                })
                    })			
                })];
                clusterLayer.styleCache[length] = style;
            } 
            feature.setStyle(clusterLayer.styleCache[length]);
			feature._isClustered = true;
			feature.clusterEvents = clusterLayer.events;
        }		
    });

    this.map.addLayer(clusterLayer);
    return clusterLayer;
}

OpenLayerMap.prototype.addMarker = function(clusterLayer, poi, _clustererSrc, isBulkLoading){
	
	if(poi == null || clusterLayer == null){
        return;
    }	
    var thisObject = this;
	if(!isBulkLoading) {
		if(_clustererSrc) {
		    _clustererSrc.addFeature(poi);
		} else {
			clusterLayer.getSource().getSource().addFeature(poi);	
		}
	}
    var style = poi.getStyle();   
	clusterLayer.markerList.push(poi);    
	clusterLayer.markerStyleList.push(style);
    clusterLayer.markerHighlightStyleList[poi._markerId] = style;
}


OpenLayerMap.prototype.clusterStyle = function(featureCache, featureStyleCache, styleCache) {
    return function(feature, resolution) {	
        var featureList = feature.get('features');
        var size = featureList.length;
        if(size == 1) {
            var index = featureCache.indexOf(featureList[0]);
            if(featureStyleCache[index] != null) {
                featureList[0].setStyle(featureStyleCache[index]);
            }
        } else {
            for(var i = 0; i<size;i++) {
                featureList[i].setStyle(new ol.style.Style({}));
            }
            var style = styleCache[size];
            if (!style) {
                style = [new ol.style.Style({
                    image: new ol.style.Circle({
                        radius: 10,
                        stroke: new ol.style.Stroke({color: '#fff'}),
                        fill: new ol.style.Fill({color: '#3399CC'})
                    }),
                    text: new ol.style.Text({
                        text: size.toString(),
                        fill: new ol.style.Fill({color: '#fff'})
                    })
                })];
                styleCache[size] = style;
            }
            return style;
        }
    }
}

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
OpenLayerMap.prototype.panFence = function(fence) {
	var coords = fence.getGeometry().getFirstCoordinate();
	this.pan(coords);
}
OpenLayerMap.prototype.initGeoCoder = function() {
    var _this = this;
    if(_this.geocoding === undefined) {
        if(_this.printLogs === true) {
            console.log("Geocoding object not found");
        }
        return;
    }
    if(_this.geocoding.module === undefined) {
        if(_this.printLogs === true) {
            console.log("Geocoding module not found");
        }
        return;
    }	
    var aj = new AjaxRequest();
    aj.getRequest('CueGis/impl/geocoding/'+_this.geocoding.module+".js", null, function() {
        if(this.readyState == 4 && this.status == 200) {
            var globalEval = eval;
            _this.geocoding.impl = globalEval(this.responseText);
            _this.geocoding.impl.init(_this.geocoding);
        }
        if(this.readyState == 4 && this.status == 404) {
            if(_this.printLogs === true) {
                console.error("Geocoding module not found in the location "+'CueGis/plugins/'+_this.geocoding.module+".js");
            }
        }
    });
};

OpenLayerMap.prototype.geoDecode = function(address, callBack, limit, filters) {
    if(this.geocoding === undefined) {
        return false;
    }
    if(this.geocoding.impl === undefined) {
        return false;
    }
    this.geocoding.impl.geoCode(address, callBack, limit, filters);
};

OpenLayerMap.prototype.reverseGeoDecode = function(latLng, callBack) {
    if(this.geocoding === undefined) {
        return false;
    }
    if(this.geocoding.impl === undefined) {
        return false;
    }
    this.geocoding.impl.reverseGeoCode(latLng, callBack);
};

OpenLayerMap.prototype.focus = function(mapFeature, poiElement, styleConfig) {

    if(styleConfig.animation) {	
        var cssClass = styleConfig.animationClass || "circleOut";
        var hlt = document.getElementById('markerHighlight'+mapFeature._markerId);
        if(hlt == undefined) {
            hlt = CueGis.utils.DOM.createElement({
                element : 'div',
                attr : {                
                    "id" : 'markerHighlight'+mapFeature._markerId,
                    "class" : cssClass
                }
            }, document.body);
        } else {
            if(mapFeature._animeClass != cssClass) {
                hlt.className = cssClass;
            }
        }
        var featOverlay = mapFeature._highlight;
        if(featOverlay == undefined) {
            featOverLay = new ol.Overlay({
                element : hlt
            });
            mapFeature._highlight = featOverLay;
            this.map.addOverlay(featOverLay);
        }			
        var coords = mapFeature.getGeometry().getCoordinates();			
        //var pixels = this.map.getPixelFromCoordinate(coords);
        //var newPixels = [pixels[0]-16, pixels[1]-32];
        //var newCoord = this.map.getCoordinateFromPixel(newPixels)
        featOverLay.setPosition(coords);		
        mapFeature._isFocussed = true;	
        mapFeature._highlightType = "animation";
        mapFeature._animeClass = cssClass;
    } else {
        //console.log("While creating icon");
        //console.log(styleConfig.icon || mapFeature._highlightIcon || poiElement.highlightIcon);
        var style = this._createIcon(styleConfig.icon || mapFeature._highlightIcon || poiElement.highlightIcon);
        if(poiElement.clusterer.markerHighlightStyleList) {
            poiElement.clusterer.markerHighlightStyleList[mapFeature._markerId] = style;
        }	
        mapFeature.setStyle(style);	
        mapFeature._isFocussed = true;
        mapFeature._highlightType = "icon";
    }
	mapFeature._styleConfig = styleConfig;
}

OpenLayerMap.prototype.unfocus = function(feature) {

    if(feature._isFocussed == true) {
        if(feature._highlightType == "icon") {
            feature.setStyle(this._createIcon(feature._icon));
        } else if(feature._highlightType == "animation") {
            if(feature._highlight) {
                feature._highlight.setPosition(undefined);
            }
        }
        feature._isFocussed = false;
    }	
}








OpenLayerMap.prototype.highLightFence = function(fence,style) {

    if(fence != null && fence != "" && fence != undefined){
        var tempStyle = fence.getStyle();
        this.styleCache = tempStyle;
        if(style != null && style != "" && style != undefined) {
            fence.setStyle(this.createStyle(style));
        } else {
            fence.setStyle(this.defaultStyle);
        }
        this.highlightedFeatures.push(fence);
    }
}

/**
 *
 * Unhighlighting the fence
 */
OpenLayerMap.prototype.UnHighLightFence = function(fence) {
    if(fence != null && fence != "" && fence != undefined){
        if(this.styleCache == undefined){
            fence.setStyle(this.defaultStyle);
        } else {
            fence.setStyle(this.styleCache);
        }
        var i = this.highlightedFeatures.indexOf(fence);
        if(i!=-1) {
            this.highlightedFeatures.splice(i,1);
        }
    }
}
/**
* Initialize the weatherAPI
* @desc - Initialize the weather implementation. This use the weatherConfig object in 
*   config file and create a weatherImpl object which will provide API to handle weather operations.
*   <br> Weather API imlemtation should implement this interface structure
*   <p>Weather = {
		init : function(weatherConfig, openLayerImpl, cuecentGisPallet) {},
		showWeather : function() {},
		hideWeather : function() {}
	}<p>

*/
OpenLayerMap.prototype.initWeatherAPI = function(cuecentGISPallet) {
	
	var _this = this;
	this.weatherImpl = undefined;
    if(_this.weatherConfig === undefined) {
        if(_this.printLogs === true) {
            console.log("Weather config not found");
        }
        return;
    }
    if(_this.weatherConfig.module === undefined) {
        if(_this.printLogs === true) {
            console.log("weatherConfig module not found");
        }
        return;
    }	
    var aj = new AjaxRequest();
    aj.getRequest('CueGis/plugins/'+_this.weatherConfig.module+".js", null, function() {
        if(this.readyState == 4 && this.status == 200) {
            var globalEval = eval;
            _this.weatherImpl = globalEval(this.responseText);
            _this.weatherImpl.init(_this.weatherConfig, _this, cuecentGISPallet);
        }
        if(this.readyState == 4 && this.status == 404) {
            if(_this.printLogs === true) {
                console.error("WeatherConfig module not found in the location "+'CueGis/plugins/'+_this.weatherConfig.module+".js");
            }
        }
    });	
};

/**
* Show the weather data
*/
OpenLayerMap.prototype.showWeather = function() {
	if(this.weatherImpl === undefined) {
		console.log("WARNING: WeatherConfig not added in config file");
		return;
	}
	this.weatherImpl.showWeather();
};

/**
* Hide the weather data
*/
OpenLayerMap.prototype.hideWeather = function() {
	if(this.weatherImpl === undefined) {
		console.log("WARNING: WeatherConfig not added in config file");
		return;
	}
	this.weatherImpl.hideWeather();
};


OpenLayerMap.prototype.createLatLng = function(latitude, longitude) {
    return new ol.proj.transform([longitude, latitude], 'EPSG:4326', 'EPSG:3857')
}

OpenLayerMap.prototype.transformLatLng = function(latitude, longitude) {
    return new ol.proj.transform ([longitude, latitude],'EPSG:3857','EPSG:4326')
}

/**
 * This fn will return an array as [latitude, longitude]
 */
OpenLayerMap.prototype.getLatLngFromEvent = function(event) {
    return this.getLatLngFromCoordinate(event.coordinate);
}

/**
 * This fn will return an array as [latitude, longitude]
 */
OpenLayerMap.prototype.getLatLngFromCoordinate = function(coordinate) {
    var latLng = [];
    var temp = this.transformLatLng(coordinate[1],coordinate[0]);
    latLng[0] = temp[1];
    latLng[1] = temp[0];
    return latLng;
}

OpenLayerMap.prototype.getCuecentEventObject = function(coordinates) {
    var CueEvents = {};
    var latLng = this.getLatLngFromCoordinate(coordinates);
    CueEvents.lat = latLng[0];
    CueEvents.lng = latLng[1];
    CueEvents._coords = coordinates;
    return CueEvents;
}

OpenLayerMap.prototype.createCoordinate = function(lat, lng) {
    return [lng, lat];
}

/**
 * Method to get pixel from the coordinate
 * @vm111445
 */
OpenLayerMap.prototype.getPixelFromCoordinate = function(latitude,longitude) {
    var coordinatesArray = [latitude,longitude];
    return this.map.getPixelFromCoordinate(coordinatesArray);
}
OpenLayerMap.prototype.initRouting = function() {
    var _this = this;
    if(_this.routing === undefined) {
        if(_this.printLogs === true) {
            console.log("Routing object not found");
        }
        return;
    }
    if(_this.routing.module === undefined) {
        if(_this.printLogs === true) {
            console.log("Routing module not found");
        }
        return;
    }	
    var aj = new AjaxRequest();
    aj.getRequest('CueGis/impl/routing/'+_this.routing.module+".js", null, function() {
        if(this.readyState == 4 && this.status == 200) {
            var globalEval = eval;
            _this.routing.impl = globalEval(this.responseText);
            _this.routing.impl.init(_this.routing);
        }
        if(this.readyState == 4 && this.status == 404) {
            if(_this.printLogs === true) {
                console.error("Routing module not found in the location "+'CueGis/plugins/'+_this.routing.module+".js");
            }
        }
    });
};

OpenLayerMap.prototype.DirectionServiceResult = {
        OK : 'OK',
        INVALID_REQUEST :'INVALID_REQUEST',
        MAX_WAYPOINTS_EXCEEDED : 'MAX_WAYPOINTS_EXCEEDED',
        NOT_FOUND : 'NOT_FOUND',
        OVER_QUERY_LIMIT : 'OVER_QUERY_LIMIT',
        REQUEST_DENIED : 'REQUEST_DENIED',
        UNKNOWN_ERROR : 'UNKNOWN_ERROR',
        ZERO_RESULTS : 'ZERO_RESULTS'
};

OpenLayerMap.prototype.findRoute = function(findRouteOptions, callBack) {
    if(this.routing === undefined) {
        return false;
    }
    if(this.routing.impl === undefined) {
        return false;
    }
	if(findRouteOptions.type !== "formatRoute") {
		this._parseForNames(findRouteOptions);	
	}    
    this.routing.impl.findRoute(findRouteOptions, callBack);
};

OpenLayerMap.prototype._parseForNames = function(findRouteOptions) {
    var locations = [];
    locations.push(findRouteOptions.source);
    var wp = findRouteOptions.wayPoints;
    for(var i=0; i<wp.length; i++) {
        locations.push(wp[i].location);
    }
    locations.push(findRouteOptions.destination);	
    var updatedLocations = this.geocoding.impl.bulkGeoCode(locations);	
    findRouteOptions.source = updatedLocations[0];
    findRouteOptions.destination = updatedLocations[updatedLocations.length-1];
    var interms = updatedLocations.slice(1, updatedLocations.length-1);
    findRouteOptions.wayPoints = [];
    for(i=0;i<interms.length;i++) {
        var obj = {};
        obj.location = interms[i];
        findRouteOptions.wayPoints.push(obj);
    }	
};
/**
 * Notes : Checks whether the callBackMethod is function or String. In case of function simply returns it.
 * In case of string it will search the function in window and use it.
 */
OpenLayerMap.prototype.getCallBackMethod = function(callBackMethod) {
    if(typeof callBackMethod == "string") {
        if(window[callBackMethod] && typeof window[callBackMethod] == "function") {
            callBackMethod = window[callBackMethod];
        } else {
            if(callBackMethod.indexOf(".") != -1) {
                var hierarchies = callBackMethod.split(".");
                var parent = window;
                for(index in hierarchies) {
                    var currentGen = hierarchies[index];
                    if(parent[currentGen]) {
                        parent = parent[currentGen]; 
                    }
                }
                callBackMethod = parent;
            }
        }
    }
    return callBackMethod;
}

OpenLayerMap.prototype.createArray = function() {
    return [];
}

/**
 * API to log messages to console
 * message : message to be logged
 * type : 0-info, 1-warning, 2-error, 3-stack trace 4 - Dev Mode
 * note : default type is info(console.log)
 */
OpenLayerMap.prototype.logMsg = function(message, type) {
    if(type == undefined) {
        type = 0;
    }
    if(this.printLogs) {
        switch(type) {
        case 0 :
            console.log(message);
            break;
        case 1 :
            if(console.warn) {
                console.warn(message);
            } else {
                console.log("WARNING :: "+message);
            }
            break;
        case 2 :
            if(console.error) {
                console.error(message);
            } else {
                console.log("ERROR :: "+message);
            }
            break;
        case 3 :
            if(console.trace) {
                console.trace(message);
            }
        case 4 :
            console.log(message);
            break;
        }		
    }
}

OpenLayerMap.prototype.clearAllElements = function(elements, callBack, mapElement) {
    for(var index=0; index<elements.length; index++){

        var element = elements[index];	
        if(element instanceof ol.Feature) {
            var status = false;
            if(element.fenceType != undefined && element.fenceType === "POLYGON") {				               
                this.removeFeature(element, mapElement._layer);				
                status = true;
            } else if(element.getGeometry() instanceof ol.geom.LineString) {                
                this.removeFeature(element, mapElement._layer);
                status = true;
            }
            if(status == true) {
                if(callBack!=undefined) {
                    callBack.call(null, element);
                }
            }
        }
    }
    elements = [];
}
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
    var pixel = events.pixel;
    var centerPixel = {x:undefined, y:undefined};
    elementObject.currentFence = mapObject;

    var coordinates = events.coordinate;
    //var pixel = events.pixel;
    var CueEvents = implObject.getCuecentEventObject(coordinates);		
    callBackMethod.call(null, CueEvents,mapObjectWrapper,elementObject, palletObject, this, pixel[0] , pixel[1], centerPixel.x, centerPixel.y);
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
OpenLayerMap.prototype.polyLineHandler = function(event,mapObject,mapObjectWrapper,elementObject,palletObject,callBackMethod) {
    var that = this;
    var implObject = palletObject.getImplObject();
    if(elementObject.currentDistance) {
        elementObject.currentDistance = mapObject;
    }
    if(elementObject.currentRoute) {
        elementObject.currentRoute = mapObject;
    }
    var coordinates = event.coordinate;
    var CueEvents = implObject.getCuecentEventObject(coordinates);      
    callBackMethod.call(null, CueEvents,mapObject,elementObject, palletObject, palletObject.implObject, 
            event.pixel[0], event.pixel[1]);
};

OpenLayerMap.prototype.removePolyLine = function(polylineFeature, mapElement) {    
    this.removeFeature(polylineFeature, mapElement._layer);
};

OpenLayerMap.prototype.createPolyLine = function(polylineOptions, elementObject,palletObject, events, style) {

    var polyLine = new ol.geom.LineString([]);
    var polyLineFeature =  new ol.Feature ({
        geometry: polyLine
    });
    polyLineFeature.draggable = polylineOptions.draggable;
    if(style === undefined)  {
        polyLineFeature.setStyle(this.createStyle(polylineOptions));
    } else {
        polyLineFeature.setStyle(style);
    }    
    this.addFeature(polyLineFeature, elementObject._layer);

    if(events !== null && events !== undefined) {        
        this.assignEvents(elementObject, palletObject, events, polyLineFeature,polyLineFeature, this.polyLineHandler);       
    }

    return polyLineFeature;	
};

OpenLayerMap.prototype.getLatLngFromPolyline = function(polyLineFeature) {
    polyLineFeature.getGeometry().transform('EPSG:3857','EPSG:4326');
    var polyLineGeometry = polyLineFeature.getGeometry();
    var coordinatesArray = polyLineGeometry.getCoordinates();
    var coords = [];
    for(var index = 0 ; index < coordinatesArray.length; index++) {			
        var coord = [];
        coord.push(coordinatesArray[index][1]);
        coord.push(coordinatesArray[index][0]);
        coords.push(coord);
    }
    polyLineFeature.getGeometry().transform('EPSG:4326', 'EPSG:3857');
    return coords;
};

OpenLayerMap.prototype.addPointInPolyLine = function(polyLineFeature, latitude, longitude) {

    if(polyLineFeature !== null) {
        polyLineFeature.getGeometry().appendCoordinate(this.createLatLng(latitude, longitude));
    }
};

/**
 * Returns the GeoJSON for the polyline
 */
OpenLayerMap.prototype.getLatLngsFromPolyLine = function(polyline) {
    var geometry = polyline.getGeometry();
    geometry.transform('EPSG:3857','EPSG:4326');
    var parser = new ol.format.GeoJSON();
    var geoJson = parser.writeFeatures([polyline]);
    var geoJsonObj = JSON.parse(geoJson);	
    geometry.transform('EPSG:4326', 'EPSG:3857');	
    geoJsonObj = geoJsonObj.features[0].geometry;
    var crs = {};
    crs.type =  "name";
    crs.properties = {
            name : "EPSG:4326"
    };
    geoJsonObj.crs = crs;
    return geoJsonObj;
};
/**
 * Method for creating marker
 * @vm111445
 */
OpenLayerMap.prototype.createMarker = function(elementObject,palletObject, markerOptions, latitude, longitude, events) {
	var markerStyle;
	var text = markerOptions.text;
	if(text) {		
		markerStyle = new ol.style.Style ({			
			text: new ol.style.Text (({
				textAlign: 'center',
				textBaseline: 'middle',
				font: text.font || 'Arial',
				fill: new ol.style.Fill({color: text.color || 'BLACK'}),				
				offsetX: 0,
				offsetY: 5,
				rotation: text.rotation ? (text.rotation * 0.0174532925) : 0,
				text : text.data,
				scale : text.scale || 1
			}))
		});	
	} else {
		markerStyle = new ol.style.Style({
			image: new ol.style.Icon (({
				anchor: [0.5, 1],
				anchorXUnits: 'fraction',
				anchorYUnits: 'fraction',
				src: markerOptions.icon || "CueGis/icons/marker32.png"
			}))
		});
	}
    
    var markerFeature =  new ol.Feature({
        geometry: new ol.geom.Point(this.createLatLng(latitude, longitude))
    });
    markerFeature.setStyle(markerStyle);

    if(elementObject === null || elementObject === undefined) {
        // in case of non poi elemnet or tracking element       
        this.addFeature(markerFeature, elementObject._layer);		
    }

    if(!!elementObject && elementObject.isClusteringEnabled === false) {        
        this.addFeature(markerFeature, elementObject._layer);
    }

    markerFeature.draggable = markerOptions.draggable;

    if(events !== null) {
        this.assignEvents(elementObject, palletObject, events, markerFeature, markerFeature, this.markerHandler);
    }
    markerFeature._markerId = "Marker-"+(this.markerCounter++);
    markerFeature._icon = markerOptions.icon;
    markerFeature._highlightIcon = markerOptions.highlightIcon;
	markerFeature._isClustered = false;
	
    return markerFeature;
};


/**
 * Method to remove the marker
 * @vm111445
 */
OpenLayerMap.prototype.removeMarker = function(markerFeature, mapElement) {    
    this.removeFeature(markerFeature, mapElement._layer);	
    if(markerFeature._isFocussed && markerFeature._highlightType == "animation") {
        this.unfocus(markerFeature);
        if(markerFeature._highlight) {
            this.map.removeOverlay(markerFeature._highlight);
        }
    }
};

OpenLayerMap.prototype.enableMarker = function(markerFeature, mapElement) {    
    this.addFeature(markerFeature, mapElement._layer);	
    if(markerFeature._isFocussed && markerFeature._highlightType == "animation") {
        this.focus(markerFeature, mapElement, markerFeature._styleConfig);
        if(markerFeature._highlight) {
            this.map.addOverlay(markerFeature._highlight);
        }
    }
};

OpenLayerMap.prototype.getLatLngFromMarker = function(marker) {
    var latLng = marker.getPosition();
    var latLngArray = [];
    latLngArray[0] = latLng.lat();
    latLngArray[1] = latLng.lng();
    return latLngArray;
};

OpenLayerMap.prototype.markerHandler = function(events, mapObject,mapObjectWrapper, elementObject, palletObject, callBackMethod) {
    var coordinates = mapObject.getGeometry().getCoordinates();
    var pixel = events.pixel;
    var that = this;
    var implObject = palletObject.getImplObject();
    var CueEvents = implObject.getCuecentEventObject(coordinates);	
    callBackMethod.call(null, CueEvents,mapObjectWrapper,elementObject, palletObject, that, pixel[0] , pixel[1]);
};

/**
 * Update the position of marker
 * @param marker - Marker Object
 * @param config - JSON Object with the following properties
 *                  lat - latitude
 *                  lng - longitude
 */
OpenLayerMap.prototype.updateMarker = function(marker, config) {	
    var pos = this.createLatLng(config.lat, config.lng);
    marker.getGeometry().setCoordinates(pos);
    if(marker._isFocussed && marker._highlightType == "animation") {
        marker._highlight.setPosition(pos);
    }
};

OpenLayerMap.prototype.getMarkerPosition = function(marker) {
    var coords = marker.getGeometry().getCoordinates();
    return {
        lat : coords[1],
        lng : coords[0]
    };
};

OpenLayerMap.prototype.getMarkerPosition = function(marker) {
    var coords = marker.getGeometry().getCoordinates();
    return {
        lat : coords[1],
        lng : coords[0]
    };
};

OpenLayerMap.prototype.updateMarkerIcon = function(marker, icon) {
    var markerStyle = new ol.style.Style({
			image: new ol.style.Icon (({
				anchor: [0.5, 1],
				anchorXUnits: 'fraction',
				anchorYUnits: 'fraction',
				src: icon || "CueGis/icons/marker32.png"
			}))
	});
	marker.setStyle(markerStyle);
	marker._icon = icon || "CueGis/icons/marker32.png";	
	return markerStyle;
};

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
            var geom = (measureFeat.getGeometry());
            if (geom instanceof ol.geom.Polygon) {
                if(fencingElement.metricConfig === undefined) {
                    fencingElement.metricConfig = {
                            unit : 1,
                            calcType : 2
                    };
                }
                var length = _this.getLineLengthForLabel(geom.getLinearRing(0),fencingElement.metricConfig);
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
    }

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
}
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
}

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
}

OpenLayerMap.prototype.addPointInPolygon = function(polygonFeature, latitude, longitude) {	
    var polygon = polygonFeature.getGeometry();
    var arrayToAdd = polygon.getCoordinates()[0];
    if(arrayToAdd == null) {
        arrayToAdd = [];
    }
    arrayToAdd.push(this.createLatLng(latitude, longitude));	
    polygon.setCoordinates([arrayToAdd.clone()]);	
}

OpenLayerMap.prototype.updatePointsInPolygon = function(polygonFeature, latLngs) {
    var geometry = polygonFeature.getGeometry();
    var coordinatesArray = [];
    for(var index = 0 ; index < latLngs.length; index++) {
        coordinatesArray.push(this.createLatLng(latLngs[index][0],latLngs[index][1]));
    }
    geometry.setCoordinates([coordinatesArray]);
}

OpenLayerMap.prototype.polygonHandler = function(events, mapObject, mapObjectWrapper, elementObject, palletObject, callBackMethod) {
    var implObject = palletObject.getImplObject();
    var map = palletObject.map;
    var pixel = events.pixel;
    var centerPixel = {x:undefined, y:undefined}; // ToDO : Need to compute the center pixel for the given geometry
    elementObject.currentFence = mapObject;
    var coordinates = events.coordinate;
    var pixel = events.pixel;
    var CueEvents = implObject.getCuecentEventObject(coordinates);		
    callBackMethod.call(null, CueEvents,mapObjectWrapper,elementObject, palletObject, this, pixel[0] , pixel[1], centerPixel.x, centerPixel.y);
};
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
/**
 * Cuecent GIS Map Provider
 * @param palletOptions - (JSON OBJECT) {
 * 	container : (HTML NODE) div element where the map is going to be dispalyed
 *  zoomContainer : (HTML NODE) Element Whose click event will enable Select area and zoom option in Map
 *  printLogs - (BOOLEAN) Enable Logging for this class
 *  mapOptions - (JSON OBJECT) Options for Map
 *  enablePallet - (BOOLEAN) true to enable CuecentGISPallet Menu
 * }
 * @param implObject - Map Implementation - Eg : Google Maps Adapter object
 * @returns
 */
function CuecentGISPallet(palletOptions, implObject) {
	
	if(palletOptions === null && implObject === null) {
		console.log("palletOptions and implObject cannot be null");
		return null;
	}
	
	this.container = null;
	
	this.map = null;
	
	this.selectElement = null;
	
	this.elementObjectList = [];
	
	this.zoomContainer = undefined;
	
	this.implObject = implObject;

	this._isGetLatLngMode = false;
	
	this.isDrawTextMode = false;
	
	for(var key in palletOptions) {
		this[key] = palletOptions[key];
	}
	
	this.printLogs = (this.printLogs===null)?false:true;
	
	if(this.container === null || this.mapOptions === null) {
		console.log("container and mapOptions in palletOptions cannot be null");
		return null;
	}
	
	if(this.printLogs) {
		console.log("Creating map based on mapOptions");
	}
	
	// Disabling default UI
	if(this.mapOptions) {
		this.mapOptions.disableDefaultUI = true;
		this.mapOptions.zoomControl = true;		
	}
		
	this.map = this.implObject.createMap(this.container, this.mapOptions, this.mapEventHandler(this), this);
	
	var that = this;
		
	if((this.map === null || this.map === undefined) && this.printLogs) {
		console.log("Map Creation failed");
		return null;
	}
	
	if(this.printLogs) {
		console.log("Map Creation completed successfully");
	}
}

/**
 * Event Handler for events from Map
 */
CuecentGISPallet.prototype.mapEventHandler = function(palletObject) {
	 return function(event) {

	 	if(palletObject._isGetLatLngMode === true) {	 		
	 		if(palletObject.mapClickListener !== undefined) {
	 			palletObject.mapClickListener.call(null, palletObject.implObject.getCuecentEventObject(event.coordinate));
	 		}	 		
	 		//palletObject.disableGetLatLng();
	 		return;
	 	}
		
		if(palletObject.isDrawTextMode) {			
			if(palletObject.drawTextHandler) {
				palletObject.drawTextHandler.call(this, event.pixel);
				palletObject._drawTextPosition = event.coordinate;
			}
			palletObject.isDrawTextMode = false;
			return;
		}

		if(palletObject.selectElement !== null &&
			palletObject.selectElement !== undefined) {
			if(palletObject.selectElement.mapEventHandler !== null &&
				palletObject.selectElement.mapEventHandler !== undefined) {
				if(this.printLogs) {
					console.log("Invoking the mapEventHandler method of the currently selected Element");
				}
				palletObject.selectElement.mapEventHandler(event, palletObject);
			}
		}
	};
};

/**
 * Event Handler for the DIV Element attached
 * palletObject - CuecentGISPallet
 * elementObject - (POI/Fencing/Event element)
 */
CuecentGISPallet.prototype.elementEventHandler = function(palletObject, elementObject) {
	return function(event) {
	
		if(palletObject.selectElement !== null && 
			palletObject.selectElement !== undefined) {
			if(palletObject.selectElement.mapCompletedEvent !== null &&
				palletObject.selectElement.mapCompletedEvent !== undefined) {
				if(this.printLogs) {
					console.log("Invoking the mapCompletedEvent method of the previously selected Element");
				}
				palletObject.selectElement.mapCompletedEvent(event, palletObject);
			}
		}
		
		palletObject.selectElement = null;
		
		if(elementObject.eventHandler !== null && 
			elementObject.eventHandler !== undefined) {
			if(this.printLogs) {
				console.log("Invoking the eventHandler method of the currently selected Element");
			}
			elementObject.eventHandler(event, elementObject);
		}
		
		palletObject.selectElement = elementObject;
	};
};

/**
 * Add the element to the CuecentGISPallet
 * Element can be FencingElement, POIElement, EventElement etc
 */
CuecentGISPallet.prototype.addElement = function(elementObject, skipElementPush) {	
	
    elementObject._cuecentGisPallet = this;
	if(this.printLogs) {
		console.log("Adding a Element to CuecentGISPallet");
	}
	
	if(skipElementPush === undefined) {
		this.elementObjectList.push(elementObject);
	}
	
	var targetElement = elementObject.getTargetElement();
		
	if(targetElement !== null && targetElement !== undefined) {
		if(this.printLogs) {
			console.log("Adding click Event to the target Element ");
		}
		
		if(targetElement.addEventListener) {
			targetElement.addEventListener('click', this.elementEventHandler(this, elementObject), false);
		} else if (targetElement.attachEvent) {
			targetElement.attachEvent('onclick', this.elementEventHandler(this, elementObject));
		}
	}
	
	if(elementObject.createLayer) {
		elementObject.createLayer.call(elementObject, this);
	}
	
	if(elementObject.isClusteringEnabled) {
		elementObject.initClusterer(this.map, this.implObject);						
	}
	
};


/**
 * Returns the Map Adapter ( Example: Google Maps adapter)
 */
CuecentGISPallet.prototype.getImplObject = function() {
	return this.implObject;
};

/**
 * Set the Map Type
 * @param type - Available Inputs are HYBRID, ROADMAP, SATELLITE, TERRAIN
 * @param palletObject
 */
CuecentGISPallet.prototype.setMapType = function(type) {
	var mapImpl = this.getImplObject();
	mapImpl.setMapType(type);
};


/**
 *  Stop the GIS Palette Element Selection
 */
CuecentGISPallet.prototype.stopElementSelection = function() {
	this.selectElement = null;
	if(this.implObject.isDrawMode === true) {
		this.implObject.stopDrawing();
	}
};

/**
 * Clear All elements in this Palette from the Map
 */
CuecentGISPallet.prototype.clearElementsInMap = function() {

	var elements = this.elementObjectList;
	for(var index in elements) {
		var element = elements[index];
		if(element.clearAll) {
			//try {
				element.clearAll(this);
			//} catch(e) {
			//	console.log("Error while processing ");
			//	console.log(element);
		//	}
			
		}
	}	
};

/*
* Updates the current element in Cuecent GIS Pallet
* @param elementObject - Instance of FencingElement || POiElement || TrackingElement || LineBufferElement
*/
CuecentGISPallet.prototype.updateCurrentElement = function(elementObject) {
	if(elementObject._cuecentGisPallet === undefined) {
		elementObject._cuecentGisPallet = this;
	}

	if(this.selectElement !== null && this.selectElement !== undefined) {
		if(this.selectElement.mapCompletedEvent !== null &&
			this.selectElement.mapCompletedEvent !== undefined) {
			if(this.printLogs) {
				console.log("Invoking the mapCompletedEvent method of the previously selected Element");
			}
			this.selectElement.mapCompletedEvent(null, this);
		}
	}
	this.selectElement = null;
	if(elementObject.eventHandler !== null &&
		elementObject.eventHandler !== undefined) {
		if(this.printLogs) {
			console.log("Invoking the eventHandler method of the currently selected Element");
		}
		elementObject.eventHandler(undefined, elementObject);
	}		
	this.selectElement = elementObject;
};

CuecentGISPallet.prototype.enableDragZoom = function() {
	if(this.zoomContainer) {
		this.implObject.initDragZoom(this.zoomContainer);
	}
};

CuecentGISPallet.prototype.refreshMap = function() {	
	this.implObject.refreshMap();
};

CuecentGISPallet.prototype.geoCode = function(config) {	
	this.implObject.geoDecode(config.address, config.callBack, config.limit, config.filters);
};

CuecentGISPallet.prototype.enableGetLatLng = function() {
	this._isGetLatLngMode = true;
};

CuecentGISPallet.prototype.disableGetLatLng = function() {
	this._isGetLatLngMode = false;
};

CuecentGISPallet.prototype.setMapClickListener = function(callBack) {
	this.mapClickListener = callBack;
};

CuecentGISPallet.prototype.reverseGeoCode = function(latitude, longitude, callBack) {
    this.implObject.reverseGeoDecode({
        lat : latitude,
        lng : longitude
    }, callBack);
};

CuecentGISPallet.prototype.fitView = function() {
	var extent = this.map.getView().calculateExtent(this.map.getSize());
	var elements = this.elementObjectList;
	var currentViewExtent = ol.extent.createEmpty();
	for(i=0;i<elements.length;i++) {
		var element = elements[i];
		if(element.getExtent) {
			element.getExtent(currentViewExtent);
		}
	}
	if(currentViewExtent.indexOf(Infinity) == -1) {
		this.implObject.fitExtent(currentViewExtent, this.map.getSize());			
	} else {
		console.log("Invalid Extent");
	}
};

CuecentGISPallet.prototype.focus = function(feature) {
	this.implObject.focus(feature);
};

CuecentGISPallet.prototype.unfocus = function(feature) {
	this.implObject.unfocus(feature);
};

CuecentGISPallet.prototype.showLayer = function(type) {
	this.implObject.showLayer(type);
};

CuecentGISPallet.prototype.hideLayer = function(type) {
	this.implObject.hideLayer(type);
};

CuecentGISPallet.prototype.loadBookMarks = function(config) {
	this.implObject.loadBookMarks(config);
};

CuecentGISPallet.prototype.getBookMarks = function() {
	return this.implObject.getBookMarks();
};

CuecentGISPallet.prototype.getZoomLevel = function() {
	return this.implObject.getZoomLevel();
};

CuecentGISPallet.prototype.setZoomLevel = function(zoomLevel) {
	this.implObject.setZoomLevel(zoomLevel);
};

CuecentGISPallet.prototype.setOpacity = function(opacity) {
	this.implObject.updateMapOpacity(opacity);
};

CuecentGISPallet.prototype.showMap = function() {
	this.implObject.showMap();
};

CuecentGISPallet.prototype.hideMap = function() {
	this.implObject.hideMap();
};

CuecentGISPallet.prototype.updateContainer = function(container) {
	this.implObject.updateMapContainer(container);
	this.refreshMap();
};

CuecentGISPallet.prototype.addZoomHandler = function(handler) {
	this.implObject.addZoomHandler(handler);	
};

CuecentGISPallet.prototype.removeZoomHandler = function(handler) {
	this.implObject.removeZoomHandler(handler);
};

CuecentGISPallet.prototype.addDragHandler = function(handler) {
	this.implObject.addDragHandler(handler);
};

CuecentGISPallet.prototype.removeDragHandler = function(handler) {
	this.implObject.removeDragHandler(handler);
};

CuecentGISPallet.prototype.showWeather = function() {
	this.implObject.showWeather();
};

CuecentGISPallet.prototype.hideWeather = function() {
	this.implObject.hideWeather();
};

/**
 * Initialize the ToolBar(Palette)
 */
CuecentGISPallet.prototype.initPallet = function() {
	if(this.enablePallet) {
		CueGis.Pallete.init(this);
	}
};
/**
 *@class
 *@author MS111209
 *@summary POI Element Constructor
 *@classdesc PoiElement instance is used to create POI's in map. Contains methods to work with POI.
 *@param poiElementOptions {JSONObject} - POI Element options
 *@param poiElementOptions.container {HTMLElement} - Container whose click event will enable POI mode in map.
 *@param poiElementOptions.markerOptions {JSONObject} - Options for POI 
 *@param poiElementOptions.markerOptions.icon {String} - Image URL 
 *@param poiElementOptions.markerOptions.draggable {Boolean} - true to enable draggability 
 *@param poiElementOptions.events {JSONObject} - key denotes the eventname and value is the eventHandler function
 *@param poiElementOptions.isClusteringEnabled {Boolean} - true to enable clustering
 *@param poiElementOptions.dropCallBack {Function} - callback function to be invoked after dropping a POI in map.
 *@param cuecentGisPallet {CuecentGISPallet} CuecentGISPallet instance.
 *@throws Invalid Config
 */
function PoiElement(poiElementOptions, cuecentGisPallet) {
    this.container = null;
    this.markerOptions = {};
    this.eventHandler = null;
    this.poiList = [];	    
    this.isClusteringEnabled = false;
    this.clusterConfig = {};
    this.clusterer = {};
	this.highlightIcon = undefined;
    if(poiElementOptions === null || poiElementOptions === undefined) {		
        console.log("poiElementOptions cannot be null or undefined");
		throw "Invalid Config";
    }	

    for(var key in poiElementOptions) {
        this[key] = poiElementOptions[key];
    }
	
	if(this.highlightIcon === undefined) {
		this.highlightIcon = "CueGis/icons/marker32.png";
	}

    this.printLogs = (this.printLogs === null)?false:true;	
	this._layer = undefined;	
	this._clusterLayer = undefined;
	
	if(cuecentGisPallet) {
		this._cuecentGisPallet = cuecentGisPallet;
		cuecentGisPallet.addElement(this);
	}
	
}

/**
 * Handles click event from Map, Creates a Marker
 * @private
 * @param event 
 * @param palletObject
 */
PoiElement.prototype.mapEventHandler = function(event, palletObject) {
    var implObject = palletObject.getImplObject();
    var latLng = implObject.getLatLngFromEvent(event);
    var marker = implObject.createMarker(this, palletObject, this.markerOptions, latLng[0], latLng[1], this.events);
    marker.isNew = true;
    marker.pId = undefined;
    marker.metaData = undefined;
    this.addPoiToList(marker,implObject);
	if(this.dropCallBack && typeof this.dropCallBack == "function") {
		this.dropCallBack.call(this, marker);
	}
};

/**
 * Initialte the clusterer
 * @private
 * @param map 
 * @param implObject
 */
PoiElement.prototype.initClusterer = function(map, implObject) {
    var markerClustererConfig = {};
    if(this.clusterConfig) {			
        if(this.clusterConfig.imagePath) {
            markerClustererConfig.imagePath = this.clusterConfig.imagePath;	
        }
        if(this.clusterConfig.callBack) {
            markerClustererConfig.clustererCallBack = this.clusterConfig.callBack;	
        }
		
		if(this.clusterConfig.fillColor) {
			markerClustererConfig.fillColor = this.clusterConfig.fillColor;
		} else {
			markerClustererConfig.fillColor = '#3399CC';
		}
		
		if(this.clusterConfig.strokeColor) {
			markerClustererConfig.strokeColor = this.clusterConfig.strokeColor;
		} else {
			markerClustererConfig.strokeColor = '#fff';
		}
    } else {
		markerClustererConfig.fillColor = '#3399CC';
		markerClustererConfig.strokeColor = '#fff';
	}
	if(this.clusterEvents) {
		markerClustererConfig.events = this.clusterEvents;
	}
    this.clusterer = implObject.createMarkerClusterer(markerClustererConfig);
	this._clusterLayer = this.clusterer;
	this._clustererSrc = this.clusterer._source;
	
};

/**
 * Update the marker options of the POI Object
 *@param markerOptions {JSONObject} - Options for POI 
 *@param markerOptions.icon {String} - Image URL 
 *@param markerOptions.draggable {Boolean} - true to enable draggability 
 */
PoiElement.prototype.updateMarkerOption = function(markerOptions) {
	for(var key in markerOptions) {
		if(markerOptions.hasOwnProperty(key)) {
			this.markerOptions[key] = markerOptions[key];
		}
	}
};

/**
 * Returns the target HTML Element which is responsible to add POI from user view
 * @returns PoiContainer {HTMLElement}
 */
PoiElement.prototype.getTargetElement = function() {
    return this.container;
};

/**
 * Add the POI to the List
 * @private
 * @param marker {Object} - POI Object
 * @param implObject {Object} - OpenLayer instance
 * @param isBulkLoading {Boolean} - true to defer adding to cluster source
 */
PoiElement.prototype.addPoiToList = function(marker,implObject, isBulkLoading) {
    this.poiList.push(marker);  
    if(this.isClusteringEnabled && this.clusterer) {
        implObject.addMarker(this.clusterer, marker,this._clustererSrc, isBulkLoading);	
    }	
};

/**
 * Get LatLng object from the marker object
 * @private
 */
PoiElement.prototype.getLatLngFromMarker = function(marker, palletObject) {
    var implObject = palletObject.getImplObject();
    return implObject.getLatLngFromMarker(marker);
};


/**
 * Load POI in Map
 * @protected
 * @param config {JSONObject}- configuration object
 * @param config.latitude {NUMBER} - Latitude of POI 
 * @param config.longitude {NUMBER} -  Longitude of POI 
 * @param config.markerOptions {JSONObject} - POI Options
 * @param config.markerOptions.icon {String} - Image URL 
 * @param config.markerOptions.text {JSONObject} - Properties of the text to be displayed in place of icon. text will override the icon property
 * @param config.markerOptions.text.data {String} - String to be displayed
 * @param config.markerOptions.text.color {String} - Color of the text (Defaults to Black)
 * @param config.markerOptions.text.scale {Number} - Size of the text (Defaults to 1)
 * @param config.markerOptions.text.rotation {Number} - Rotation angle for the text (InDegrees)
 * @param config.markerOptions.draggable {Boolean} - true to enable draggability 
 * @param config.name {String} -  Text to be displayed on mouse over and mouse out 		
 * @param config.pId {String} - uniqueID for the POI
 * @param config.refHolder {ARRAY} - to hold the reference of the loaded POI
 * @param config.metaData {JSONObject} - Business data to be loaded in POI
 * @param cuecentGISPallet {CuecentGISPallet} - CuecentGISPallet instance
 * @throws "Invalid Latitude/Longitude" When the given latitude or longitude is invalid
 * @throws "Argument is missing" When any argument is missing
 */
PoiElement.prototype.loadPOI = function(config, palletObject) {
	
    if(!palletObject || !config) {
        throw "Argument is missing";
    }

    var implObject = palletObject.getImplObject();
    var markerOptions = this.markerOptions;
    
	/*if(config.markerOptions != undefined && config.markerOptions != null) {
        for(var key in config.markerOptions) {
            markerOptions[key] = config.markerOptions[key];
        }	       
    }*/
    
    var marker = implObject.createMarker(this, palletObject, config.markerOptions, config.latitude, config.longitude, this.events);


    if(config.isNew !== undefined) {
        marker.isNew = config.isNew;
    } else {
        marker.isNew = false;
    }
    marker.pId = config.pId;
    marker.metaData = config.metaData;
	
    this.addPoiToList(marker,implObject, config.isBulkLoading);  
	
    if(config.refHolder) {        
        config.refHolder.push(marker);
    }

    if(config.toolTip !== undefined && config.toolTip !== null) {
        implObject.createDisplay(marker,config.toolTip);
    }

    if(config.pan) {
        implObject.panTo(config.latitude, config.longitude);		
    }	
	
	return marker;
};

 /**
 * Load POI at given address in Map
 * @param config {JSONObject}- configuration object
 * @param config.address {String} - Address of POI 
 * @param config.markerOptions {JSONObject} - POI Options
 * @param config.markerOptions.icon {String} - Image URL 
 * @param config.markerOptions.draggable {Boolean} - true to enable draggability 
 * @param config.name {String} -  Text to be displayed on mouse over and mouse out 		
 * @param config.pId {String} - uniqueID for the POI
 * @param config.refHolder {ARRAY} - to hold the reference of the loaded POI
 * @param config.metaData {JSONObject} - Business data to be loaded in POI
 * @param cuecentGISPallet {CuecentGISPallet} - CuecentGISPallet instance
 * @throws "Argument is missing" When any argument is missing
 */
PoiElement.prototype.loadPOIAtAddress = function(config, palletObject) {

    if(!palletObject || !config) {
        throw "Argument is missing";
    }

    var implObject = palletObject.getImplObject();

    var markerOptions = this.markerOptions;

    if(config.markerOptions !== undefined && config.markerOptions !== null) {
        markerOptions = config.markerOptions;
    }

    var marker;
    if(config.address) {
        var that = this;
        implObject.geoDecode(config.address, function(results, response){			
            if(response == "OK") {
                for(var index=0; index<results.length; index++) {
                    that.loadPOI({
                        latitude : results[index].lat,
                        longitude : results[index].lng,
                        markerOptions : config.markerOptions,
                        name : config.name,
                        isNew : true,
                        pId : config.pId,
                        pan : config.pan,
                        toolTip : results[index].name,
                        refHolder : config.refHolder
                    }, palletObject);
                }				
            } else {
                throw response;
            }	
        });		
    } 
};


/**
 * Removes the POI
 * @param poi {Poi} - poi object
 * @private
 * @param _skipClusterClear - true to skip removing marker from cluster. Not for direct use. used from clearAll API only
 */
PoiElement.prototype.removePOI = function(marker, skipClusterClear) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.poiList.length; i++) {
        if(marker === this.poiList[i]) {
            index = i;
            break;
        }
    }
	if(marker._isFocussed && marker._highlightType == "animation") {
		this.unHighlight(marker);
	}

    if(index != -1) {
		try {
			implObject.removeMarker(marker, this);
		} catch(e) {
			console.log(e);
		}
        
        this.poiList.splice(index,1);
        if(this.isClusteringEnabled && this.clusterer && !skipClusterClear) {
            implObject.clearClusterMarker(this.clusterer, marker);
        }
        return true;
    } else {
        if(this.printLogs) {
            console.log("Marker not found");
        }
        return false;
    }
};

/**
* Clear All POI from Map created using this POIElement instance.
* @param {CuecentGISPallet} - CuecentGISPallet instance
*/
PoiElement.prototype.clearAll = function(cuecentGISPallet) {		
    var implObject = cuecentGISPallet.getImplObject();	
    while (this.poiList.length !== 0) {
	   var poi = this.poiList[0];
       this.removePOI(poi, true);	   
    } 
	if(this.isClusteringEnabled) {
		this._clusterLayer.getSource().getSource().clear(true);	
	}	
};

/**
* Returns the list of POI Objects loaded.
* @returns poiList {Array} - List of POI's
*/
PoiElement.prototype.getPoiList = function() {
    return this.poiList;
};

/**
* Returns the list of New POI Objects 
* @returns newPoiElements {Array} - List of new POI's
*/
PoiElement.prototype.getNewPoiElements = function() {
    var poiListRef = this.poiList;
    var newPoiElements = [];
    for(var index=0; index<poiListRef.length; index++) {
        if(poiListRef[index].isNew) {
            newPoiElements.push(poiListRef[index]);
        }
    }
    return newPoiElements;
};

/**
* Get the buffer area around a point as geoJSON
* @desc Returns the area around a point as GeoJSON
* @param config {JSONObject}
* @param config.lat {Number} - latitude
* @param config.lng {Number} - longitude
* @param config.radius {Number} - Radius of the cirle buffer aroound the point (in meters)
* @return geoJson {Object} - GeoJSON of the buffer area
*/
PoiElement.prototype.getPointBuffer = function(config) {
	var geoJsonForPolygon = {};
	geoJsonForPolygon.type = "Polygon";
	var crs = {};
	crs.type =  "name";
	crs.properties = {
			name : "EPSG:4326"
	};
	geoJsonForPolygon.crs = crs;
	var coords;
	config.radius =  config.radius / ((Math.PI/180) * 6378137);	
	var coord = new jsts.geom.Coordinate(config.lat, config.lng);
	var fact = new jsts.geom.GeometryFactory();
	var point = fact.createPoint(coord);
	coords = point.buffer(config.radius, 180, 1);
	coords = coords.getCoordinates();
	geoJsonForPolygon.coordinates = [];
	geoJsonForPolygon.coordinates.push(CueGis.utils.GeoJsonUtils.getCoordinatesArray(coords));
	
	var elements = geoJsonForPolygon.coordinates[0][0];
	var lastElement = elements.clone();
	geoJsonForPolygon.coordinates[0].push(lastElement);
	return geoJsonForPolygon;
};

/**
* Highlight a POI 
* @param poi {Object} - poi to be highlighted
* @param styleConfig {JSONObject} - Stylling properties
* @param styleConfig.icon {STRING} - URL for the icon to be used as highlight icon
* @param styleConfig.animation {BOOLEAN} - true to enable CSS Animation around the existing icon
* @param styleConfig.animationClass {STRING} - css class name to be used for animation, if not given default animation class will be used
* @desc Note : While using animation, poi should not be moved or it should be made non movable
*/
PoiElement.prototype.highlight = function(poi, styleConfig) {
	 var implObject = this._cuecentGisPallet.getImplObject();
	 implObject.focus(poi, this, styleConfig);
};

/**
* Unhighlight a POI 
* @param poi {Object} - poi to be unhighlight
* @desc Note : This will restore the old icon of the poi
*/
PoiElement.prototype.unHighlight = function(poi) {
	 var implObject = this._cuecentGisPallet.getImplObject();
	 implObject.unfocus(poi);
};

/**
* Get the extent for this element
* @private
*/
PoiElement.prototype.getExtent = function(poiExtent) {
	for(var index=0; index<this.poiList.length; index++) {
		var poi = this.poiList[index];
		var geo = poi.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(poiExtent, extent);
	}
};

/**
* Hide the poi in map
* @param {Object} - POI to hide
*/
PoiElement.prototype.hidePOI = function(marker) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.poiList.length; i++) {
        if(marker === this.poiList[i]) {
            index = i;
            break;
        }
    }
	if(marker._isFocussed && marker._highlightType == "animation") {
		this.unHighlight(marker);
	}
    if(index != -1) {
        implObject.removeMarker(marker, this);
        if(this.isClusteringEnabled && this.clusterer) {
            implObject.clearClusterMarker(this.clusterer, marker);
        }
		marker.isHidden = true;
        return marker;
    } else {
        if(this.printLogs) {
            console.log("Marker not found");
        }
        return false;
    }
};

/**
* Hide all poi from map
*/
PoiElement.prototype.hideAll = function() {	
   this.hideLayer();
};

/**
* Show the poi in map
* @param {Object} - POI to show
*/
PoiElement.prototype.showPOI = function(marker) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.poiList.length; i++) {
        if(marker === this.poiList[i]) {
            index = i;
            break;
        }
    }
    if(index != -1) {
		
		if(this.isClusteringEnabled && this.clusterer) {
			implObject.addMarker(this.clusterer,marker);
		} else {
			implObject.enableMarker(marker, this);
		}
		marker.isHidden = false;
        return true;
    } else {
        if(this.printLogs) {
            console.log("Marker not found");
        }
        return false;
    }
};

/**
* Show all poi in map
*/
PoiElement.prototype.showAll = function() {	
   this.showLayer();
};

/**
* Create layer for this element
* @private
*/
PoiElement.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
};

/**
* Show this PoiElement layer
* @desc This will show all the POIs of this element. 
*/
PoiElement.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.showLayer(this._clusterLayer);
	}
	var list = this.poiList;
	for(var i=0;i<list.length; i++) {
		var marker = list[i];
		marker.isHidden = false;
	}
};

/**
* Hide this PoiElement layer
* @desc This will show all the POIs of this element. 
*/
PoiElement.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.hideLayer(this._clusterLayer);
	}
	var list = this.poiList;
	for(var i=0;i<list.length; i++) {
		var marker = list[i];
		marker.isHidden = true;
	}
};

/**
* Set opacity for this PoiElement layer
* @param {Number} - opacity in the range of (0-1)
*/
PoiElement.prototype.setOpacity = function(opacity) {
	
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.updateOpacity(this._clusterLayer, opacity);
	}	
};

/**
* Returns the opacity of this PoiElement layer
* @returns {Number} - opacity (0-1)
*/
PoiElement.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
};

/**
* Pan to the POI
* @param poi {Object} - POI to pan to
* @param zoom {Boolean} - true to enable zoom into poi so as it will be clearly visible
*/
PoiElement.prototype.pan = function(poi, fitView) {
	this._cuecentGisPallet.implObject.panPOI(poi);
	if(fitView === true) {
		this._cuecentGisPallet.implObject.fitGeometryInMap(poi.getGeometry());
	}
};

/**
* @private
*/
PoiElement.prototype._centerObserve = function() {
	var _this  = this;	
	return function() {
		var inViewPois = [];
		var map = _this._cuecentGisPallet.map;
		var mapExtent = map.getView().calculateExtent(map.getSize());
		if(_this._isObserve) {
			var pois = _this.poiList;
			for(var i=0;i<pois.length;i++) {
				var poi = pois[i];
				if(ol.extent.containsCoordinate(mapExtent, poi.getGeometry().getCoordinates())) {
					inViewPois.push(poi);
				}
			}
			_this._observeCallBack.call(null, inViewPois);
		}
	};
};

/**
* Used to start observing for this PoiElement as map view get changed.
* @param callBack {Function} - Function to be invoked as the map view changes(Pan/Zoom) with the list of POi's in current view as argument
*/
PoiElement.prototype.startObserve = function(callBack) {
	this._observeCallBack = callBack;
	this._isObserve = true;	
	this._cuecentGisPallet.implObject._baseView.on('change:center', this._centerObserve());
	this._cuecentGisPallet.implObject._baseView.on('change:resolution', this._centerObserve());	
};

/**
* Used to stop observing for this PoiElement a mapView changes
*/
PoiElement.prototype.stopObserve = function() {
	this._isObserve = false;
	this._cuecentGisPallet.implObject._baseView.un('change:center', this._centerObserve);
	this._cuecentGisPallet.implObject._baseView.un('change:resolution', this._zoomObserve);	
};

/**
* Returns the POI's location
* @returns position {JSONObject} - {lat : '', lng : ''}			
*/
PoiElement.prototype.getPoiLocation = function(poi) {
	return this._cuecentGisPallet.implObject.getPoiPosition(poi);
};

/**
* Set the dropCallBack function to be invoked on every poi drop in map
* @param dropCallBack {Function|Undefined} - Function to be invoked. poi object will be passed as argument. Undefined to disable dropCakkback	
*/
PoiElement.prototype.setDropCallBack = function(dropCallBack) {
	this.dropCallBack = dropCallBack;
};

/**
* Check if dropCakkback is enabled
* @returns {Boolean} 
*/
PoiElement.prototype.isDropCallBackEnabled = function() {
	if(typeof this.dropCallBack == 'function') {
		return true;
	}
	return false;
};

/**
* Insert large number of POI's in map.
* @private
* @param config {JsonObject}
* @param config.items {Array} - Array of POI Configs (Refer config of loadPOI()
* @param config.callBack {Function} - Function to be executed after every insert. POI will be passed as the argumnet for that function.
* @param config.fitView {Boolean} - boolean to enable fit view after loading elements
*/
PoiElement.prototype.loadPOIs = function(config) {
	var newElements = [];
	var items = config.items;
	var callBack = config.callBack;
	for(var index=0; index<items.length; index++) {
		var item = items[index];
		item.isBulkLoading = true;
		var poi = this.loadPOI(item, this._cuecentGisPallet);
		if(callBack)  {
			callBack.call(null, poi);
		}
		newElements.push(poi);
	}
	this._clusterLayer.getSource().getSource().addFeatures(newElements);
	if(config.fitView) {
		this._cuecentGisPallet.fitView();
	}
};

/**
* Update the icon of POI Object in map.
* @param poi {Object} - POI Object
* @param icon {String} - Icon Path
*/
PoiElement.prototype.updateIcon = function(poi, icon) {
	var implObject = this._cuecentGisPallet.getImplObject();
	var style = implObject.updateMarkerIcon(poi, icon);
	if(this.isClusteringEnabled && this.clusterer) {
		var index = this.clusterer.markerList.indexOf(poi);
        this.clusterer.markerStyleList[index] = style;
	}	
};
/**
 * Used to create FenceElement factory which enables to create and load different type of fences
 * @param fencingElementOptions - {container - HTML Node to which the factory is attached, fenceOptions - options for fence element, fenceRadius - radius of fence(used in circular fence) }
 * @returns
 */
function FencingElement(fencingElementOptions) {

    this.container = null;
    this.fenceOptions = null;
    this.fenceList = [];
    this.currentFence = null;
    this.drawFence = null;

    // 1 - Normal Fence Creation, 2- Free hand drawing
    this.drawMode = 2;
    this.fenceRadius = 10000;
    this.fenceHeight = 1000;
    this.fenceWidth = 1000;

    this.queryOption = undefined;

    // POLYGON, CIRCLE, RECTANGLE
    this.fenceType = "POLYGON";

    // For Fence as POI
    this.poiList = [];
    this.clusterer = undefined;

	this._layer = undefined;
	this._clusterLayer = undefined;
	
    if(fencingElementOptions == null) {
        console.log("fencingElementOptions cannot be null");
        return null;
    }

    this.metricConfig = undefined;

    for(var key in fencingElementOptions) {
        this[key] = fencingElementOptions[key];
    }

    this.printLogs = (this.printLogs==null)?false:true;

    if(this.container == null && fencingElementOptions == null) {
        console.log("container/fenceOptions cannot be null");
        return null;
    }
}

/**
 * Get the HTML node associated 
 */
FencingElement.prototype.getTargetElement = function() {
    return this.container;
}

/**
 * Handler for Events from Map
 */
FencingElement.prototype.mapEventHandler = function(event, palletObject) {

    var implObject = palletObject.getImplObject();
    var latLng = implObject.getLatLngFromEvent(event);
    if(this.drawMode == 1) {
        this._defaultDrawing(event, palletObject,implObject,latLng);
    }
};

FencingElement.prototype.eventHandler = function(evt, elementObject) {
    var implObject = this._cuecentGisPallet.getImplObject();	
    if(this.drawMode == 2) {
        if(implObject.enableDrawing == undefined) {
            return;
        }
        implObject.enableDrawing(this, implObject, this._cuecentGisPallet);
        implObject.isDrawMode = true;		
    }
}

FencingElement.prototype.updateQueryOptions = function(option) {
    this.queryOption = option;
}

FencingElement.prototype._defaultDrawing = function(event, palletObject,implObject,latLng) {
    if(this.fenceType == "POLYGON") {
        if(this.drawFence == null || this.drawFence == undefined || this.drawFence.fenceType != "POLYGON") {
            this.drawFence = implObject.createPolygon(this, palletObject, this.fenceOptions, this.events);
            this.drawFence.fenceType = "POLYGON";
            this.fenceList.push(this.drawFence);
            this.currentFence = this.drawFence;
        }
        implObject.addPointInPolygon(this.drawFence, latLng[0], latLng[1]);

    } else if(this.fenceType == "CIRCLE") {
        var center = implObject.createLatLng(latLng[0], latLng[1]);
        if(!this.events) {
            this.events = {};
        }
        this.drawFence = implObject.createCircle(this, palletObject, this.fenceOptions, center, this.fenceRadius, this.events);
        this.drawFence.fenceType = "CIRCLE";
        this.fenceList.push(this.drawFence);
        this.currentFence = this.drawFence;
    } else if(this.fenceType == "RECTANGLE") {
        this.drawFence = implObject.createRectangle(this, palletObject, 
                this.fenceOptions,implObject.createLatLng(latLng[0]+0.1, latLng[1]-0.1), 
                implObject.createLatLng(latLng[0]-0.1, latLng[1]+0.1), 
                this.events);
        this.drawFence.fenceType = "RECTANGLE";
        this.fenceList.push(this.drawFence);
        this.currentFence = this.drawFence;
    }
    this.drawFence.isNew = true;
    this.drawFence.pId = undefined;
};

/**
 * Complete event for this factory
 */
FencingElement.prototype.mapCompletedEvent = function(event, palletObject) {
    this.drawFence = null;
    this.currentFence = null;   
}

FencingElement.prototype.updateDrawMode = function(mode) {
    mode = mode.toLowerCase();
    if(mode == 'default') {
        this.drawMode = 1;
    } else if(mode == 'freehand') {
        this.drawMode = 2;
    } else {
        throw "Invalid Draw Mode, Possible values are Default or FreeHand";
    }
}

/**
 * Update the fence UI options
 * @param fenceOptions - (JSON OBJECT) Fence UI Options
 */
FencingElement.prototype.updateFenceOptions = function(fenceOptions) {
    this.fenceOptions = fenceOptions;
}

/**
 * Update the radius for circular fence
 * @param fenceRadiusInMeters - (NUMBER) Radius in Meters
 */
FencingElement.prototype.updateFenceRadius = function(fenceRadiusInMeters) {
    this.fenceRadius = fenceRadiusInMeters;
}

FencingElement.prototype.updateRectangleFenceDimension = function(height, width) {
    this.fenceHeight = height;
    this.fenceWidth = width;
}

/**
 * fenceData - JSON Object with the following properties
 *      geoJson - (JSON OBJECT)
 *      type - (STRING) CIRCLE | POLYGON | RECTANGLE
 *      config - (JSON OBJECT),
 *      cuecentGISPallet - (OBJECT)
 */
FencingElement.prototype.load = function(fenceData) {

    var coordinates = fenceData.geoJson.coordinates;
    if(fenceData.config.isPoiFence || fenceData.type == 'CIRCLE') {
        var geoFactory = new jsts.geom.GeometryFactory();
        var env = new jsts.geom.Envelope();
        var geo = geoFactory.createPolygon(env,null);
    }               
    var fencingElement = this;
    var palletObject = fenceData.cuecentGISPallet;
    var fence;
    var implObject = palletObject.getImplObject();
    if(coordinates != null) {
        var innerCoordinates = coordinates[0];
        var path = [];
        for(var innerCoordinatesIndex=0; innerCoordinatesIndex<innerCoordinates.length;innerCoordinatesIndex++) {
            var latLng = [];
            latLng[0] = innerCoordinates[innerCoordinatesIndex][1];
            latLng[1] = innerCoordinates[innerCoordinatesIndex][0];

            if(fenceData.config.isPoiFence || fenceData.type == 'CIRCLE') {
                var coord = new jsts.geom.Coordinate(latLng[0], latLng[1]);
                env.expandToIncludeCoordinate(coord);
            }                               

            path.push(latLng);
        }

        if(fenceData.config.isPoiFence) {
            fenceData.config.fenceOptions = {};
            fenceData.config.fenceOptions.editable = false;
            fenceData.config.fenceOptions.draggable = false;
            fenceData.config.fenceOptions.fillColor = fencingElement.fenceOptions.fillColor;
            fenceData.config.fenceOptions.fillOpacity = 0.5;
        }                           

        if(fenceData.type == "RECTANGLE") {
            fence = fencingElement.loadRectangleFence(fenceData.config.fenceId, path, fenceData.config.fenceOptions, fenceData.config.toolTip, fenceData.config.pan, palletObject, fenceData.config.isPoiFence);
        } else if(fenceData.type == "CIRCLE") {
            var centerCoord = geo.shell.centre();                                       
            var center = implObject.createLatLng(centerCoord.x, centerCoord.y);
            var radius = geo.shell.getHeight(); // need to work on that
            radius = radius/2;
            radius = radius * ((Math.PI/180) * 6378137);
            fence = fencingElement.loadCircleFence(fenceData.config.fenceId, center, radius, fenceData.config.fenceOptions, fenceData.config.toolTip, fenceData.config.pan, palletObject, fenceData.config.isPoiFence);
        } else {
            fence = fencingElement.loadFence(fenceData.config.fenceId, path, fenceData.config.fenceOptions, fenceData.config.toolTip, fenceData.config.pan, palletObject, fenceData.config.isPoiFence);  
        }                           

        fence.isNew = !!fenceData.config.isNew;

        if(fenceData.config.isPoiFence) {

            if(fenceData.config.hideFence == true) {               
                implObject.removePolygon(fencingElement.currentFence);
            }

            fence.isPoiFence = true;

            var centerCoord = geo.shell.centre();
            var point = geoFactory.createPoint(centerCoord);
            var poi = undefined;

            poi = implObject.createMarker(this, palletObject, {
                title : fenceData.config.fenceName,
                draggable : false
            }, centerCoord.x, centerCoord.y, null);
            fence.poi = poi;
            fencingElement.poiList.push(poi);
            if(fencingElement.isClusteringEnabled && fencingElement.clusterer) {
                implObject.addMarker(this.clusterer,poi, true);
            }                           
        }
    }
	
	return fence;
}


/**
 * Load Fence for the given LatLng points
 * Used for Polygon
 */
FencingElement.prototype.loadFence = function(fenceId, latLNGs, fenceOptions, toolTip, pan, palletObject) {

    if(fenceOptions == undefined || fenceOptions == null) {
        fenceOptions = this.fenceOptions;
    } 

    var implObject = palletObject.getImplObject();	
    var currentFence = implObject.createPolygon(this, palletObject, fenceOptions,this.events);
    currentFence.fenceId = fenceId;
    currentFence.fenceType = "POLYGON";
    this.currentFence = currentFence;
    for(var index = 1; index < latLNGs.length; index++) {
        implObject.addPointInPolygon(currentFence, latLNGs[index][0], latLNGs[index][1]);
    }
    if(toolTip) {
        implObject.createDisplay(currentFence, toolTip, true);
    }	
    this.fenceList.push(currentFence);
    if(pan) {
        implObject.panTo(latLNGs[0][0], latLNGs[0][1]);		
    }
    return currentFence;
}

/**
 * Load Rectangle Fence
 */
FencingElement.prototype.loadRectangleFence = function(fenceId, paths, fenceOptions, toolTip, pan, palletObject) {
    var implObject = palletObject.getImplObject();


    if(fenceOptions == undefined || fenceOptions == null) {
        fenceOptions = this.fenceOptions;
    } 

    var currentFence = implObject.createRectangle(this, palletObject, 
            fenceOptions,
            implObject.createLatLng(paths[1][0], paths[1][1]), 
            implObject.createLatLng(paths[3][0], paths[3][1]), 
            this.events);
    currentFence.fenceId = fenceId;
    currentFence.fenceType = "RECTANGLE";
    this.currentFence = currentFence;
    if(toolTip) {
        implObject.createDisplay(currentFence,toolTip, true);
    }	
    this.fenceList.push(currentFence);
    if(pan) {
        implObject.panTo(paths[0][0], paths[0][1]);		
    }
    return currentFence;
};

/**
 * Load Circular Fence
 */
FencingElement.prototype.loadCircleFence = function(fenceId, center, radius, fenceOptions, toolTip, pan, palletObject) {

    if(fenceOptions == undefined || fenceOptions == null) {
        fenceOptions = this.fenceOptions;
    } 

    var implObject = palletObject.getImplObject();
    var currentFence = implObject.createCircle(this, palletObject, fenceOptions, center, radius, this.events);
    currentFence.fenceId = fenceId;
    currentFence.fenceType = "CIRCLE";
    this.currentFence = currentFence;
    if(toolTip != undefined) {
        implObject.createDisplay(currentFence, toolTip, true);
    }
    this.fenceList.push(currentFence);

    if(pan) {
        var center = implObject.getFenceCenter(currentFence);
        implObject.panTo(center.lat, center.lng);		
    }
    return currentFence;
};

/**
 * Get the LatLng from fence
 * @param fence - (OBJECT) Fence Object
 * @param palletObject - (CuecentGISPallet) CuecentGISPallet Object
 */
FencingElement.prototype.getLatLngFromFence = function(fence, palletObject) {
    var implObject = palletObject.getImplObject();
    if(fence.fenceType == "RECTANGLE") {
        return implObject.getLatLngFromRectangleFence(fence);
    } else if(fence.fenceType == "CIRCLE") {
        return implObject.getLatLngFromCircularFence(fence);
    } else {
        return implObject.getLatLngFromFence(fence);
    }	
}

/**
 * Update the fence Type
 * @param type - (STRING) Fence Type, Allowed types are POLYGON, CIRCLE, RECTANGLE
 */
FencingElement.prototype.updateFenceType = function(type) {
    this.fenceType = type;
}

/**
 * Remove the fence
 * @param fence - (OBJECT) Fence Object
 * @param palletObject - (CuecentGISPallet) CuecentGISPallet Object
 */
FencingElement.prototype.removeFence = function(fence) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.fenceList.length; i++) {
        if(fence === this.fenceList[i]) {
            index = i;
            break;
        }
    }
    if(index != -1) {
        if(fence.measureElement) {
            implObject.removeFenceDistanceElement(fence.measureElement);
            if(fence.radiusLine) {
                implObject.removePolyLine(fence.radiusLine, this);
            }
        }
        implObject.removePolygon(fence, this);
        if(fence.isPoiFence) {
            var poi = fence.poi;
            implObject.removeMarker(poi, this);
            if(this.isClusteringEnabled != undefined && this.isClusteringEnabled == true) {
                if(this.clusterer != undefined) {
                    implObject.clearClusterMarker(this.clusterer, poi);
                }       
            }
            this.poiList.splice(0,1);
        }
        this.fenceList.splice(index,1);

        return true;
    } else {
        if(this.printLogs) {
            console.log("fence not found");
        }
        return false;
    }
}


FencingElement.prototype.initClusterer = function(map, implObject) {
    var markerClustererConfig = {};
    if(this.clusterConfig) {			
        if(this.clusterConfig.imagePath) {
            markerClustererConfig.imagePath = this.clusterConfig.imagePath;	
        }
        if(this.clusterConfig.callBack) {
            markerClustererConfig.clustererCallBack = this.clusterConfig.callBack;	
        }			
    }
    this.clusterer = implObject.createMarkerClusterer(map, this.poiList, markerClustererConfig);
	this._clusterLayer = this.clusterer;
}

FencingElement.prototype.exportGeoJson = function(fence, palletObject) {	
    var geoJson = this.exportGeoJsonObject(fence, palletObject);	
    return JSON.stringify(geoJson);
}

FencingElement.prototype.exportGeoJsonObject = function(fence, palletObject) {
    var implObject = palletObject.getImplObject();
    var geoJson = undefined;
    if(fence.fenceType == "RECTANGLE") {
        geoJson =  implObject.getLatLngFromRectangleFence(fence);
    } else if(fence.fenceType == "CIRCLE") {
        geoJson =  implObject.getLatLngFromCircularFence(fence);
    } else {
        geoJson =  implObject.getLatLngFromFence(fence);
    }
    return geoJson;
}

FencingElement.prototype.clearAll = function(cuecentGISPallet) {
    var implObject = cuecentGISPallet.getImplObject();
    while (this.fenceList.length != 0) {
        this.removeFence(this.fenceList[0]);
    }    
}

FencingElement.prototype.getRadius = function(fence, CuecentGISPallet) {
    if(fence.fenceType != "CIRCLE") {		
        throw "Invalid request for this type of fence";
    }
    var implObject = CuecentGISPallet.getImplObject();	
    return implObject.getRadius(fence);
}

FencingElement.prototype.getDrawMode = function() {
    if(this.drawMode == 1) {
        return "DEFAULT";
    }
    if(this.drawMode == 2) {
        return "FREEHAND"
    }
}

FencingElement.prototype.getFenceCenter = function(fence) {
    return this._cuecentGisPallet.getImplObject().getFenceCenter(fence);
}

FencingElement.prototype.getFenceList = function() {
    return this.fenceList;
}

FencingElement.prototype.getNewFenceElements = function() {
    var fenceListRef = this.fenceList;
    var newFenceElements = [];
    for(var index=0; index<fenceListRef.length; index++) {
        if(fenceListRef[index].isNew) {
            newFenceElements.push(fenceListRef[index]);
        }
    }
    return newFenceElements;
}

FencingElement.prototype.getArea = function(config) {
    var fence = config.fence;
    if(fence == undefined) {
        fence = this.currentFence;
    }
    var implObject = this._cuecentGisPallet.getImplObject();	
    return implObject.getAreaForFence(fence, config.unit, config.calcType);
}

FencingElement.prototype.updateMetricConfig = function(metricConfig) {
    this.metricConfig = metricConfig;
}

FencingElement.prototype.getExtent = function(fenceExtent) {
	for(var index=0; index<this.fenceList.length; index++) {
		var fence = this.fenceList[index];
		var geo = fence.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(fenceExtent, extent);
	}
}

FencingElement.prototype.highLightFence = function(fence,style) {
	var implObject = this._cuecentGisPallet.getImplObject();	
	implObject.highLightFence(fence,style);
}

FencingElement.prototype.UnHighLightFence = function(fence) {
	var implObject = this._cuecentGisPallet.getImplObject();
	implObject.UnHighLightFence(fence);
}
FencingElement.prototype.showFence = function(fence) {
	var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
	var fenceData = {};
    for(var i=0; i<this.fenceList.length; i++) {
        if(fence === this.fenceList[i]) {
            index = i;
            break;
        }
    }
	
	if(index != -1) {
		fence.isHidden = false;
		implObject.addPolygonFeature(fence, this);
	}
}

FencingElement.prototype.showAll = function() {
  this.showLayer(); 
}

FencingElement.prototype.HideAll = function() {
    this.hideLayer();    
}

FencingElement.prototype.hideFence = function(fence) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.fenceList.length; i++) {
        if(fence === this.fenceList[i]) {
            index = i;
            break;
        }
    }
    if(index != -1) {
		fence.isHidden = true;
        if(fence.measureElement) {
            implObject.removeFenceDistanceElement(fence.measureElement);
            if(fence.radiusLine) {
                implObject.removePolyLine(fence.radiusLine, this);
            }
        }
        implObject.removePolygon(fence, this);
        if(fence.isPoiFence) {
            var poi = fence.poi;
            implObject.removeMarker(poi, this);
            if(this.isClusteringEnabled != undefined && this.isClusteringEnabled == true) {
                if(this.clusterer != undefined) {
                    implObject.clearClusterMarker(this.clusterer, poi);
                }       
            }
        }
        return fence;
    } else {
        if(this.printLogs) {
            console.log("fence not found");
        }
        return false;
    }
}

FencingElement.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
}

FencingElement.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.showLayer(this._clusterLayer);
	}
	
	var fenceList = this.fenceList;
	for(var i=0;i<fenceList.length;i++) {
		var fence = fenceList[i];
		fence.isHidden = false;		
		if(this.metricConfig) {
			if(fence.measureElement) {
				fence.measureElement.toolTipDiv.style.display = "block";				
			}
			if(fence.toolTips != undefined) {
				for(var f=0;f<fence.toolTips.length;f++) {
					fence.toolTips[f].toolTipDiv.style.display = "block";
				}
			}
		}		
	}	
}

FencingElement.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.hideLayer(this._clusterLayer);
	}	
	var fenceList = this.fenceList;
	for(var i=0;i<fenceList.length;i++) {
		var fence = fenceList[i];
		fence.isHidden = true;	
		if(this.metricConfig) {
			if(fence.measureElement) {
				fence.measureElement.toolTipDiv.style.display = "none";				
			}
			if(fence.toolTips != undefined) {
				for(var f=0;f<fence.toolTips.length;f++) {
					fence.toolTips[f].toolTipDiv.style.display = "none";
				}
			}
		}
	}	
}

FencingElement.prototype.setOpacity = function(opacity) {
	
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.updateOpacity(this._clusterLayer, opacity);
	}
	if(this.metricConfig) {
		var fenceList = this.fenceList;
		for(var i=0;i<fenceList.length;i++) {
			var fence = fenceList[i];
			if(fence.measureElement) {
				fence.measureElement.toolTipDiv.style.opacity = opacity;				
			}
			if(fence.toolTips != undefined) {
				for(var f=0;f<fence.toolTips.length;f++) {
					fence.toolTips[f].toolTipDiv.style.opacity = opacity;
				}
			}
		}
	}
}

FencingElement.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
}

FencingElement.prototype.pan = function(fence, fitView) {
	this._cuecentGisPallet.implObject.panFence(fence);
	if(fitView == true) {
		this._cuecentGisPallet.implObject.fitGeometryInMap(fence.getGeometry());
	}
}
/**
 * Tracking Element Factory
 * This method used a create a TrackingElement Factory which is used to load Tracking Elements in vehicle
 * @param trackingElementOptions - (JSON OBJECT) {
 * 	container : (HTML NODE) to which this element is linked to
 *  markerOptions : UI Options - same as markerOptions of POI Element
 * }
 * @returns
 */
function TrackingElement(trackingElementOptions) {

    this.container == null;
    this.markerOptions = {};
    this.eventHandler = null;
    this.trackingElementList = [];
    this.currentEvent = null;
    this.highlightIcon = undefined;
    this.isClusteringEnabled = false;
    this.clusterer = {};
    this.clusterConfig = {};
	this._layer = undefined;
	this._clusterLayer = undefined;
	
    if(trackingElementOptions == null || trackingElementOptions == undefined) {
        console.log("trackingElementOptions cannot be null or undefined");
        return null;
    }

    for(var key in trackingElementOptions) {
        this[key] = trackingElementOptions[key];
    }

    if(this.highlightIcon == undefined) {
        this.highlightIcon = "CueGis/icons/marker32.png";
    }
    
    this.printLogs = (this.printLogs==null)?false:true;

    if(this.container == null && this.markerOptions == null) {
        console.log("container/markerOptions cannot be null");
        return null;
    }
}

TrackingElement.prototype.initClusterer = function(map, implObject) {
    var markerClustererConfig = {};
    if(this.clusterConfig) {			
        if(this.clusterConfig.imagePath) {
            markerClustererConfig.imagePath = this.clusterConfig.imagePath;	
        }
        if(this.clusterConfig.callBack) {
            markerClustererConfig.clustererCallBack = this.clusterConfig.callBack;	
        }
		if(this.clusterConfig.fillColor) {
			markerClustererConfig.fillColor = this.clusterConfig.fillColor;
		} else {
			markerClustererConfig.fillColor = '#3399CC';
		}
		if(this.clusterConfig.strokeColor) {
			markerClustererConfig.strokeColor = this.clusterConfig.strokeColor;
		} else {
			markerClustererConfig.strokeColor = '#fff';
		}
    } else {	
		markerClustererConfig.fillColor = '#3399CC';
		markerClustererConfig.strokeColor = '#fff';	
	}
	if(this.clusterEvents) {
		markerClustererConfig.events = this.clusterEvents;
	}
    this.clusterer = implObject.createMarkerClusterer(markerClustererConfig);
	
	this._clusterLayer = this.clusterer;
	this._clustererSrc = this.clusterer._source;
}

/**
 * Update the marker options of the Event Object
 * @param markerOptions
 */
TrackingElement.prototype.updateMarkerOption = function(markerOptions) {
    this.markerOptions = markerOptions;
};

/**
 * Returns the target HTML Element which is responsible to add Events from user view
 * @returns
 */
TrackingElement.prototype.getTargetElement = function() {
    return this.container;
};

TrackingElement.prototype.createEvent = function(config, palletObject) {
    var implObject = palletObject.getImplObject();	
    var markerOptions = this.markerOptions;
    if(config.markerOptions != undefined && config.markerOptions != null) {
        markerOptions = config.markerOptions;
    }	
    var event = implObject.createMarker(this, palletObject, markerOptions, config.latitude, config.longitude, this.events);
    event.pId = config.eventId;
    this.addEventsToList(event,implObject, config.isBulkLoading);

    if(config.toolTip != undefined && config.toolTip != null) {
        implObject.createDisplay(event,config.toolTip);
    }

    if(config.pan) {
        implObject.panTo(config.latitude, config.longitude);		
    }
	return event;
};

/**
 * Load a Tracking Element in Map
 * @param config - (JSON OBJECT) 
 * 		markerOptions - (JSON OBJECT) Same as POI Marker Options
 * 		latitude - (NUMBER)
 * 		longitude - (NUMBER)
 * 		eventId - (STRING) Unique Identifier, pID
 * 		toolTip - (STRING) Tool tip to be displayed on hovering over the Tracking element
 * 		pan - (BOOLEAN) true to pan to that Tracking Element
 * @param palletObject - CuecentGISPallet object
 * 		
 */
TrackingElement.prototype.loadTrackingElement = function(config, palletObject) {
    return this.createEvent(config, palletObject);
}


TrackingElement.prototype.addEventsToList = function(marker,implObject, isBulkLoading) {
    this.trackingElementList.push(marker);	
    if(this.isClusteringEnabled && this.clusterer) {
        implObject.addMarker(this.clusterer,marker, this._clustererSrc, isBulkLoading);
    }
}

TrackingElement.prototype.getLatLngFromMarker = function(event, palletObject) {
    var implObject = palletObject.getImplObject();
    return implObject.getLatLngFromMarker(event);
};

/**
 * Remove the TrackingElement from Map
 * @param trackingElement - Element to be removed from Map
 * @param - Cuecent GIS Pallet Object
 */
TrackingElement.prototype.remove = function(trackingElement, skipClusterClear) {

    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.trackingElementList.length; i++) {
        if(trackingElement === this.trackingElementList[i]) {
            index = i;
            break;
        }
    }

    if(index != -1) {
		
		if(trackingElement.route != undefined) {
			implObject.removePolyLine(trackingElement.route, this);
		}	
        implObject.removeMarker(trackingElement, this);
		this.trackingElementList.splice(index,1);  
		if(this.isClusteringEnabled && this.clusterer && !skipClusterClear) {          
			implObject.clearClusterMarker(this.clusterer, trackingElement);
        }		
        return true;
    } else {
        if(this.printLogs) {
            console.log("Tracking Element not found");
        }
        return false;
    }
};

TrackingElement.prototype.loadRoute = function(config) {
	
	if(config.geoJson == undefined) {
		console.error("GeoJSON is missing");
		return;
	}

	var implObject = this._cuecentGisPallet.getImplObject();
	
	if(config.routeOptions && config.routeOptions.lineDash == undefined) {
	    config.routeOptions.lineDash = [1, 10];	    
	}	
	
	var route  = implObject.createPolyLine(config.routeOptions,this,this._cuecentGisPallet, config.events);    
    var latLngs = config.geoJson.coordinates;
    for(var latLngIndex=0; latLngIndex<latLngs.length; latLngIndex++) {
        var latLng = latLngs[latLngIndex];		
        implObject.addPointInPolyLine(route, latLng[1], latLng[0]);
    }
	config.trackingElement.route = route;			
}


TrackingElement.prototype.clearAll = function(cuecentGISPallet) {
    var implObject = cuecentGISPallet.getImplObject();  
    while (this.trackingElementList.length != 0) {
       this.remove(this.trackingElementList[0], true);
    }  
	this._clusterLayer.getSource().getSource().clear(true);	
}

/**
* Highlight a POI 
* poi - poi to be highlighted
* styleConfig - JSON Object with the following properties
* 	icon - (STRING) URL for the icon to be used as highlight icon
*   animation - (BOOLEAN) true to enable CSS Animation around the existing icon
*   animationClass - (STRING) css class name to be used for animation, if not given default animation class will be used
* Note 1 : While using animation, poi should not be moved or it should be made non movable
*/
TrackingElement.prototype.highlight = function(poi, styleConfig) {
	 var implObject = this._cuecentGisPallet.getImplObject();
	 implObject.focus(poi, this, styleConfig);
}

/**
* Unhighlight a POI 
* poi - poi to be highlighted
* This will restore the old icon of the poi
*/
TrackingElement.prototype.unHighlight = function(poi) {
	 var implObject = this._cuecentGisPallet.getImplObject();
	 implObject.unfocus(poi);
}

TrackingElement.prototype.getExtent = function(trackingElementExtent) {
	for(var index=0; index<this.trackingElementList.length; index++) {
		var trackingElement = this.trackingElementList[index];
		var geo = trackingElement.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(trackingElementExtent, extent);
	}
}

TrackingElement.prototype.hidePOI = function(marker) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.trackingElementList.length; i++) {
        if(marker === this.trackingElementList[i]) {
            index = i;
            break;
        }
    }
	if(marker._isFocussed && marker._highlightType == "animation") {
		this.unHighlight(marker);
	}

    if(index != -1) {
        implObject.removeMarker(marker, this);
        if(this.isClusteringEnabled && this.clusterer) {
            implObject.clearClusterMarker(this.clusterer, marker);
        }
		marker.isHidden = true;
        return marker;
    } else {
        if(this.printLogs) {
            console.log("Marker not found");
        }
        return false;
    }
};

TrackingElement.prototype.hideAll = function() {	
    this.hideLayer();
}

TrackingElement.prototype.showPOI = function(marker) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    for(var i=0; i<this.trackingElementList.length; i++) {
        if(marker === this.trackingElementList[i]) {
            index = i;
            break;
        }
    }
    if(index != -1) {
        implObject.addMarker(this.clusterer,marker);
		marker.isHidden = false;
        return true;
    } else {
        if(this.printLogs) {
            console.log("Marker not found");
        }
        return false;
    }
}

TrackingElement.prototype.showAll = function() {	
  this.showLayer();
}

/**
 * Creates a new layer for he mapElement. Should be used internally by the framework only
 */
TrackingElement.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
}

/**
 * Shows the layer used for this mapElement.
 */
TrackingElement.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.showLayer(this.clusterer);
	}	
	var list = this.trackingElementList;
	for(var i=0;i<list.length; i++) {
		var marker = list[i];
		marker.isHidden = false;
	}
}

/**
 * Hides the layer used for this mapElement
 */
TrackingElement.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.hideLayer(this.clusterer);
	}	
	var list = this.trackingElementList;
	for(var i=0;i<list.length; i++) {
		var marker = list[i];
		marker.isHidden = true;
	}
}

/**
 * Sets the opacity of the layer used for this mapElement
 * opacity - NUMBER from 0-1
 *  Eg : 0.5
 */
TrackingElement.prototype.setOpacity = function(opacity) {	
		
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.updateOpacity(this.clusterer, opacity);
	}	
}

/**
 * Returns the opacity of the layer used for this mapElement
 */
TrackingElement.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
}

TrackingElement.prototype.pan = function(trackingElement, fitView) {
	this._cuecentGisPallet.implObject.panPOI(trackingElement);
	if(fitView == true) {
		this._cuecentGisPallet.implObject.fitGeometryInMap(trackingElement.getGeometry());
	}
}

TrackingElement.prototype._centerObserve = function() {
	var _this  = this;	
	return function() {
		var inViewPois = [];
		var map = _this._cuecentGisPallet.map;
		var mapExtent = map.getView().calculateExtent(map.getSize());
		if(_this._isObserve) {
			var pois = _this.trackingElementList;
			for(var i=0;i<pois.length;i++) {
				var poi = pois[i];
				if(ol.extent.containsCoordinate(mapExtent, poi.getGeometry().getCoordinates())) {
					inViewPois.push(poi);
				}
			}
			_this._observeCallBack.call(null, inViewPois);
		}
	}
}

TrackingElement.prototype.startObserve = function(callBack) {
	this._observeCallBack = callBack;
	this._isObserve = true;	
	this._cuecentGisPallet.implObject._baseView.on('change:center', this._centerObserve());
	this._cuecentGisPallet.implObject._baseView.on('change:resolution', this._centerObserve());	
}

TrackingElement.prototype.stopObserve = function() {
	this._isObserve = false;
	this._cuecentGisPallet.implObject._baseView.un('change:center', this._centerObserve);
	this._cuecentGisPallet.implObject._baseView.un('change:resolution', this._centerObserve);	
}

/**
* Insert large number of TrackingElements's in map.
* @param config {JsonObject}
* @param config.items {Array} - Array of POI Configs (Refer config of loadTrackingElement()
* @param config.callBack {Function} - Function to be executed after every insert. POI will be passed as the argumnet for that function.
* @param config.fitView {Boolean} - boolean to enable fit view after loading elements
*/
TrackingElement.prototype.loadTrackingElements = function(config) {
	var newElements = [];
	var items = config.items;
	var callBack = config.callBack;
	for(var index=0; index<items.length; index++) {
		var item = items[index];
		item.isBulkLoading = true;
		var poi = this.loadTrackingElement(item, this._cuecentGisPallet);
		if(callBack)  {
			callBack.call(null, poi);
		}
		newElements.push(poi);
	}
	this._clusterLayer.getSource().getSource().addFeatures(newElements);
	if(config.fitView) {
		this._cuecentGisPallet.fitView();
	}
}
/*
 * LineBufferElement used to draw LineBuffer in Map
 * lineBufferElementOptions - JSON Object
 *	@param container - HTML Element which holds the trigger for this element
 *	@param lineOptions - UI Properties for line( draggable, editable, strokeColor, strokeOpacity(0.0 to 1.0), strokeWeight, visible, zIndex)
 *	@param bufferOptions - UI properties for buffer (fillColor, fillOpacity, strokeColor, strokeOpacity, strokeWeight) 
 *	@param bufferWidth - Width of buffer in meters
 *	@param events
 */
function LineBufferElement(lineBufferElementOptions) {

    if(lineBufferElementOptions == null) {
        console.log("lineBufferElementOptions cannot be null");
        return null;
    }

    for(var key in lineBufferElementOptions) {
        this[key] = lineBufferElementOptions[key];
    }

    this.printLogs = (this.printLogs==null)?false:true;

    if(this.container == null && lineBufferElementOptions == null) {
        console.log("container/fenceOptions cannot be null");
        return null;
    }

    this.lineBuffer = null;	
    this.lineBufferList = [];
	this._layer = undefined;
    this.setDefaultUIProperties();
}

LineBufferElement.prototype.setDefaultUIProperties = function() {

    if(this.lineOptions == undefined) {
        this.lineOptions = {};
        this.lineOptions.strokeColor = 'RED';
        this.lineOptions.strokeOpacity = 0.6;
        this.lineOptions.strokeWeight = 3;
    }
    this.lineOptions.draggable = false;
    this.lineOptions.editable = false;

    if(this.bufferOptions == undefined) {
        this.bufferOptions = {};
        this.bufferOptions.strokeColor = 'GREEN';
        this.bufferOptions.strokeOpacity = 0.6;
        this.bufferOptions.strokeWeight = 1;
    }
    this.bufferOptions.draggable = false;
    this.bufferOptions.editable = false;
}

LineBufferElement.prototype.updateLineBufferOptions = function(lineBufferOptions) {
    this.lineBufferOptions = lineBufferOptions;
}

LineBufferElement.prototype.updateLineOptions = function(lineOptions) {
    this.lineOptions = lineOptions;
    this.lineOptions.draggable = false;
    this.lineOptions.editable = false;
}

LineBufferElement.prototype.updateBufferOptions = function(bufferOptions) {
    this.bufferOptions = bufferOptions;
    this.bufferOptions.draggable = false;
    this.bufferOptions.editable = false;
}

LineBufferElement.prototype.updateLineBufferWidth = function(width) {
    this.bufferWidth = width;
}

/**
 * Get the HTML node associated 
 */
LineBufferElement.prototype.getTargetElement = function() {
    return this.container;
}

/**
 * Handler for Events from Map
 */
LineBufferElement.prototype.mapEventHandler = function(event, palletObject) {

    var implObject = palletObject.getImplObject();
    var latLng = implObject.getLatLngFromEvent(event);

    if(this.lineBuffer == null) {
        this.lineBuffer = {};
        this.lineBuffer.line = implObject.createPolyLine(this.lineOptions, this, palletObject, this.events);
        this.lineBuffer.buffer = implObject.createPolygon(this, palletObject, this.bufferOptions, this.events);
        this.lineBufferList.push(this.lineBuffer);
    }
    implObject.addPointInPolyLine(this.lineBuffer.line, latLng[0], latLng[1]);
    this.refreshCurrentPolygon(implObject);
}

/**
 * Complete event for this factory
 */
LineBufferElement.prototype.mapCompletedEvent = function(event, palletObject) {
    this.lineBuffer = null;
}

LineBufferElement.prototype.removeLineBuffer = function(buffer) {
    var implObject = this._cuecentGisPallet.getImplObject();
    var index = -1;
    var lineBuffer = undefined;
    for(i=0;i<this.lineBufferList.length;i++) {
        if(buffer === this.lineBufferList[i].buffer) {
            lineBuffer = this.lineBufferList[i];
            index = i;
        }
    }

    if(index != -1) {
        implObject.removePolyLine(lineBuffer.line, this);	
        implObject.removePolygon(lineBuffer.buffer, this);
        this.lineBufferList.splice(index,1);
        return true;
    } else {
        if(this.printLogs) {
            console.log("Line Buffer not found");
        }
        return false;
    }
}

LineBufferElement.prototype.exportAsGeoJson = function(width, buffer) {

    var distance = width || this.bufferWidth || 100;
    distance = distance / ((Math.PI/180) * 6378137);

    var lineBuffer = undefined;
    for(i=0;i<this.lineBufferList.length;i++) {
        if(buffer === this.lineBufferList[i].buffer) {
            lineBuffer = this.lineBufferList[i];
            index = i;
        } else if(buffer == this.lineBufferList[i].line) {
            // user may click on line instead of polygon
            console.log("Line was clicked");
            lineBuffer = this.lineBufferList[i];
            index = i;
        }
    }

    if(lineBuffer == undefined) {
        return;
    }
    this.lineBuffer = lineBuffer;
    var points = this._cuecentGisPallet.getImplObject().getLatLngFromPolyline(this.lineBuffer.line);
    var pArr = [];
    for(pIndex=0;pIndex<points.length;pIndex++) {		
        var temp = points[pIndex];		
        pArr.push(new jsts.geom.Coordinate(temp[0], temp[1]));
    }

    var fact = new jsts.geom.GeometryFactory();
    var ls = fact.createLineString(pArr);
    var pol = ls.buffer(distance,4,1);
    var coords = pol.getCoordinates();

    try{
        return JSON.stringify(CueGis.utils.GeoJsonUtils.generateGeoJsonForPolygon(coords));
    } catch(e) {
        throw "Invalid coordinated from line buffer";
    }	
}

LineBufferElement.prototype.refreshCurrentPolygon = function(implObject) {

    var distance = this.bufferWidth || 100;
    distance = distance / ((Math.PI/180) * 6378137);

    var points = implObject.getLatLngFromPolyline(this.lineBuffer.line);
    var pArr = [];
    for(pIndex=0; pIndex<points.length; pIndex++) {		
        pArr.push(new jsts.geom.Coordinate(points[pIndex][0], points[pIndex][1]));
    }

    var fact = new jsts.geom.GeometryFactory();
    var ls = fact.createLineString(pArr);
    var pol = ls.buffer(distance,4,1);
    var coords = pol.getCoordinates();

    var latLngs = []
    for(i=0;i<coords.length;i++) {
        latLngs.push([coords[i].x, coords[i].y]);
    }
    implObject.updatePointsInPolygon(this.lineBuffer.buffer, latLngs);
}

LineBufferElement.prototype.clearAll = function() {

    while (this.lineBufferList.length != 0) {
        var element = this.lineBufferList[0];
        this.removeLineBuffer(element.buffer);
    }
}

LineBufferElement.prototype.getLineGeoJson = function() {	
    var lineGeoJson = this._cuecentGisPallet.getImplObject().getLatLngsFromPolyLine(this.lineBuffer.line);
    return lineGeoJson;
}

LineBufferElement.prototype.getExtent = function(lbExtent) {
	for(var index=0; index<this.lineBufferList.length; index++) {
		var lb = this.lineBufferList[index];
		var geo = lb.buffer.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(lbExtent, extent);
	}
}

LineBufferElement.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
}

LineBufferElement.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.showLayer(this._clusterLayer);
	}	
}

LineBufferElement.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.hideLayer(this._clusterLayer);
	}	
}

LineBufferElement.prototype.setOpacity = function(opacity) {
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.updateOpacity(this._clusterLayer, opacity);
	}	
}

LineBufferElement.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
}
/**
 * Construction function used to create RouteElement
 * @param routeElementOptions is a JSONObject with the following properties  
 * 	 events : {eventName : handlerName} 
 * @returns
 */
function RouteElement(routeElementOptions) {
    this.drawnRoutes = [];
    this.currentRoute = null;
    this.eventHandler = null;
    this.points = [];
	this._layer = undefined;
    for(var key in routeElementOptions) {
        this[key] = routeElementOptions[key];
    }
	this._directionIcon = 'CueGis/icons/arrowD.png';
	this._defaultRouteOption = {
			useRouteFinder : false,
			strokeColor : "#8000FF",
			strokeWidth : 3,
			showDirection : false,
			fitView : true
	};   
}

/**
 * Find the route and return geoJSON of the route
 * @param locations - Array - containing the list of places, First item represent the source, last item represent  destination and intermediate
 * items represents the way points used for determining the route
 * @param callBack - function to be called after finding the route. this function will receive "routeResult" object
 * which is a JSON Object
 * @param palletObject - Cuecent GIS Pallet object
 */
RouteElement.prototype.findRoute = function(config, palletObject) {

    var implObject = palletObject.getImplObject();
	var locations = config.locations || [];
	var callBack = config.callBack || function(){};
	var type = config.type || "findRoute";
	
    if(locations.length<2) {
        throw "Atleast two locations are required";
    }

    var source = locations[0];
    var destination = locations[locations.length-1];
    var wayPoints = [];
    if(locations.length >2) {
        for(var wayPointIndex=1;wayPointIndex<(locations.length-1); wayPointIndex++) {
            wayPoints.push({
                location : locations[wayPointIndex]
            });
        }
    }

    var routeOptions = {
            source : source,
            destination : destination,
            wayPoints : wayPoints,
            getSingleResult : true,
			type : type
    };

    implObject.findRoute(routeOptions, function(routeResult) {
        callBack.call(null, routeResult);
    });
}

/**
 * Draw route for the given GeoJSON data
 * @param routeGeoJson - Geo JSON of route
 * @param routeOptions - JSON Object with properties {
 * 	useRouteFinder : (BOOLEAN) true to enable intelligent route detection. (defaults to true)
 *  callBack : (FUNCTION) to be excuted, after route is drawn
 * 	strokeColor : HTML Color code,
 * 	strokeWidth : Width of route in pixels
 *  showDirection : (BOOLEAN) true to show direction markers 
 *  fitView : (BOOLEAN) true to fit the entire route in map view
 * } 
 * @param palletObject - Cuecent GIS Pallet object
 * @throws "Invalid GeoJSon"
 */
RouteElement.prototype.drawRoute = function(routeGeoJson, routeOptions, palletObject, callBack) {

	this._applyDefaultValues(routeOptions); 
	if(palletObject == undefined) {
        palletObject = this._cuecentGisPallet;
    }
    var implObject = palletObject.getImplObject();
	
    var geoJson, route;
	
    try {
        if(Object.prototype.toString.call(routeGeoJson) == '[object String]') {
            geoJson = JSON.parse(routeGeoJson);
        } else if(Object.prototype.toString.call(routeGeoJson) == '[object Object]') {
            geoJson = routeGeoJson;
        }	
    } catch(e) {
		implObject.logMsg("Invalid GeoJSON", 2);
        throw "Invalid GeoJSon";
    }	
    
    var latLngs = geoJson.coordinates;
    var points = [];	
	/* DEV LOG  implObject.logMsg("Total Points in GeoJSON : "+latLngs.length, 4);  */
    for(var latLngIndex=0; latLngIndex<latLngs.length; latLngIndex++) {
        var latLng = latLngs[latLngIndex];		
        points.push(latLng[1]+" "+latLng[0]);
    }	
    var this_ = this;	
    var originalCoords = latLngs;
    
	if(routeOptions.lineDash == undefined) {
		routeOptions.lineDash = [1, 10];
	}
	
	if(routeOptions.useRouteFinder == false) {      	
		if(routeOptions.showDirection) {
			route  = implObject.createPolyLine(routeOptions,this_,palletObject, this_.events, this_.getStyleFunction(routeOptions));
		} else {
			route  = implObject.createPolyLine(routeOptions,this_,palletObject, this_.events);
		}
     
        route.geoJson = geoJson;
        route.draggable = false;
        var coords = route.geoJson.coordinates;			
        for(var latLngIndex=0; latLngIndex<coords.length; latLngIndex++) {
            var latLng = coords[latLngIndex];		
            implObject.addPointInPolyLine(route, latLng[1], latLng[0]);				
        }
		// Fit route in map view
		if(routeOptions.fitView) {
			this.fitRouteToView(route);
		}
        this_.drawnRoutes.push(route);
        this_.currentRoute = route;
        if(callBack != undefined) {
            callBack.call(null, this_);
        }		
        return;		
    }

    this.findRoute({
		locations : points,
		type : 'formatRoute',
		callBack : function(routeResult) {
			if(routeResult.status == true) {
				/*if(pan == true) {
					implObject.panTo(latLngs[0][1],latLngs[0][0]);
				}*/				
				if(routeOptions.showDirection) {
					route  = implObject.createPolyLine(routeOptions,this_,palletObject, this_.events, this_.getStyleFunction(routeOptions));
				} else {
					route  = implObject.createPolyLine(routeOptions,this_,palletObject, this_.events);
				}
				route.geoJson = routeResult.routes[0].geoJson;
				route.draggable = false;
				var coords = route.geoJson.coordinates;
				
				/* DEV LOG */ implObject.logMsg("Total Points in GeoJSON : "+latLngs.length, 4);
				
				for(var latLngIndex=0; latLngIndex<coords.length; latLngIndex++) {
					var latLng = coords[latLngIndex];		
					implObject.addPointInPolyLine(route, latLng[1], latLng[0]);				
				}
				
				if(routeOptions.fitView) {
					this_.fitRouteToView(route);
				}		
				
				this_.drawnRoutes.push(route);
				this_.currentRoute = route;
				if(callBack != undefined) {
					callBack.call(null, this_);
				}
			}		
		} 
	},palletObject);
};

/**
 * Remove the route
 */
RouteElement.prototype.remove = function(route, palletObject) {

    var implObject = palletObject.getImplObject();
    var index = -1;
    for(var i=0; i<this.drawnRoutes.length; i++) {
        if(route === this.drawnRoutes[i]) {
            index = i;
            break;
        }
    }

    if(index != -1) {
       // this._removeStartEndMarkers(index, implObject);
        implObject.removePolyLine(route, this);
        this.drawnRoutes.splice(route,1);		
        return true;
    } else {
        if(this.printLogs) {
            console.log("Route Element not found");
        }
        return false;
    }
};

RouteElement.prototype.clearAll = function(palletObject) {
    if(palletObject == undefined) {
        palletObject = this._cuecentGisPallet;
    }
    var implObject = palletObject.getImplObject();
    var that = this;
    implObject.clearAllElements(this.drawnRoutes, function(route) {
        //that._removeStartEndMarkers(route, implObject);
    }, this);   
}

RouteElement.prototype.getTargetElement = function() {
    return null;
}

RouteElement.prototype._removeStartEndMarkers = function(route, implObject) {
    if(route.srcMarker) {
        implObject.removeMarker(route.srcMarker);
    }
    if(route.dstMarker) {
        implObject.removeMarker(route.dstMarker);
    }
}

RouteElement.prototype.getStyleFunction = function(routeOptions) {
	var this_ = this;
    return function(feature, resolution) {
        feature = this;
		var geometry = feature.getGeometry();
		var mileStones = this_._getMileStones(geometry);	
		var required = true;
		if(mileStones == 0) {
			required = false;
		}
        var styles = [
                      // linestring
                      new ol.style.Style({
                          stroke: new ol.style.Stroke({
                              color: routeOptions.strokeColor || '#ffcc33',
                              width: routeOptions.strokeWidth || 2,
							  lineDash: routeOptions.lineDash,
                          })
                      })
                      ];	
		var index = 1;	
		
        geometry.forEachSegment(function(start, end) {				
			
			if(index%mileStones == 0 || !required) {				
				var dx = end[0] - start[0];
				var dy = end[1] - start[1];
				var rotation = Math.atan2(dy, dx);				
				styles.push(new ol.style.Style({
					geometry: new ol.geom.Point(end),
					image: new ol.style.Icon({
						src: this_._directionIcon,
						anchor: [0.75, 0.5],
						rotateWithView: false,
						rotation: -rotation
					})
				}));
				index++;
				return;
			}
			index++;
			return false;
        });		
        return styles;
    }
};

RouteElement.prototype.fitRouteToView = function(route) {
    var implObject = this._cuecentGisPallet.getImplObject();
	implObject.fitGeometryInMap(route.getGeometry())
}

RouteElement.prototype._applyDefaultValues = function(routeOptions) {
	if(routeOptions == undefined) {
		routeOptions = this._defaultRouteOption;
		return;
	}	
	if(routeOptions.useRouteFinder == undefined) {
		routeOptions.useRouteFinder = this._defaultRouteOption.useRouteFinder;
	}
	if(routeOptions.strokeColor == undefined) {
		routeOptions.strokeColor = this._defaultRouteOption.strokeColor;
	}
	if(routeOptions.strokeWidth == undefined) {
		routeOptions.strokeWidth = this._defaultRouteOption.strokeWidth;
	}
	if(routeOptions.showDirection == undefined) {
		routeOptions.showDirection = this._defaultRouteOption.showDirection;
	}
	if(routeOptions.fitView == undefined) {
		routeOptions.fitView = this._defaultRouteOption.fitView;
	}
}

RouteElement.prototype._updateDirectionIcon = function(iconPath) {
	this._directionIcon = iconPath;
}

RouteElement.prototype._getMileStones = function(geometry) {	
	var km = Math.floor((geometry.getLength())/1000);
	var points = geometry.getCoordinates().length;         
	var mileStones = points/km;   // mileStones
	if(points<20){
		return 0;
	}
	
	var resolution = this._cuecentGisPallet.map.getView().getResolution();
	var map = this._cuecentGisPallet.map;
	var size = this._cuecentGisPallet.map.getSize();	
	var hbox = (size[0]*resolution)/1000;
	var vbox = (size[1]*resolution)/1000;
	var avgValue = Math.ceil((hbox+vbox)/2);
	var bestViewPoints = avgValue/10;
	
	mileStones = mileStones * bestViewPoints;
	mileStones = Math.floor(mileStones);
	
	return mileStones;
}


RouteElement.prototype.getExtent = function(routeExtent) {
	for(var index=0; index<this.drawnRoutes.length; index++) {
		var route = this.drawnRoutes[index];
		var geo = route.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(routeExtent, extent);
	}
}

/**
 * Creates a new layer for he mapElement. Should be used internally by the framework only
 */
RouteElement.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
}

/**
 * Shows the layer used for this mapElement.
 */
RouteElement.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.showLayer(this._clusterLayer);
	}	
}


/**
 * Hides the layer used for this mapElement
 */
RouteElement.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.hideLayer(this._clusterLayer);
	}	
}

/**
 * Sets the opacity of the layer used for this mapElement
 * opacity - NUMBER from 0-1
 *  Eg : 0.5
 */
RouteElement.prototype.setOpacity = function(opacity) {	
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.updateOpacity(this._clusterLayer, opacity);
	}	
}

/**
 * Returns the opacity of the layer used for this mapElement
 */
RouteElement.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
}
/**
 * @class
 * @author MS111209
 * @summary RoutePlayBack Constructor
 * @classdesc RoutePlayBack is used to create a Route PlayBack functionality for a route. 
 * @param config {JSONObject} - Configuration properties
 * @param config.routeGeoJson {JSONObject} - GeoJSON of Route.  
 * @param config.routeElement {Object} - Either routeGeoJson or routeElement is required.
 * @param config.duration {NUMBER} - Minimun duration for play back in milliseconds, defaults to 10 seconds.
 * @param config.icon {STRING} - Path of image to be used in play back.
 * @param config.title {STRING} - Tool tip displayed over the playback icon.
 * @param config.sliderContainer {HTMLElement} - which will holds the slider associated with the route play back.
 * @param config.palletObj {CuecentGISPallet} - CuecentGISPallet object
 * @param config.markerEvents {JSONObject} - JsonObject with key as event name and handler function as value.
 *  	Each handler function will receive the following arguments " event, markerObj, nullObj, gisPallet, windowObj , x, y "
 * @param config.playBackHandler {JSONObject} - playBack state handler object.
 * @param config.playBackHandler.play {Function} - Function to be invoked when "play" state is reached
 * @param config.playBackHandler.pause {Function} - Function to be invoked when "pause" state is reached 
 * @param config.playBackHandler.stop {Function} - Function to be invoked when "stop" state is reached
 * @param config.doEveryFrame {Function} - Function to be invoked during every frame of callBack. This function will be 
 * 										   called with  position object with lat and lng properties. Inside the function "this" refers to 
 * 										   RoutePlayBack instance.
 *  note : routeGeoJson or routeElement is required to draw route.	

 */
function RoutePlayBack(config) {
	this.routeGeoJson = undefined;
    this.duration = 10000;
    this.icon = undefined;
    this.title  = undefined;
    this.sliderContainer = undefined;
    this.palletObj = undefined;
    for(var prop in config) {
        if(config.hasOwnProperty(prop)) {
            this[prop] = config[prop];
        }	
    }

    this._state = undefined;
    this._timerId = undefined;
    this._marker = undefined;
    this._index = 1;
    this._points = undefined;
    this._timeForEachFrame = undefined;
    this._slider = undefined;
    this._playBackMarkers = [];
    this.implObject = this.palletObj.getImplObject();
	this.poiEle = new PoiElement({	
	});
	this.palletObj.addElement(this.poiEle);
    if(this.routeGeoJson === undefined) {
        if(this.routeElement && this.routeElement.currentRoute.geoJson) {
            this.routeGeoJson = this.routeElement.currentRoute.geoJson;
        } else {
            throw "Route Data is not available";            
        }		
    }
		
	this.initDuration();
	
    if(this.sliderContainer !== undefined) {
        this._slider = CueGis.utils.DOM.createElement({
            element : 'input',
            attr : {
                type : 'range',
                name : 'playbackRange',
                min : 1,
                max : (this.routeGeoJson.coordinates.length),
                value : 1,
                step : 1
            }
        }, this.sliderContainer, true);
        var that = this;
        CueGis.utils.DOM.addEvent(this._slider, 'mouseup', function() {	
            if(that._state === undefined || that._state == 'STOP') {
                return;
            }
            that._index = this.value;
            if(that._state === 'PLAY') {
                that.play(that.palletObj);
            }			
        });
        CueGis.utils.DOM.addEvent(this._slider, 'mousedown', function() {	
            if(that._state === undefined || that._state === 'STOP') {
                return;
            }		
            //that.pause();
        });	
        CueGis.utils.DOM.addEvent(this._slider, 'input', function() {			
            if(that._state === undefined || that._state === 'STOP') {
                return;
            }
            that._index = this.value;
            that._stepOver(this.value);
        });
    }
}


/**
 *  
 * @private  
 */
RoutePlayBack.prototype._action = function(scope, implObject) {
    return function() {	
        if(scope._points.length<scope._index ||  scope._points[scope._index] === undefined) {
            scope.stop();
        } else {
            scope._stepInto();		
        }		
    };
};

/**
 * 
 * @private  
 */
RoutePlayBack.prototype._stepInto = function() {
		
	var pos = {
        lat : this._points[this._index][1],
        lng : this._points[this._index][0],
		rotate : true
    };
    this.implObject.updateMarker(this._marker, pos);
	
	if(this.doEveryFrame !== undefined) {
		this.doEveryFrame.call(this, pos);
	}
	
    var position = this.implObject.getMarkerPosition(this._marker);
    var isInside = this.implObject.isPointInBound(this.palletObj.map, position);

    if(!isInside) {	    
        this.implObject.panTo(position.lat, position.lng);
    }
    if(this._slider) {
        this._slider.value = this._index;
    }    
    this._index++;
};

/**
 * 
 * @private  
 */
RoutePlayBack.prototype._stepOver = function(position) {

    if(this._points.length <= position ||  this._points[position] === undefined) {
        //this.stop();
    } else {
        this._index = position;	
        this.implObject.updateMarker(this._marker, {
            lat : this._points[this._index][1],
            lng : this._points[this._index][0]
        });      

        position = this.implObject.getMarkerPosition(this._marker);
        var isInside = this.implObject.isPointInBound(this.palletObj.map, position);	
        if(!isInside) {	    
            this.implObject.panTo(position.lat, position.lng);
        }
        if(this._slider) {
            this._slider.value = this._index;
        }        
        this._index++;
    }	
};

/**
 * Clear the current playBackInstance. 
 * @private  
 */
RoutePlayBack.prototype._selfDestruct  =function() {
    if(this._timerId !== undefined) {
        clearInterval(this._timerId);
    }
    this._state = undefined;
    this._timerId = undefined;
    this._marker = undefined;
    this._index = 1;
    this._points = undefined;
    this._timeForEachFrame = undefined;
    this.routeGeoJson = 0;
    this.duration = 10000;
    this.icon = undefined;
    this.title  = undefined;	
};

/**
 * Returns html elememt associated with this element. 
 * @private 
 * @return target {HTMLElement}
 */
RoutePlayBack.prototype.getTargetElement = function() {
    return null;
};

/**
 * Returns the extent based on the geomentries this element contains
 * @private
 * @param pbMarkerExtent - Object where the extent based on this elements geomentries will append to
 */
RoutePlayBack.prototype.getExtent = function(pbMarkerExtent) {
	for(var index=0; index<this._playBackMarkers.length; index++) {
		var pbMarker = this._playBackMarkers[index];
		var geo = pbMarker.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(pbMarkerExtent, extent);
	}
};


RoutePlayBack.prototype.initDuration = function() {
	this.duration = Number(this.duration);
	// if non integer value is used in duration, then default value will be used
	this.duration = isNaN(this.duration) ? 10000 : this.duration;
};

// End of private methods


/**
 * Starts the Route Play Back from start position
 * @param {CuecentGISPallet} - CuecentGISPallet instance
 */
RoutePlayBack.prototype.play = function(palletObject) {	

    if(this._state === "PLAY") {
        return;
    }	

    if(this.routeElement) {
        this.routeGeoJson = this.routeElement.currentRoute.geoJson;
    } 

    var implObject = palletObject.getImplObject();
    this.implObject = implObject;
    this._points = this.routeGeoJson.coordinates;

    if(this._state === "PAUSE") {
        this._timerId = setInterval(this._action(this, implObject), this._timeForEachFrame);
        this._state="PLAY";
		if(this.playBackHandler && this.playBackHandler.play) {
			this.playBackHandler.play.call(null);
		}
        return;
    }

    if(this._marker === undefined) {
        this._marker = implObject.createMarker(this.poiEle, palletObject, {
            icon : this.icon,
            title : this.title,
            draggable : false
        },this._points[0][1], this._points[0][0], this.markerEvents);
		
		this.poiEle.poiList.push(this._marker);
		
        this._marker.routePlayBackObj = this;
        this._playBackMarkers.push(this._marker);
		if(this.animation) {
			implObject.focus(this._marker, {} , {
				animation : true,
				animationClass : this.animationClass
			});
		}
		
    } else {
        implObject.updateMarker(this._marker, {
            lat : this._points[0][1],
            lng : this._points[0][0]
        });
    }

    if(this._points.length>0) {
        this._timeForEachFrame = this.duration/this._points.length;	
		console.log(this._timeForEachFrame);
        this._timerId = setInterval(this._action(this, implObject), this._timeForEachFrame);
        this._state="PLAY";
    }
	
	if(this.playBackHandler && this.playBackHandler.play) {
		this.playBackHandler.play.call(null);
	}
};

/**
 * Pause the Route Play Back 
 */
RoutePlayBack.prototype.pause = function() {
    this._state="PAUSE";
    clearInterval(this._timerId);
	if(this.playBackHandler && this.playBackHandler.pause) {
		this.playBackHandler.pause.call(null);
	}
};

/**
 * Resume the Route Play Back 
 * @param {CuecentGISPallet} - cuecentGisPallet instance
 */
RoutePlayBack.prototype.resume = function(palletObject) {	
    this.play(palletObject);
	if(this.playBackHandler && this.playBackHandler.resume) {
		this.playBackHandler.resume.call(null);
	}
};

/**
 * Stops the Route Play Back 
 */
RoutePlayBack.prototype.stop = function() {
	
	if(this._state === "STOP") {
        return;
    }
	
    this._state="STOP";
	if(this.playBackHandler && this.playBackHandler.stop) {
		this.playBackHandler.stop.call(null);
	}
    this._index = 1;
    clearInterval(this._timerId);
};

/**
 * Remove the Route Play Back
 */
RoutePlayBack.prototype.clear = function() {	
    var index = this._playBackMarkers.indexOf(this._marker);
    if(index != -1) {
        this._playBackMarkers.splice(index,1);
		this.poiEle.removePOI(this._marker);        
        this._selfDestruct();
    }    
};

/**
 * Returns the current state of Play Back. 
 * <br/> Possible values are PLAY, PAUSE, STOP
 * @returns State{String} - PLAY || PAUSE || STOP
 */ 
RoutePlayBack.prototype.getState = function() {
    if(this._state === undefined) {
        return "STOP";
    }
    return this._state;
};

/**
 * Clear all available play backs
 */
RoutePlayBack.prototype.clearAll = function() {
	this.poiEle.clearAll(this.palletObj);
	return;
};

/**
 * Update the routeElement used in this playBack
 * @param routeElement {RouteElement}  -routeElement instance
 */
RoutePlayBack.prototype.updateRouteElement = function(routeElement) {
    if(routeElement) {
        this.routeGeoJson = routeElement.currentRoute.geoJson;
    } 
};

/**
 * Update the duration of playBack
 * @param duration {Number}  - duration in milliseconds
 */
RoutePlayBack.prototype.updateDuration = function(duration) {
	this.duration = duration;
	this.initDuration();
};
/**
 * This class is implemented to find the distance between two markers.
 * @vm111445
 */
function DistanceElement(distanceElementOptions) {

	this.container = null;
	this.distanceOptions = null;
	this.distMarkerOptions = null;
	this.currentDistance = null;
	this.list = [];
	this.metricConfig = null;
	this.queryOption = undefined;
	this._layer = undefined;
		
	if(distanceElementOptions == null) {
		console.log("distanceElementOptions cannot be null");
		return null;
	}

	for(var key in distanceElementOptions) {
		this[key] = distanceElementOptions[key];
	}

	this.printLogs = (this.printLogs==null)?false:true;

	if(this.metricConfig == undefined) {
		this.metricConfig = {
			type : 'geodisc',
			unit : 1
		};
	}
		
	if(this.container == null && distanceElementOptions == null) {
		console.log("container/distanceElementOptions cannot be null");
		return null;
	}
}

/**
 * Get the HTML node associated 
 */
DistanceElement.prototype.getTargetElement = function() {
	return this.container;
}

/**
 * Handler for Events from Map
 */
DistanceElement.prototype.mapEventHandler = function(event, palletObject) {
	//
}

DistanceElement.prototype.eventHandler = function(evt, elementObject) {
   var implObject = elementObject._cuecentGisPallet.getImplObject();
	// implObject.createDistanceElement(this);   
   implObject.enableDrawing(this, implObject, this._cuecentGisPallet);
   implObject.isDrawMode = true;	
   
}

/**
 * Complete event for this factory
 */
DistanceElement.prototype.mapCompletedEvent = function(event, palletObject) {	
	this.currentDistance = null;
}


/**
* Return the diatance of DistanceElement
*/
DistanceElement.prototype.getDistance = function(marker, palletObject, metricConfig) {
	if(metricConfig == undefined) {
		metricConfig = this.metricConfig;
	}
	var implObject = palletObject.getImplObject();
	return implObject.getLineLength(marker, metricConfig);
}



DistanceElement.prototype.remove = function(item) {
	var implObject = this._cuecentGisPallet.getImplObject(); 
	implObject.removeDistanceElement(item, this);  
}

DistanceElement.prototype.clearAll = function(cuecentGISPallet) { 
    var implObject = cuecentGISPallet.getImplObject();  
	if(this.list){
		for(var i=0;i<this.list.length; i++) {
			this.remove(this.list[i]);
		}
	}    
}
/**
* metricConfig is a JSON Object with the properties
*	unit : 1-meteres 2-feet 3-kilometers 4-miles 
/
*/
DistanceElement.prototype.updateMetricConfig = function(metricConfig) {
	this.metricConfig = metricConfig;
}

DistanceElement.prototype.updateQueryOptions = function(option) {
    this.queryOption = option;
}

DistanceElement.prototype.getExtent = function(distEleExtent) {
	for(var index=0; index<this.list.length; index++) {
		var distEle = this.list[index];
		var geo = distEle.getGeometry();
		var extent = geo.getExtent();		
		ol.extent.extend(distEleExtent, extent);
	}
}

DistanceElement.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
}

DistanceElement.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.showLayer(this._clusterLayer);
	}
	var features = this.list  ;
	for(var index=0; index<features.length; index++) {
		var feature = features[index];
		feature.measureToolTip.toolTipDiv.style.display = "block";
		if(feature.toolTips != undefined) {
			for(var f=0;f<feature.toolTips.length;f++) {
				feature.toolTips[f].toolTipDiv.style.display = "block";
			}
		}
	}
}

DistanceElement.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.hideLayer(this._clusterLayer);
	}
	
	var features = this.list  ;
	for(var index=0; index<features.length; index++) {
		var feature = features[index];
		feature.measureToolTip.toolTipDiv.style.display = "none";
		if(feature.toolTips != undefined) {
			for(var f=0;f<feature.toolTips.length;f++) {
				feature.toolTips[f].toolTipDiv.style.display = "none";
			}
		}
	}	
	
}

DistanceElement.prototype.setOpacity = function(opacity) {
	
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	if(this.isClusteringEnabled) {
		this._cuecentGisPallet.implObject.updateOpacity(this._clusterLayer, opacity);
	}
	
	var features = this.list  ;
	for(var index=0; index<features.length; index++) {
		var feature = features[index];
		feature.measureToolTip.toolTipDiv.style.opacity = opacity;
		if(feature.toolTips != undefined) {
			for(var f=0;f<feature.toolTips.length;f++) {
				feature.toolTips[f].toolTipDiv.style.opacity = opacity;
			}
		}
	}
}

DistanceElement.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
}
function MeasureTool(config, cuecentGisPallet) {

    this.container = null;
    this.lineList = [];
    this.polygonList = [];
    this.circleList = [];

    this._defLineConfig = {
            style : '-',
            strokeColor : '#CC0033',
            strokeWidth : '',
            metricUnit : 1
    };
    this._defPolygonConfig = {
            style : '-',
            strokeColor : '',
            strokeWidth : '',
            fillColor : '',
            fillOpacity : '',
            metricUnit : 1
    };
    this._defCircleConfig = {
            style : '-',
            strokeColor : '',
            strokeWidth : '',
            fillColor : '',
            fillOpacity : '',
            metricUnit : 1
    };
    this._defMetricConfig = {
            type : 'geodisc',
            unit : 1
    };	

    for(var key in config) {
        this[key] = config[key];
    }
    this.printLogs = (this.printLogs==null)?false:true;

    if(this.toolType == undefined) {
        this.toolType = "line";
    }
	var this_ = this;
	
    this._distanceElement = new DistanceElement({
        container : undefined,
        distanceOptions : {
            strokeColor : config.lineConfig.strokeColor || this._defLineConfig.strokeColor,
            strokeOpacity : 0.6,			
            draggable : false,
            editable : false
        },
        distMarkerOptions : {
            draggable : false,
            clickable : true
        },
        metricConfig : {
            unit : config.lineConfig.unit,
            type : 'geodisc'
        },
		toolTipCls : config.lineConfig.toolTipCls,
		labelCls : config.lineConfig.labelCls,
        events : undefined,
		queryOption : {
            callBack : function(elementObject, palletObject, implObject, distanceEle) {
				var distance = elementObject.getDistance(distanceEle, palletObject, {
					unit : this_.getUnit(),
					type : "geodisc"
				});			
				this_.callBack.call(null, {
					unit : this_.getUnit(),
					type : this_.toolType,
					measurement : distance
				});               
			}
		}
    });	
	cuecentGisPallet.addElement(this._distanceElement, true);
	
    this._polygonElement = new FencingElement({
        container : undefined,
        fenceOptions :{
            strokeColor : config.polygonConfig.strokeColor || this._defPolygonConfig.strokeColor,
            strokeOpacity : config.polygonConfig.strokeOpacity || this._defPolygonConfig.strokeOpacity,
            fillColor : config.polygonConfig.fillColor || this._defPolygonConfig.fillColor,
            fillOpacity : config.polygonConfig.fillOpacity || this._defPolygonConfig.fillOpacity,
            draggable : false,
            editable : false
        },
		toolTipCls : config.polygonConfig.toolTipCls,
		labelCls : config.polygonConfig.labelCls,
        metricConfig : {
            unit : config.polygonConfig.unit || 1,
            type : config.polygonConfig.type || "geodisc"
        },
        events : undefined,
        isClusteringEnabled : false,
		queryOption : {
            callBack : function(elementObject, palletObject, implObject,rectangle) {
				this_.callBack.call(null, {
					unit : this_.getUnit(),
					type : this_.toolType,
					measurement : elementObject.getArea({
						unit : this_.getUnit(),
						calcType : 2
					})
				});               
			}
		}
    });
	cuecentGisPallet.addElement(this._polygonElement, true);
	
    this._circleElement = new FencingElement({
        container : undefined,
        fenceOptions :{
            strokeColor : config.circleConfig.strokeColor || this._defCircleConfig.strokeColor,
            strokeOpacity : config.circleConfig.strokeOpacity || this._defCircleConfig.strokeOpacity,
            fillColor : config.circleConfig.fillColor || this._defCircleConfig.fillColor,
            fillOpacity : config.circleConfig.fillOpacity || this._defCircleConfig.fillOpacity,
            draggable : false,
            editable : false
        },
        metricConfig : {
            unit : config.circleConfig.unit || 1,
            type : config.circleConfig.type || "geodisc"
        },
		toolTipCls : config.circleConfig.toolTipCls,
		labelCls : config.circleConfig.labelCls,
        events : undefined,
        fenceType : 'CIRCLE',
        isClusteringEnabled : false,
		queryOption : {
            callBack : function(elementObject, palletObject, implObject,circle) {
				var rad = elementObject.getRadius(circle, palletObject);
				rad = implObject.meterToXConverter(this_.getUnit(), rad);	
				this_.callBack.call(null, {
					unit : this_.getUnit(),
					type : this_.toolType,
					measurement : rad
				});               
			}
		}
    });	
	cuecentGisPallet.addElement(this._circleElement, true);
	
    this.currentTool = this._distanceElement;
}

/**
 * Get the HTML node associated 
 */
MeasureTool.prototype.getTargetElement = function() {
    return this.container;
}

/**
 * Handler for Events from Map
 */
MeasureTool.prototype.mapEventHandler = function(event, palletObject) {	

}

MeasureTool.prototype.eventHandler = function(evt, elementObject) {

}

/**
 * Complete event for this factory
 */
MeasureTool.prototype.mapCompletedEvent = function(event, palletObject) {	
    this.currentTool = null;
}


MeasureTool.prototype.clearAll = function(cuecentGISPallet) { 
    this.clearLines();
    this.clearPolygons();
    this.clearCircles();
}

/**
 * metricConfig is a JSON Object with the properties
 *	unit : 1-meteres 2-feet 3-kilometers 4-miles 
/
 */
MeasureTool.prototype.updateMetricConfig = function(metricConfig) {
    this._defMetricConfig = metricConfig;
    this._polygonElement.updateMetricConfig(metricConfig);
    this._distanceElement.updateMetricConfig(metricConfig);
    this._circleElement.updateMetricConfig(metricConfig);
}

//tool - line or polygon or circle
MeasureTool.prototype.updateTool = function(tool) {
    this.toolType = tool;
    var cueGisPallet = this._cuecentGisPallet;
    if(this.toolType == "polygon") {
        this._polygonElement._cuecentGisPallet = cueGisPallet;
        cueGisPallet.updateCurrentElement(this._polygonElement);	
        this.currentTool = this._polygonElement;		
    } else if(this.toolType == "circle") {
        this._circleElement._cuecentGisPallet = cueGisPallet;
        cueGisPallet.updateCurrentElement(this._circleElement);
        this.currentTool = this._circleElement;		
    } else {
        this._distanceElement._cuecentGisPallet = cueGisPallet;
        cueGisPallet.updateCurrentElement(this._distanceElement);
        this.currentTool = this._distanceElement;
    }	
}

MeasureTool.prototype.clearLines = function()  {
    this._distanceElement.clearAll(this._cuecentGisPallet);
}
MeasureTool.prototype.clearPolygons = function()  {
    this._polygonElement.clearAll(this._cuecentGisPallet);
}
MeasureTool.prototype.clearCircles = function()  {
    this._circleElement.clearAll(this._cuecentGisPallet);
}
MeasureTool.prototype.getUnit = function() {
    return this._defMetricConfig.unit;
}

MeasureTool.prototype.getExtent = function(measureToolExtent) {	
	this._distanceElement.getExtent(measureToolExtent);
	this._polygonElement.getExtent(measureToolExtent);
	this._circleElement.getExtent(measureToolExtent);
}

//tool - line or polygon or circle
MeasureTool.prototype.showLayer = function(type) {	
	if(type == "line") {
		this._distanceElement.showLayer();
	} else if(type == "polygon") {
		this._polygonElement.showLayer();
	} else if(type == "circle") {
		this._circleElement.showLayer();
	} else {
		this._distanceElement.showLayer();
		this._polygonElement.showLayer();
		this._circleElement.showLayer();	
	}	
}

MeasureTool.prototype.hideLayer = function(type) {	
	if(type == "line") {
		this._distanceElement.hideLayer();
	} else if(type == "polygon") {
		this._polygonElement.hideLayer();
	} else if(type == "circle") {
		this._circleElement.hideLayer();
	} else {
		this._distanceElement.hideLayer();
		this._polygonElement.hideLayer();
		this._circleElement.hideLayer();	
	}	
}

MeasureTool.prototype.setOpacity = function(type, opacity) {	
	if(type == "line") {
		this._distanceElement.setOpacity(opacity);		
	} else if(type == "polygon") {
		this._polygonElement.setOpacity(opacity);		
	} else if(type == "circle") {
		this._circleElement.setOpacity(opacity);		
	} else {
		this._distanceElement.setOpacity(opacity);
		this._polygonElement.setOpacity(opacity);
		this._circleElement.setOpacity(opacity);
	}
}

MeasureTool.prototype.getOpacity = function(type) {
	if(type == "line") {
		return this._cuecentGisPallet.implObject.getOpacity(this._distanceElement._layer);
	} else if(type == "polygon") {
		return this._cuecentGisPallet.implObject.getOpacity(this._polygonElement._layer);
	} else if(type == "circle") {
		return this._cuecentGisPallet.implObject.getOpacity(this._circleElement._layer);
	} else {
		return this._cuecentGisPallet.implObject.getOpacity(this._distanceElement._layer);
	}	
}
function DrawTool(config) {

   this.container = null;
   this._layer = undefined;
   this.textLabels = [];
   this._defLineConfig = {
            style : '-',
            strokeColor : 'BLACK',
         	draggable : false
    };
    this._defPolygonConfig = {
            strokeColor : 'BLACK',
           	draggable : false,
			fillOpacity : 0
    };
    this._defCircleConfig = {
            style : '-',
            strokeColor : 'BLACK',
      		draggable : false,
			fillOpacity : 0
    };
	
	this._defRectConfig = {
            style : '-',
            strokeColor : 'BLACK',
        	draggable : false,
			fillOpacity : 0
    };
    this._defPointConfig = {
            style : '-',
            strokeColor : 'BLACK',
			fillColor : 'BLACK',
         	draggable : false
    };
    for(var key in config) {
        this[key] = config[key];
    }
    this.printLogs = (this.printLogs==null)?false:true;

    if(this.toolType == undefined) {
        this.toolType = "line";
    }
	this_ = this;
}

/**
 * Get the HTML node associated 
 */
DrawTool.prototype.getTargetElement = function() {
    return this.container;
}

/**
 * Handler for Events from Map
 */
DrawTool.prototype.mapEventHandler = function(event, palletObject) {	

}

DrawTool.prototype.eventHandler = function(evt, elementObject) {

}

/**
 * Complete event for this factory
 */
DrawTool.prototype.mapCompletedEvent = function(event, palletObject) {	
    this.currentTool = null;
}


DrawTool.prototype.clearAll = function() { 
   var implObject = this._cuecentGisPallet.getImplObject();
   implObject.clearDrawElement(this);
   for(var i=0;i<this.textLabels.length;i++) {
		implObject.removeText(this.textLabels[i]);	
   }
}

DrawTool.prototype.updateTool = function(tool) {
    this.toolType = tool;
	var drawElement = {};
	var this_ = this;
    var cueGisPallet = this._cuecentGisPallet;
	var implObject = this._cuecentGisPallet.getImplObject();
    if(this.toolType == "POLYGON") {
    	drawElement.fenceOptions = this._defPolygonConfig;
		drawElement.fenceType = "POLYGON";
		implObject.DrawTools(drawElement, implObject, cueGisPallet, this);
     } else if(this.toolType == "CIRCLE") {
        drawElement.fenceOptions = this._defCircleConfig;
		drawElement.fenceType = "CIRCLE";
		implObject.DrawTools(drawElement, implObject, cueGisPallet, this);        	
    } else if(this.toolType == "RECTANGLE"){
        drawElement.fenceOptions = this._defRectConfig;
		drawElement.fenceType = "RECTANGLE";
		implObject.DrawTools(drawElement, implObject, cueGisPallet, this);
    } else if(this.toolType == "LINE") {
        drawElement.fenceOptions = this._defLineConfig;
		drawElement.fenceType = "LINE";
		implObject.DrawTools(drawElement, implObject, cueGisPallet, this);
    } else if(this.toolType == "POINT") {
        drawElement.fenceOptions = this._defPointConfig;
		drawElement.fenceType = "POINT";
		implObject.DrawTools(drawElement, implObject, cueGisPallet, this);
    } else if(this.toolType == 'TEXT') {
		drawElement.fenceType = 'TEXT';
		implObject.stopDrawing();
		implObject.isDrawMode = true;
		implObject._currentDraw = {
			type : 'DrawText',
			drawTool : this
		};
		if(cueGisPallet.drawTextHandler == undefined) {
			cueGisPallet.drawTextHandler = this.drawTextHandler || function(pixel) {
				if(this_._txtInputWnd != undefined) {
					this_._txtInputWnd.style.display = "block";
					this_._txtInputWnd.style.left = (pixel[0]-3)+"px";
					this_._txtInputWnd.style.top = (pixel[1]-17)+"px";
					this_._txtInput.focus();
					return;
				}				
				this_._txtInputWnd = document.createElement('DIV');
				this_._txtInputWnd.setAttribute('id', 'drwTxtWnd');
				this_._txtInputWnd.setAttribute('class', 'drawToolWindow');				
				
				this_._txtInputWnd.style.left = (pixel[0]-3)+"px";
				this_._txtInputWnd.style.top = (pixel[1]-17)+"px";
				
				
				this_._txtInput = document.createElement('input');
				this_._txtInput.setAttribute('id', 'drwTxt');
				this_._txtInput.setAttribute('class', 'drawToolTxtBox');		
				this_._txtInput.setAttribute('type', 'text');	
				this_._txtInput.setAttribute('autofocus', 'autofocus');	
				
				this_._txtInput.addEventListener('blur', function(evtData) {				
					this_._setDrawText(this_._txtInput.value);
				});
				this_._txtInput.addEventListener('keypress', function(evtData) {
				  if(evtData.keyCode == 13) {					
					this_._setDrawText(this_._txtInput.value);
				  }
				});				
				
				this_._txtInputWnd.appendChild(this_._txtInput);
				document.body.appendChild(this_._txtInputWnd);
			};			
		}
		cueGisPallet.isDrawTextMode = true;
	}
}

DrawTool.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
}

DrawTool.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	for(var i=0;i<this.textLabels.length;i++) {
		var txtLabel = this.textLabels[i];
		txtLabel.toolTipDiv.style.display = "block";
	}
}

DrawTool.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	for(var i=0;i<this.textLabels.length;i++) {
		var txtLabel = this.textLabels[i];
		txtLabel.toolTipDiv.style.display = "none";
	}
}

DrawTool.prototype.setOpacity = function(opacity) {	
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	for(var i=0;i<this.textLabels.length;i++) {
		var txtLabel = this.textLabels[i];
		txtLabel.toolTipDiv.style.opacity = opacity;
	}
}

DrawTool.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
}

/*
* Set the given text (can be a html fragment) in the current position
*/
DrawTool.prototype.setText = function(data) {
	var txt = this._cuecentGisPallet.implObject.saveText(data, this._cuecentGisPallet._drawTextPosition);
	this._cuecentGisPallet.implObject.adjustText(txt);
	this.textLabels.push(txt);
	if(this.callBack) {
		this.callBack.call(this);
	}
}

/*
* Clears the AddText window and add the text over map.
*/
DrawTool.prototype._setDrawText = function(data) {
	this._txtInputWnd.style.display = "none";
	this._txtInput.value='';	
	this.setText(data);	
}

/*
* Hides the Add text window from map.
*/
DrawTool.prototype.removeTextWnd = function() {
	if(this._cuecentGisPallet.drawTextHandler == undefined) { // if current drawText mode is not userdefined
		this._txtInputWnd.style.display = "none";
		this._txtInput.value='';		
	}
	this._cuecentGisPallet.isDrawTextMode = false;
}
if(!CueGis){
	var CueGis = {};
}

// Starting of UI Config Object
// Add the events attached to the element drawn via CuecentGISPallet

CueGis.uiConfig = {
	"title" : "CueGis Menus",
	"items" : [{
		"name": "Tools",
		"icon": "",
		"id": "CueGis_Pallete_Tools",
		"description": "",
		"toolTip": "Clear Selection",
		"leaf": false,
		"childrens": [{
			"name": "Toogle Hand",
			"icon": "CueGis/icons/clear.png",
			"id": "CueGis_Pallete_Tools_Clear",
			"description": "",
			"toolTip": "Clear selection",
			"leaf": true,
			"callBack" : "CueGis.Pallete.impl.clearSelection"
		},{
			"name" : "Clear All",
			"icon" : "CueGis/icons/clearAll.png",
			"id" : "CueGis_Pallete_Tools_ClearAll",
			"description" : "",
			"toolTip" : "Clear All elements in Map",
			"leaf" : true,
			"callBack" : "CueGis.Pallete.impl.clearAll"			
		},{
			"name" : "Zoom",
			"icon" : "CueGis/icons/zoom.png",
			"id" : "CueGis_Pallete_Zoom_Select",
			"description" : "",
			"toolTip" : "Select a rectangular area and zoom",
			"leaf" : true,
			"callBack" : "CueGis.Pallete.impl.zoom"
		}]
	
	}, {
		"name": "Map",
		"icon": "",
		"id": "CueGis_Pallete_MapType",
		"description": "",
		"toolTip": "Change MapType",
		"leaf": false,
		"childrens": [{
			"name": "Road",
			"icon": "CueGis/icons/road.png",
			"id": "CueGis_Pallete_MapType_ROADMAP",
			"description": "",
			"toolTip": "Switch to RoadMap",
			"leaf": true,
			"callBack" : "CueGis.Pallete.impl.changeMapType"
		},
		{
			"name": "Satellite",
			"icon": "CueGis/icons/satellite.png",
			"id": "CueGis_Pallete_MapType_SATELLITE",
			"description": "",
			"toolTip": "Switch to Satellite Map",
			"leaf": true,
			"callBack" : "CueGis.Pallete.impl.changeMapType"
		},
		{
			"name": "Terrain",
			"icon": "CueGis/icons/terrain.png",
			"id": "CueGis_Pallete_MapType_TERRAIN",
			"description": "",
			"toolTip": "Switch to Terrain Map",
			"leaf": true,
			"callBack" : "CueGis.Pallete.impl.changeMapType"
		},
		{
			"name": "Hybrid",
			"icon": "CueGis/icons/hybrid.png",
			"id": "CueGis_Pallete_MapType_HYBRID",
			"description": "",
			"toolTip": "Switch to Hybrid Map",
			"leaf": true,
			"callBack" : "CueGis.Pallete.impl.changeMapType"
		}]
	}, {
		"name": "GEO",
		"icon": "",
		"id": "CueGis_Pallete_Geo",
		"description": "",
		"toolTip": "Geo",
		"leaf": false,
		"childrens": [{
			"name" : "LatLng",
			"icon" : "CueGis/icons/geoLatLng.png",
			"id" : "CueGis_Pallete_Geo_getLatLng",
			"description" : "",
			"toolTip" : "Add a POI in the location",
			"leaf" : true,
			"callBack" : "getLatLng"			
		}, {
			"name" : "Address",
			"icon" : "CueGis/icons/geoAddrs.png",
			"id" : "CueGis_Pallete_Geo_Address",
			"description" : "",
			"toolTip" : "Add a POI in the location",
			"leaf" : true,
			"callBack" : "getAddress"			
		}]
	
	}, {
		"name" : "Fence",
		"icon" : "",
		"id" : "CueGis_Pallete_Fence",
		"description" : "",
		"toolTip" : "Create Fence",
		"fenceEvents" : {
			"rightclick" : "saveFence",
			"click" : function(){
				//console.log("CLICK");
				//console.log(arguments);
			},
			"dblclick" : function(){
				//console.log("DBL CLICK");
				//console.log(arguments);
			},
			"mouseover" : function(){
				//console.log("MOUSE OVER");
				//console.log(arguments);
			},
			"mouseout" : function(){
				//console.log("MOUSE OUT");
				//console.log(arguments);
			}
		}, 
		"childrens" : [{
			"name" : "Polygon",
			"icon" : "CueGis/icons/polygon.png",
			"id" : "CueGis_Pallete_Fence_Polygon",
			"description" : "",
			"toolTip" : "Create Polygon Fence",
			"leaf" : true,
			"callBack" : "CueGis.Pallete.impl.addFence"
		}, {
			"name" : "Circle",
			"icon" : "CueGis/icons/circle.png",
			"id" : "CueGis_Pallete_Fence_Circle",
			"description" : "",
			"toolTip" : "Create Circle Fence",
			"leaf" : true,
			"callBack" : "CueGis.Pallete.impl.addFence"
		}, {
			"name" : "Rectangle",
			"icon" : "CueGis/icons/rectangle.png",
			"id" : "CueGis_Pallete_Fence_Rectangle",
			"description" : "",
			"toolTip" : "Create Fence",
			"leaf" : true,
			"callBack" : "CueGis.Pallete.impl.addFence"
		}]	
	}, {
		"name" : "POI",
		"icon" : "",
		"id" : "CueGis_Pallete_POI",
		"description" : "",
		"toolTip" : "Create POI",
		"leaf" : false,
		"poiEvents" : {
			"rightclick" : "savePOI",
			"click" : function(){
				//console.log("CLICK");
				//console.log(arguments);
			},
			"dblclick" : function(){
				//console.log("DBL CLICK");
				//console.log(arguments);
			},
			"mouseover" : function(evt, marker, poiEle, gisPallet){
				//console.log("MOUSE OVER");
				//console.log(arguments);
				//gisPallet.focus(marker);
			},
			"mouseout" : function(evt, marker, poiEle, gisPallet){
				//console.log("MOUSE OUT");
				//console.log(arguments);
				//gisPallet.unfocus(marker);
			},
			"drag" : function() {
				//console.log("Dragging");
			}			
		}, 
		"clusterEvents"  : {
			"click"	: function(evt, members) {
				var message = [];
				for(var i=0;i<members.length; i++) {
					var member = members[i];
					message.push(member._toolTip);					
				}
				Ext.Msg.alert("Click", message.join(","));
			},
			"rightclick" : function(evt, members) {
				var message = [];
				for(var i=0;i<members.length; i++) {
					var member = members[i];
					message.push(member._toolTip);					
				}
				Ext.Msg.alert("Right Click", message.join(","));
			},
			"dblclick" : function(evt, members) {
				var message = [];
				for(var i=0;i<members.length; i++) {
					var member = members[i];
					message.push(member._toolTip);					
				}
				Ext.Msg.alert("Dbl Click", message.join(","));
			},
			"mouseover" : function(evt, members, member){				
				ClusterViewer.show({
					evt : evt,
					members : members,
					parent : member
				});				
			},
			"mouseout" : function(evt, members, member){
				//ClusterViewer.hide();
			}
		},
		"childrens" : [{
			"name" : "Restaurant",
			"icon" : "CueGis/icons/res.png",
			"highlightIcon" : "CueGis/icons/res_Select.png",
			"id" : "CueGis_Pallete_POI_Restaurant",
			"description" : "",
			"toolTip" : "Create a Restaurant POI",
			"leaf" : true,
			"callBack" : "CueGis.Pallete.impl.addPOI"
		},{
			"name" : "Petrol Bank",
			"icon" : "CueGis/icons/petrolBank.png",
			"highlightIcon" : "CueGis/icons/petrolBank_Select.png",
			"id" : "CueGis_Pallete_POI_PetrolBank",
			"description" : "",
			"toolTip" : "Create a Petrol bank POI",
			"leaf" : true,
			"callBack" : "CueGis.Pallete.impl.addPOI"
		}]	
	},{
		"name": "Load",
		"icon": "",
		"id": "CueGis_Pallete_Load",
		"description": "",
		"toolTip": "Load Elements",
		"leaf": false,
		"childrens": [{
			"name": "Fence",
			"icon": "CueGis/icons/fence.png",
			"id": "CueGis_Pallete_Load_FENCE",
			"description": "",
			"toolTip": "Load Fence",
			"leaf": true,
			"callBack" : "loadFence"
		},
		{
			"name": "POI",
			"icon": "CueGis/icons/poi.png",
			"id": "CueGis_Pallete_Load_POI",
			"description": "",
			"toolTip": "Load POI",
			"leaf": true,
			"callBack" : "loadPOI"
		},{
			"name": "Tracking Element",
			"icon": "CueGis/icons/trackingElement.png",
			"id": "CueGis_Pallete_Load_TrackingElement",
			"description": "",
			"toolTip": "Load Tracking Element",
			"leaf": true,
			"callBack" : "loadTrackingElement"
		},{
			"name": "Tracking Element With Route",
			"icon": "CueGis/icons/trackingElementWithRoute.png",
			"id": "CueGis_Pallete_Load_TrackingElementWithRoute",
			"description": "",
			"toolTip": "Load Tracking Element with route",
			"leaf": true,
			"callBack" : "loadTrackingElementWithRoute"
		}]
	}, {
		"name" : "Search",
		"icon" : "",
		"id" : "CueGis_Pallete_Search",
		"description" : "",
		"toolTip" : "Find Events",
		"leaf" : false,	
		"childrens" : [{
			"name" : "Search Vehicles",
			"icon" : "CueGis/icons/find.png",
			"id" : "CueGis_Pallete_Search_TrackingElements",
			"description" : "",
			"toolTip" : "Find Tracking Elements in the area",
			"leaf" : true,
			"callBack" : "CueGis.Pallete.impl.find",		
			"findEvents" : {
				"click" : "getTrackingElementId"
			},
			"trackingElementEvents" :{
				"click" : "showEventProperties"
			}
		},
		{
			"name" : "Distance",
			"icon" : "CueGis/icons/DistanceElement.png",
			"id" : "CueGis_Pallete_Others_distanceElement",
			"description" : "To get the distance of the selected points",
			"toolTip" : "Find Distance",
			"leaf" : true,
			"events" : {
				"rightclick" : "getDistance",				
				"mouseover" : function() {
					//console.log("Mouse Over a distance element");
				},
				"mouseout" : function() {
					//console.log("Mouse Out a distance element");
				}
			},
			"callBack" : "showMeasureToolMenu"
		},
		{
			"name" : "FreeHandRectangle",
			"icon" : "CueGis/icons/FreeHandRectangle.png",
			"id" : "CueGis_Pallete_Search_FreeHandRectangle",
			"description" : "To draw the rectangle without predefined points",
			"toolTip" : " Draw FreeHandRectangle",
			"leaf" : true,
			"events" : {			
				"rightclick" : function() {
					arguments[2].removeFence(arguments[1]);
				},
				"click" : function(){
					console.log("CLICK");				
				},
				"dblclick" : function(){
					console.log("DBL CLICK");				
				},
				"mouseover" : function(){
					console.log("MOUSE OVER");				
				},
				"mouseout" : function(){
					console.log("MOUSE OUT");					
				}		
			}
		}
		]	
	}, {
		"name" : "Buffer",
		"icon" : "",
		"id" : "CueGis_Pallete_Buffer",
		"description" : "",
		"toolTip" : "Create Buffer",
		"leaf" : false,	
		"childrens" : [{
			"name" : "LineBuffer",
			"icon" : "CueGis/icons/lineBuffer.png",
			"id" : "CueGis_Pallete_Buffer_LineBuffer",
			"description" : "",
			"toolTip" : "Line Buffer",
			"leaf" : true,
			"callBack" : "CueGis.Pallete.impl.addLineBuffer"
		}]	
	}, {
		"name" : "Others",
		"icon" : "",
		"id" : "CueGis_Pallete_Others",
		"description" : "",
		"toolTip" : "Others",
		"leaf" : false,	
		"childrens" : [{
			"name" : "Settings",
			"icon" : "CueGis/icons/settings.png",
			"id" : "CueGis_Pallete_Others_Settings",
			"description" : "",
			"toolTip" : "Settings",
			"leaf" : true,
			"callBack" : "showSettings"
		}, {
			"name" : "Route",
			"icon" : "CueGis/icons/routeElement.png",
			"id" : "CueGis_Pallete_Others_routeElement",
			"description" : "",
			"toolTip" : "Find/Draw Route",
			"leaf" : true,
			"callBack" : "showRouteMenu"
		}, {
			"namer" : "Fit",
			"icon" : "CueGis/icons/fit.png",
			"id" : "CueGis_Pallete_Others_Fit",
			"description" : "",
			"toolTip" : "Fit View",
			"leaf" : true,
			"callBack" : "fitView"
		},
		{
			
			"name" : "Drawing",
			"icon" : "CueGis/icons/draw.png",
			"id" : "CueGis_Others_Draw_Tools",
			"description" : "",
			"toolTip" : "Drawing Tool",
			"leaf" : true,
			"callBack" : "showDraw",
			
		}, {
			"name" : "Weather",
			"icon" : "CueGis/icons/weather.png",
			"id" : "CueGis_Others_Draw_Weather",
			"description" : "",
			"toolTip" : "Toogle Weather",
			"leaf" : true,
			"callBack" : "showWeather"			
		}]	
	}]
};
GisTester = {
	showWeather : false
};
CueGis.Pallete = {

        cuecentGISPallet : undefined,

        getCuecentGISPallet : function() {
            return this.cuecentGISPallet;
        },

        fencingElement : undefined,

        getFencingElement : function() {
            return this.fencingElement;
        },

        searchFenceElement : undefined,	

        getSearchFenceElement : function(){
            return this.searchFenceElement;
        },

        poiElement : undefined,

        getPoiElement : function() {
            return this.poiElement;
        },

        trackingElement : undefined,

        getTrackingElement : function() {
            return this.trackingElement;
        },

        lineBufferElement : undefined,

        getLineBufferElement : function() {
            return this.lineBufferElement;
        },

        routeElement : undefined,

        getRouteElement : function() {
            return this.routeElement;
        },

        zoomContainer : undefined,

        freeHandRectangleElement : undefined,

        getFreeHandRectangleElement : function() {		
            return this.freeHandRectangleElement;
        },

        init : function(cuecentGisPallet) {

            CueGis.Pallete.cuecentGISPallet = cuecentGisPallet;

            var items = CueGis.uiConfig.items;
            var DOM = CueGis.utils.DOM;

            var pallete = DOM.createElement({
                element : 'DIV',
                attr :{
                    id : "verticalToolBar"
                }
            }, cuecentGisPallet._parentContainer, true);

            for(index in items) {
                var item = items[index];

                if(typeof item == "function") {
                    continue;
                }

                var root = DOM.createElement({
                    element : 'DIV',
                    attr : {
                        "class" : "menu",
                        "id" : item.id,
                        "title" : item.toolTip
                    }
                }, pallete);

                var menuTitle = DOM.createElement({
                    element : 'DIV',
                    attr : {
                        "class" : "menuTitle",
                        "id" : item.id+"_name"
                    },
                    text : item.name
                }, root); 

                if(item.id == "CueGis_Pallete_Fence") {
                    CueGis.Pallete.fencingElement = new FencingElement({
                        container : undefined,
                        fenceOptions :{
                            strokeColor : '#FF4000',
                            strokeOpacity : 0.6,
                            fillColor : '#FF4000',
                            fillOpacity : 0.2,
                            draggable : true,
                            editable : true
                        },
                        events : item.fenceEvents,
                        isClusteringEnabled : true
                    });
                    cuecentGisPallet.addElement(CueGis.Pallete.fencingElement);
                } else if(item.id == "CueGis_Pallete_POI") {
                    CueGis.Pallete.poiElement = new PoiElement({
                        container : root,
                        markerOptions :{					
                            draggable : true,
                        },
                        events : item.poiEvents,
                        isClusteringEnabled : true,
						clusterEvents : item.clusterEvents
                    });
                    cuecentGisPallet.addElement(CueGis.Pallete.poiElement);
					cuecentGisPallet.addDragHandler(function(){
						if(ClusterViewer._overLay) {
							ClusterViewer.hide();
						}						
					});
					cuecentGisPallet.addZoomHandler(function(){
						if(ClusterViewer._overLay) {
							ClusterViewer.hide();
						}						
					})
					
					ClusterViewer.setItemHandler(function(coords, data, obj) {						
						var menu = new Ext.menu.Menu({
							items : [{
								text : 'Name',
								handler : function() {
									Ext.Msg.alert("Name", obj._toolTip);
								}
							}, {
								text : 'Pan',
								handler : function() {
									CueGis.Pallete.poiElement.pan(obj);
								}
							}, {
								text : 'Pan & Zoom',
								handler : function() {
									CueGis.Pallete.poiElement.pan(obj, true);
								}
							}, {
								text : 'Focus',
								handler : function() {
									CueGis.Pallete.poiElement.pan(obj, true);
									CueGis.Pallete.poiElement.highlight(obj, {
										animation : true
									});
								}
							}]
						});
						menu.showAt(coords);						
					});	
                } 


                for(childIndex in item.childrens) {

                    var child = item.childrens[childIndex];

                    if(typeof child == "function") {
                        continue;
                    }
                    var childEle = DOM.createElement({
                        element : 'DIV',
                        attr : {
                            "class" : "menuItem",
                            "data" : JSON.stringify(child),
                            "id" : child.id,
                            "title" : child.toolTip
                        }
                    }, root);

                    var childImg = DOM.createElement({
                        element : 'IMG',
                        attr : {
                            "src" : child.icon
                        }
                    }, childEle);

                    if(child.id == "CueGis_Pallete_Search_TrackingElements") {

                        CueGis.Pallete.searchFenceElement = new FencingElement({
                            container : childEle,
                            fenceOptions :{
                                strokeColor : '#FFBF00',
                                strokeOpacity : 0.6,
                                fillColor : '#FFBF00',
                                fillOpacity : 0.2,
                                draggable : true,
                                editable : true
                            },
                            fenceType : 'CIRCLE',
                            fenceRadius : 1000,
                            events : child.findEvents
                        });
                        cuecentGisPallet.addElement(CueGis.Pallete.searchFenceElement);

                        CueGis.Pallete.trackingElement = new TrackingElement({
                            markerOptions : {
                                draggable : true,
                                icon : 'CueGis/icons/vehicle.png'
                            },
                            isClusteringEnabled : true,
                            clusterConfig : {
                                fillColor : '#FFCC00',
                                strokeColor : '#336688'
                            },
                            events : child.trackingElementEvents,
							clusterEvents :{
								"mouseover" : function(evt, members){
									showClusterMessage(evt, members);
								},
								"mouseout" : function(evt, members){
									hideClusterMessage(evt, members);
								}
							}
                        }, cuecentGisPallet);
                        cuecentGisPallet.addElement(CueGis.Pallete.trackingElement);
                    }

                    /**
                     * Added the distance element in the pallete
                     * @vm111445
                     */
                    if(child.id == "CueGis_Pallete_Others_distanceElement"){
                        CueGis.Pallete.MeasureTool = new MeasureTool({
                            container : childEle,
                            lineConfig : {
                                strokeColor : '#086A87',
                                fillColor : '#086A87',
                                draggable : false,
                                editable : false,
								//toolTipCls : 'measureToolTip'								
                            },
                            polygonConfig : {
                                strokeColor : '#FE9A2E',
                                strokeOpacity : 0.6,
                                fillColor : '#FE9A2E',
                                fillOpacity : 0.6,
								//toolTipCls : 'measureToolTip',
								//labelCls : 'measureLabel'								
                            },
                            circleConfig : {
                                strokeColor : '#04B431',
                                strokeOpacity : 0.6,
                                fillColor : '#CEECF5',
                                fillOpacity : 0.6,
								labelCls : 'measureLabel'									
                            },							
                            toolType : 'polygon',
                            events : child.events,
							callBack : function(data) {
								//console.log(data);
								Ext.getCmp('showMeasureToolMenu-distance').setValue(data.measurement);
							}
                        }, cuecentGisPallet);
                        cuecentGisPallet.addElement(CueGis.Pallete.MeasureTool);	
                    }


                    /**
                     * Added for free hand rectangle drawing
                     * @vm111445
                     */

                    if (child.id == "CueGis_Pallete_Search_FreeHandRectangle") {
                        CueGis.Pallete.freeHandRectangleElement = new FencingElement({
                            container : childEle,
                            fenceOptions :{
                                strokeColor : '#FFBF00',
                                strokeOpacity : 0.6,
                                fillColor : '#FFBF00',
                                fillOpacity : 0.2,
                                draggable : true,
                                editable : true
                            },
                            fenceType : 'RECTANGLE',								
                            events : child.events,
                            queryOption : {
                                callBack : function(elementObject, palletObject, implObject,rectangle) {
                                    var geoJson = elementObject.exportGeoJsonObject(rectangle, palletObject);
                                    console.log(JSON.stringify(geoJson));
                                }
                            }
                        });							
                        cuecentGisPallet.addElement(CueGis.Pallete.freeHandRectangleElement);
                        //CueGis.Pallete.freeHandRectangleElement.updateFenceType("RECTANGLE");
                    }
                    
                	if(child.id == "CueGis_Others_Draw_Tools") {
                        CueGis.Pallete.DrawTool = new DrawTool({
                            toolType : 'polygon',
                          	callBack : function() {								
								CueGis.Pallete.DrawTool.updateTool(GisTester.drawTool);
								cuecentGisPallet.updateCurrentElement(CueGis.Pallete.DrawTool);								
							},
							drawTextHandler_setToEnableCustomUI : function(pixel) {
								Ext.QuickTips.init();
								var wnd = new Ext.Window({
									title : 'Add Text',
									height : 150,
									width : 400,
									items : [{
										xtype : 'htmleditor',
										id : 'drawTool-TextArea'
									}],
									buttons : [{
										text : 'Save',
										handler : function() {
											var htmlContent = Ext.getCmp('drawTool-TextArea').getRawValue();
											CueGis.Pallete.DrawTool.setText(htmlContent);
											wnd.close();
										}
									}]
								});
								wnd.setPagePosition(pixel[0], pixel[1]);
								wnd.show();
							}
                        });
                        cuecentGisPallet.addElement(CueGis.Pallete.DrawTool);	
                    }

                    if(child.id == 'CueGis_Pallete_Buffer_LineBuffer') {

                        CueGis.Pallete.lineBufferElement = new LineBufferElement({
                            container : childEle,
                            lineOptions : {
                                strokeColor : 'RED',
                                strokeOpacity : 0.6,
                                strokeWeight : 3
                            },
                            bufferOptions : {
                                strokeColor : 'GREEN',
                                strokeOpacity : 0.6,
                                fillColor : '#FFBF00',
                                fillOpacity : 0.2
                            },
                            bufferWidth : 100,
                            events : {
                                'rightclick' : "showLineBufferMenu"
                            }
                        }, cuecentGisPallet);
                        cuecentGisPallet.addElement(CueGis.Pallete.lineBufferElement);
                    }
                }
            }			

            var vt = document.querySelector('#verticalToolBar');
            var vtDraggie = new Draggabilly(vt, {
                containment : cuecentGisPallet.container
            });

            CueGis.utils.DOM.addEvent(pallete, 'click', function(event) {
                try {
                    var data = undefined;
                    if(event.srcElement) {
                        data = event.srcElement.parentNode.attributes.getNamedItem('data');		
						data = data?data.value:undefined;					
                    } else if(event.target) {
                        if(event.target.parentNode.attributes.data) {
                            data = event.target.parentNode.attributes.data.value;						
                        }
                    }

                    if(data) {
                        data = JSON.parse(data);					
                        if(typeof data.callBack == "string") {
                            if(window[data.callBack] && typeof window[data.callBack] == "function") {
                                window[data.callBack].call(event, data);
                            } else {
                                if(data.callBack.indexOf(".") != -1) {
                                    var hierarchies = data.callBack.split(".");
                                    var parent = window;
                                    for(index in hierarchies) {
                                        var currentGen = hierarchies[index];
                                        if(parent[currentGen]) {
                                            parent = parent[currentGen]; 
                                        }
                                    }
                                    parent.call(event, data);
                                }
                            }
                        }
                    }

                } catch(e) {
                    console.error(e);
                }
            });

            CueGis.Pallete.zoomContainer = document.getElementById('CueGis_Pallete_Zoom_Select');
            if(CueGis.Pallete.zoomContainer) {
                CueGis.Pallete.cuecentGISPallet.zoomContainer = CueGis.Pallete.zoomContainer;
                CueGis.Pallete.cuecentGISPallet.enableDragZoom();
            }

            if(document.getElementById('CueGis_Pallete_Fence')) {
                fencingElement = new FencingElement({				
                });
            }

            this.routeElement = new RouteElement({
                events : {
                    'rightclick' : function(evt, route, routeElement, gisPallet, implObject, x, y) {
                        //console.log(arguments);
                        routeElement.remove(route, gisPallet);
                    }
                }
            });
            cuecentGisPallet.addElement(this.routeElement);
        },

        impl : {

            changeMapType : function(element) {

                if(CueGis.Pallete.cuecentGISPallet) {
                    var id = element.id.split('_')[3];
                    if(id) {
                        CueGis.Pallete.cuecentGISPallet.setMapType(id) ;
                    }
                }
            },

            addPOI : function(element) {
                if(element.id.indexOf("_") != -1) {
                    var data = element.id.split('_');
                    if(data[2] && data[2].toUpperCase() === "POI") {
                        CueGis.Pallete.poiElement.updateMarkerOption({
                            icon : element.icon,
							highlightIcon : element.highlightIcon,
                            draggable : true
                        });
                    }
                }
            },

            addFence : function(element) {
                if(element.id.indexOf("_") != -1) {
                    var data = element.id.split('_');
                    if(data[2] && data[2].toUpperCase() === "FENCE") {
                        if(data[3]) {						
                            CueGis.Pallete.fencingElement.updateFenceType(data[3].toUpperCase());
                            CueGis.Pallete.cuecentGISPallet.updateCurrentElement(CueGis.Pallete.fencingElement);
                        }
                    }
                }
            },

            zoom : function() {
                // 
            },

            clearSelection : function() {
                CueGis.Pallete.cuecentGISPallet.stopElementSelection();
            },

            clearAll : function() {
                CueGis.Pallete.cuecentGISPallet.clearElementsInMap();
				if(ClusterViewer) {
					ClusterViewer.hide();
				}				
            },

            find : function() {		

            },

            addLineBuffer : function() {

            }

        },

        util : {

            clearAllElements : function(elements) {
                for(index in elements)	 {
                    var element = elements[index];
                    if(Object.prototype.toString(element) !== "[object Function]") {
                        if(element.setMap) {
                            element.setMap(null);
                        }				
                    }
                }
            }

        }
};


function fitView() {
	CueGis.Pallete.cuecentGISPallet.fitView();
}

// showWeather - true : weather layer is on
function showWeather() {
	if(GisTester.showWeather == false) {
		CueGis.Pallete.cuecentGISPallet.showWeather();
		GisTester.showWeather = true;
	} else {
		CueGis.Pallete.cuecentGISPallet.hideWeather();
		GisTester.showWeather = false;
	}
}
/**
 * Load the fence from GIS Engine
 * config - (JSON OBJECT) {
 *      fenceName - (STRING) Name of the fence (Which will be used to load from GIS Engine),
 *      fenceId - (STRING) Unique ID for the fence,
 *      fenceOptions - (JSON OBJECT) Fence UI Options,
 *      toolTip - (STRING) Text to be displayed on mouse hover over that element
 *      pan : (BOOLEAN) true to pan to that center of the fence
 * }
 * palletObject - (CuecentGISPallet) CuecentGISPallet Object
 */
FencingElement.prototype.loadFenceFromGiSEngine = function(config, palletObject) {  
    if(config === undefined || config === null) {
        throw "config parameter not found";
    }

    if(palletObject == undefined || palletObject === null) {
        throw "palletObject parameter not found";
    }

    var paramString = "fenceName="+config.fenceName;
    paramString = paramString+"&tenantID="+CueGis.tenantID;
    var implObject = palletObject.getImplObject();
    var fencingElement = this;
    new AjaxRequest().getRequest(CueGis.gisEngineUrl + CueGis.GisApi.Fence.get,paramString, 
            function() {
        if (this.readyState==4) {                               
            try {
                var jd = JSON.parse(this.responseText);
                var data = JSON.parse(jd.geoJson);                  
                fencingElement.load({
                    geoJson : data,
                    type : jd.fenceType,
                    config : config,
                    cuecentGISPallet : palletObject
                });
            } catch(e) {
                console.error(e);
            }                   
        }
    },  "text/plain");
};


/**
 * Save the Fence in GIS Engine
 * @param saveFenceConfig - (JSON OBJECT) {
 *  fence - (OBJECT) fence object
 *  palletObject - (CuecentGISPallet) CuecentGISPallet object
 *  fenceName - (STRING) Name of the fence,
 * }
 * @param callBack - (FUNCTION) To be invoked after fence loaded successfully
 */
FencingElement.prototype.saveFenceInGisEngine = function(saveFenceConfig, callBack) {

    var geoJson = this.exportGeoJsonObject(saveFenceConfig.fence, saveFenceConfig.palletObject);
    var fenceName = saveFenceConfig.fenceName;

    var params = {};
    params.name=fenceName;
    params.fenceType = saveFenceConfig.fence.fenceType;
    params.fenceCategory = {
            category :  saveFenceConfig.category
    };
    params.forceFenceCategoryCreation = true;
    params.geoJson = geoJson;
    params.tenantID = CueGis.tenantID;
    new AjaxRequest().postRequest(CueGis.gisEngineUrl+CueGis.GisApi.Fence.save,JSON.stringify(params),function() {
        if(this.readyState == 4 && this.status == 201) {
            callBack.call(null, this.responseText);
        }
    }, "application/json");

};




/**
 * Save the POI in CueGis Engine
 * @param poiConfig - (JSON OBJECT) {
 *      categoryName : (STRING) Category name under which this POI is going to be saved
 *      tagName : (STRING) POI Name 
 *      latLng- (OBJECT)
 *  }
 * @param callBack - Function to be invoked after saving
 */
PoiElement.prototype.savePOI = function(poiConfig, callBack) {

    if(!poiConfig) {
        throw "poiConfig object cannot be null or undefined";
    }

    if(!poiConfig.latLng) {
        throw "LatLng is missing";      
    }

    if(!poiConfig.categoryName) {
        throw "Category Name is missing";
    }

    if(!poiConfig.tagName) {
        throw "Tag Name is missing";
    }

    var ajaxReq = new AjaxRequest();
    var paramString = "latitude="+poiConfig.latLng.lat+"&longitude="+poiConfig.latLng.lng+"&categoryName="+poiConfig.categoryName+"&tagName="+poiConfig.tagName+"&forcePOICategoryCreation="+true;
    paramString = paramString+"&tenantID="+CueGis.tenantID;
    ajaxReq.postRequest(CueGis.gisEngineUrl+CueGis.GisApi.POI.save, paramString, function() {
        if (this.readyState==4) {               
            callBack.call(null, this.responseText);
        }
    },  "application/x-www-form-urlencoded");
};


/**
 * Load the POI from GIS Engine
 * @param poiConfig (JSON OBJECT) {
 *      poiName - (STRING) Name of the POI
 *      markerOptions- (JSON OBJECT)
 *      toolTip - (STRING) Tool Tip to be displayed on HOVER for this POI
 *      pan - (BOOLEAN) to pan to the location after loading
 *  }
 * @param palletObject - CuecentGISPallet object
 */
PoiElement.prototype.loadPOIFromGisEngine = function(poiConfig, palletObject) {
    if(!poiConfig) {
        throw "poiConfig object cannot be null or undefined";
    }
    var ajaxReq = new AjaxRequest();
    var that = this;
    var paramString = "poiTagName="+poiConfig.poiName;
    paramString = paramString+"&tenantID="+CueGis.tenantID;
    ajaxReq.getRequest(CueGis.gisEngineUrl+CueGis.GisApi.POI.get, paramString, function() {
        if (this.readyState==4) {               
            var poiData = JSON.parse(this.responseText);

            for(var i=0;i<poiData.length; i++) {
                var poi = poiData[i];
                that.loadPOI({
                    latitude : poi.latLng.latitude,
                    longitude : poi.latLng.longitude,
                    markerOptions : poiConfig.markerOptions || that.markerOptions,              
                    pId : poi.id,
                    toolTip : poi.tag,
                    pan : poiConfig.pan
                }, palletObject);
            }

            if(poiConfig.callBack) {
                poiConfig.callBack.call(this);
            }

        }
    },  "text/plain");  

};

/**
 * @param poiConfig (JSON OBJECT) {
 *  categoryName - (STRING) Category Name for the POI
 *  markerOptions- (JSON OBJECT)
 *  toolTip - (STRING) Tool Tip to be displayed on HOVER for this POI
 *  pan - (BOOLEAN) to pan to the location after loading,
 *  callBack - (FUNCTION) to be called after loading POI under a category
 *  }
 * @param palletObject
 */
PoiElement.prototype.loadPOIUnderCategoryFromGisEngine = function(poiConfig, palletObject) {
    if(!poiConfig) {
        throw "poiConfig object cannot be null or undefined";
    }
    var ajaxReq = new AjaxRequest();
    var paramString = "poiCategoryName="+poiConfig.categoryName;
    paramString = paramString+"&tenantID="+CueGis.tenantID;
    var that = this;

    ajaxReq.getRequest(CueGis.gisEngineUrl+CueGis.GisApi.POI.getUnderCategory, paramString, function() {

        if (this.readyState==4) {
            var pois = JSON.parse(this.responseText);
            for(i=0; i<pois.length; i++) {
                var poi = pois[i];
                that.loadPOI({
                    latitude : poi.latLng.latitude, 
                    longitude : poi.latLng.longitude,
                    markerOptions : poiConfig.markerOptions,                
                    pId : poi.tag,
                    toolTip : poi.tag,
                    pan : poiConfig.pan         
                }, palletObject);
            }
            if(poiConfig.callBack) {
                poiConfig.callBack.call(this);
            }
        }
    },  "text/plain");  
};


/**
 * Load Event
 * @param config - {name - Name of the event to load , markerOptions - Same as POI Marker options }
 * @param palletObject
 */
TrackingElement.prototype.loadEvent = function(config, palletObject) {
    var implObject = palletObject.getImplObject();
    var me = this;
    var paramString = 'gisPID='+config.name;
    paramString = paramString+"&tenantID="+CueGis.tenantID;
    new AjaxRequest().getRequest(CueGis.gisEngineUrl +CueGis.GisApi.TrackingElement.get, 
            paramString,
            function() {
        if (this.readyState==4) {                               
            try {
                var latLngs = JSON.parse(this.responseText);                        
                me.createEvent({
                    markerOptions : config.markerOptions,
                    latitude :  latLngs.latLng.latitude,
                    longitude : latLngs.latLng.longitude,
                    eventId : config.name,
                    toolTip : 'This is'+config.name,
                    pan : true
                }, palletObject);
            } catch(e) {
                console.log(e);
            }

        }
    },  "text/plain");  
};

/**
 * Load Event with a route
 * @param config - {name - Name of the event to load , startDate - date (in the format YYYY-MM-DD HH:MM:SS) since event need to depicted in map, markerOptions - Same as POI Marker options }
 * @param palletObject
 */
TrackingElement.prototype.loadEventWithRoute = function(config, palletObject) {
    var implObject = palletObject.getImplObject();
    var me = this;

    var params = {};
    params.tenantID = CueGis.tenantID;
    params.PIDs =  [config.name];
    params.startDate = config.startDate;
	params.startIndex = 1;	
	params.endIndex = 1000;
    var data = JSON.stringify(params);
      
    new AjaxRequest().postRequest(CueGis.gisEngineUrl + CueGis.GisApi.TrackingElement.getWithRoute , 
            data,
            function() {
        if (this.readyState==4) {                               
            try {
                var jd = JSON.parse(this.responseText);
                
                if(jd.length == 0) {
                    return;
                }
                
                var lastIndex = jd.length-1;
                var trackingElement = me.createEvent({
                    markerOptions : config.markerOptions,
                    latitude :  jd[lastIndex].latLng.latitude,
                    longitude : jd[lastIndex].latLng.longitude,
                    eventId : config.name,
                    toolTip : 'This is'+jd[lastIndex].gisPID.PID,
                    pan : true
                }, palletObject);
				
				me.highlight(trackingElement, {
					animation : true,
					animationClass : 'circleOutRed'
				});
				
				var geoJson = {};
				geoJson.type = "LineString";
				geoJson.coordinates = [];
				for(var index=0; index<jd.length; index++) {
					var temp = [];
					var item = jd[index];					
					temp.push(item.latLng.longitude);
					temp.push(item.latLng.latitude);
					geoJson.coordinates.push(temp);
				}				
				me.loadRoute({
					geoJson : geoJson,
					trackingElement : trackingElement,
					routeOptions : {
						strokeColor : 'BLACK',
						strokeWidth : 5
					}
				});
            } catch(e) {
                console.log(e);
            }

        }
    },  "application/json");   
};


/**
 * Load the trackingElements in the given area
 * @param config - (JSON OBJECT) {
 *      areaType - (STRING) CIRCLE,
 *      circle- (JSON OBJECT) {
 *          latitude - (NUMBER)
 *          longitude - (NUMBER)
 *          radius - (NUMBER) Radius of the area in Meter
 *      },
 *      trackingElements : (JSON ARRAY) of trakingElements IDs which only need to be load on that area
 *      markerOptions - (JSON OBJECT) Same as POI Element Marker Options
 *      palletObject - (CuecentGISPallet) object
 * }
 * @param callBack - (FUNCTION) To be invoked after loading tracking Elements
 */
TrackingElement.prototype.loadTrackingElementInAreaFromGisEngine = function(config, callBack) {

    var that = this;
    var ajaxRequest = new AjaxRequest();    
    var obj = {};
    obj.geoJson = config.area;
    obj.tenantID = CueGis.tenantID;
    var data = JSON.stringify(obj);
    ajaxRequest.postRequest(CueGis.gisEngineUrl+CueGis.GisApi.TrackingElement.loadWithInArea, data, function(){
        if(this.readyState == 4 && this.status == 200) {            
            var data = JSON.parse(this.responseText);
            var elementsLoaded = [];
            for(var index=0; index<data.length; index++) {
                var trackingElement = data[index];
                var trackEle = {};
                trackEle.toolTip = trackingElement.PID;
                trackEle.pan = true;
                trackEle.eventId = trackingElement.id;
                trackEle.latitude = trackingElement.latLng.latitude;
                trackEle.longitude = trackingElement.latLng.longitude;
                trackEle.markerOptions = config.markerOptions;                                              
                that.loadTrackingElement(trackEle, config.palletObject)
                elementsLoaded.push(trackingElement);
            }
            callBack.call(null, elementsLoaded);
        }
    }, "application/json");

};
(function(){

    // This function should be passed as callBack to GoogleMapsScript. 
   
})();
