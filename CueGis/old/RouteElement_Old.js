
//Following are the functions developed for the earlier version of CueGis JS Framework
//Need to evaluate them

function RouteElement_Old() {

    if(container == null) {
        container = document.createElement("div");
    }

    var directionStartElement = document.createElement("input");
    directionStartElement.setAttribute("type", "text");
    directionStartElement.style.width = "90%";

    var directionEndElement = document.createElement("input");
    directionEndElement.setAttribute("type", "text");
    directionEndElement.style.width = "90%";

    var targetElement = document.createElement("BUTTON");
    textElement = document.createTextNode("Search");
    targetElement.appendChild(textElement);

    this.routeOptions = document.createElement("SELECT");
    this.routeOptions.style.width = "60%";
    this.routeOptions.addEventListener('change',RouteElement_Old.prototype.drawRoute(this),false);

    this.saveButton = document.createElement("BUTTON");
    this.saveButton.appendChild(document.createTextNode("Save"));
    this.saveButton.addEventListener('click',RouteElement_Old.prototype.save(this),false);

    this.routeName = document.createElement("input");
    this.routeName.style.width = "65%";
    this.routeName.setAttribute("type", "text");


    container.appendChild(directionStartElement);
    container.appendChild(directionEndElement);
    container.appendChild(targetElement);
    container.appendChild(this.routeOptions);
    container.appendChild(this.routeName);
    container.appendChild(this.saveButton);

    if(!this.validateData(container, directionStartElement, directionEndElement, targetElement)) {
        return null;
    }

    this.container = container;
    this.directionStartElement = directionStartElement;
    this.directionEndElement = directionEndElement;

    this.targetElement = targetElement;
    this.element = null;

    this.routes = null;
    this.map = null;
    this.currentRoute = null;

    this.directionStartLatLng = null;
    this.directionEndLatLng = null;

    this.init();

    this.gisURL = gisURL;
}

RouteElement_Old.prototype.save = function(thisObject) {
    return function(event) {

        var url = thisObject.gisURL+"/saveRoute";

        var xmlhttp;
        if (window.XMLHttpRequest) {
            xmlhttp=new XMLHttpRequest();
        }
        else {
            xmlhttp=new ActiveXObject("Microsoft.XMLHTTP");
        }
        xmlhttp.onreadystatechange=function() {
            if (xmlhttp.readyState==4 && xmlhttp.status==200) {
                document.getElementById("myDiv").innerHTML=xmlhttp.responseText;
            }
        }
        xmlhttp.open("POST",url,true);
        xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
        xmlhttp.send("path="+thisObject.currentRoute.route.getPath().getArray()+"&routeName="+thisObject.routeName.value);
    }   
}

RouteElement_Old.prototype.init = function() {

    this.element = new Element(this.container, this.targetElement, this.elementEventHandler(this), this.mapEventHandler, this.mapEventCompletedHandler);

    var startSearchBox = new google.maps.places.SearchBox(this.directionStartElement);

    google.maps.event.addListener(startSearchBox, 'places_changed', this.startSearchBoxHandler(this));

    var endSearchBox = new google.maps.places.SearchBox(this.directionEndElement);

    google.maps.event.addListener(endSearchBox, 'places_changed', this.endSearchBoxHandler(this));
}

RouteElement_Old.prototype.startSearchBoxHandler = function(RouteElement_OldObject, searchBox) {
    return function() {

        var places = this.getPlaces();
        if (places.length == 0) {
            return;
        } 
        console.log(this.getPlaces());
        RouteElement_OldObject.directionStartLatLng = this.getPlaces()[0].geometry.location;
    }
}

RouteElement_Old.prototype.endSearchBoxHandler = function(RouteElement_OldObject, searchBox) {
    return function() {

        var places = this.getPlaces();
        if (places.length == 0) {
            return;
        } 
        RouteElement_OldObject.directionEndLatLng = this.getPlaces()[0].geometry.location;
    }
}

RouteElement_Old.prototype.elementEventHandler = function(RouteElement_OldObject) {
    return function(event,elementObject,palletObject) {
        console.log(RouteElement_OldObject, event,elementObject,palletObject);

        var directionsService = new google.maps.DirectionsService();

        console.log("Element",RouteElement_OldObject);

        var origin = (RouteElement_OldObject.directionStartLatLng == null)?RouteElement_OldObject.directionStartElement.value:RouteElement_OldObject.directionStartLatLng;
        var destination = (RouteElement_OldObject.directionEndLatLng == null)?RouteElement_OldObject.directionEndElement.value:RouteElement_OldObject.directionEndLatLng;

        var request = {
                origin: origin,
                destination: destination,
                optimizeWaypoints: true,
                provideRouteAlternatives : true,
                travelMode: google.maps.TravelMode.DRIVING
        };

        console.log(request);

        directionsService.route(request, function(response, status) {
            if (status == google.maps.DirectionsStatus.OK) {
                console.log(response ,"Response");
                RouteElement_OldObject.routes = response.routes;
                RouteElement_OldObject.map = palletObject.mapObject;
                RouteElement_OldObject.populateRoutes();
            }
        });

        RouteElement_OldObject.directionStartLatLng = null;
        RouteElement_OldObject.directionEndLatLng =null;
    }
}

RouteElement_Old.prototype.populateRoutes = function() {

    var fc = this.routeOptions.firstChild;

    while(fc) {
        this.routeOptions.removeChild(fc);
        fc = this.routeOptions.firstChild;
    }

    var defaultText = "-Select a Route-";

    if(this.routes.length <= 0) {
        defaultText = "No Routes Found";
    }

    var  option = document.createElement('option');
    option.value = -1;
    option.innerHTML = defaultText;
    this.routeOptions.appendChild(option);

    for(var index = 0; index < this.routes.length; index++) {

        var  option = document.createElement('option');
        option.value = index;
        option.innerHTML = this.routes[index].summary+" - "+this.routes[index].legs[0].distance.text;
        this.routeOptions.appendChild(option);
    }   
}

RouteElement_Old.prototype.drawRoute = function(RouteElement_Old) {
    return function(event) {

        if(RouteElement_Old.routeOptions.options[RouteElement_Old.routeOptions.selectedIndex].value == -1) {return;}

        var routeIndex = RouteElement_Old.routeOptions.options[RouteElement_Old.routeOptions.selectedIndex].value;

        if(RouteElement_Old.currentRoute != null) {
            RouteElement_Old.currentRoute.route.setMap(null);
            RouteElement_Old.currentRoute.startMarker.setMap(null);
            RouteElement_Old.currentRoute.endMarker.setMap(null);
        } else {
            RouteElement_Old.currentRoute = {};
        }

        RouteElement_Old.currentRoute.route = new google.maps.Polyline({
            path: RouteElement_Old.routes[routeIndex].overview_path,
            geodesic : true,
            strokeColor: '#FF0000'          
        });

        RouteElement_Old.currentRoute.startMarker = new google.maps.Marker({
            position: RouteElement_Old.startLatLng
        });

        RouteElement_Old.currentRoute.endMarker = new google.maps.Marker({
            position: RouteElement_Old.endLatLng
        });     

        RouteElement_Old.currentRoute.route.setMap(RouteElement_Old.map);
        RouteElement_Old.currentRoute.startMarker.setMap(RouteElement_Old.map);
        RouteElement_Old.currentRoute.endMarker.setMap(RouteElement_Old.map);
    }
}

RouteElement_Old.prototype.mapEventHandler = function(event,elementObject,palletObject) {
    console.log("mapEventHandler");
}

RouteElement_Old.prototype.mapEventCompletedHandler = function(event,elementObject,palletObject) {
    console.log("mapEventCompletedHandler");
}

RouteElement_Old.prototype.validateData = function(container, directionStartElement, directionEndElement, targetElement) {

    if(container instanceof HTMLElement && directionStartElement instanceof HTMLElement && 
            directionEndElement instanceof HTMLElement && targetElement instanceof HTMLElement) {
        return true;
    } else {
        return false;
    }
}