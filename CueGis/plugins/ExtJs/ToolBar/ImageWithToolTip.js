Ext.define('CueGis.plugins.ExtJs.ToolBar.ImageWithToolTip', {
	xtype : 'imageWithToolTip',
	extend : 'Ext.Img',
	config : {
		toolTip : undefined
	},
	constructor : function() {
		this.callParent(arguments);
	},
	initComponent : function() {
		this.callParent(arguments);
	},
	listeners : {
		afterrender : function(el) {		
			var toolTip = el.getToolTip();
			if(toolTip) {
				Ext.create('Ext.tip.ToolTip', {
					target : el.getEl(),
					html :  toolTip
				});
			}			
		}
	}
});