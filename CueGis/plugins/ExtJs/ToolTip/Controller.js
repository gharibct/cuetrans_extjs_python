Ext.define('CueGis.plugins.ExtJs.ToolTip.Controller', {
	extend : 'Ext.app.ViewController',
	alias : 'controller.CueGisToolTipController',
	onShowDataInToolTip : function(obj, pid,trackingElement, cuecentGisPallet, wnd, x, y) {
		var refs = this.getReferences();
		console.log(this);
		console.log(refs)
	}
});