
let map = L.map('map').setView([24.8607, 67.0011], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap'
}).addTo(map);

let routeLine;
let marker;
let routeCoords = [];

// Vehicle Icons
let vehicleIcons = {
  car: "https://cdn-icons-png.flaticon.com/512/743/743922.png",
  bike: "https://cdn-icons-png.flaticon.com/512/2972/2972185.png",
  coaster: "https://cdn-icons-png.flaticon.com/512/61/61231.png",
  mazda: "https://cdn-icons-png.flaticon.com/512/3202/3202926.png",
  truck: "https://cdn-icons-png.flaticon.com/512/1995/1995470.png",
  bigtruck: "https://cdn-icons-png.flaticon.com/512/741/741407.png"
};

// Fare Rates per KM
let vehicleRates = {
  car: 50,
  bike: 20,
  coaster: 120,
  mazda: 150,
  truck: 200,
  bigtruck: 350
};

// Convert address to coordinates
async function getCoordinates(address){
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${address}`;
  const res = await fetch(url);
  const data = await res.json();
  return [data[0].lat, data[0].lon];
}

// Current location
function useMyLocation(){
  navigator.geolocation.getCurrentPosition(pos=>{
    document.getElementById("from").value =
      pos.coords.latitude + "," + pos.coords.longitude;
  });
}

// Get Route
async function getRoute(){

  let fromInput = document.getElementById("from").value;
  let toInput = document.getElementById("to").value;
  const vehicle = document.getElementById("vehicle").value;

  let fromCoords, toCoords;

  if(fromInput.includes(",")){
    fromCoords = fromInput.split(",");
  } else {
    fromCoords = await getCoordinates(fromInput);
  }

  if(toInput.includes(",")){
    toCoords = toInput.split(",");
  } else {
    toCoords = await getCoordinates(toInput);
  }

  let profile = vehicle === "bike" ? "cycling" : "driving";

  const url = `https://router.project-osrm.org/route/v1/${profile}/${fromCoords[1]},${fromCoords[0]};${toCoords[1]},${toCoords[0]}?overview=full&geometries=geojson`;

  const res = await fetch(url);
  const data = await res.json();

  const route = data.routes[0];
  const coords = route.geometry.coordinates;

  routeCoords = coords.map(c => [c[1], c[0]]);

  if(routeLine) map.removeLayer(routeLine);

  routeLine = L.polyline(routeCoords, {
    color: "#6c5ce7",
    weight: 6
  }).addTo(map);

  map.fitBounds(routeLine.getBounds());

  const distance = (route.distance/1000).toFixed(2);
  const duration = (route.duration/60).toFixed(1);
  const fare = (distance * vehicleRates[vehicle]).toFixed(0);

  document.getElementById("info").innerHTML =
    `Vehicle: ${vehicle.toUpperCase()} |
     Distance: ${distance} km |
     Duration: ${duration} min |
     Estimated Fare: Rs ${fare}`;

  startAnimation(vehicle);
}

// Animate vehicle
function startAnimation(vehicle){

  if(marker) map.removeLayer(marker);

  const icon = L.icon({
    iconUrl: vehicleIcons[vehicle],
    iconSize: [45,45]
  });

  marker = L.marker(routeCoords[0], {icon: icon}).addTo(map);

  let i = 0;

  function move(){
    if(i < routeCoords.length){
      marker.setLatLng(routeCoords[i]);
      i++;
      requestAnimationFrame(move);
    }
  }

  move();
}

