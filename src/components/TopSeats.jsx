import { motion } from "framer-motion";
import { Trophy, Star, Sparkles } from "lucide-react";
import { scoreToColor } from "../utils/scoring";

export default function TopSeats({ topSeats, selectedSeat, onSelectSeat }) {
  if (!topSeats || topSeats.length === 0) return null;

  const medals = ["text-amber-400", "text-slate-300", "text-amber-700", "text-slate-500", "text-slate-600"];

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <Trophy className="w-4 h-4 text-amber-400" />
        <h3 className="text-sm font-medium text-slate-300">Best Seats</h3>
      </div>
      <div className="flex flex-col gap-1.5">
        {topSeats.map((seat, idx) => (
          <motion.button
            key={seat.id}
            whileHover={{ scale: 1.01, x: 4 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => onSelectSeat(seat)}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg border transition-all cursor-pointer ${
              selectedSeat?.id === seat.id
                ? "bg-sky-500/10 border-sky-500/40"
                : "bg-slate-800/50 border-slate-700/50 hover:border-slate-600"
            }`}
          >
            <div className={`text-sm font-bold ${medals[idx]}`}>
              #{idx + 1}
            </div>
            <div
              className="w-8 h-8 rounded flex items-center justify-center text-xs font-bold"
              style={{ backgroundColor: scoreToColor(seat.score, 0.85) }}
            >
              {seat.id}
            </div>
            <div className="flex-1 text-left">
              <div className="text-xs text-slate-300">
                {seat.isWindow ? "Window" : seat.isAisle ? "Aisle" : "Middle"}{" "}
                - {seat.section?.name || "Economy"}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {idx === 0 && <Sparkles className="w-3 h-3 text-amber-400" />}
              <span
                className="text-sm font-semibold tabular-nums"
                style={{ color: scoreToColor(seat.score) }}
              >
                {(seat.score * 100).toFixed(0)}
              </span>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
