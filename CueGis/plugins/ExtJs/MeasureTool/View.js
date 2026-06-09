Ext.define('CueGis.plugins.ExtJs.MeasureTool.View', {
	extend : 'Ext.window.Window', // ToDo - Add listener for wnd show event
	height : 150,
	width : 400,
	title : 'Measure Tools',
	requires : ['CueGis.plugins.ExtJs.MeasureTool.Controller',
	'CueGis.plugins.ExtJs.MeasureTool.Units'],
	controller : 'CueGisMeasureToolController',
	bodyStyle : 'padding:10px',
	layout : 'form',	
	items : [{
		xtype : 'combo',
		fieldLabel : 'Unit',
		reference : 'unit',
		store : Ext.create('CueGis.plugins.ExtJs.MeasureTool.Units'),
		displayField : 'value',
		valueField : 'id',
		queryMode : 'local',
		editable : false,
		forceSelection : true,
		listeners : {
			'change' : 'onUnitChange'
		}
	}, {
		xtype : 'displayfield',
		fieldLabel : 'Distance/Area',
		reference : 'distance'
	}],
	buttons : [{
		text : 'Line',
		handler : 'onUpdateToolType'
	}, {
		text : 'Polygon',
		handler : 'onUpdateToolType'
	}, {
		text : 'Circle',
		handler : 'onUpdateToolType'
	}, {
		text : 'Clear All',
		handler : 'onClearAll'
	}],
	closeAction : 'hide',
	constructor : function() {
		this.callParent(arguments);
	},
	initComponent : function() {
		this.callParent(arguments);
	},
	listeners : {
		'show' : 'onWindowShow'
	}
});