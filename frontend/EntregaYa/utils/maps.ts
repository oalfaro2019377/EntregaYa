// EntregaYa/utils/maps.ts
import polyline from "@mapbox/polyline";

interface RouteResult {
  polylineCoords: { latitude: number; longitude: number }[];
  legs: any[];
  waypointOrder: number[];
}

export async function getOptimizedRoute(
  origin: { latitude: number; longitude: number },
  waypoints: { latitude: number; longitude: number }[],
  destination?: { latitude: number; longitude: number }
): Promise<RouteResult> {
  if (waypoints.length < 1) {
    return { polylineCoords: [], legs: [], waypointOrder: [] };
  }

  const originStr = `${origin.latitude},${origin.longitude}`;
  const destStr = destination
    ? `${destination.latitude},${destination.longitude}`
    : `${waypoints[waypoints.length - 1].latitude},${waypoints[waypoints.length - 1].longitude}`;

  const intermediates = waypoints.map((p) => `${p.latitude},${p.longitude}`).join("|");

  const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${originStr}&destination=${destStr}&key=${process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY}&mode=driving&departure_time=now&traffic_model=best_guess&alternatives=true&waypoints=optimize:true|${intermediates}`;

  const res = await fetch(url);
  const data = await res.json();

  if (data.status !== "OK") {
    console.error("Error Directions API:", data);
    return { polylineCoords: [], legs: [], waypointOrder: [] };
  }

  // Tomar la primera ruta (la más rápida)
  const route = data.routes[0];

  const points = polyline.decode(route.overview_polyline.points);
  const polylineCoords = points.map(([lat, lng]) => ({
    latitude: lat,
    longitude: lng,
  }));

  return {
    polylineCoords,
    legs: route.legs,
    waypointOrder: route.waypoint_order,
  };
}
