Ext.define('CueGis.plugins.ExtJs.GeoAddress.Controller', {
	extend : 'Ext.app.ViewController',
	alias : 'controller.CueGisGeoAddressController',	
	onPickFromMap : function() {
		var me = this;
		var refs = this.getReferences();
		var gisPallet = this.view.parentView._gisPallet;
		gisPallet.setMapClickListener(function(evt){						
			gisPallet.reverseGeoCode(evt.lat, evt.lng, function(response) {
				if(response.status == true) {
					refs.address.setValue(response.result.name);					
				} else {
					Ext.Msg.alert("Error", response.message);
				}
			});
		});
		gisPallet.enableGetLatLng();
	},	
	onShowItInMap : function() {
		var refs = this.getReferences();
		var address = refs.address.getValue();
		var poiElement = this.view.parentView._poiElement;
		var cuecentGISPallet = this.view.parentView._gisPallet;
		poiElement.loadPOIAtAddress({
			address : address,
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
		refs.address.setValue('');		
	}	
});