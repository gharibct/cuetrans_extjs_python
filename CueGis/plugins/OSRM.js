/**
* URL :	http://router.project-osrm.org/viaroute
			?loc=lat1,lon1&loc=lat2,loc2
*/
(function(){	
	var OSRM = {};
	var aj = new AjaxRequest();	
	OSRM.maxLimitForWayPoints = 200;
	OSRM.init = function(config) {
		for(var key in config) {
			if(config.hasOwnProperty(key)) {
				OSRM[key] = config[key];
			}
		}	
	}
	
	if(OSRM.url == undefined) {
		OSRM.url = "https://router.project-osrm.org/viaroute";
	}
	
	if(OSRM.matchUrl == undefined) {
		OSRM.matchUrl = "https://router.project-osrm.org/match";
	}
	
	OSRM.findRoute = function(findRouteOptions, callBack) {		
		var url, type;
		if(findRouteOptions.type && findRouteOptions.type == "formatRoute") {
			url = OSRM.matchUrl;
			type = 2;
		} else {
			url = OSRM.url;
			type = 1;
		}
	
		if(findRouteOptions.useLimited || findRouteOptions.wayPoints.length > OSRM.maxLimitForWayPoints) {
			OSRM.limitedWayPointsMethod(findRouteOptions, url, type, callBack);
			console.log("Max Waypoints limit Exceeds, Using the iterative approach..");
		} else {
			OSRM.unlimitedWayPointsMethod(findRouteOptions, url, type, callBack);
		}
	};
	
	OSRM.unlimitedWayPointsMethod = function(findRouteOptions, url, type, callBack) {
		var data = OSRM._getQueryParam(findRouteOptions);			
		aj.getRequest(url, data, function(){		
			if(this.readyState == 4 && this.status == 200) {				
				var resultData = JSON.parse(this.responseText);
				var result = {}
				if(type == 1) {					
					result = OSRM._getRoute(resultData, findRouteOptions);
				} else if(type == 2){
					result = OSRM.formatRoute(resultData, findRouteOptions);
				}
				if(callBack != undefined) {				
					callBack.call(null, result);
				}
			}
		});	
	}
	
	OSRM.limitedWayPointsMethod = function(findRouteOptions, url, type, callBack) {
		
		var wayPoints = OSRM._getCompletePoints(findRouteOptions);
		var splittedWayPoints = OSRM._getSplits(wayPoints);		
		var route = {};
		route.geoJson = {};
		route.geoJson.type = "LineString";
		route.geoJson.properties = {};
		route.geoJson.properties.source = findRouteOptions.source;
		route.geoJson.properties.destination = findRouteOptions.destination;
		route.geoJson.coordinates = [];
		var result = {};
		result.routes = [];
		result.status = true;	
		
		if(type && type == 2) {
			OSRM.formatRouteLimitedAccess(splittedWayPoints, url, route);
		} else {
			OSRM._getRouteLimitedAccess(splittedWayPoints, url, route);
		}	
		result.routes.push(route);
		if(callBack != undefined) {
			callBack.call(null, result);
		}
	}
	
	OSRM._getQueryParam_Limited = function(wayPoints) {
		var data = [];	
		var ways = wayPoints;		
		for(var index=0; index<ways.length;index++) {
			var way = ways[index];
			if(way == undefined) {continue;}
			var location = way.location.split(" ");
			data.push("&loc=");
			data.push(location[0]);
			data.push(",");
			data.push(location[1]);				
		}	
		return data.join("");
	}	
	
	OSRM._decodeData = function(encoded) {
		var precision = 6;
		var len = encoded.length,
		index=0,
		lat=0,
		lng = 0,
		array = [];
		precision = Math.pow(10, -precision);
		
		while (index < len) {
			var b,
			shift = 0,
			result = 0;
			do {
				b = encoded.charCodeAt(index++) - 63;
				result |= (b & 0x1f) << shift;
				shift += 5;
			} while (b >= 0x20);
			var dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
			lat += dlat;
			shift = 0;
			result = 0;
			do {
				b = encoded.charCodeAt(index++) - 63;
				result |= (b & 0x1f) << shift;
				shift += 5;
			} while (b >= 0x20);
			var dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
			lng += dlng;		
			array.push( [lat * precision, lng * precision] );
			}
		return array;
	}
	
	OSRM._getQueryParam = function(findRouteOptions) {
		var data = [];		
		var srcLatLngs = findRouteOptions.source.split(" ");
		data.push("loc=");
		data.push(srcLatLngs[0]);
		data.push(",");
		data.push(srcLatLngs[1]);				
		
		var ways = findRouteOptions.wayPoints;		
		for(var index=0; index<ways.length;index++) {
			var way = ways[index];
			if(way == undefined) {continue;}
			var location = way.location.split(" ");
			data.push("&loc=");
			data.push(location[0]);
			data.push(",");
			data.push(location[1]);				
		}
		
		var dstLatLngs = findRouteOptions.destination.split(" ");
		data.push("&loc=");
		data.push(dstLatLngs[0]);
		data.push(",");
		data.push(dstLatLngs[1]);		
		return data.join("");
	}
	
	OSRM._getCompletePoints = function(findRouteOptions) {		
		var completePoints = findRouteOptions.wayPoints.slice(0);
		var srcLatLngs = findRouteOptions.source.split(" ");
		var src = {
			location : ""
		};
		src.location += srcLatLngs[0];
		src.location += " ";
		src.location += srcLatLngs[1];
		completePoints.unshift(src);
		
		var dstLatLngs = findRouteOptions.destination.split(" ");
		var dst = {
			location : ""
		};
		dst.location += dstLatLngs[0];
		dst.location += " ";
		dst.location += dstLatLngs[1];
		completePoints.push(dst);		
		return completePoints;
	}
	
	OSRM._getSplits = function(wayPoints) {	
		var maxLimit = OSRM.maxLimitForWayPoints;
		var datas = [];
		var data = [];
		for(i=0; i<wayPoints.length; i++) {
			if((i%(maxLimit)) == 0) {
				datas.push(data);
				data = [];				
				data.push(wayPoints[i-1]); // using last item as source of the next itertion to enable continuous path
			}
			data.push(wayPoints[i]); 			
		}		
		datas.shift();	
		return datas;
	}
	
	OSRM.formatRoute = function(resultData, findRouteOptions) {
		var matchings = resultData.matchings;
		var result = {};
		if(matchings == undefined) {
			result.status = false;
			result.routes = [];				
		} else {
			result.routes = [];
			result.status = true;
			var route = {};
			route.geoJson = {};
			route.geoJson.type = "LineString";
			route.geoJson.properties = {};
			route.geoJson.properties.source = findRouteOptions.source;
			route.geoJson.properties.destination = findRouteOptions.destination;
			route.geoJson.coordinates = [];				
			for(var i=0; i<matchings.length;i++) {
				var matching = matchings[i];
				var dataPoints = OSRM._decodeData(matching.geometry);
				for(var index=0; index<dataPoints.length; index++) {
					var dataPoint = dataPoints[index];
					var temp = [];						
					temp.push(dataPoint[1]);
					temp.push(dataPoint[0]);
					route.geoJson.coordinates.push(temp);
				}
			}						
			result.routes.push(route);
		}
		return result;
	}
	
	OSRM._getRoute = function(resultData, findRouteOptions) {		
		var result = {};
		if(resultData.status_message == "Found route between points") {
			var dataPoints = OSRM._decodeData(resultData.route_geometry);
			result.routes = [];
			result.status = true;
			var route = {};
			route.geoJson = {};
			route.geoJson.type = "LineString";
			route.geoJson.properties = {};
			route.geoJson.properties.source = findRouteOptions.source;
			route.geoJson.properties.destination = findRouteOptions.destination;
			route.geoJson.coordinates = [];
			for(var index=0; index<dataPoints.length; index++) {
				var dataPoint = dataPoints[index];
				var temp = [];						
				temp.push(dataPoint[1]);
				temp.push(dataPoint[0]);
				route.geoJson.coordinates.push(temp);
			}
			result.routes.push(route);
		} else {
			result.status = false;
			result.routes = [];			
		}
		return result;
	}
	
	OSRM._getRouteLimitedAccess = function(splittedWayPoints, url, route) {
		for(var i=0; i<splittedWayPoints.length; i++) {
			var split = splittedWayPoints[i];
			var data = OSRM._getQueryParam_Limited(split);
			var request = new XMLHttpRequest();
			request.open('GET', url+"?"+data, false);  
			request.send(null);
			if(request.readyState == 4 && request.status == 200) {				
				var resultData = JSON.parse(request.responseText);				
				if(resultData.status_message == "Found route between points") {
					var dataPoints = OSRM._decodeData(resultData.route_geometry);
					for(var index=0; index<dataPoints.length; index++) {
						var dataPoint = dataPoints[index];
						var temp = [];						
						temp.push(dataPoint[1]);
						temp.push(dataPoint[0]);
						route.geoJson.coordinates.push(temp);
					}				
				}
			}
			continue;			
		}	
	}
	
	OSRM.formatRouteLimitedAccess = function(splittedWayPoints, url, route) {		
		for(var i=0; i<splittedWayPoints.length; i++) {
			var split = splittedWayPoints[i];
			console.log(i);
			var data = OSRM._getQueryParam_Limited(split);
			var request = new XMLHttpRequest();
			request.open('GET', url+"?"+data, false);  
			request.send(null);
			if(request.readyState == 4 && request.status == 200) {				
				var resultData = JSON.parse(request.responseText);
				var matchings = resultData.matchings;		
				if(matchings == undefined) {					
					// skip
				} else {
					for(var j=0; j<matchings.length;j++) {
						var matching = matchings[j];
						var dataPoints = OSRM._decodeData(matching.geometry);
						for(var index=0; index<dataPoints.length; index++) {
							var dataPoint = dataPoints[index];
							var temp = [];						
							temp.push(dataPoint[1]);
							temp.push(dataPoint[0]);
							route.geoJson.coordinates.push(temp);
						}
					}
				}
			}					
		}			
	}	
	return OSRM;
})();