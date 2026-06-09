OpenLayerMap.prototype.panPOI = function(poi) {
	var coords = poi.getGeometry().getCoordinates();
	this.pan(coords);
}

OpenLayerMap.prototype.getPoiPosition = function(poi) {
	if(poi && (geo = poi.getGeometry()) instanceof ol.geom.Point) {
		return this.getCuecentEventObject(poi.getGeometry().getCoordinates());
	}	
}