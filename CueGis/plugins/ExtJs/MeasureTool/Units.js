Ext.define('CueGis.plugins.ExtJs.MeasureTool.Units', {
	extend : 'Ext.data.Store',
	data : [
		{id : 1, 'value':'Meter'}, 
		{id : 2, 'value':'Feet'},
		{id : 3, 'value':'Kilometer'},
		{id : 4, 'value':'Mile'}
	],
	fields : ['id', 'value'],
	proxy : {
		type : 'memory'
	}
})