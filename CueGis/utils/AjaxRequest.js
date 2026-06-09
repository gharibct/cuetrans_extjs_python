function AjaxRequest() {
	this.xmlhttp = null;
	if (window.XMLHttpRequest) {
		this.xmlhttp=new XMLHttpRequest();
	}
	else {
		this.xmlhttp=new ActiveXObject("Microsoft.XMLHTTP");
	}	
}

/**
 * Send POST Ajax request
 */
AjaxRequest.prototype.postRequest = function(url, data, callBack, contentType, sync) {
	
	if(this.xmlhttp === null) {
		console.log("xmlhttp is null unable to proceed");
		return;
	}
	this.xmlhttp.open("POST",url,!sync);
	this.xmlhttp.setRequestHeader("Content-Type",contentType);
	this.xmlhttp.send(data);
	this.xmlhttp.onreadystatechange=callBack;
};


/**
 * Send GET Ajax request
 */
AjaxRequest.prototype.getRequest = function(url, data, callBack, contentType, sync) {
	
	if(this.xmlhttp === null) {
		console.log("xmlhttp is null unable to proceed");
		return;
	}	
	this.xmlhttp.open("GET",url+"?"+data,!sync);
	if(contentType !== undefined) {
		this.xmlhttp.setRequestHeader("Content-Type",contentType);
	}	
	this.xmlhttp.send();
	this.xmlhttp.onreadystatechange=callBack;
};