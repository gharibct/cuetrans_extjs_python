function renderRoute(map, routeName, refreshRate, gisServerURL, colorCodes, lastLat,lastLng) {
	
	this.map = map;
	this.routeName = routeName;
	this.refreshRate = refreshRate;
	this.gisServerURL = gisServerURL;
	this.polyLine = null;
	this.start_marker = null;
	this.end_marker = null;
	if(colorCodes == null) {
		this.colorCodes = "#FF00FF";
	}
	this.colorCodes = colorCodes;
	
	this.lastLat = lastLat;
	this.lastLng = lastLng;
	this.intervalFunction = null;
	this.init();
	
}

renderRoute.prototype.init = function() {
	this.intervalFunction = setInterval(this.getData(this), this.refreshRate);
}

renderRoute.prototype.drawRote = function(xmlhttp) {
	
	if(this.polyLine != null) {
		this.polyLine.setMap(null);
		this.start_marker.setMap(null);
		this.end_marker.setMap(null);
	}
	var response = eval(xmlhttp.response);
	//console.log(response);
	if(response != null && response.length > 0) {
		var points = [];

		for(var index=0;index<response.length;index++) {
			points[index] =  new google.maps.LatLng(response[index].latitude,response[index].longitude);
		}
					
		if(points.length >=1) {
		
			this.polyLine = new google.maps.Polyline({
				path: points,
				strokeColor: this.colorCodes			
			});
			this.start_marker = new google.maps.Marker({
					position: new google.maps.LatLng(response[0].latitude,response[0].longitude),
					map: this.map
				});
			this.end_marker = new google.maps.Marker({
					position: new google.maps.LatLng(response[response.length-1].latitude,response[response.length-1].longitude),
					map: this.map
				});
			this.polyLine.setMap(this.map);	
		}
		
			if(response[response.length-1].latitude == this.lastLat && response[response.length-1].longitude == this.lastLng) {
				
				if(this.intervalFunction !=null) {
				
				clearInterval(this.intervalFunction);
			}
		}
	}
}

renderRoute.prototype.getData = function(thisObject) {
	return function() {
	var url = thisObject.gisServerURL+thisObject.routeName;
		
		var xmlhttp;
		if (window.XMLHttpRequest) {
			xmlhttp=new XMLHttpRequest();
		}
		else {
			xmlhttp=new ActiveXObject("Microsoft.XMLHTTP");
		}
		xmlhttp.onreadystatechange=function() {
			if (xmlhttp.readyState==4 && (xmlhttp.status==201 || xmlhttp.status==200)) {
				thisObject.drawRote(xmlhttp);
			}
		}
		xmlhttp.open("GET",url,true);
		xmlhttp.send();
	}
}