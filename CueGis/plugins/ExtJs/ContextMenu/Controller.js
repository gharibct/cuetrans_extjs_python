Ext.define('CueGis.plugins.ExtJs.ContextMenu.Controller', {
	extend : 'Ext.app.ViewController',
	alias : 'controller.CueGisContextMenuController',
	onShowDataInContextMenu : function(obj, pid,trackingElement, cuecentGisPallet, wnd, x, y) {
		var refs = this.getReferences();
		console.log(this);
		console.log(refs)
	},
	genericMenuHandler : function(menu) {
		
		var view = this.getView();
		var cueGisObj = view.cueGisObj;
		var fn = undefined;
		view.hide();
		if(menu.customHandler) {
			if(typeof menu.customHandler == "string") {
				if(window[menu.customHandler] && typeof window[menu.customHandler] == "function") {
					fn = window[menu.customHandler];
				} else {
					if(menu.customHandler.indexOf(".") != -1) {
						var hierarchies = menu.customHandler.split(".");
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
			} else if(typeof menu.customHandler == "function") {
				fn = menu.customHandler;
			}
			
			if(fn !== undefined) {
				fn.call(null, menu.type, menu.category, menu.action, cueGisObj);
			}
		}
	}
});