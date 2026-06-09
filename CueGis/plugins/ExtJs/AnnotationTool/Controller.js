Ext.define('CueGis.plugins.ExtJs.AnnotationTool.Controller', {
	extend : 'Ext.app.ViewController',
	alias : 'controller.CueGisAnnotationToolController',	
	onUpdateToolType : function(btn) {
		var me = this;
		var refs = this.getReferences();
		var gisPallet = this.view.parentView._gisPallet;
		this.view.parentView._measureTool.updateTool(btn.text.toLowerCase());
	},
	onClearAllAnnotation : function() {
		this.view.parentView._drawTool.clearAll();
		this.view.hide();
	},
	onStopSelection : function() {
		this.view.parentView._gisPallet.stopElementSelection();
	},	
	onWindowShow : function() {		
		var refs = this.getReferences();
		refs.selectedColor.setText(this.view.parentView._drawTool.getColor());
	},
	onAnnotationToolSelect : function(btn, evt) {		
		this.view.parentView._drawTool.updateTool(btn.text.toUpperCase());
	},
	onColorSelect : function(colorPicker, color, eOpts) {
		this.view.parentView._drawTool.updateColor("#"+color);
		var refs = this.getReferences();
		refs.selectedColor.setText("#"+color);
	}
});