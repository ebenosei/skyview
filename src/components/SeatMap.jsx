import { useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AIRCRAFT_MODELS } from "../data/aircraft";
import { calculateSeatScore, scoreToColor } from "../utils/scoring";

export default function SeatMap({
  modelKey,
  seats,
  sunSideInfo,
  selectedSeat,
  onSelectSeat,
  heatmapEnabled,
  topSeatIds,
  bestSeatId,
}) {
  const model = AIRCRAFT_MODELS[modelKey];
  const scrollRef = useRef(null);
  const bestSeatRef = useRef(null);

  // Pre-calculate all scores
  const seatScores = useMemo(() => {
    const map = {};
    seats.forEach((seat) => {
      map[seat.id] = calculateSeatScore(seat, modelKey, sunSideInfo);
    });
    return map;
  }, [seats, modelKey, sunSideInfo]);

  // Scroll to best seat when it changes
  useEffect(() => {
    if (bestSeatRef.current && scrollRef.current) {
      bestSeatRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [bestSeatId]);

  if (!model) return null;

  const seatLetters = model.seatLetters;
  const aisleAfter = model.aisleAfter;

  // Build row groups
  const rows = [];
  for (let r = model.firstRow; r <= model.totalRows; r++) {
    rows.push(r);
  }

  const seatSize = seatLetters.length > 6 ? 28 : 34;
  const seatGap = 3;

  return (
    <div className="flex flex-col h-full">
      {/* Legend */}
      <div className="flex items-center gap-4 px-4 py-2 text-xs text-slate-400 border-b border-slate-800 flex-shrink-0 flex-wrap">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-slate-700 border border-slate-600" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-sky-500" />
          <span>Selected</span>
        </div>
        {heatmapEnabled && (
          <>
            <div className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded-sm"
                style={{ background: scoreToColor(0.2) }}
              />
              <span>Low view</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded-sm"
                style={{ background: scoreToColor(0.8) }}
              />
              <span>Best view</span>
            </div>
          </>
        )}
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm border-2 border-amber-400 bg-transparent" />
          <span>Top 5</span>
        </div>
      </div>

      {/* Seat header (letters) */}
      <div
        className="flex items-center justify-center gap-0 px-4 py-2 border-b border-slate-800 flex-shrink-0"
        style={{ minWidth: "fit-content" }}
      >
        <div className="w-8 flex-shrink-0" />
        {seatLetters.map((letter, i) => (
          <div key={letter} className="flex items-center">
            <div
              className="text-xs text-slate-500 font-medium flex items-center justify-center flex-shrink-0"
              style={{ width: seatSize, height: 20 }}
            >
              {letter}
            </div>
            {aisleAfter.includes(letter) && (
              <div style={{ width: 20 }} className="flex-shrink-0" />
            )}
          </div>
        ))}
      </div>

      {/* Scrollable seat map */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-auto px-4 py-2"
      >
        <div className="flex flex-col gap-0.5" style={{ minWidth: "fit-content" }}>
          {rows.map((rowNum) => {
            const isWingRow =
              rowNum >= model.wingRows.start && rowNum <= model.wingRows.end;
            const isExitRow = model.exitRows.includes(rowNum);
            const section = model.cabinSections.find(
              (s) => rowNum === s.rows[0]
            );

            return (
              <div key={rowNum}>
                {/* Section divider */}
                {section && (
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider py-1 mt-2 mb-1 border-t border-slate-800 text-center">
                    {section.name}
                  </div>
                )}

                <div className="flex items-center gap-0">
                  {/* Row number */}
                  <div className="w-8 text-right pr-2 text-[10px] text-slate-600 flex-shrink-0 tabular-nums">
                    {rowNum}
                  </div>

                  {/* Wing indicator left */}
                  {isWingRow && (
                    <div className="absolute left-0 w-1 bg-slate-700/50 rounded-r" />
                  )}

                  {/* Seats */}
                  {seatLetters.map((letter, i) => {
                    const seatId = `${rowNum}${letter}`;
                    const seat = seats.find((s) => s.id === seatId);
                    if (!seat) return null;

                    const score = seatScores[seatId] || 0;
                    const isSelected = selectedSeat?.id === seatId;
                    const isTop = topSeatIds?.includes(seatId);
                    const isBest = bestSeatId === seatId;

                    let bgColor = "rgb(51, 65, 85)"; // slate-700
                    if (heatmapEnabled) {
                      bgColor = scoreToColor(score, 0.85);
                    }
                    if (isSelected) {
                      bgColor = "rgb(14, 165, 233)"; // sky-500
                    }

                    return (
                      <div key={letter} className="flex items-center">
                        <motion.button
                          ref={isBest ? bestSeatRef : null}
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => onSelectSeat(seat)}
                          className="rounded-sm flex items-center justify-center flex-shrink-0 cursor-pointer transition-colors relative"
                          style={{
                            width: seatSize,
                            height: seatSize - 6,
                            backgroundColor: bgColor,
                            border: isTop
                              ? "2px solid #fbbf24"
                              : isSelected
                              ? "2px solid #38bdf8"
                              : "1px solid rgba(100,116,139,0.3)",
                          }}
                          title={`${seatId} - Score: ${(score * 100).toFixed(0)}%`}
                        >
                          {isBest && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full flex items-center justify-center"
                            >
                              <span className="text-[6px] text-slate-900 font-bold">
                                1
                              </span>
                            </motion.div>
                          )}
                          <span
                            className="text-[8px] font-medium"
                            style={{
                              color: isSelected || (heatmapEnabled && score > 0.5)
                                ? "rgba(255,255,255,0.9)"
                                : "rgba(148,163,184,0.7)",
                            }}
                          >
                            {isExitRow ? "E" : ""}
                          </span>
                        </motion.button>
                        {aisleAfter.includes(letter) && (
                          <div
                            style={{ width: 20 }}
                            className="flex-shrink-0 flex items-center justify-center"
                          >
                            {isWingRow &&
                              rowNum === model.wingRows.start && (
                                <div className="text-[7px] text-slate-600">
                                  WING
                                </div>
                              )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
