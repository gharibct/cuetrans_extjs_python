Ext.define('CueGis.plugins.ExtJs.GeoAddress.View', {
	extend : 'Ext.window.Window',
	height : 190,
	width : 380,
	title : 'Geo Address Details',
	requires : ['CueGis.plugins.ExtJs.GeoAddress.Controller'],
	controller : 'CueGisGeoAddressController',
	bodyStyle : 'padding:10px',
	layout : 'form',	
	items : [{
		xtype : 'textarea',
		fieldLabel : 'Address',
		reference : 'address'
	}],
	buttons : [{
		text : 'Show it on Map',
		handler : 'onShowItInMap'
	}, {
		text : 'Pick from Map',
		handler : 'onPickFromMap'
	}],
	closeAction : 'hide',
	constructor : function() {
		this.callParent(arguments);
	},
	initComponent : function() {
		this.callParent(arguments);
	},
	listeners : {
		show : 'onWindowShow'
	}
});