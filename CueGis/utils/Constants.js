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
