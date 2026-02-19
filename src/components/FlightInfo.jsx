import {
  Compass,
  Timer,
  Route,
  Sunrise,
  Sunset,
  Sun,
  Moon,
  ArrowRight,
} from "lucide-react";
import { AIRPORTS } from "../data/airports";
import {
  getFlightDirection,
  estimateFlightDuration,
  calculateDistance,
} from "../utils/flightPath";

export default function FlightInfo({
  origin,
  destination,
  heading,
  sunSideInfo,
}) {
  if (!origin || !destination) return null;

  const distance = calculateDistance(origin, destination);
  const duration = estimateFlightDuration(origin, destination);
  const direction = getFlightDirection(heading);

  const hours = Math.floor(duration);
  const minutes = Math.round((duration - hours) * 60);

  const qualityIcons = {
    sunrise: Sunrise,
    sunset: Sunset,
    golden: Sun,
    daylight: Sun,
    night: Moon,
  };
  const QIcon = qualityIcons[sunSideInfo.quality] || Sun;

  const qualityColors = {
    sunrise: "text-amber-400",
    sunset: "text-orange-400",
    golden: "text-amber-300",
    daylight: "text-sky-400",
    night: "text-indigo-400",
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-3">
      <div className="flex items-center gap-3 mb-3">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <span>{origin}</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
          <span>{destination}</span>
        </div>
        <div className="text-xs text-slate-500">
          {AIRPORTS[origin]?.name} to {AIRPORTS[destination]?.name}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-slate-400">
          <Compass className="w-3.5 h-3.5 text-slate-500" />
          <span>
            {heading.toFixed(0)}° {direction}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <Route className="w-3.5 h-3.5 text-slate-500" />
          <span>{distance.toFixed(0)} km</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <Timer className="w-3.5 h-3.5 text-slate-500" />
          <span>
            ~{hours}h {minutes}m
          </span>
        </div>
        <div className={`flex items-center gap-1.5 ${qualityColors[sunSideInfo.quality]}`}>
          <QIcon className="w-3.5 h-3.5" />
          <span className="capitalize">{sunSideInfo.quality}</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">
            {sunSideInfo.side === "either"
              ? "Both sides"
              : `${sunSideInfo.side} side`}
          </span>
        </div>
      </div>
    </div>
  );
}
