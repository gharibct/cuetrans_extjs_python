Ext.define('CueGis.plugins.ExtJs.ToolBar.SearchByFields', {
	extend : 'Ext.data.Store',
	data : [{
		id : 'Vehicle Reg No',
		name : 'Vehicle No'
			},	
	{
		id : 'Journey Plan No',
		name : 'Journey Plan No'

	},
	{
		id : 'Driver Name',
		name : 'Driver'

	}	
	],
	fields : ['id', 'name']
});