import { AIRCRAFT_MODELS } from "../data/aircraft";

// Weights for the scoring formula
const WEIGHTS = {
  windowAlignment: 0.25, // Is the seat aligned with a physical window?
  wingObstruction: 0.20, // How clear is the view (distance from wing)?
  sunSide: 0.30,         // Is this the side facing the sun/sunset/sunrise?
  seatType: 0.15,        // Window > Aisle > Middle
  legroom: 0.10,         // Exit rows, bulkhead = bonus
};

// Calculate a normalized score for how far a row is from the wing center
function wingObstructionScore(row, wingRows) {
  const wingCenter = (wingRows.start + wingRows.end) / 2;
  const wingSpan = wingRows.end - wingRows.start;
  const distFromCenter = Math.abs(row - wingCenter);

  if (row >= wingRows.start && row <= wingRows.end) {
    // Over the wing: 0.0 at center, up to 0.3 at edges
    return 0.3 * (distFromCenter / (wingSpan / 2));
  }
  // Away from wing: scales up to 1.0
  const distFromWing = row < wingRows.start
    ? wingRows.start - row
    : row - wingRows.end;
  return Math.min(1.0, 0.3 + distFromWing * 0.07);
}

// Score a seat for aesthetic view quality
// sunSideInfo: { side: "left"|"right"|"either", quality: "sunrise"|"sunset"|"golden"|"daylight"|"night" }
export function calculateSeatScore(seat, modelKey, sunSideInfo) {
  const model = AIRCRAFT_MODELS[modelKey];
  if (!model) return 0;

  let score = 0;

  // 1. Window alignment: does this row's window actually have a window cutout?
  const alignmentScore = seat.isWindow
    ? seat.isWindowAligned
      ? 1.0
      : 0.6
    : 0;
  score += WEIGHTS.windowAlignment * alignmentScore;

  // 2. Wing obstruction
  const wingScore = wingObstructionScore(seat.row, model.wingRows);
  score += WEIGHTS.wingObstruction * wingScore;

  // 3. Sun side bonus
  let sunScore = 0;
  if (sunSideInfo.quality === "night") {
    // Night flight: city lights matter more, pick window seats
    sunScore = seat.isWindow ? 0.5 : 0;
  } else {
    const seatSide = getSeatSide(seat.letter, model);
    if (sunSideInfo.side === "either") {
      sunScore = seat.isWindow ? 0.7 : 0.2;
    } else if (seatSide === sunSideInfo.side) {
      // Quality multiplier
      const qualityMultiplier =
        sunSideInfo.quality === "sunrise" || sunSideInfo.quality === "sunset"
          ? 1.0
          : sunSideInfo.quality === "golden"
          ? 0.9
          : 0.6;
      sunScore = seat.isWindow ? qualityMultiplier : qualityMultiplier * 0.3;
    } else {
      // Wrong side
      sunScore = 0.1;
    }
  }
  score += WEIGHTS.sunSide * sunScore;

  // 4. Seat type preference
  const typeScore = seat.isWindow ? 1.0 : seat.isAisle ? 0.4 : 0.1;
  score += WEIGHTS.seatType * typeScore;

  // 5. Legroom / comfort bonus (exit rows, bulkhead)
  let legroomScore = 0.5;
  if (seat.isExit) legroomScore = 0.9;
  if (seat.isBulkhead) legroomScore = 0.8;
  score += WEIGHTS.legroom * legroomScore;

  return Math.min(1.0, Math.max(0, score));
}

// Determine which side of the plane a seat is on
function getSeatSide(letter, model) {
  const idx = model.seatLetters.indexOf(letter);
  const mid = model.seatLetters.length / 2;
  return idx < mid ? "left" : "right";
}

// Get a color for a score value (heatmap)
export function scoreToColor(score, opacity = 1) {
  // Low score: cool blue -> mid: white -> high: warm gold/amber
  if (score < 0.3) {
    const t = score / 0.3;
    const r = Math.round(30 + t * 50);
    const g = Math.round(60 + t * 70);
    const b = Math.round(140 + t * 40);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
  if (score < 0.6) {
    const t = (score - 0.3) / 0.3;
    const r = Math.round(80 + t * 120);
    const g = Math.round(130 + t * 80);
    const b = Math.round(180 - t * 60);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
  // High score: warm amber/gold
  const t = (score - 0.6) / 0.4;
  const r = Math.round(200 + t * 55);
  const g = Math.round(160 + t * 40);
  const b = Math.round(60 - t * 30);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

// Get top N seats by score
export function getTopSeats(seats, modelKey, sunSideInfo, n = 5) {
  const scored = seats.map((seat) => ({
    ...seat,
    score: calculateSeatScore(seat, modelKey, sunSideInfo),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, n);
}

// Get a description for the view from a seat
export function getViewDescription(seat, sunSideInfo) {
  const parts = [];

  if (seat.isWindow) {
    if (seat.isOverWing) {
      parts.push("Over-wing window seat");
      parts.push("Partial wing and engine in view");
    } else if (seat.row <= 5) {
      parts.push("Forward window seat");
      parts.push("Unobstructed forward view");
    } else {
      parts.push("Window seat with clear view");
    }

    if (seat.isWindowAligned) {
      parts.push("Perfectly aligned with window cutout");
    } else {
      parts.push("Slightly offset from window center");
    }
  } else if (seat.isAisle) {
    parts.push("Aisle seat - limited direct window view");
  } else {
    parts.push("Middle seat - restricted window access");
  }

  // Sun info
  const seatSide = seat.letter <= "C" ? "left" : "right";
  if (sunSideInfo.quality === "sunrise") {
    if (seatSide === sunSideInfo.side) {
      parts.push("Sunrise visible from this side");
    } else {
      parts.push("Sunrise on opposite side");
    }
  } else if (sunSideInfo.quality === "sunset") {
    if (seatSide === sunSideInfo.side) {
      parts.push("Sunset visible from this side");
    } else {
      parts.push("Sunset on opposite side");
    }
  } else if (sunSideInfo.quality === "golden") {
    if (seatSide === sunSideInfo.side) {
      parts.push("Golden hour light on this side");
    }
  } else if (sunSideInfo.quality === "night") {
    if (seat.isWindow) {
      parts.push("City lights and stargazing potential");
    }
  }

  return parts;
}
