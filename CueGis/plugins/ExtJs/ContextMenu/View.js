Ext.define('CueGis.plugins.ExtJs.ContextMenu.View', {
	extend : 'Ext.window.Window',
	autoHeight : true,
	autoWidth : true,
	minHeight : 30,
	requires : ['CueGis.plugins.ExtJs.ContextMenu.Controller'],
	controller : 'CueGisContextMenuController',	
	autoScroll : true,
	header : false,
	_menu : {},
	config : {
		menus : []
	},	
	closeAction : 'hide',
	initComponent : function() {
		this.initMenus();
		this.callParent(arguments);
	},
	constructor : function() {
		this.callParent(arguments);
	},
	initConfig : function() {
		this.callParent(arguments);
	},
	listeners : {		
		'focusleave' : function() {			
			this.hide();
		}
	},
	initMenus : function() {
		this.items = [];
		var menus = this.getMenus();
		
		for(var key in menus) {
			if(menus.hasOwnProperty(key)) {
				this._menu[key] = {};				
				var objType = menus[key];
				console.log("Menus ------------------",menus);
				
				for(var catKey in objType) {
					if(objType.hasOwnProperty(catKey)) {
						var catMenus = objType[catKey];						
						var menuCmp = {
							xtype : 'menu',		
							floating : false,
							reference : 'contextMenu',		
							items : []
						};			
						for(var i=0;i<catMenus.length;i++) {
							var menu = catMenus[i];
							menuCmp.items.push({
								text : menu.text,
								icon : menu.icon,
								handler : 'genericMenuHandler',
								customHandler : menu.handler,
								type : key,
								category : catKey,
								action : menu.action								
							});
						}
						this._menu[key][catKey] = menuCmp;
					}
				}
			}
		}
	},
	showContextMenu : function(evtObj, obj, mapElement, cuecentGisPallet, wnd, x, y) {
				
		var type;
		if(mapElement instanceof PoiElement) {
			type = "poi";
			console.log("POI Element");
		} else if(mapElement instanceof TrackingElement) {
			type = "pid";
			console.log("Thius PID Element");
		}
		
		if(type === undefined) {
			throw "type not found";
		}
		console.log(obj);
		console.log(obj.metaData);
		if(obj.metaData == undefined) {
		console.log ("MetaData not found");
			throw "MetaData not found";
		}
		if(obj.metaData.metaData.category === undefined) {
			throw "category not found";
		}
		console.log(this._menu[type]);
		var menuItems = this._menu[type][obj.metaData.metaData.category];
		console.log("menuItems", menuItems);
		
		if(menuItems == undefined) {
			return;
		}
		if(menuItems.items && menuItems.items.length == 0) {
			return;
		}		
		
		this.removeAll();
		this.add(Ext.create('Ext.panel.Panel', {	
			header : false,
			autoHeight : true,			
			items : menuItems
		}));		
				
		this.showAt(x,y);
		this.cueGisObj = {
			event : evtObj,
			entity : obj,
			element : mapElement,
			gisPallet : cuecentGisPallet,
			x : x,
			y : y
		};
	}	
});