/**
 * Notes : Checks whether the callBackMethod is function or String. In case of function simply returns it.
 * In case of string it will search the function in window and use it.
 */
OpenLayerMap.prototype.getCallBackMethod = function(callBackMethod) {
    if(typeof callBackMethod == "string") {
        if(window[callBackMethod] && typeof window[callBackMethod] == "function") {
            callBackMethod = window[callBackMethod];
        } else {
            if(callBackMethod.indexOf(".") != -1) {
                var hierarchies = callBackMethod.split(".");
                var parent = window;
                for(index in hierarchies) {
                    var currentGen = hierarchies[index];
                    if(parent[currentGen]) {
                        parent = parent[currentGen]; 
                    }
                }
                callBackMethod = parent;
            }
        }
    }
    return callBackMethod;
}

OpenLayerMap.prototype.createArray = function() {
    return [];
}

/**
 * API to log messages to console
 * message : message to be logged
 * type : 0-info, 1-warning, 2-error, 3-stack trace 4 - Dev Mode
 * note : default type is info(console.log)
 */
OpenLayerMap.prototype.logMsg = function(message, type) {
    if(type == undefined) {
        type = 0;
    }
    if(this.printLogs) {
        switch(type) {
        case 0 :
            console.log(message);
            break;
        case 1 :
            if(console.warn) {
                console.warn(message);
            } else {
                console.log("WARNING :: "+message);
            }
            break;
        case 2 :
            if(console.error) {
                console.error(message);
            } else {
                console.log("ERROR :: "+message);
            }
            break;
        case 3 :
            if(console.trace) {
                console.trace(message);
            }
        case 4 :
            console.log(message);
            break;
        }		
    }
}

OpenLayerMap.prototype.clearAllElements = function(elements, callBack, mapElement) {
    for(var index=0; index<elements.length; index++){

        var element = elements[index];	
        if(element instanceof ol.Feature) {
            var status = false;
            if(element.fenceType != undefined && element.fenceType === "POLYGON") {				               
                this.removeFeature(element, mapElement._layer);				
                status = true;
            } else if(element.getGeometry() instanceof ol.geom.LineString) {                
                this.removeFeature(element, mapElement._layer);
                status = true;
            }
            if(status == true) {
                if(callBack!=undefined) {
                    callBack.call(null, element);
                }
            }
        }
    }
    elements = [];
}