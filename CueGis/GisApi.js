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

