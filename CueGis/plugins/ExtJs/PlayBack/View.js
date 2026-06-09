Ext.define('CueGis.plugins.ExtJs.PlayBack.View', {
	extend : 'Ext.window.Window',
	autoHeight : true,
	autoWidth : true,
	requires : ['CueGis.plugins.ExtJs.PlayBack.Controller'],
	controller : 'CueGisPlayBackController',
	title : 'Playback Options',
	height : 150,
	width : 320,	
	buttonAlign : 'center',
	bodyStyle : 'padding-left:50px;padding-top:10px;',
// reference	
	items : [{
		xtype: 'container',
		width: 200,
		value: 0,
		increment: 1,
		minValue: 0,
		maxValue: 100,
		id : 'PlayBackSlider'
	},
	{
		 xtype: "container",
		 layout: "column",
		 //columnWidth: plf.getColumnwidth(),
		 //cls: plf.getContainerCls(),
		 id: "TimeTaken",
		 items: [
				{
				 xtype: "label",
				 cls: "c-fieldlabel",
				 labelSeparator: "",
				 html : "Time Taken to Travel :"
				 },
				 {
				  xtype: "displayfield",
				  readOnly: true,
				  value: "",
				  id:"TimeVal"
				 }
		 ]
	}],
	buttons : [{
			text : 'Play',
			handler : 'play'
		}, {
			text : 'Pause',
			handler : 'pause'
		}, {
			text : 'Stop',
			handler : 'stop'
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
	initRoute : function(routeData, gisPallet) {
		
			this.routePlayBack = new RoutePlayBack({
				routeGeoJson : routeData.geoJson,
				duration : 10000,
				icon : 'CueGis/icons/trunkFront.png',
				sliderContainer : document.getElementById('PlayBackSlider'),
				palletObj : gisPallet
			});
			this._gisPallet = gisPallet;			
			this.items.items[1].items.items[1].setValue(routeData.driveTime);
	},
	listeners : {
		show : function() {
			console.log("Showing the window");
		}
	}
})