OpenLayerMap.prototype.assignEvents = function(elementObject, palletObject, events, mapObject,mapObjectWrapper, handler) {

	if(events === undefined || events === null) {
		return;
	}

    mapObject._eventHandlers = {};

    if (events.hasOwnProperty("click")) {
        var clickCallBack = events.click;
        clickCallBack = this.getCallBackMethod(clickCallBack);
        mapObject._eventHandlers.click = function(evt) {
            handler.call(null, evt,mapObject,mapObjectWrapper,elementObject,palletObject,clickCallBack);
        };		
    }

    if (events.hasOwnProperty("drag")) {
        var dragCallBack = events.drag;
        dragCallBack = this.getCallBackMethod(dragCallBack);		
        mapObject._eventHandlers.drag = function(evt) {
            handler.call(null, evt,mapObject,mapObjectWrapper,elementObject,palletObject,dragCallBack);
        };		
    }

    if (events.hasOwnProperty("mouseover")) {
        var mouseOverCallBack = events.mouseover;
        mouseOverCallBack = this.getCallBackMethod(mouseOverCallBack);
        mapObject._eventHandlers.mouseover = function(evt) {
            handler.call(null, evt,mapObject,mapObjectWrapper,elementObject,palletObject,mouseOverCallBack);
        };	
    }

    if (events.hasOwnProperty("mouseout")) {
        var mouseOutCallBack = events.mouseout;
        mouseOutCallBack = this.getCallBackMethod(mouseOutCallBack);
        mapObject._eventHandlers.mouseout = function(evt) {
            handler.call(null, evt,mapObject,mapObjectWrapper,elementObject,palletObject,mouseOutCallBack);
        };	
    }

    if(events.hasOwnProperty("rightclick")) {
        var rClickCallBack = events.rightclick;
        rClickCallBack = this.getCallBackMethod(rClickCallBack);
        mapObject._eventHandlers.rightclick = function(evt) {
            handler.call(null, evt,mapObject,mapObjectWrapper,elementObject,palletObject,rClickCallBack);
        };
    }

};

OpenLayerMap.prototype.initEventHandlers = function() {

    if(this.map === undefined ){
        throw "Map is not defined";
    }	
    this.map.on('singleclick', this._eventHandler(this, "click"));	
    this.map.on('dblclick', this._eventHandler(this, "dblclick"));	
    this.map.on('pointerdrag', this._eventHandler(this, 'drag'));	
    this.map.on('pointermove', this._pointerMoveHandler(this, "mouseover"));	
    this.map.getViewport().addEventListener('contextmenu', this._contextMenuEventHandler(this));
};

//For Mouse Move event - Here mouse over and mouse out will get simulated
OpenLayerMap.prototype._pointerMoveHandler = function(implObj, evtKey){

    return function(evt) {

		if(implObj.dragging) {
			return;
		}

        if(implObj.isDrawMode === true) {
            return;
        }	
        var features = [];
        implObj.map.forEachFeatureAtPixel(evt.pixel, function(feature){		
            features.push(feature);
        });	
        
        if(evt.type == "pointermove") {
            for(var i=0;i<implObj._mouseOutContenders.length; i++) {
                var mouseOutContender = implObj._mouseOutContenders[i];
                var mouseOutContenderIndex = features.indexOf(mouseOutContender);
                if(mouseOutContenderIndex == -1) {  
                	var mouseOutHandler;
                    if(mouseOutContender.clusterEvents || mouseOutContender._eventHandlers !== undefined) {	
						if(mouseOutContender.clusterEvents) {
							mouseOutHandler = mouseOutContender.clusterEvents.mouseout;
						} else {
							mouseOutHandler = mouseOutContender._eventHandlers.mouseout;
						}
                        if(mouseOutHandler !== undefined) {
							if(mouseOutHandler.clusterEvents) {
								//  mouseout
								mouseOutHandler.call(null, evt, mouseOutContender.get("features"), mouseOutContender);
							} else {
								mouseOutHandler.call(null, evt);
							}                            
                        }
                        implObj._mouseOutContenders.splice(mouseOutContenderIndex, 1);
                    }else {
						var inFeature = mouseOutContender.get("features");
						if(inFeature && inFeature.length >0) {
							var currentFeature = inFeature[0];
							if(currentFeature._eventHandlers) {
								mouseOutHandler = currentFeature._eventHandlers.mouseout;
								if(mouseOutHandler) {
									mouseOutHandler.call(null, evt);
									 implObj._mouseOutContenders.splice(mouseOutContenderIndex, 1);
								}
							}					
						}				
					}
					
                }
            }
        }
	
		if(!Array.isArray(features)) {
			implObj._popUpOverLay.setPosition(undefined);
			return;
		}
		if(features.length === 0) {
			implObj._popUpOverLay.setPosition(undefined);
			return;
		}
        for(var index=0; index<features.length; index++) {		
            var feature = features[index];
			// if feature exist in the mouseOutContender then continue, dont need to do anything
            if(implObj._mouseOutContenders.indexOf(feature) != -1) {
                continue;
            }			
			
			 if(feature !== undefined) {
				if(!feature._isClustered && !feature.isHidden) {						
					if(feature._toolTip !== undefined) {
						implObj._popUpContent.innerHTML = feature._toolTip;
						implObj._popUpOverLay.setPosition(evt.coordinate);						
					} else {
						var featuresList = feature.get('features');
						if(featuresList) {
							if(featuresList[0] && featuresList[0]._toolTip) {
								implObj._popUpContent.innerHTML = featuresList[0]._toolTip;
								implObj._popUpOverLay.setPosition(evt.coordinate);	
							}	
						}											
					}			
				}				        
			} else {
				//clearing old popUp
				implObj._popUpOverLay.setPosition(undefined);
				continue;
			}
			
            if(feature.clusterEvents  || feature._eventHandlers !== undefined) {
            	var handler;
				if(feature.clusterEvents) {					
					handler = feature.clusterEvents[evtKey];	
				} else {
					handler = feature._eventHandlers[evtKey];	
				}			
                			
                if(handler !== undefined && handler !== null) {
					if(feature.clusterEvents) {
						// mouse over
						handler.call(null, evt, feature.get("features"), feature);
					} else {
						handler.call(null, evt);
					}				
					
                    if(evt.type == "pointermove") {					  
                        implObj._mouseOutContenders.pushIfNotPresent(feature);						
                    }
                }				
            } else {
				var tmpFeatures = feature.get("features");
				if(tmpFeatures && tmpFeatures.length >0) {
					var tmpFeature = tmpFeatures[0];
					if(tmpFeature._eventHandlers) {
						var tmpFeatureHandler = tmpFeature._eventHandlers[evtKey];
						if(tmpFeatureHandler) {
							tmpFeatureHandler.call(null, evt);
							implObj._mouseOutContenders.pushIfNotPresent(feature);
						}
					}					
				}				
			}
        }
    };
};

OpenLayerMap.prototype._eventHandler = function(implObj, evtKey){

    return function(evt) {
		
		if(implObj.dragging) {		
			if((evtKey =='drag') && !CueGis.dragListener) {
				return;
			}
		}		
        if(implObj.isDrawMode === true) {
            return;
        }	
        var features = [];
        implObj.map.forEachFeatureAtPixel(evt.pixel, function(feature){
			if(features[features.length-1] == feature) {
				return false;
			}
			if(feature._isClustered) {				
				if(feature.clusterEvents) {
					var eventHandler = feature.clusterEvents[evtKey];
					if(eventHandler)
						eventHandler.call(null, evt, feature.get("features"), feature);
				}
				return;
			}
            features.push(feature);
        });
		
        for(var index=0; index<features.length; index++) {
            var feature = features[index];
            var handler;
            if(feature._eventHandlers !== undefined) {
                handler = feature._eventHandlers[evtKey];				
                if(handler !== undefined && handler !== null) {
                    handler.call(null, evt);					
                }				
            } else {
                if(feature.getProperties().features === undefined) {
                    continue;
                }
                feature = feature.getProperties().features[0];
                if(feature._eventHandlers !== undefined) {
                    handler = feature._eventHandlers[evtKey];				
                    if(handler !== undefined && handler !== null) {
                        handler.call(null, evt);						
                    }				
                }
            }
        }
    };
};

OpenLayerMap.prototype._contextMenuEventHandler = function(implObj){
    return function(evt) {
        evt.preventDefault();
        var evtObj = {};
        evtObj.map = implObj.map;
        evtObj.originalEvent = {
            clientX : evt.clientX,
		    clientY : evt.clientY
		};
        evtObj.pixel = implObj.map.getEventPixel(evt);
        evtObj.coordinate = implObj.map.getEventCoordinate(evt);
        evtObj.type = "rightclick";
        var features = [];
        implObj.map.forEachFeatureAtPixel(evtObj.pixel, function(feature){
			if(feature._isClustered === true) {				
				if(feature.clusterEvents) {
					var eventHandler = feature.clusterEvents[evtObj.type];
					eventHandler.call(null, evtObj, feature.get("features"));
				}
				return;
			}			
            features.push(feature);
        });
        for(var index=0; index<features.length; index++) {
            var feature = features[index];
            var handler;
            if(feature._eventHandlers !== undefined) {
                handler = feature._eventHandlers[evtObj.type];
                if(handler !== undefined && handler !== null) {
                    handler.call(null, evtObj);
                }				
            } else {
                if(feature.getProperties().features === undefined) {
                    continue;
                }
                feature = feature.getProperties().features[0];
                if(feature._eventHandlers !== undefined) {
                    handler = feature._eventHandlers[evtObj.type];
                    if(handler !== undefined && handler !== null) {
                        handler.call(null, evtObj);
                    }				
                }
            }
        }
    };
};