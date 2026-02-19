// Major airport coordinates for heading calculation
export const AIRPORTS = {
  // North America
  JFK: { name: "New York JFK", lat: 40.6413, lon: -73.7781 },
  LAX: { name: "Los Angeles", lat: 33.9425, lon: -118.4081 },
  ORD: { name: "Chicago O'Hare", lat: 41.9742, lon: -87.9073 },
  SFO: { name: "San Francisco", lat: 37.6213, lon: -122.379 },
  MIA: { name: "Miami", lat: 25.7959, lon: -80.287 },
  SEA: { name: "Seattle", lat: 47.4502, lon: -122.3088 },
  DFW: { name: "Dallas/Fort Worth", lat: 32.8998, lon: -97.0403 },
  ATL: { name: "Atlanta", lat: 33.6407, lon: -84.4277 },
  DEN: { name: "Denver", lat: 39.8561, lon: -104.6737 },
  BOS: { name: "Boston", lat: 42.3656, lon: -71.0096 },
  // Europe
  LHR: { name: "London Heathrow", lat: 51.47, lon: -0.4543 },
  CDG: { name: "Paris CDG", lat: 49.0097, lon: 2.5479 },
  FRA: { name: "Frankfurt", lat: 50.0379, lon: 8.5622 },
  AMS: { name: "Amsterdam", lat: 52.3105, lon: 4.7683 },
  FCO: { name: "Rome Fiumicino", lat: 41.8003, lon: 12.2389 },
  BCN: { name: "Barcelona", lat: 41.2974, lon: 2.0833 },
  // Asia
  NRT: { name: "Tokyo Narita", lat: 35.7647, lon: 140.3864 },
  HND: { name: "Tokyo Haneda", lat: 35.5494, lon: 139.7798 },
  SIN: { name: "Singapore", lat: 1.3644, lon: 103.9915 },
  HKG: { name: "Hong Kong", lat: 22.308, lon: 113.9185 },
  ICN: { name: "Seoul Incheon", lat: 37.4602, lon: 126.4407 },
  DXB: { name: "Dubai", lat: 25.2532, lon: 55.3657 },
  BKK: { name: "Bangkok", lat: 13.6811, lon: 100.7472 },
  // Oceania
  SYD: { name: "Sydney", lat: -33.9461, lon: 151.1772 },
  // South America
  GRU: { name: "São Paulo", lat: -23.4356, lon: -46.4731 },
  // Africa
  JNB: { name: "Johannesburg", lat: -26.1367, lon: 28.246 },
  CPT: { name: "Cape Town", lat: -33.9715, lon: 18.6021 },
};

// Sort airport codes alphabetically for UI
export const AIRPORT_CODES = Object.keys(AIRPORTS).sort();
