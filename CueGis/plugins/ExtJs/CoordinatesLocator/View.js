Ext.define('CueGis.plugins.ExtJs.CoordinatesLocator.View', {
	extend : 'Ext.window.Window',
	height : 190,
	width : 380,
	title : 'Coordinates Locator',
	requires : ['CueGis.plugins.ExtJs.CoordinatesLocator.Controller'],
	controller : 'CueGisCoordinatesLocatorController',
	bodyStyle : 'padding:10px',
	layout : 'form',
	defaultType : 'textfield', // ToDo : Change to numberfield with precision upto a valid lat/lng
	defaults : {
		hideTrigger : true
	},
	items : [{
		fieldLabel : 'Latitude',
		reference : 'latitude'
	}, {
		fieldLabel : 'Longitude',
		reference : 'longitude'
	}],
	buttons : [{
		text : 'Show it on Map',
		handler : 'onShowItInMap'
	}, {
		text : 'Pick from Map',
		handler : 'onPickFromMap'
	}, {
		text : 'Show information',
		handler : 'onShowInformation'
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