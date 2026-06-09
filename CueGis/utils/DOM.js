if(!CueGis) {
	var CueGis = {};	
}
if(!CueGis.utils) {
	CueGis.utils = {};
}
CueGis.utils.DOM = {
		
		init : function() {
					
		},
		
		/**
		 * Add Event to a Object
		 * obj - Node
		 * type - Event Type
		 * fn - callback function invoked when the event occurs
		 */
		addEvent : function(obj, type, fn) {
		    obj.addEventListener(type, fn, false);
		},
		
		/**
		 * Remove the event from the Object
		 * obj - Node
		 * type - Event Type
		 * fn - callback function invoked when the event occurs
		 */
		removeEvent : function(obj, type, fn) {
			if(obj.detachEvent) {
				obj.detachEvent('on'+type, obj[type+fn]);
				obj[type+fn] = null;
			} else {
				obj.removeEventListener(type, fn, false);
			}
		},
		
		/**
		 * Creates a HTML Element and attach it as child to the specified parent
		 * elementOptions - {element : '', attrs : {}}
		 * parent : NODE
		 */
		createElement : function(elementOptions, parent, isFirst) {
			
			if(elementOptions.hasOwnProperty("element")) {
				var element = document.createElement(elementOptions.element);
				if(elementOptions.hasOwnProperty("attr")) {
					for(var prop in elementOptions.attr) {
						if(prop == "style") {
							element.style.cssText = elementOptions.attr[prop];				
						} else if(prop == "class") {
							if(element.classList == undefined) {
								continue;
							}
							element.classList.add(elementOptions.attr[prop]);					
						} else {
							var attr = document.createAttribute(prop);
							attr.value = elementOptions.attr[prop];
							element.attributes.setNamedItem(attr);
						}
					}
				}
				if(elementOptions.hasOwnProperty("text")) {
					var textElement = document.createTextNode(elementOptions.text);
					element.appendChild(textElement);
				}
				
				if(parent != null) {
					if(isFirst != undefined && isFirst == true) {
						if(parent.childNodes.length > 0) {
							parent.insertBefore(element, parent.children[0]);
						} else {
							parent.appendChild(element);
						}						
					} else {
						parent.appendChild(element);
					}					
				}
				return element;
			}			
		},

		fireEvent : function(config) {
		
			if(typeof CustomEvent == "function") {
				var event = new CustomEvent(config.eventName,{			
					bubbles : config.bubbles,
					cancelable : config.cancelable
				});
				if(config.details != undefined) {
					event.details = config.details;
				}						
			}
			if(typeof CustomEvent == "object") {
				var event = document.createEvent("Event");
				event.initEvent(config.eventName, config.bubbles, config.cancelable);
				document.dispatchEvent(event);
				return;
			}
			
			config["target"].dispatchEvent(event);	
			
		},
		
		removeElement : function(element) {
			element.parentElement.removeChild(element);
		},
		
		getElement : function(id) {
			return document.getElementById(id);
		},
		
		getParent : function(element) {
			return element.parentElement;
		}
};
(function() {
	CueGis.utils.DOM.init();
});

