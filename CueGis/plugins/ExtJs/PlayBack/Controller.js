Ext.define('CueGis.plugins.ExtJs.PlayBack.Controller', {
	extend : 'Ext.app.ViewController',
	alias : 'controller.CueGisPlayBackController',
	onShowDataInPlayBack : function(obj, pid,trackingElement, cuecentGisPallet, wnd, x, y) {
		var refs = this.getReferences();
		console.log(this);
		console.log(refs)
	},
	play : function() {	
		console.log("Playing");
		var view = this.getView();
		view.routePlayBack.play(view._gisPallet);
	},
	pause : function() {
		console.log("Pause");
		var view = this.getView();
		view.routePlayBack.pause();
	},
	stop : function() {
		console.log("Stop");
		var view = this.getView();
		view.routePlayBack.stop();
	}
});