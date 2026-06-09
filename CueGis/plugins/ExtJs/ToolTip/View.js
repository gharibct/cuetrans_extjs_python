Ext.define('CueGis.plugins.ExtJs.ToolTip.View', {
	extend : 'Ext.window.Window',
	autoHeight : true,
	autoWidth : true,
	requires : ['CueGis.plugins.ExtJs.ToolTip.Controller'],
	controller : 'CueGisToolTipController',
	title : 'Properties',
	maxHeight : 600,
	minHeight : 300,
	minWidth : 500,
	maxWidth : 1200,
	autoScroll : true,
	items : [{
		xtype : 'grid',
		width : 500,
		height : 500,
		hideHeaders : true,
		columnLines : true,
		rowLines : true,
		reference : 'propertyGrid',
		store : new Ext.data.JsonStore({
			data : [],
			fields : ['key', 'value']
		}),
		columns : [{
			dataIndex : 'key',
			flex : 1
		}, {
			dataIndex : 'value',
			flex : 2
		}]
	}],	
	closeAction : 'hide',
	initComponent : function() {
		this.callParent(arguments);
	},
	constructor : function() {
		this.callParent(arguments);
	},
	initConfig : function() {
		this.callParent(arguments);
	},
	showToolTip : function(obj, pid,trackingElement, cuecentGisPallet, wnd, x, y) {
		var grid = this.lookup('propertyGrid');
		var dataToLoad = [];
		var metaDatas = pid.metaData?pid.metaData.metaData:undefined;
		if(metaDatas) {
			for(key in metaDatas) {
				if(metaDatas.hasOwnProperty(key)) {
					dataToLoad.push({
						key : key,
						value : metaDatas[key]
					});
				}
			}
		}		
		if(grid !== undefined) {
			console.log(dataToLoad);
			grid.getStore().loadData(dataToLoad);
		}
		this.showAt(x,y);
	},
	showClusterToolTip : function(dataToLoad,X,Y) {
			var ClusterInfWindow = Ext.getCmp('ClusterWnd_Elements');
            if (ClusterInfWindow == undefined) {
			ClusterInfWindow = new Ext.Window({
                    id: 'ClusterWnd_Elements',       
                    width: 100,
                    header: false,
                    border: false,
                    tbar: false,
                    bodyStyle: 'padding:1px',
                    layout: 'form',
                    renderTo: Ext.getBody(),
                    constrain: true,
                    items: [{
                        xtype: 'panel',
                        html: dataToLoad
                    }]
                });
				 //ClusterInfWindow.show();                    
                 //ClusterInfWindow.setPagePosition(X - 100, Y - 40);
				}
	},
	showCustomClusterToolTip : function(dataToLoad,X,Y) {
		var ClusterInfWindow = new Ext.Window({
				id: 'TooltipWnd_Elements',       
				width: 200,
				header: false,
				border: false,
				tbar: false,
				bodyStyle: 'padding:1px',
				layout: 'fit',
				renderTo: Ext.getBody(),
				constrain: true,
				closeAction : 'hide',
				items: [{
					xtype: 'panel',
					html: dataToLoad
				}]
			});
			 ClusterInfWindow.show();                    
			 ClusterInfWindow.setPagePosition(X, Y);
	}
})