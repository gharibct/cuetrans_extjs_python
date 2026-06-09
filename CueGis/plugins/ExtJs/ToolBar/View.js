Ext.define('CueGis.plugins.ExtJs.ToolBar.View', {
	extend : 'Ext.toolbar.Toolbar',
	dock : 'top',	
	reference : 'CueGisToolBar',
	cls : 'CueGisToolBar',
	requires : ['CueGis.plugins.ExtJs.ToolBar.ImageWithToolTip', 'CueGis.plugins.ExtJs.ToolBar.Tools'],
	defaultType : 'image',
	defaults : {
		width : 25,
		height : 25
	},
	constructor : function() {		
		this.callParent(arguments);
	},
	config : {
		tools : []
	},
	initConfig : function() {		
		this.callParent(arguments);
	},
	initComponent : function() {		
		this.items = [];		
		this.updateToolGroups();
		
		if(this.tools == undefined || this.tools.length ==0) {
			this.items = this.addAll();
		} else {
			var toolGroups = CueGis.plugins.ExtJs.ToolBar.Tools.toolGroups;
			for(var i=0;i<this.tools.length; i++) {
				var tool = this.tools[i];				
				for(var key in toolGroups) {
					if(toolGroups.hasOwnProperty(key)) {
						if(tool.indexOf(key) != -1) {
							this.items = this.items.concat(toolGroups[key]);
							this.items.push({
								xtype : 'tbseparator',
								width : 2
							});
						}							
					}
				}
			}
			
			if(this.items.length>0){
				if(this.items[this.items.length-1].xtype == 'tbseparator') {
					this.items.pop();
				}				
			}
		}	
		this.callParent(arguments);
	},
	addAll : function() {
		var tools = [];
		var toolGroups = CueGis.plugins.ExtJs.ToolBar.Tools.toolGroups;
		for(var key in toolGroups) {
			if(toolGroups.hasOwnProperty(key)) {				
				tools = tools.concat(toolGroups[key]);
				tools.push({
					xtype : 'tbseparator',
					width : 2
				});
			}
		}
		tools.pop();
		return tools;
	},
	updateToolGroups : function() {
		var toolBarConfig = this.toolBarConfig;
		var toolGroups = CueGis.plugins.ExtJs.ToolBar.Tools.toolGroups;
		if(toolBarConfig == undefined || toolBarConfig == null) {
			return;
		}
		
		if(!toolGroups) {
			toolGroups = {};
		}
		
		for(var toolBarGroup in toolBarConfig) {
			if(toolBarConfig.hasOwnProperty(toolBarGroup)) {
				toolGroups[toolBarGroup] = [];
				var tools = toolBarConfig[toolBarGroup];
				for(var toolIndex=0;toolIndex<tools.length; toolIndex++) {
					var toolConfig = tools[toolIndex];
					var fn = function(){};
					var tool = {};
					tool.xtype = "imageWithToolTip";
					tool.src = toolConfig.icon;					
					tool.clickHandler = toolConfig.handler;	
					tool.toolTip = toolConfig.toolTip;
					
					if(typeof tool.clickHandler == "string") {
						if(window[tool.clickHandler] && typeof window[tool.clickHandler] == "function") {
							fn = window[tool.clickHandler];
						} else {
							if(tool.clickHandler.indexOf(".") != -1) {
								var hierarchies = tool.clickHandler.split(".");
								var parent = window;
								for(index in hierarchies) {
									var currentGen = hierarchies[index];
									if(parent[currentGen]) {
										parent = parent[currentGen]; 
									}
								}
								fn = parent;
							}
						}
					} else if(typeof tool.clickHandler == "function") {
						fn = tool.clickHandler;
					}					
					tool.listeners = {
						click : {
							element : 'el',
							fn : fn
						}
					};
					
					toolGroups[toolBarGroup].push(tool);
				}
			}
		}		
	}
});