Ext.define('CueGis.plugins.ExtJs.ToolBar.Tools', {
	alias : 'CueGisTools',
	singleton : true,
	requires : ['CueGis.plugins.ExtJs.ToolBar.SearchByFields'],
	toolGroups :  {
		basic : [
			{
				xtype : 'imageWithToolTip',		
				src : 'CueGis/icons/toolbar/clear.png',
				listeners : {
					el : {
						click : 'onClearSelection'
					}			
				},
				toolTip : 'Clear Selection'
			}, 
			{
				xtype : 'imageWithToolTip',
				width : 25,
				height : 25,
				src : 'CueGis/icons/toolbar/clearAll.png',
				listeners : {
					el : {
						click : 'onClearAll'
					}
				},
				toolTip : 'Clear All'
			},
			{
				xtype : 'imageWithToolTip',
				src : 'CueGis/icons/toolbar/Full_View.png',
				listeners : {
					el : {
						click : 'onFitView'
					}
				},
				toolTip : 'Zoom to fit tracking elements'
			}
		],
		mapLayers : [
			{
				xtype : 'imageWithToolTip',
				src : 'CueGis/icons/toolbar/Street_View.png',
				listeners : {
					el : {
						click : 'onStreetView'
					}
				},
				toolTip : 'Street View'
			}, 
			{
				xtype : 'imageWithToolTip',
				src : 'CueGis/icons/toolbar/Satellite_View.png',
				listeners : {
					el : {
						click : 'onSatelliteView'
					}
				},
				toolTip : 'Satellite View'
			}, 
			{
				xtype : 'imageWithToolTip',
				src : 'CueGis/icons/toolbar/Topographic_View.png',
				listeners : {
					el : {
						click : 'onTerrainView'
					}
				},
				toolTip : 'Topographic View'
			}
			/*{
				xtype : 'image',
				src : 'CueGis/icons/toolbar/Satellite_View.png',
				listeners : {
					el : {
						click : 'onHybridView'
					}
				},
				toolTip : 'Topographic View'
			}	*/
		],
		geoCode : [
			{
				xtype : 'imageWithToolTip',
				src : 'CueGis/icons/toolbar/Lat_Long_Locator.png',
				listeners : {
					el : {
						click : 'addPoiAtLatLng'
					}
				},
				toolTip : 'Latitude Longitude Locator'
			}, 
			{
				xtype : 'imageWithToolTip',
				src : 'CueGis/icons/toolbar/Geo_Address.png',
				listeners : {
					el : {
						click : 'addPoiAtAddress'
					}
				},
				toolTip : 'Geo Address'
			}
		],
		fence : [
			{
				xtype : 'imageWithToolTip',
				src : 'CueGis/icons/toolbar/polygon.png',
				listeners : {
					el : {
						click : 'drawPolygonFence'
					}
				},
				toolTip : 'Draw Polygon Fence'
			}, 
			{
				xtype : 'imageWithToolTip',
				src : 'CueGis/icons/toolbar/Circle.png',
				listeners : {
					el : {
						click : 'drawCircleFence'
					}
				},
				toolTip : 'Draw Circular Fence'
			}, 
			{
				xtype : 'imageWithToolTip',
				src : 'CueGis/icons/toolbar/Rectangle.png',
				listeners : {
					el : {
						click : 'drawRectangleFence'
					}
				},
				toolTip : 'Draw Rectangular Fence'
			}, 
			{
				xtype : 'imageWithToolTip',
				src : 'CueGis/icons/toolbar/lineBuffer.png',
				listeners : {
					el : {
						click : 'drawLineBuffer'
					}
				},
				toolTip : 'Draw Line Buffer'
			}	
		],
		utils : [
			{
				xtype : 'imageWithToolTip',
				src : 'CueGis/icons/toolbar/Measure.png',
				listeners : {
					el : {
						click : 'showMeasureTool'
					}
				},
				toolTip : 'Measure Tool'
			}, 
			{
				xtype : 'imageWithToolTip',
				src : 'CueGis/icons/toolbar/Drawing_Tools.png',
				listeners : {
					el : {
						click : 'showAnnotationTools'
					}
				},
				toolTip : 'Drawing Tool'
			}
		],
		poi : [			
			{
				xtype : 'imageWithToolTip',		
				src : 'CueGis/icons/toolbar/marker.png',
				listeners : {
					el : {
						click : 'onClearSelection'
					}			
				}
			}
		],
		search : [
			{
				xtype : 'tbfill'
			}, 			
			{
				xtype : 'combo',
				hidden : false,
				forceSelection : true,
				editable : false,
				emptyText : 'Search By',
				width : 175,				
				reference : 'SearchBy',
				store : Ext.create('CueGis.plugins.ExtJs.ToolBar.SearchByFields'),
				queryMode : 'local',
				displayField : 'name',
				valueField : 'id'
			},
			{
				xtype : 'textfield',				
				width : 150,
				reference : 'SearchText',
				emptyText : 'Enter the text to search'
			}, 
			{
				xtype : 'imageWithToolTip',		
				src : 'CueGis/icons/toolbar/search.png',
				listeners : {
					el : {
						click : 'onSearchInMap'
					}			
				},
				toolTip : 'Click to Search'
			}
		]
	}	
});