import { AIRPORTS } from "../data/airports";

// Convert degrees to radians
function toRad(deg) {
  return (deg * Math.PI) / 180;
}

// Convert radians to degrees
function toDeg(rad) {
  return (rad * 180) / Math.PI;
}

// Calculate initial bearing between two coordinates
// Returns heading in degrees (0-360, clockwise from North)
export function calculateHeading(originCode, destCode) {
  const origin = AIRPORTS[originCode];
  const dest = AIRPORTS[destCode];
  if (!origin || !dest) return 0;

  const lat1 = toRad(origin.lat);
  const lat2 = toRad(dest.lat);
  const dLon = toRad(dest.lon - origin.lon);

  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

  let bearing = toDeg(Math.atan2(y, x));
  return ((bearing % 360) + 360) % 360; // normalize to 0-360
}

// Calculate great-circle distance in km
export function calculateDistance(originCode, destCode) {
  const origin = AIRPORTS[originCode];
  const dest = AIRPORTS[destCode];
  if (!origin || !dest) return 0;

  const R = 6371;
  const dLat = toRad(dest.lat - origin.lat);
  const dLon = toRad(dest.lon - origin.lon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(origin.lat)) *
      Math.cos(toRad(dest.lat)) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Estimate flight duration in hours
export function estimateFlightDuration(originCode, destCode) {
  const dist = calculateDistance(originCode, destCode);
  const avgSpeed = 850; // km/h cruise speed
  return dist / avgSpeed + 0.5; // add 30 min for taxi/climb/descend
}

// Determine the sun's approximate azimuth angle at a given hour (0-23)
// Simplified solar position: East in AM, South at noon, West in PM (Northern hemisphere)
function getSunAzimuth(hour, lat) {
  // Simplified model:
  // 6am = ~90° (East), 12pm = ~180° (South in N.hemisphere / North in S.hemisphere), 6pm = ~270° (West)
  if (hour < 5 || hour > 20) return null; // nighttime, no sun

  // Linear interpolation for sun azimuth
  // 6h->90°, 12h->180°, 18h->270°
  const sunAngle = 90 + ((hour - 6) / 12) * 180;

  // In southern hemisphere, the sun tracks through the north
  if (lat < 0) {
    return ((360 - sunAngle + 180) % 360 + 360) % 360;
  }
  return ((sunAngle % 360) + 360) % 360;
}

// Determine which side of the plane gets the best sun view
// Returns: { side: "left" | "right" | "either", quality: "sunrise" | "sunset" | "golden" | "daylight" | "night" }
export function getSunSide(heading, departureHour, flightDurationHours, avgLat) {
  const midFlightHour = (departureHour + flightDurationHours / 2) % 24;

  // Determine lighting quality
  let quality = "daylight";
  if (departureHour >= 5 && departureHour <= 7) quality = "sunrise";
  else if (departureHour >= 16 && departureHour <= 18) quality = "golden";

  const arrivalHour = (departureHour + flightDurationHours) % 24;
  if (arrivalHour >= 17 && arrivalHour <= 19) quality = "sunset";
  if (arrivalHour >= 5 && arrivalHour <= 7) quality = "sunrise";

  // Night flights
  if (
    (departureHour >= 21 || departureHour <= 4) &&
    (arrivalHour >= 21 || arrivalHour <= 4)
  ) {
    quality = "night";
    return { side: "either", quality };
  }

  // Get sun azimuth at mid-flight
  const sunAz = getSunAzimuth(midFlightHour, avgLat);
  if (sunAz === null) {
    return { side: "either", quality: "night" };
  }

  // Calculate relative angle: sun azimuth relative to flight heading
  // If sun is to the left of the heading, left side windows get the view
  let relAngle = ((sunAz - heading) % 360 + 360) % 360;

  // 0-180: sun is on the RIGHT side of the plane
  // 180-360: sun is on the LEFT side of the plane
  if (relAngle > 170 && relAngle < 190) {
    return { side: "either", quality }; // sun is roughly behind/ahead
  }

  const side = relAngle > 180 ? "left" : "right";
  return { side, quality };
}

// Get a human-readable flight direction
export function getFlightDirection(heading) {
  const directions = [
    "North", "Northeast", "East", "Southeast",
    "South", "Southwest", "West", "Northwest",
  ];
  const idx = Math.round(heading / 45) % 8;
  return directions[idx];
}

// Get average latitude for the flight path (midpoint)
export function getAverageLatitude(originCode, destCode) {
  const origin = AIRPORTS[originCode];
  const dest = AIRPORTS[destCode];
  if (!origin || !dest) return 40;
  return (origin.lat + dest.lat) / 2;
}
