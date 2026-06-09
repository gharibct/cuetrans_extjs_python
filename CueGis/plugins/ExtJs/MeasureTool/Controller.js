Ext.define('CueGis.plugins.ExtJs.MeasureTool.Controller', {
	extend : 'Ext.app.ViewController',
	alias : 'controller.CueGisMeasureToolController',	
	onUpdateToolType : function(btn) {
		var me = this;
		var refs = this.getReferences();
		var gisPallet = this.view.parentView._gisPallet;
		this.view.parentView._measureTool.updateTool(btn.text.toUpperCase());
	},	
	onWindowShow : function() {		
		var refs = this.getReferences();
		refs.unit.setValue(this.view.parentView._measureTool.getUnit());
		refs.distance.setValue('');
	},
	onUnitChange : function(combo, newValue, oldValue, eOpts) {	
		this.view.parentView._measureTool.updateMetricConfig({
			unit : newValue,
			type : "geodisc"
		});
	},
	onClearAll : function() {
		this.view.parentView._measureTool.clearAll();
		this.view.hide();
	}
});