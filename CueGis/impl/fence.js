OpenLayerMap.prototype.panFence = function(fence) {
	var coords = fence.getGeometry().getFirstCoordinate();
	this.pan(coords);
}