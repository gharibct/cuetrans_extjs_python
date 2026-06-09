Ext.define('CueGis.plugins.ExtJs.Main', {	
	extend : 'Ext.panel.Panel',
	alias : 'widget.CueGisMap',
	xtype : 'CueGisMap',
	layout : 'hbox',
	listeners : {
				'resize': function () 
				{
					var me = this;
					me._gisPallet.refreshMap();					
				}
			},
	requires : ['CueGis.plugins.ExtJs.ToolBar.View', 
	'CueGis.plugins.ExtJs.ToolBar.Controller', 'CueGis.plugins.ExtJs.ToolTip.View',
	'CueGis.plugins.ExtJs.Actions.LoadPID'],	
	controller : 'CueGisToolBarController',
	config : {
		log : false,
		dataSource : '',
		enablePallet : false,
		enableToolBar : false,
		zoom : 8,
		scale : 'metric',
		center : {
			lat : 13.074838212,
			lng : 80.268259048
		},
		mapId : undefined,
		toolBarGroups : [],
		toolBarConfig : {}
	},
	constructor : function() {		
		this.callParent(arguments);
	},
	initConfig : function() {		
		this.callParent(arguments);
	},
	defaultActions : [{
		action : 'LoadPID',
		id : 'default-loadPID'
	}, {
		action : 'LoadPOI',
		id : 'default-loadPOI'
	}, {
		action : 'LoadFence',
		id : 'default-loadFence'
	}, {
		action : 'LoadRoute',
		id : 'default-loadRoute'
	}],
	initComponent : function() {
		var me = this;
		
		if(me.mapId === undefined) {
			me.mapId = 'CueGisIVMS';
		}
		
		me.reference = me.mapId;

		var cuegisMap =  Ext.create('Ext.panel.Panel', {
			height : me.height,
			width : me.width,
			region:"center",
			reference : me.mapId+'_CueGisMap',
			listeners : {
				'afterrender' : function() {					
					var _dom = cuegisMap.getEl().dom;					
					CueGis.getImplementation({
						log : me.log,
						dataSource : me.dataSource
					}, function(mapImpl) {						
						me._gisPallet = new CuecentGISPallet({
							container : _dom,
							enablePallet : me.enablePallet,
							mapOptions : {
								zoom : me.zoom,
								center : [me.center.lat, me.center.lng],
								scale : me.scale
							}
						}, mapImpl);
						
						me.initMapElements();
						
						me.initActions(function() {
							// callBack fn
							var me = this;
							if(me.startUpAction !== undefined && me.startUpAction != null) {
								if(typeof me.startUpAction == "function") {
									me.startUpAction.call(null, me);
								}
							}
						});
						// Refreshing the Map
						setTimeout(function(){
						  me._gisPallet.refreshMap();
						}, 50);		

						//alert("fire event");
						//Ext.application.fireEvent("aftergisload");
						
					});
				}
			}
		});
		
		me.dashboardPanelPtr = Ext.create('Ext.panel.Panel', {
			//flex:.70,
			region:'west',
			collapsible: true,
			split: true	,
			collapsed : true,
			floating: false
			});
		
		
		/*
		var mapPanelConfig = {			
			flex : 1,
			layout:"border",
			id : me.mapId+'_CueGisMapContainer',
			cls : 'CueGisMapContainer',
			items : [me.dashboardPanelPtr,cuegisMap]
		};			
		*/		
		var mapPanelConfig = {			
			flex : 1,
			layout:"border",
			id : me.mapId+'_CueGisMapContainer',
			cls : 'CueGisMapContainer',
			items : [cuegisMap]
		};
		if(me.enableToolBar) {
			mapPanelConfig.tbar = [Ext.create('CueGis.plugins.ExtJs.ToolBar.View', {
				_tid : me.mapId+"_toolBar",
				tools : me.toolBarGroups,
				toolBarConfig : me.toolBarConfig,
				width : '100%'
			})];			
		}
		
		var cuegisMapContainer = Ext.create('Ext.panel.Panel', mapPanelConfig);
		this.items = [];		
		this.items.push(cuegisMapContainer);
		
		this.callParent(arguments);
	},
	
	initMapElements : function() {		
		var me = this;		
		me._poiElement = new PoiElement({
			isClusteringEnabled:true,
			markerOptions :{		
				icon:"resources/images/ivms_vehicle.png",
				draggable : true
			},
			container : undefined,
			clusterEvents: {
					mouseover : function() {
						console.log("Cluster arguments:",arguments);
				}
			}
		});
		me._gisPallet.addElement(me._poiElement);
		
		me._trackingElement = new TrackingElement({
			isClusteringEnabled:true,
			markerOptions :{		
				icon:"CueGis/icons/toolbar/marker.png",
				draggable : false
			},
			container : undefined,
			events : {
				'click' : function(obj, pid, trackingElement, cuecentGisPallet, wnd, x, y) 
				{	
				var PIDs = arguments[1];				
				var tooltip='';
				Ext.each
					(PIDs,function(pid_obj)
						{						
						tooltip = tooltip.concat(pid_obj.metaData.pid);							
						tooltip = tooltip.concat('<BR>');		
						});	
				me._toolTipWnd.showCustomClusterToolTip(tooltip,x,y);
				
				//me.fireEvent("trackingElementClick",arguments[0],arguments[1]);
				//me._toolTipWnd.showCustomToolTip(obj, pid, trackingElement, cuecentGisPallet, wnd, x, y);
			
				},
				'mouseover' : function() {},
				'mouseout' : function() {
				var ClusterInfWindow = Ext.getCmp('TooltipWnd_Elements');
				if (ClusterInfWindow)
						ClusterInfWindow.close();
				},
				'rightclick' : function(obj, pid, trackingElement, 
					cuecentGisPallet, wnd, x, y) {
					console.log("obj",obj, trackingElement, pid,cuecentGisPallet, wnd, x, y);
					me._contextMenu.showContextMenu(obj, pid, trackingElement, 
					cuecentGisPallet, wnd, x, y);
				}
			},
				clusterEvents: 
				{
					'mouseover' : function() {
						var PIDs = arguments[1];
						var tooltip='<B>PIDs:<B> <BR>';
						console.log("Cluster arguments:",PIDs.length);
						Ext.each
						(PIDs,function(pid_obj)
							{
							console.log("Ind obj",pid_obj);
							tooltip = tooltip.concat(pid_obj.metaData.pid);							
							tooltip = tooltip.concat('<BR>');		
							});						
						console.log("Cluster tooltip:",tooltip);
						//showClusterToolTip(tooltip);
						//console.log("arguments",arguments);
						var X = arguments[0].originalEvent.clientX;
						var Y = arguments[0].originalEvent.clientY;
						me._toolTipWnd.showClusterToolTip(tooltip,X,Y);
						//me.fireEvent("ClusterClick",tooltip);
						
					},	
					"mouseout" : function(){
						
						var ClusterInfWindow = Ext.getCmp('ClusterWnd_Elements');
						if (ClusterInfWindow)
								ClusterInfWindow.close();
					},	
					
				}
		});
		me._gisPallet.addElement(me._trackingElement);
		me._toolTipWnd = Ext.create('CueGis.plugins.ExtJs.ToolTip.View');
				
		console.log(me);
		me._contextMenu = Ext.create('CueGis.plugins.ExtJs.ContextMenu.View', {
			menus : me.contextMenus
		});
		
		me._fencingElement = new FencingElement({
			isClusteringEnabled:true,
			fenceOptions :{
				strokeColor : '#04B404',
				strokeOpacity : 0.6,
				fillColor : '#A9E2F3',
				fillOpacity : 0.2,
				draggable : true,
				editable : true
			},
			container : undefined
		});
		me._gisPallet.addElement(me._fencingElement);
		
		me._lineBufferElement = new LineBufferElement({
			container : undefined,
			lineOptions : {
				strokeColor : '#04B404',
				strokeOpacity : 0.6,
				strokeWeight : 3
			},
			bufferOptions : {
				strokeColor : '#A9E2F3',
				strokeOpacity : 1,
				fillColor : '#A9E2F3',
				fillOpacity : 0.2
			},
			bufferWidth : 100
		});
		me._gisPallet.addElement(me._lineBufferElement);
		
		me._measureTool = new MeasureTool({
			container : undefined,
			lineConfig : {
				strokeColor : '#086A87',
				fillColor : '#086A87',
				draggable : false,
				editable : false,
				//toolTipCls : 'measureToolTip'								
			},
			polygonConfig : {
				strokeColor : '#086A87',
				strokeOpacity : 0.6,
				//fillColor : '#FE9A2E',
				fillColor : '#086A87',
				fillOpacity : 0.2,
				//toolTipCls : 'measureToolTip',
				//labelCls : 'measureLabel'								
			},
			circleConfig : {
				strokeColor : '#086A87',
				strokeOpacity : 0.6,
				//fillColor : '#CEECF5',
				fillColor : '#086A87',
				fillOpacity : 0.2,
				labelCls : 'measureLabel'									
			},							
			toolType : 'polygon',	
			callBack : function(data) {				
				me._measureToolWnd.lookup('distance').setValue(data.measurement + 
				" " + me._measureTool.getUnitLabel());
			}
		}, me._gisPallet);
		me._gisPallet.addElement(me._measureTool);
		

		me._drawTool = new DrawTool({
			toolType : 'polygon',
			callBack : function() {					
				me._drawTool.continueDrawing();
				me._gisPallet.updateCurrentElement(me._drawTool);
			}
		}, me._gisPallet);		
		me._gisPallet.addElement(me._drawTool);
		
		me._queryByElement = new FencingElement({
			isClusteringEnabled:true,
			fenceOptions :{
				strokeColor : '#8904B1',
				strokeOpacity : 0.6,
				fillColor : '#E3CEF6',
				fillOpacity : 0.2,
				draggable : true,
				editable : true
			},
			container : undefined,
			queryOption : {
				callBack : function(){}
			}
		});
		me._gisPallet.addElement(me._queryByElement);
		
		me._routeElement = new RouteElement({});
		me._gisPallet.addElement(me._routeElement);
	},
	
	initActions : function(callBack) {
		
		var actions = this.actions || [];
		actions = actions.concat(this.defaultActions);
		
		this.actionsCache = [];
		var me = this;
		if(actions && actions.length>0) {
			for(var index=0; index<actions.length; index++) {
				var action = actions[index];
				switch(action.action) {
					case "LoadPID":	
						var LoadPID = Ext.create('CueGis.plugins.ExtJs.Actions.LoadPID');
						LoadPID.init({
							id : action.id,
							url : action.url,								
							repeatEvery : action.updateInterval?action.updateInterval*1000 : 0,
							trackingElement : me._trackingElement,
							cuecentGisPallet : me._gisPallet
						});
						me.actionsCache.push(LoadPID);					
						break;
					case "LoadPOI" : 
						var LoadPOI = Ext.create('CueGis.plugins.ExtJs.Actions.LoadPOI');
						LoadPOI.init({
							id : action.id,
							url : action.url,								
							repeatEvery : action.updateInterval?action.updateInterval*1000 : 0,
							poiElement : me._poiElement,
							cuecentGisPallet : me._gisPallet
						});
						me.actionsCache.push(LoadPOI);					
						break;
					case "LoadFence" : 
						var LoadFence = Ext.create('CueGis.plugins.ExtJs.Actions.LoadFence');
						LoadFence.init({
							id : action.id,
							url : action.url,								
							repeatEvery : action.updateInterval?action.updateInterval*1000 : 0,
							fencingElement : me._fencingElement,
							cuecentGisPallet : me._gisPallet
						});
						me.actionsCache.push(LoadFence);					
						break;
					case "LoadRoute" : 
						var LoadRoute = Ext.create('CueGis.plugins.ExtJs.Actions.LoadRoute');
						LoadRoute.init({
							id : action.id,
							url : action.url,								
							repeatEvery : action.updateInterval?action.updateInterval*1000 : 0,
							routeElement : me._routeElement,
							cuecentGisPallet : me._gisPallet,
							poiElement : me._poiElement
						});
						me.actionsCache.push(LoadRoute);					
						break;
				}
			}
		}
		
		if(callBack) {
			callBack.call(me);
		}
	},
	
	destroy : function() {
		console.log("Inside destruction");
		this.destroyActions();
		this.callParent(arguments);
	},
	
	destroyActions : function() {
		for(var index=0;index<this.actionsCache.length;index++) {
			var action = this.actionsCache[index];
			action.destroy();
		}
	},
	
	getAction : function(id) {
		for(var i=0;i<this.actionsCache.length;i++) {
			var action = this.actionsCache[i];
			if(action.id && action.id == id) {
				return action;
			}
		}
	},
	
	loadPOI : function(pois) {
		var action = this.getAction('default-loadPOI');
		if(action) {
			action.load(pois);
		}		
	},
	
	loadPID : function(pids) {
		var action = this.getAction('default-loadPID');
		if(action) {
			action.load(pids);
		}		
	},
	
	loadFence : function(fences) {
		var action = this.getAction('default-loadFence');
		if(action) {
			action.load(fences);
		}
	},
	
	loadRoute : function(routeData) {
		var action = this.getAction('default-loadRoute');
		if(action) {
			action.load(routeData);
		}
		if(routeData.showPlayBack) {
			action.showPlayBack(routeData);
			// show route playback control window
		}
		if(routeData.startPlaying) {
			action.startPlayBack(routeData);
			// start playing the animation
		}
	},
	
	enableQBF : function(config) {
		var me = this;
		if(config.type) {
			this._queryByElement.updateFenceType(config.type);
		}		
		if(config.callBack) {
			this._queryByElement.setFenceDrawCallBack(function(fencingElement){
				config.callBack.call(null, fencingElement.exportGeoJson(fencingElement.currentFence, me._gisPallet));
			});
		}
		this._gisPallet.updateCurrentElement(this._queryByElement);		
	},
	
	clearQBF : function() {
		this._queryByElement.clearAll(this._gisPallet);
	}
})