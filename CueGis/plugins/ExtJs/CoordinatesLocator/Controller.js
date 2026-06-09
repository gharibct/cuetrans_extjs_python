Ext.define('CueGis.plugins.ExtJs.CoordinatesLocator.Controller', {
	extend : 'Ext.app.ViewController',
	alias : 'controller.CueGisCoordinatesLocatorController',	
	onPickFromMap : function() {
		var me = this;
		var refs = this.getReferences();
		var gisPallet = this.view.parentView._gisPallet;
		gisPallet.setMapClickListener(function(evt){
			refs.latitude.setValue(evt.lat);
			refs.longitude.setValue(evt.lng);
		});
		gisPallet.enableGetLatLng();
	},
	onShowInformation : function() {
		var refs = this.getReferences();
		var lat = Number(refs.latitude.getValue());
		var lng = Number(refs.longitude.getValue());
		var gisPallet = this.view.parentView._gisPallet;
		gisPallet.reverseGeoCode(lat, lng, function(response) {
			if(response.status == true) {
				Ext.Msg.alert("Info", "<b>Place Name</b> : <br>"+response.result.name);
			} else {
				Ext.Msg.alert("Error", response.message);
			}
		});
	},
	onShowItInMap : function() {
		var refs = this.getReferences();
		var lat = Number(refs.latitude.getValue());
		var lng = Number(refs.longitude.getValue());
		var poiElement = this.view.parentView._poiElement;
		var cuecentGISPallet = this.view.parentView._gisPallet;
		poiElement.loadPOI({
			latitude : lat,
			longitude : lng,			
			isNew : true,
			pan : true,
			markerOptions : {
				draggable : false
			}
		}, cuecentGISPallet);   
		this.view.hide();
	},
	onWindowShow : function() {
		var refs = this.getReferences();
		refs.latitude.setValue('');
		refs.longitude.setValue('');
	}
	
})