import { useState } from "react";
import { motion } from "framer-motion";
import {
  Plane,
  ArrowRight,
  Clock,
  Search,
  ChevronDown,
} from "lucide-react";
import { AIRPORTS, AIRPORT_CODES } from "../data/airports";
import { AIRCRAFT_MODELS } from "../data/aircraft";

const AIRCRAFT_OPTIONS = Object.entries(AIRCRAFT_MODELS).map(([key, model]) => ({
  value: key,
  label: model.name,
}));

const TIME_OPTIONS = Array.from({ length: 24 }, (_, i) => ({
  value: i,
  label: `${i.toString().padStart(2, "0")}:00`,
}));

export default function FlightInput({
  origin,
  destination,
  departureHour,
  aircraftModel,
  onOriginChange,
  onDestinationChange,
  onDepartureHourChange,
  onAircraftModelChange,
  onAnalyze,
  isReady,
}) {
  const [originSearch, setOriginSearch] = useState("");
  const [destSearch, setDestSearch] = useState("");
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);

  const filterAirports = (search) =>
    AIRPORT_CODES.filter(
      (code) =>
        code.toLowerCase().includes(search.toLowerCase()) ||
        AIRPORTS[code].name.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 mb-2">
        <Plane className="w-5 h-5 text-sky-400" />
        <h2 className="text-lg font-semibold text-slate-100">Flight Details</h2>
      </div>

      {/* Origin / Destination */}
      <div className="flex items-center gap-2">
        {/* Origin */}
        <div className="flex-1 relative">
          <label className="text-[10px] uppercase tracking-wider text-slate-500 mb-1 block">
            From
          </label>
          <div className="relative">
            <input
              type="text"
              value={showOriginDropdown ? originSearch : origin || ""}
              onChange={(e) => {
                setOriginSearch(e.target.value);
                setShowOriginDropdown(true);
              }}
              onFocus={() => {
                setOriginSearch("");
                setShowOriginDropdown(true);
              }}
              onBlur={() => setTimeout(() => setShowOriginDropdown(false), 200)}
              placeholder="JFK"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30"
            />
            {showOriginDropdown && (
              <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                {filterAirports(originSearch).map((code) => (
                  <button
                    key={code}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onOriginChange(code);
                      setShowOriginDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-slate-700 transition-colors flex items-center justify-between"
                  >
                    <span className="font-medium text-slate-200">{code}</span>
                    <span className="text-xs text-slate-500">
                      {AIRPORTS[code].name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <ArrowRight className="w-4 h-4 text-slate-600 mt-5 flex-shrink-0" />

        {/* Destination */}
        <div className="flex-1 relative">
          <label className="text-[10px] uppercase tracking-wider text-slate-500 mb-1 block">
            To
          </label>
          <div className="relative">
            <input
              type="text"
              value={showDestDropdown ? destSearch : destination || ""}
              onChange={(e) => {
                setDestSearch(e.target.value);
                setShowDestDropdown(true);
              }}
              onFocus={() => {
                setDestSearch("");
                setShowDestDropdown(true);
              }}
              onBlur={() => setTimeout(() => setShowDestDropdown(false), 200)}
              placeholder="LAX"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30"
            />
            {showDestDropdown && (
              <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                {filterAirports(destSearch).map((code) => (
                  <button
                    key={code}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onDestinationChange(code);
                      setShowDestDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-slate-700 transition-colors flex items-center justify-between"
                  >
                    <span className="font-medium text-slate-200">{code}</span>
                    <span className="text-xs text-slate-500">
                      {AIRPORTS[code].name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Time & Aircraft */}
      <div className="flex gap-2">
        <div className="flex-1">
          <label className="text-[10px] uppercase tracking-wider text-slate-500 mb-1 block">
            Departure Time
          </label>
          <div className="relative">
            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <select
              value={departureHour}
              onChange={(e) => onDepartureHourChange(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30 appearance-none cursor-pointer"
            >
              {TIME_OPTIONS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
          </div>
        </div>

        <div className="flex-1">
          <label className="text-[10px] uppercase tracking-wider text-slate-500 mb-1 block">
            Aircraft
          </label>
          <div className="relative">
            <Plane className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <select
              value={aircraftModel}
              onChange={(e) => onAircraftModelChange(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30 appearance-none cursor-pointer"
            >
              {AIRCRAFT_OPTIONS.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Analyze Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onAnalyze}
        disabled={!isReady}
        className={`w-full py-3 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
          isReady
            ? "bg-sky-500 hover:bg-sky-400 text-white shadow-lg shadow-sky-500/20"
            : "bg-slate-800 text-slate-600 cursor-not-allowed"
        }`}
      >
        <Search className="w-4 h-4" />
        Find Best Seats
      </motion.button>
    </div>
  );
}
