Ext.define('CueGis.plugins.ExtJs.AnnotationTool.View', { 
	extend : 'Ext.window.Window',
	height : 320,
	autoWidth : true,	
	title : 'Tools',
	requires : ['CueGis.plugins.ExtJs.AnnotationTool.Controller'],
	controller : 'CueGisAnnotationToolController',
	bodyStyle : 'padding:10px',	
	buttonAlign : 'center',
	buttons : [{		
		icon : 'CueGis/icons/drawing/clearAll.png',
		scale : 'medium',
		handler : 'onClearAllAnnotation'
	}],
	tbar : [{
		xtype : 'image',
		width : 25,
		height : 25,
		src : 'CueGis/icons/drawing/colorboard.png'
	}, {
			text : 'Color',
			reference : 'selectedColor',
			menu : Ext.create('Ext.menu.ColorPicker', {
				value: '000000',
					listeners : {
						'select' : 'onColorSelect'
					}
			})
	}],
	items : [{
		xtype : 'toolbar',
		layout : {
			type : 'table',
			columns : 1
		},
		vertical : true,
		defaults : {
			width : 100,
			handler : 'onAnnotationToolSelect'
		},		
		items : [			
			{
				text : 'Point',			
				id : 'CueGisAnnotationToolPoint'
				//src : 'CueGis/icons/drawing/point.png'
			}, {				
				text : 'Line',
				id : 'CueGisAnnotationToolLine'
				//src : 'CueGis/icons/drawing/line.png'
			}, {
				text : 'Polygon',
				id : 'CueGisAnnotationToolPolygon'
				//src : 'CueGis/icons/drawing/polygon.png'
			}, {
				text : 'Rectangle',
				id : 'CueGisAnnotationToolRectangle'
				//src : 'CueGis/icons/drawing/rectangle.png'
			}, {
				text : 'Circle',
				id : 'CueGisAnnotationToolCircle'
				//src : 'CueGis/icons/drawing/circle.png'
			}, {
				text : 'Text',
				id : 'CueGisAnnotationToolText'
				//src : 'CueGis/icons/drawing/text.png'
			}]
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