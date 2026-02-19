import { motion, AnimatePresence } from "framer-motion";
import {
  Sunrise,
  Sunset,
  Sun,
  Moon,
  Star,
  Eye,
  Award,
  MapPin,
} from "lucide-react";
import { getViewDescription, scoreToColor } from "../utils/scoring";

// CSS gradient-based simulated sky views
function SkyGradient({ quality, score }) {
  const gradients = {
    sunrise: "linear-gradient(180deg, #1a1a2e 0%, #16213e 15%, #e94560 40%, #f59e0b 60%, #fbbf24 80%, #fde68a 100%)",
    sunset: "linear-gradient(180deg, #0f0c29 0%, #302b63 20%, #e94560 45%, #f97316 65%, #fbbf24 85%, #fde68a 100%)",
    golden: "linear-gradient(180deg, #1e3a5f 0%, #3b82f6 25%, #60a5fa 50%, #fbbf24 80%, #f59e0b 100%)",
    daylight: "linear-gradient(180deg, #0c4a6e 0%, #0284c7 30%, #38bdf8 60%, #bae6fd 85%, #f0f9ff 100%)",
    night: "linear-gradient(180deg, #020617 0%, #0f172a 30%, #1e293b 70%, #334155 100%)",
  };

  return (
    <div
      className="w-full h-32 rounded-lg relative overflow-hidden"
      style={{ background: gradients[quality] || gradients.daylight }}
    >
      {/* Stars for night */}
      {quality === "night" && (
        <div className="absolute inset-0">
          {Array.from({ length: 20 }, (_, i) => (
            <div
              key={i}
              className="absolute w-0.5 h-0.5 bg-white rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 60}%`,
                animationDelay: `${Math.random() * 3}s`,
                opacity: 0.4 + Math.random() * 0.6,
              }}
            />
          ))}
          {/* City lights at bottom */}
          <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-amber-500/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 flex justify-around px-4">
            {Array.from({ length: 12 }, (_, i) => (
              <div
                key={i}
                className="w-0.5 bg-amber-400/60 rounded-t"
                style={{
                  height: 4 + Math.random() * 16,
                  opacity: 0.3 + Math.random() * 0.7,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Sun orb for sunrise/sunset/golden */}
      {(quality === "sunrise" || quality === "sunset" || quality === "golden") && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="absolute rounded-full"
          style={{
            width: 40,
            height: 40,
            background: quality === "golden"
              ? "radial-gradient(circle, #fbbf24 0%, #f59e0b 50%, transparent 100%)"
              : "radial-gradient(circle, #fff 0%, #fbbf24 40%, #f97316 70%, transparent 100%)",
            left: quality === "sunrise" ? "25%" : "65%",
            top: quality === "sunrise" ? "50%" : quality === "sunset" ? "55%" : "35%",
            boxShadow: "0 0 40px rgba(251, 191, 36, 0.5)",
          }}
        />
      )}

      {/* Clouds for daylight */}
      {quality === "daylight" && (
        <>
          <motion.div
            animate={{ x: [0, 20, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            className="absolute top-6 left-[15%] w-16 h-4 bg-white/30 rounded-full blur-sm"
          />
          <motion.div
            animate={{ x: [0, -15, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute top-12 left-[55%] w-12 h-3 bg-white/20 rounded-full blur-sm"
          />
        </>
      )}

      {/* Score overlay */}
      <div className="absolute bottom-2 right-2 bg-black/40 backdrop-blur-sm rounded-md px-2 py-1 flex items-center gap-1">
        <Eye className="w-3 h-3 text-white/70" />
        <span className="text-xs font-medium text-white">
          {(score * 100).toFixed(0)}%
        </span>
      </div>

      {/* Wing overlay if over wing */}
      <div className="absolute top-2 left-2">
        {quality === "sunrise" && <Sunrise className="w-4 h-4 text-amber-300/80" />}
        {quality === "sunset" && <Sunset className="w-4 h-4 text-orange-300/80" />}
        {quality === "golden" && <Sun className="w-4 h-4 text-amber-300/80" />}
        {quality === "daylight" && <Sun className="w-4 h-4 text-sky-300/80" />}
        {quality === "night" && <Moon className="w-4 h-4 text-slate-300/80" />}
      </div>
    </div>
  );
}

export default function ViewPreview({ seat, sunSideInfo, score }) {
  if (!seat) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-slate-600">
        <Eye className="w-8 h-8 mb-2" />
        <p className="text-sm">Select a seat to preview the view</p>
      </div>
    );
  }

  const descriptions = getViewDescription(seat, sunSideInfo);
  const qualityLabels = {
    sunrise: { label: "Sunrise Flight", icon: Sunrise, color: "text-amber-400" },
    sunset: { label: "Sunset Flight", icon: Sunset, color: "text-orange-400" },
    golden: { label: "Golden Hour", icon: Sun, color: "text-amber-300" },
    daylight: { label: "Daytime Flight", icon: Sun, color: "text-sky-400" },
    night: { label: "Night Flight", icon: Moon, color: "text-indigo-400" },
  };
  const qualityInfo = qualityLabels[sunSideInfo.quality] || qualityLabels.daylight;
  const QualityIcon = qualityInfo.icon;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={seat.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
        className="flex flex-col gap-3"
      >
        {/* Seat header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm"
              style={{ backgroundColor: scoreToColor(score, 0.9) }}
            >
              {seat.id}
            </div>
            <div>
              <div className="text-sm font-medium text-slate-200">
                Seat {seat.id}
              </div>
              <div className="text-xs text-slate-500">
                {seat.section?.name || "Economy"} - Row {seat.row}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Award className="w-4 h-4 text-amber-400" />
            <span
              className="text-lg font-bold"
              style={{ color: scoreToColor(score) }}
            >
              {(score * 100).toFixed(0)}
            </span>
          </div>
        </div>

        {/* Sky preview */}
        <SkyGradient quality={sunSideInfo.quality} score={score} />

        {/* Flight quality badge */}
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 ${qualityInfo.color}`}
          >
            <QualityIcon className="w-3.5 h-3.5" />
            <span className="text-xs font-medium">{qualityInfo.label}</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-400">
            <MapPin className="w-3.5 h-3.5" />
            <span className="text-xs font-medium">
              {sunSideInfo.side === "left"
                ? "Left side optimal"
                : sunSideInfo.side === "right"
                ? "Right side optimal"
                : "Either side"}
            </span>
          </div>
        </div>

        {/* View description */}
        <div className="flex flex-col gap-1.5">
          {descriptions.map((desc, i) => (
            <div
              key={i}
              className="flex items-start gap-2 text-xs text-slate-400"
            >
              <div className="w-1 h-1 rounded-full bg-slate-600 mt-1.5 flex-shrink-0" />
              <span>{desc}</span>
            </div>
          ))}
        </div>

        {/* Score breakdown */}
        <div className="mt-1 bg-slate-800/50 rounded-lg p-3 border border-slate-800">
          <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-2">
            Score Breakdown
          </div>
          <div className="grid grid-cols-2 gap-2">
            <ScoreBar
              label="Window"
              value={seat.isWindow ? (seat.isWindowAligned ? 1.0 : 0.6) : 0}
            />
            <ScoreBar
              label="View Clarity"
              value={seat.isOverWing ? 0.3 : 0.8}
            />
            <ScoreBar
              label="Sun Position"
              value={score > 0.6 ? 0.9 : score > 0.3 ? 0.5 : 0.2}
            />
            <ScoreBar
              label="Comfort"
              value={seat.isExit ? 0.9 : seat.isBulkhead ? 0.8 : 0.5}
            />
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function ScoreBar({ label, value }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-[10px] text-slate-500">{label}</span>
        <span className="text-[10px] text-slate-400 font-medium">
          {(value * 100).toFixed(0)}%
        </span>
      </div>
      <div className="h-1 bg-slate-900 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value * 100}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ backgroundColor: scoreToColor(value) }}
        />
      </div>
    </div>
  );
}
