Ext.define('CueGis.plugins.ExtJs.Actions.LoadPID', {
	extend : 'Ext.Class',	
	init : function(config) {
		this.url = config.url;	
		this.id = config.id;
		this.trackingElement = config.trackingElement;	
		this.cuecentGisPallet = config.cuecentGisPallet;
		this.repeatEvery = config.repeatEvery;
		this.clearOnLoad = config.clearOnLoad;
		this.fitViewAfterLoad = config.fitViewAfterLoad;
		this.clusterEvents=config.clusterEvents;
		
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
		trackingElement : undefined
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
					var pids = JSON.parse(result.responseText);					
					me.load({
						fitView : me.fitViewAfterLoad,
						cleanBeforeLoad : me.clearOnLoad,
						data : pids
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
	load : function(config) {
		var me = this;
		if(config.cleanBeforeLoad) {
			me.trackingElement.clearAll(me.cuecentGisPallet);
		}
		
		me.trackingElement.loadTrackingElements({
			items : config.data,
			fitView : config.fitView,
			callBack : config.callBack,
			clusterEvents:config.clusterEvents
		});
	}
})