CueGis = {};
CueGis.version = "5.2.52.0";
CueGis.buildDate = "25-03-2016";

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

