Ext.define('CueGis.plugins.ExtJs.Actions.LoadRoute', {
	extend : 'Ext.Class',	
	init : function(config) {	
		this.url = config.url;	
		this.id = config.id;
		this.routeElement = config.routeElement;	
		this.cuecentGisPallet= config.cuecentGisPallet;
		this.poiElement = config.poiElement;		
		this.mapWnd = config.mapWnd;
		
		this.playBackWnd = Ext.create('CueGis.plugins.ExtJs.PlayBack.View');
		
		if(this.repeatEvery && this.repeatEvery != 0) {
			this.runner = new Ext.util.TaskRunner();
			this.task = this.runner.start({
				run : this.doAction(),
				interval : this.repeatEvery
			});	
		}		
	},
	config : {
		url : '',
		params : {}		
	},	
	constructor : function() {	
		this.callParent(arguments);
	},
	refresh : function(config) {
		this.journeyPlanNumber = config.jpNo;		
		this.routeElement.clearAll();
		this.poiElement.clearAll(this.cuecentGisPallet);		
		this.doAction();
	},
	doAction : function() {		
		var routeAction = this;
		Ext.Ajax.request({			
			url : this.url,
			params : this.queryParams,
			success : function(result) {
				var processedData = JSON.parse(result.responseText);				
				routeAction.load(processedData);
			}
		});
	},
	start : function() {
		
	},
	stop : function() {
		
	},
	destroy : function() {		
		this.callParent(arguments);
	},
	load : function(routeData) {
		var routeAction = this;
		routeAction.routeElement.drawRoute(
			routeData.geoJson,
			{
				useRouteFinder : routeData.useRouteFinder,
				strokeColor : routeData.strokeColor || "RED",				
				showDirection : routeData.showDirection,
				fitView : routeData.fitView
			},
			routeAction.cuecentGisPallet,
			routeData.callBack
		);
	},
	
	showPlayBack : function(routeData) {
		this.playBackWnd.show();
		this.playBackWnd.initRoute(routeData, this.cuecentGisPallet);		
	},
	
	startPlayBack : function() {
		
	},
	
	_loadPoints : function() {
		var defaultMarkerOptions  = {
			icon : 'CueGis/icons/route/point.png',
			draggable : false
		};
		if(processedData.device_array && processedData.device_array.length>0) {
			var currentLocation = processedData.device_array[0];
								
			routeAction.poiElement.loadPOI({
				latitude : parseFloat(currentLocation.latitude),
				longitude : parseFloat(currentLocation.longitude),
				markerOptions : {
					icon : 'CueGis/icons/trunkFront.png',
					draggable : false
				}
			}, routeAction.cuecentGisPallet);				
		}				
		if(processedData.route_Data_array) {
			var geoJson = {};
			geoJson.coordinates = [];
			var lastPoint = processedData.route_Data_array.length-1;
			for(var index=0;index<processedData.route_Data_array.length;index++) {
				var markerOption;
				if(index == 0) {
					markerOption = {
						icon : 'CueGis/icons/route/source.png',
						draggable : false
					};
				} else if(index == lastPoint) {
					markerOption = {
						icon : 'CueGis/icons/route/destination.png',
						draggable : false
					};
				} else {
					markerOption = defaultMarkerOptions;
				}
			
				var wayPoint = processedData.route_Data_array[index];
				var temp = [];
				
				temp.push(wayPoint.LONGITUDE);
				temp.push(wayPoint.LATITUDE);
				geoJson.coordinates.push(temp);
				
				markerOption.text = {
					data : "Seq : "+(parseInt(wayPoint.SEQNO)+1),
					scale : 1,
					color : 'DarkBlue'
				}
				routeAction.poiElement.loadPOI({
					latitude : parseFloat(wayPoint.LATITUDE),
					longitude : parseFloat(wayPoint.LONGITUDE),
					markerOptions : markerOption,	
					toolTip : wayPoint.ROUTE_CODE+":"+wayPoint.LOC_NAME
				}, routeAction.cuecentGisPallet);	
			};			
		}
	}
})