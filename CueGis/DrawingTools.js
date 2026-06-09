function DrawTool(config) {
	this.container = null;
	this._layer = undefined;
	this.textLabels = [];
	this._defaultColor = '#000000';   
	this._defineStyleConfig();
	for(var key in config) {
		this[key] = config[key];
	}
	this.printLogs = (this.printLogs==null)?false:true;

	if(this.toolType == undefined) {
		this.toolType = "line";
	}
	this_ = this;
}

/**
 * Get the HTML node associated 
 */
DrawTool.prototype.getTargetElement = function() {
    return this.container;
}

/**
 * Handler for Events from Map
 */
DrawTool.prototype.mapEventHandler = function(event, palletObject) {	

}

DrawTool.prototype.eventHandler = function(evt, elementObject) {

}

/**
 * Complete event for this factory
 */
DrawTool.prototype.mapCompletedEvent = function(event, palletObject) {	
    this.currentTool = null;
}


DrawTool.prototype.clearAll = function() { 
   var implObject = this._cuecentGisPallet.getImplObject();
   implObject.clearDrawElement(this);
   for(var i=0;i<this.textLabels.length;i++) {
		implObject.removeText(this.textLabels[i]);	
   }
}

DrawTool.prototype.updateTool = function(tool) {
    this.toolType = tool;
	var drawElement = {};
	var this_ = this;
    var cueGisPallet = this._cuecentGisPallet;
	var implObject = this._cuecentGisPallet.getImplObject();
    if(this.toolType == "POLYGON") {
    	drawElement.fenceOptions = this._defPolygonConfig;
		drawElement.fenceType = "POLYGON";
		implObject.DrawTools(drawElement, implObject, cueGisPallet, this);
     } else if(this.toolType == "CIRCLE") {
        drawElement.fenceOptions = this._defCircleConfig;
		drawElement.fenceType = "CIRCLE";
		implObject.DrawTools(drawElement, implObject, cueGisPallet, this);        	
    } else if(this.toolType == "RECTANGLE"){
        drawElement.fenceOptions = this._defRectConfig;
		drawElement.fenceType = "RECTANGLE";
		implObject.DrawTools(drawElement, implObject, cueGisPallet, this);
    } else if(this.toolType == "LINE") {
        drawElement.fenceOptions = this._defLineConfig;
		drawElement.fenceType = "LINE";
		implObject.DrawTools(drawElement, implObject, cueGisPallet, this);
    } else if(this.toolType == "POINT") {
        drawElement.fenceOptions = this._defPointConfig;
		drawElement.fenceType = "POINT";
		implObject.DrawTools(drawElement, implObject, cueGisPallet, this);
    } else if(this.toolType == 'TEXT') {
		drawElement.fenceType = 'TEXT';
		implObject.stopDrawing();
		implObject.isDrawMode = true;
		implObject._currentDraw = {
			type : 'DrawText',
			drawTool : this
		};
		if(cueGisPallet.drawTextHandler == undefined) {
			cueGisPallet.drawTextHandler = this.drawTextHandler || function(pixel) {
				if(this_._txtInputWnd != undefined) {
					this_._txtInputWnd.style.display = "block";
					this_._txtInputWnd.style.left = (pixel[0]-3)+"px";
					this_._txtInputWnd.style.top = (pixel[1]-17)+"px";
					this_._txtInput.focus();
					return;
				}				
				this_._txtInputWnd = document.createElement('DIV');
				this_._txtInputWnd.setAttribute('id', 'drwTxtWnd');
				this_._txtInputWnd.setAttribute('class', 'drawToolWindow');				
				
				this_._txtInputWnd.style.left = (pixel[0]-3)+"px";
				this_._txtInputWnd.style.top = (pixel[1]-17)+"px";
				
				
				this_._txtInput = document.createElement('input');
				this_._txtInput.setAttribute('id', 'drwTxt');
				this_._txtInput.setAttribute('class', 'drawToolTxtBox');		
				this_._txtInput.setAttribute('type', 'text');	
				this_._txtInput.setAttribute('autofocus', 'autofocus');	
				
				this_._txtInput.addEventListener('blur', function(evtData) {				
					this_._setDrawText(this_._txtInput.value);
				});
				this_._txtInput.addEventListener('keypress', function(evtData) {
				  if(evtData.keyCode == 13) {					
					this_._setDrawText(this_._txtInput.value);
				  }
				});				
				
				this_._txtInputWnd.appendChild(this_._txtInput);
				document.body.appendChild(this_._txtInputWnd);
			};			
		}
		cueGisPallet.isDrawTextMode = true;
	}
}

DrawTool.prototype.createLayer = function(cuecentGisPallet) {
	this._layer = cuecentGisPallet.implObject.createFeatureContainer();
	cuecentGisPallet.map.addLayer(this._layer);
}

DrawTool.prototype.showLayer = function() {
	this._cuecentGisPallet.implObject.showLayer(this._layer);
	for(var i=0;i<this.textLabels.length;i++) {
		var txtLabel = this.textLabels[i];
		txtLabel.toolTipDiv.style.display = "block";
	}
}

DrawTool.prototype.hideLayer = function() {
	this._cuecentGisPallet.implObject.hideLayer(this._layer);
	for(var i=0;i<this.textLabels.length;i++) {
		var txtLabel = this.textLabels[i];
		txtLabel.toolTipDiv.style.display = "none";
	}
}

DrawTool.prototype.setOpacity = function(opacity) {	
	this._cuecentGisPallet.implObject.updateOpacity(this._layer, opacity);
	for(var i=0;i<this.textLabels.length;i++) {
		var txtLabel = this.textLabels[i];
		txtLabel.toolTipDiv.style.opacity = opacity;
	}
}

DrawTool.prototype.getOpacity = function() {
	return this._cuecentGisPallet.implObject.getOpacity(this._layer);
}

/*
* Set the given text (can be a html fragment) in the current position
*/
DrawTool.prototype.setText = function(data) {
	var txt = this._cuecentGisPallet.implObject.saveText(data, this._cuecentGisPallet._drawTextPosition);
	this._cuecentGisPallet.implObject.adjustText(txt);
	this.textLabels.push(txt);
	if(this.callBack) {
		this.callBack.call(this);
	}
}

/*
* Clears the AddText window and add the text over map.
*/
DrawTool.prototype._setDrawText = function(data) {
	this._txtInputWnd.style.display = "none";
	this._txtInput.value='';	
	this.setText(data);	
}

/*
* Hides the Add text window from map.
*/
DrawTool.prototype.removeTextWnd = function() {
	if(this._cuecentGisPallet.drawTextHandler == undefined) { // if current drawText mode is not userdefined
		this._txtInputWnd.style.display = "none";
		this._txtInput.value='';		
	}
	this._cuecentGisPallet.isDrawTextMode = false;
}

DrawTool.prototype.updateColor = function(color) {
	this._defaultColor = color;   
	this._defineStyleConfig();
}

DrawTool.prototype._defineStyleConfig = function() {
   this._defLineConfig = {
            style : '-',
            strokeColor : this._defaultColor,
         	draggable : false
    };
    this._defPolygonConfig = {
            strokeColor : this._defaultColor,
           	draggable : false,
			fillOpacity : 0
    };
    this._defCircleConfig = {
            style : '-',
            strokeColor : this._defaultColor,
      		draggable : false,
			fillOpacity : 0
    };
	
	this._defRectConfig = {
            style : '-',
            strokeColor : this._defaultColor,
        	draggable : false,
			fillOpacity : 0
    };
    this._defPointConfig = {
            style : '-',
            strokeColor : this._defaultColor,
			fillColor : this._defaultColor,
         	draggable : false
    };
}

DrawTool.prototype.getColor = function() {
	return this._defaultColor;
}

DrawTool.prototype.continueDrawing = function(type) {
	this.updateTool(type || this.toolType);
}