function Element(element, elementTarget, elementEventHandler, mapEventHandler, mapEventCompletedHandler) {

		if(!this.validateElement(element)) {
			return null;
		}
		
		this.element = element;
		this.elementTarget = elementTarget;
		this.elementEventHandler = elementEventHandler;
		this.mapEventHandler = mapEventHandler;
		this.mapEventCompletedHandler = mapEventCompletedHandler;
		this.currentData = null;
		this.dataList = [];
	}
	
	Element.prototype.mapEventCompleted = function(event, elementObject, palletObject) {
		
		if(this.mapEventCompletedHandler != null) {
			this.mapEventCompletedHandler(event, elementObject, palletObject);
		}
		this.currentData = null;
	}

	Element.prototype.isTargetedElement = function(element) {
		
		if(this.elementTarget != null) {
			var result = (this.elementTarget === element) ? true : false;
			return result;
		} else {
			var result = (this.element === element) ? true : false;
			return result;
		}	
	}
	
	Element.prototype.validateElement = function(element) {
	
		if(element instanceof HTMLElement) {		
			return true;
		} else {
			return false;
		}
	}