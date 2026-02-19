import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  Sparkles,
  Plane,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { generateSeatMap } from "./data/aircraft";
import {
  calculateHeading,
  getSunSide,
  getAverageLatitude,
  estimateFlightDuration,
} from "./utils/flightPath";
import { calculateSeatScore, getTopSeats } from "./utils/scoring";
import SeatMap from "./components/SeatMap";
import FlightInput from "./components/FlightInput";
import FlightInfo from "./components/FlightInfo";
import ViewPreview from "./components/ViewPreview";
import TopSeats from "./components/TopSeats";

export default function App() {
  // Flight input state
  const [origin, setOrigin] = useState("JFK");
  const [destination, setDestination] = useState("LAX");
  const [departureHour, setDepartureHour] = useState(8);
  const [aircraftModel, setAircraftModel] = useState("737-800");

  // Input mode state
  const [inputMode, setInputMode] = useState("manual"); // "manual" | "flight"
  const [flightNumber, setFlightNumber] = useState("");

  // UI state
  const [analyzed, setAnalyzed] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [heatmapEnabled, setHeatmapEnabled] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Computed flight data
  const heading = useMemo(
    () => calculateHeading(origin, destination),
    [origin, destination]
  );

  const flightDuration = useMemo(
    () => estimateFlightDuration(origin, destination),
    [origin, destination]
  );

  const avgLat = useMemo(
    () => getAverageLatitude(origin, destination),
    [origin, destination]
  );

  const sunSideInfo = useMemo(
    () => getSunSide(heading, departureHour, flightDuration, avgLat),
    [heading, departureHour, flightDuration, avgLat]
  );

  // Generate seats
  const seats = useMemo(
    () => generateSeatMap(aircraftModel),
    [aircraftModel]
  );

  // Top seats
  const topSeats = useMemo(() => {
    if (!analyzed) return [];
    return getTopSeats(seats, aircraftModel, sunSideInfo, 5);
  }, [analyzed, seats, aircraftModel, sunSideInfo]);

  const topSeatIds = useMemo(
    () => topSeats.map((s) => s.id),
    [topSeats]
  );

  const bestSeatId = topSeats[0]?.id || null;

  // Selected seat score
  const selectedSeatScore = useMemo(() => {
    if (!selectedSeat) return 0;
    return calculateSeatScore(selectedSeat, aircraftModel, sunSideInfo);
  }, [selectedSeat, aircraftModel, sunSideInfo]);

  const isReady = origin && destination && origin !== destination;

  const handleFlightSelect = useCallback((flight) => {
    setFlightNumber(flight.number);
    setOrigin(flight.origin);
    setDestination(flight.destination);
    setDepartureHour(flight.departureHour);
    setAircraftModel(flight.aircraftModel);
    setAnalyzed(false);
    setSelectedSeat(null);
  }, []);

  const handleAnalyze = useCallback(() => {
    if (!isReady) return;
    setAnalyzed(true);
    // Auto-select best seat
    const top = getTopSeats(seats, aircraftModel, sunSideInfo, 1);
    if (top.length > 0) {
      const bestSeat = seats.find((s) => s.id === top[0].id);
      if (bestSeat) setSelectedSeat(bestSeat);
    }
  }, [isReady, seats, aircraftModel, sunSideInfo]);

  const handleSelectSeat = useCallback((seat) => {
    setSelectedSeat(seat);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-sky-400 to-amber-400 rounded-lg flex items-center justify-center">
              <Plane className="w-4 h-4 text-slate-950" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-100 leading-none">
                SkyView
              </h1>
              <p className="text-[10px] text-slate-500 leading-none mt-0.5">
                Best Seat for the Best View
              </p>
            </div>
          </div>

          {analyzed && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setHeatmapEnabled(!heatmapEnabled)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  heatmapEnabled
                    ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                    : "bg-slate-800 text-slate-500 border border-slate-700"
                }`}
              >
                {heatmapEnabled ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" />
                )}
                Heatmap
              </button>
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs bg-slate-800 text-slate-400 border border-slate-700 cursor-pointer"
              >
                {sidebarOpen ? (
                  <ChevronRight className="w-3.5 h-3.5" />
                ) : (
                  <ChevronLeft className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl mx-auto w-full">
        {/* Left panel: Input + Info */}
        <AnimatePresence mode="wait">
          {(!analyzed || sidebarOpen) && (
            <motion.aside
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={`${
                analyzed
                  ? "lg:w-80 w-full lg:border-r border-slate-800"
                  : "w-full max-w-lg mx-auto"
              } p-4 flex flex-col gap-4 flex-shrink-0 overflow-y-auto`}
              style={analyzed ? { maxHeight: "calc(100vh - 56px)" } : {}}
            >
              {/* Pre-analysis hero */}
              {!analyzed && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-8"
                >
                  <motion.div
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-sky-400 to-amber-400 rounded-2xl flex items-center justify-center shadow-lg shadow-sky-500/20"
                  >
                    <Sparkles className="w-8 h-8 text-slate-950" />
                  </motion.div>
                  <h2 className="text-2xl font-bold text-slate-100 mb-2">
                    Find Your Perfect View
                  </h2>
                  <p className="text-sm text-slate-500 max-w-sm mx-auto">
                    Enter your flight details and we'll analyze every seat for
                    the best sunrises, sunsets, skylines, and views.
                  </p>
                </motion.div>
              )}

              <FlightInput
                origin={origin}
                destination={destination}
                departureHour={departureHour}
                aircraftModel={aircraftModel}
                onOriginChange={setOrigin}
                onDestinationChange={setDestination}
                onDepartureHourChange={setDepartureHour}
                onAircraftModelChange={setAircraftModel}
                onAnalyze={handleAnalyze}
                isReady={isReady}
                inputMode={inputMode}
                onInputModeChange={setInputMode}
                flightNumber={flightNumber}
                onFlightSelect={handleFlightSelect}
              />

              {analyzed && (
                <>
                  <FlightInfo
                    origin={origin}
                    destination={destination}
                    heading={heading}
                    sunSideInfo={sunSideInfo}
                  />
                  <TopSeats
                    topSeats={topSeats}
                    selectedSeat={selectedSeat}
                    onSelectSeat={handleSelectSeat}
                  />
                </>
              )}
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Center: Seat Map */}
        {analyzed && (
          <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col min-h-0 border-r border-slate-800"
            style={{ maxHeight: "calc(100vh - 56px)" }}
          >
            <SeatMap
              modelKey={aircraftModel}
              seats={seats}
              sunSideInfo={sunSideInfo}
              selectedSeat={selectedSeat}
              onSelectSeat={handleSelectSeat}
              heatmapEnabled={heatmapEnabled}
              topSeatIds={topSeatIds}
              bestSeatId={bestSeatId}
            />
          </motion.main>
        )}

        {/* Right panel: View Preview */}
        {analyzed && (
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:w-80 w-full p-4 flex-shrink-0 overflow-y-auto"
            style={{ maxHeight: "calc(100vh - 56px)" }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Eye className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-medium text-slate-300">
                View Preview
              </h3>
            </div>
            <ViewPreview
              seat={selectedSeat}
              sunSideInfo={sunSideInfo}
              score={selectedSeatScore}
            />
          </motion.aside>
        )}
      </div>
    </div>
  );
}
