GisTester = {
	showWeather : false
};
CueGis.Pallete = {

        cuecentGISPallet : undefined,

        getCuecentGISPallet : function() {
            return this.cuecentGISPallet;
        },

        fencingElement : undefined,

        getFencingElement : function() {
            return this.fencingElement;
        },

        searchFenceElement : undefined,	

        getSearchFenceElement : function(){
            return this.searchFenceElement;
        },

        poiElement : undefined,

        getPoiElement : function() {
            return this.poiElement;
        },

        trackingElement : undefined,

        getTrackingElement : function() {
            return this.trackingElement;
        },

        lineBufferElement : undefined,

        getLineBufferElement : function() {
            return this.lineBufferElement;
        },

        routeElement : undefined,

        getRouteElement : function() {
            return this.routeElement;
        },

        zoomContainer : undefined,

        freeHandRectangleElement : undefined,

        getFreeHandRectangleElement : function() {		
            return this.freeHandRectangleElement;
        },

        init : function(cuecentGisPallet) {
			
            CueGis.Pallete.cuecentGISPallet = cuecentGisPallet;			
			
            var items = CueGis.uiConfig.items;
            var DOM = CueGis.utils.DOM;

            var pallete = DOM.createElement({
                element : 'DIV',
                attr :{
                    id : "verticalToolBar"
                }
            }, cuecentGisPallet._parentContainer, true);

            for(index in items) {
                var item = items[index];

                if(typeof item == "function") {
                    continue;
                }

                var root = DOM.createElement({
                    element : 'DIV',
                    attr : {
                        "class" : "menu",
                        "id" : item.id,
                        "title" : item.toolTip
                    }
                }, pallete);

                var menuTitle = DOM.createElement({
                    element : 'DIV',
                    attr : {
                        "class" : "menuTitle",
                        "id" : item.id+"_name"
                    },
                    text : item.name
                }, root); 

                if(item.id == "CueGis_Pallete_Fence") {
                    CueGis.Pallete.fencingElement = new FencingElement({
                        container : undefined,
                        fenceOptions :{
                            strokeColor : '#FF4000',
                            strokeOpacity : 0.6,
                            fillColor : '#FF4000',
                            fillOpacity : 0.2,
                            draggable : true,
                            editable : true
                        },
                        events : item.fenceEvents,
                        isClusteringEnabled : true
                    });
                    cuecentGisPallet.addElement(CueGis.Pallete.fencingElement);
                } else if(item.id == "CueGis_Pallete_POI") {
                    CueGis.Pallete.poiElement = new PoiElement({
                        container : root,
                        markerOptions :{					
                            draggable : true,
                        },
                        events : item.poiEvents,
                        isClusteringEnabled : true,
						clusterEvents : item.clusterEvents
                    });
                    cuecentGisPallet.addElement(CueGis.Pallete.poiElement);
					
					try {
						ClusterViewer = ClusterViewer;
					} catch(e) {
						ClusterViewer = undefined;
					}	
					if(ClusterViewer) {
						cuecentGisPallet.addDragHandler(function(){
							if(ClusterViewer._overLay) {
								ClusterViewer.hide();
							}						
						});
						cuecentGisPallet.addZoomHandler(function(){
							if(ClusterViewer._overLay) {
								ClusterViewer.hide();
							}						
						})
						
						ClusterViewer.setItemHandler(function(coords, data, obj) {						
							var menu = new Ext.menu.Menu({
								items : [{
									text : 'Name',
									handler : function() {
										Ext.Msg.alert("Name", obj._toolTip);
									}
								}, {
									text : 'Pan',
									handler : function() {
										CueGis.Pallete.poiElement.pan(obj);
									}
								}, {
									text : 'Pan & Zoom',
									handler : function() {
										CueGis.Pallete.poiElement.pan(obj, true);
									}
								}, {
									text : 'Focus',
									handler : function() {
										CueGis.Pallete.poiElement.pan(obj, true);
										CueGis.Pallete.poiElement.highlight(obj, {
											animation : true
										});
									}
								}]
							});
							menu.showAt(coords);						
						});					
					}
                } 


                for(childIndex in item.childrens) {

                    var child = item.childrens[childIndex];

                    if(typeof child == "function") {
                        continue;
                    }
                    var childEle = DOM.createElement({
                        element : 'DIV',
                        attr : {
                            "class" : "menuItem",
                            "data" : JSON.stringify(child),
                            "id" : child.id,
                            "title" : child.toolTip
                        }
                    }, root);

                    var childImg = DOM.createElement({
                        element : 'IMG',
                        attr : {
                            "src" : child.icon
                        }
                    }, childEle);

                    if(child.id == "CueGis_Pallete_Search_TrackingElements") {

                        CueGis.Pallete.searchFenceElement = new FencingElement({
                            container : childEle,
                            fenceOptions :{
                                strokeColor : '#FFBF00',
                                strokeOpacity : 0.6,
                                fillColor : '#FFBF00',
                                fillOpacity : 0.2,
                                draggable : true,
                                editable : true
                            },
                            fenceType : 'CIRCLE',
                            fenceRadius : 1000,
                            events : child.findEvents
                        });
                        cuecentGisPallet.addElement(CueGis.Pallete.searchFenceElement);

                        CueGis.Pallete.trackingElement = new TrackingElement({
                            markerOptions : {
                                draggable : true,
                                icon : 'CueGis/icons/vehicle.png'
                            },
                            isClusteringEnabled : true,
                            clusterConfig : {
                                fillColor : '#FFCC00',
                                strokeColor : '#336688'
                            },
                            events : child.trackingElementEvents,
							clusterEvents :{
								"mouseover" : function(evt, members){
									showClusterMessage(evt, members);
								},
								"mouseout" : function(evt, members){
									hideClusterMessage(evt, members);
								}
							}
                        }, cuecentGisPallet);
                        cuecentGisPallet.addElement(CueGis.Pallete.trackingElement);
                    }

                    /**
                     * Added the distance element in the pallete
                     * @vm111445
                     */
                    if(child.id == "CueGis_Pallete_Others_distanceElement"){
                        CueGis.Pallete.MeasureTool = new MeasureTool({
                            container : childEle,
                            lineConfig : {
                                strokeColor : '#086A87',
                                fillColor : '#086A87',
                                draggable : false,
                                editable : false,
								//toolTipCls : 'measureToolTip'								
                            },
                            polygonConfig : {
                                strokeColor : '#FE9A2E',
                                strokeOpacity : 0.6,
                                fillColor : '#FE9A2E',
                                fillOpacity : 0.6,
								//toolTipCls : 'measureToolTip',
								//labelCls : 'measureLabel'								
                            },
                            circleConfig : {
                                strokeColor : '#04B431',
                                strokeOpacity : 0.6,
                                fillColor : '#CEECF5',
                                fillOpacity : 0.6,
								labelCls : 'measureLabel'									
                            },							
                            toolType : 'polygon',
                            events : child.events,
							callBack : function(data) {
								//console.log(data);
								Ext.getCmp('showMeasureToolMenu-distance').setValue(data.measurement);
							}
                        }, cuecentGisPallet);
                        cuecentGisPallet.addElement(CueGis.Pallete.MeasureTool);	
                    }


                    /**
                     * Added for free hand rectangle drawing
                     * @vm111445
                     */

                    if (child.id == "CueGis_Pallete_Search_FreeHandRectangle") {
                        CueGis.Pallete.freeHandRectangleElement = new FencingElement({
                            container : childEle,
                            fenceOptions :{
                                strokeColor : '#FFBF00',
                                strokeOpacity : 0.6,
                                fillColor : '#FFBF00',
                                fillOpacity : 0.2,
                                draggable : true,
                                editable : true
                            },
                            fenceType : 'RECTANGLE',								
                            events : child.events,
                            queryOption : {
                                callBack : function(elementObject, palletObject, implObject,rectangle) {
                                    var geoJson = elementObject.exportGeoJsonObject(rectangle, palletObject);
                                    console.log(JSON.stringify(geoJson));
                                }
                            }
                        });							
                        cuecentGisPallet.addElement(CueGis.Pallete.freeHandRectangleElement);
                        //CueGis.Pallete.freeHandRectangleElement.updateFenceType("RECTANGLE");
                    }
                    
                	if(child.id == "CueGis_Others_Draw_Tools") {
                        CueGis.Pallete.DrawTool = new DrawTool({
                            toolType : 'polygon',
                          	callBack : function() {								
								CueGis.Pallete.DrawTool.updateTool(GisTester.drawTool);
								cuecentGisPallet.updateCurrentElement(CueGis.Pallete.DrawTool);								
							},
							drawTextHandler_setToEnableCustomUI : function(pixel) {
								Ext.QuickTips.init();
								var wnd = new Ext.Window({
									title : 'Add Text',
									height : 150,
									width : 400,
									items : [{
										xtype : 'htmleditor',
										id : 'drawTool-TextArea'
									}],
									buttons : [{
										text : 'Save',
										handler : function() {
											var htmlContent = Ext.getCmp('drawTool-TextArea').getRawValue();
											CueGis.Pallete.DrawTool.setText(htmlContent);
											wnd.close();
										}
									}]
								});
								wnd.setPagePosition(pixel[0], pixel[1]);
								wnd.show();
							}
                        });
                        cuecentGisPallet.addElement(CueGis.Pallete.DrawTool);	
                    }

                    if(child.id == 'CueGis_Pallete_Buffer_LineBuffer') {

                        CueGis.Pallete.lineBufferElement = new LineBufferElement({
                            container : childEle,
                            lineOptions : {
                                strokeColor : 'RED',
                                strokeOpacity : 0.6,
                                strokeWeight : 3
                            },
                            bufferOptions : {
                                strokeColor : 'GREEN',
                                strokeOpacity : 0.6,
                                fillColor : '#FFBF00',
                                fillOpacity : 0.2
                            },
                            bufferWidth : 100,
                            events : {
                                'rightclick' : "showLineBufferMenu"
                            }
                        }, cuecentGisPallet);
                        cuecentGisPallet.addElement(CueGis.Pallete.lineBufferElement);
                    }
                }
            }			

            var vt = document.querySelector('#verticalToolBar');
            var vtDraggie = new Draggabilly(vt, {
                containment : cuecentGisPallet.container
            });

            CueGis.utils.DOM.addEvent(pallete, 'click', function(event) {
                try {
                    var data = undefined;
                    if(event.srcElement) {
                        data = event.srcElement.parentNode.attributes.getNamedItem('data');		
						data = data?data.value:undefined;					
                    } else if(event.target) {
                        if(event.target.parentNode.attributes.data) {
                            data = event.target.parentNode.attributes.data.value;						
                        }
                    }

                    if(data) {
                        data = JSON.parse(data);					
                        if(typeof data.callBack == "string") {
                            if(window[data.callBack] && typeof window[data.callBack] == "function") {
                                window[data.callBack].call(event, data);
                            } else {
                                if(data.callBack.indexOf(".") != -1) {
                                    var hierarchies = data.callBack.split(".");
                                    var parent = window;
                                    for(index in hierarchies) {
                                        var currentGen = hierarchies[index];
                                        if(parent[currentGen]) {
                                            parent = parent[currentGen]; 
                                        }
                                    }
                                    parent.call(event, data);
                                }
                            }
                        }
                    }

                } catch(e) {
                    console.error(e);
                }
            });

            CueGis.Pallete.zoomContainer = document.getElementById('CueGis_Pallete_Zoom_Select');
            if(CueGis.Pallete.zoomContainer) {
                CueGis.Pallete.cuecentGISPallet.zoomContainer = CueGis.Pallete.zoomContainer;
                CueGis.Pallete.cuecentGISPallet.enableDragZoom();
            }

            if(document.getElementById('CueGis_Pallete_Fence')) {
                fencingElement = new FencingElement({				
                });
            }

            this.routeElement = new RouteElement({
                events : {
                    'rightclick' : function(evt, route, routeElement, gisPallet, implObject, x, y) {
                        //console.log(arguments);
                        routeElement.remove(route, gisPallet);
                    }
                }
            });
            cuecentGisPallet.addElement(this.routeElement);
        },

        impl : {

            changeMapType : function(element) {

                if(CueGis.Pallete.cuecentGISPallet) {
                    var id = element.id.split('_')[3];
                    if(id) {
                        CueGis.Pallete.cuecentGISPallet.setMapType(id) ;
                    }
                }
            },

            addPOI : function(element) {
                if(element.id.indexOf("_") != -1) {
                    var data = element.id.split('_');
                    if(data[2] && data[2].toUpperCase() === "POI") {
                        CueGis.Pallete.poiElement.updateMarkerOption({
                            icon : element.icon,
							highlightIcon : element.highlightIcon,
                            draggable : true
                        });
                    }
                }
            },

            addFence : function(element) {
                if(element.id.indexOf("_") != -1) {
                    var data = element.id.split('_');
                    if(data[2] && data[2].toUpperCase() === "FENCE") {
                        if(data[3]) {						
                            CueGis.Pallete.fencingElement.updateFenceType(data[3].toUpperCase());
                            CueGis.Pallete.cuecentGISPallet.updateCurrentElement(CueGis.Pallete.fencingElement);
                        }
                    }
                }
            },

            zoom : function() {
                // 
            },

            clearSelection : function() {
                CueGis.Pallete.cuecentGISPallet.stopElementSelection();
            },

            clearAll : function() {
                CueGis.Pallete.cuecentGISPallet.clearElementsInMap();
				if(ClusterViewer) {
					ClusterViewer.hide();
				}				
            },

            find : function() {		

            },

            addLineBuffer : function() {

            }

        },

        util : {

            clearAllElements : function(elements) {
                for(index in elements)	 {
                    var element = elements[index];
                    if(Object.prototype.toString(element) !== "[object Function]") {
                        if(element.setMap) {
                            element.setMap(null);
                        }				
                    }
                }
            }

        }
};


function fitView() {
	CueGis.Pallete.cuecentGISPallet.fitView();
}

// showWeather - true : weather layer is on
function showWeather() {
	if(GisTester.showWeather == false) {
		CueGis.Pallete.cuecentGISPallet.showWeather();
		GisTester.showWeather = true;
	} else {
		CueGis.Pallete.cuecentGISPallet.hideWeather();
		GisTester.showWeather = false;
	}
}