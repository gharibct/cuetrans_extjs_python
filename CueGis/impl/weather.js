/**
* Initialize the weatherAPI
* @desc - Initialize the weather implementation. This use the weatherConfig object in 
*   config file and create a weatherImpl object which will provide API to handle weather operations.
*   <br> Weather API imlemtation should implement this interface structure
*   <p>Weather = {
		init : function(weatherConfig, openLayerImpl, cuecentGisPallet) {},
		showWeather : function() {},
		hideWeather : function() {}
	}<p>

*/
OpenLayerMap.prototype.initWeatherAPI = function(cuecentGISPallet) {
	
	var _this = this;
	this.weatherImpl = undefined;
    if(_this.weatherConfig === undefined) {
        if(_this.printLogs === true) {
            console.log("Weather config not found");
        }
        return;
    }
    if(_this.weatherConfig.module === undefined) {
        if(_this.printLogs === true) {
            console.log("weatherConfig module not found");
        }
        return;
    }	
    var aj = new AjaxRequest();
    aj.getRequest('CueGis/plugins/'+_this.weatherConfig.module+".js", null, function() {
        if(this.readyState == 4 && this.status == 200) {
            var globalEval = eval;
            _this.weatherImpl = globalEval(this.responseText);
            _this.weatherImpl.init(_this.weatherConfig, _this, cuecentGISPallet);
        }
        if(this.readyState == 4 && this.status == 404) {
            if(_this.printLogs === true) {
                console.error("WeatherConfig module not found in the location "+'CueGis/plugins/'+_this.weatherConfig.module+".js");
            }
        }
    });	
};

/**
* Show the weather data
*/
OpenLayerMap.prototype.showWeather = function() {
	if(this.weatherImpl === undefined) {
		console.log("WARNING: WeatherConfig not added in config file");
		return;
	}
	this.weatherImpl.showWeather();
};

/**
* Hide the weather data
*/
OpenLayerMap.prototype.hideWeather = function() {
	if(this.weatherImpl === undefined) {
		console.log("WARNING: WeatherConfig not added in config file");
		return;
	}
	this.weatherImpl.hideWeather();
};
