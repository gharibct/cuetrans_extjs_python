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