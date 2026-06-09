if(!CueGis) {
    var CueGis = {};	
}
if(!CueGis.utils) {
    CueGis.utils = {};
}
CueGis.utils.clearAllElements = function(elements, callBack) {
    for(index in elements)	 {
        var element = elements[index];
        if(Object.prototype.toString(element) !== "[object Function]") {
            if(element.setMap) {
                element.setMap(null);
                if(callBack!=undefined) {
                    callBack.call(null, element);
                }
            }				
        }
    }
    elements = [];
}

CueGis.utils.isNonEmpty = function(value) {
	if(value == undefined || value == null) {
		return false;
	}
	return true;
}

//JS Core Object Enhancements

(function(){

    Number.prototype.isLatitude = function(){
        return this >= -90 && this <= 90;
    };  

    Number.prototype.isLongitude = function(){
        return this >= -180 && this <= 180;
    };

    Array.prototype.clone = function() {
        var self = this;
        var clone = [];
        for(var index=0; index<self.length;index++) {
            clone.push(self[index]);
        }
        return clone;
    };
    
    Array.prototype.pushIfNotPresent = function(object) {
        if(this.indexOf(object) == -1) {
            this.push(object);			
        }
    };
	
	JSUtils = {
		isArray : function(suspect) {		
			if(JSUtils.findType(suspect) == "[object Array]") {
				return true;
			} else {
				return false;
			}
		},
		findType : function(obj) {
			return Object.prototype.toString.call(obj);			
		}
	};

}());

/**
 * Inherit the properties of parent into child
 * @param child
 * @param parent
 */
function Inherito(child, parent) {
	child.prototype = Object.create(parent.prototype);
	child.prototype.constructor = child;
}