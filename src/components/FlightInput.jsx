import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plane,
  ArrowRight,
  Clock,
  Search,
  ChevronDown,
  Hash,
} from "lucide-react";
import { AIRPORTS, AIRPORT_CODES } from "../data/airports";
import { AIRCRAFT_MODELS } from "../data/aircraft";
import { FLIGHTS, FLIGHT_NUMBERS } from "../data/flights";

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
  inputMode,
  onInputModeChange,
  flightNumber,
  onFlightSelect,
}) {
  const [originSearch, setOriginSearch] = useState("");
  const [destSearch, setDestSearch] = useState("");
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [flightSearch, setFlightSearch] = useState("");
  const [showFlightDropdown, setShowFlightDropdown] = useState(false);

  const filterAirports = (search) =>
    AIRPORT_CODES.filter(
      (code) =>
        code.toLowerCase().includes(search.toLowerCase()) ||
        AIRPORTS[code].name.toLowerCase().includes(search.toLowerCase())
    );

  const filterFlights = (search) => {
    const term = search.toLowerCase();
    return FLIGHT_NUMBERS.filter((num) => {
      const flight = FLIGHTS[num];
      return (
        num.toLowerCase().includes(term) ||
        flight.airline.toLowerCase().includes(term) ||
        flight.origin.toLowerCase().includes(term) ||
        flight.destination.toLowerCase().includes(term)
      );
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 mb-2">
        <Plane className="w-5 h-5 text-sky-400" />
        <h2 className="text-lg font-semibold text-slate-100">Flight Details</h2>
      </div>

      {/* Mode toggle */}
      <div className="flex bg-slate-800 rounded-lg p-0.5 border border-slate-700">
        <button
          onClick={() => onInputModeChange("manual")}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
            inputMode === "manual"
              ? "bg-sky-500/20 text-sky-400 shadow-sm"
              : "text-slate-500 hover:text-slate-400"
          }`}
        >
          <Plane className="w-3 h-3" />
          Manual
        </button>
        <button
          onClick={() => onInputModeChange("flight")}
          className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
            inputMode === "flight"
              ? "bg-sky-500/20 text-sky-400 shadow-sm"
              : "text-slate-500 hover:text-slate-400"
          }`}
        >
          <Hash className="w-3 h-3" />
          Flight #
        </button>
      </div>

      {/* Conditional input area */}
      <AnimatePresence mode="wait">
        {inputMode === "flight" ? (
          <motion.div
            key="flight"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.15 }}
            className="flex flex-col gap-3"
          >
            {/* Flight number search */}
            <div className="relative">
              <label className="text-[10px] uppercase tracking-wider text-slate-500 mb-1 block">
                Flight Number
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  value={showFlightDropdown ? flightSearch : flightNumber || ""}
                  onChange={(e) => {
                    setFlightSearch(e.target.value);
                    setShowFlightDropdown(true);
                  }}
                  onFocus={() => {
                    setFlightSearch("");
                    setShowFlightDropdown(true);
                  }}
                  onBlur={() =>
                    setTimeout(() => setShowFlightDropdown(false), 200)
                  }
                  placeholder="AA100, BA283, EK215..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30"
                />
                {showFlightDropdown && (
                  <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                    {filterFlights(flightSearch).length === 0 ? (
                      <div className="px-3 py-3 text-xs text-slate-500 text-center">
                        No flights found
                      </div>
                    ) : (
                      filterFlights(flightSearch).map((num) => {
                        const flight = FLIGHTS[num];
                        return (
                          <button
                            key={num}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              onFlightSelect(flight);
                              setShowFlightDropdown(false);
                            }}
                            className="w-full text-left px-3 py-2.5 text-sm hover:bg-slate-700 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-medium text-slate-200 flex-shrink-0">
                                {num}
                              </span>
                              <span className="text-xs text-slate-500 truncate">
                                {flight.airline}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-slate-400 flex-shrink-0">
                              <span>{flight.origin}</span>
                              <ArrowRight className="w-3 h-3 text-slate-600" />
                              <span>{flight.destination}</span>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Route badge (shown after selection) */}
            {flightNumber && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="flex items-center gap-2 px-3 py-2 bg-slate-800/50 rounded-lg border border-slate-700/50 text-xs"
              >
                <Plane className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                <span className="text-slate-200 font-medium">{flightNumber}</span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-400">
                  {origin} → {destination}
                </span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-400">
                  {AIRCRAFT_MODELS[aircraftModel]?.name}
                </span>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="manual"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.15 }}
          >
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
                    onBlur={() =>
                      setTimeout(() => setShowOriginDropdown(false), 200)
                    }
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
                          <span className="font-medium text-slate-200">
                            {code}
                          </span>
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
                    onBlur={() =>
                      setTimeout(() => setShowDestDropdown(false), 200)
                    }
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
                          <span className="font-medium text-slate-200">
                            {code}
                          </span>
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* Time & Aircraft — always visible in both modes */}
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
