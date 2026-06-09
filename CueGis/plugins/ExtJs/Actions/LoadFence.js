Ext.define('CueGis.plugins.ExtJs.Actions.LoadFence', {
	extend : 'Ext.Class',	
	init : function(config) {
		this.url = config.url;	
		this.id = config.id;
		this.fencingElement = config.fencingElement;	
		this.cuecentGisPallet = config.cuecentGisPallet;
		this.repeatEvery = config.repeatEvery;
		this.clearOnLoad = config.clearOnLoad;
		this.fitViewAfterLoad = config.fitViewAfterLoad;
		
		if(this.repeatEvery && this.repeatEvery != 0) {
			this.runner = new Ext.util.TaskRunner();
			this.task = this.runner.start({
				run : this.doAction(),
				interval : this.repeatEvery
			});	
		}
		
		this.toolTipWnd = Ext.create('CueGis.plugins.ExtJs.ToolTip.View');
	},
	config : {
		url : '',
		params : {},
		repeatEvery : undefined,
		fencingElement : undefined
	},	
	constructor : function() {	
		this.callParent(arguments);
	},
	doAction : function() {	
		var me = this;
		return function() {
			Ext.Ajax.request({
				url : me.url,
				success : function(result) {
					var fences = JSON.parse(result.responseText);					
					me.load({
						fitView : me.fitViewAfterLoad,
						cleanBeforeLoad : me.clearOnLoad,
						data : fences
					});
				}
			});
		}		
	},
	start : function() {
		if(this.runner && this.task) {
			this.runner.start(this.task);
		}		
	},
	stop : function() {
		if(this.runner && this.task) {
			this.runner.stop(this.task);
		}		
	},
	destroy : function() {
		this.stop();
		this.callParent(arguments);
	},
	/*
	 * config.fences - list of fences to load
	 * data = [fence], fence = {geoJson, type=[CIRCLE | POLYGON | RECTANGLE], 
	   config = {strokeColor, fillColor}} 
	 * config.cleanBeforeLoad - true to clear all fences before relaoding
	 */
	load : function(config) {
		
		var me = this;
		var fences = config.data;
		
		if(fences === undefined || fences === null) {
			return;
		}
		
		if(config.cleanBeforeLoad) {
			me.fencingElement.clearAll(me.cuecentGisPallet);
		}
		
		for(var i=0;i<fences.length; i++) {
			var fence = fences[i];
			me.fencingElement.load({
				geoJson : fence.geoJson,
				type : fence.type,
				config : fence.config,
				cuecentGISPallet : me.cuecentGisPallet
			});			
		}		
	}
});