// Aircraft seat map data
// Each aircraft defines rows, seats per row, aisle positions, wing span, and window alignment

export const AIRCRAFT_MODELS = {
  "737-800": {
    name: "Boeing 737-800",
    manufacturer: "Boeing",
    seatsPerRow: 6,
    seatLetters: ["A", "B", "C", "D", "E", "F"],
    aisleAfter: ["C"], // aisle between C and D
    windowSeats: ["A", "F"],
    middleSeats: ["B", "E"],
    aisleSeats: ["C", "D"],
    totalRows: 33,
    firstRow: 1,
    exitRows: [1, 16, 17],
    wingRows: { start: 10, end: 21 }, // rows over the wing
    windowAlignedRows: [1, 2, 3, 5, 7, 8, 10, 12, 14, 16, 19, 21, 23, 25, 27, 29, 31, 33],
    overwingExitRows: [16, 17],
    lavatoryRows: [0, 34], // before row 1 and after row 33
    galleryRows: [0, 34],
    bulkheadRows: [1, 17],
    cabinSections: [
      { name: "First Class", rows: [1, 4], pitch: 36 },
      { name: "Economy Plus", rows: [5, 9], pitch: 34 },
      { name: "Economy", rows: [10, 33], pitch: 31 },
    ],
  },
  "A320": {
    name: "Airbus A320",
    manufacturer: "Airbus",
    seatsPerRow: 6,
    seatLetters: ["A", "B", "C", "D", "E", "F"],
    aisleAfter: ["C"],
    windowSeats: ["A", "F"],
    middleSeats: ["B", "E"],
    aisleSeats: ["C", "D"],
    totalRows: 31,
    firstRow: 1,
    exitRows: [1, 14, 15],
    wingRows: { start: 9, end: 20 },
    windowAlignedRows: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31],
    overwingExitRows: [14, 15],
    lavatoryRows: [0, 32],
    galleryRows: [0, 32],
    bulkheadRows: [1, 15],
    cabinSections: [
      { name: "Business", rows: [1, 3], pitch: 38 },
      { name: "Economy Plus", rows: [4, 8], pitch: 34 },
      { name: "Economy", rows: [9, 31], pitch: 30 },
    ],
  },
  "777-300ER": {
    name: "Boeing 777-300ER",
    manufacturer: "Boeing",
    seatsPerRow: 10,
    seatLetters: ["A", "B", "C", "D", "E", "F", "G", "H", "J", "K"],
    aisleAfter: ["C", "G"], // two aisles
    windowSeats: ["A", "K"],
    middleSeats: ["B", "E", "F", "H"],
    aisleSeats: ["C", "D", "G", "J"],
    totalRows: 44,
    firstRow: 1,
    exitRows: [1, 20, 21, 30, 31],
    wingRows: { start: 15, end: 30 },
    windowAlignedRows: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 43],
    overwingExitRows: [20, 21],
    lavatoryRows: [0, 20, 45],
    galleryRows: [0, 45],
    bulkheadRows: [1, 21, 31],
    cabinSections: [
      { name: "First Class", rows: [1, 6], pitch: 60 },
      { name: "Business", rows: [7, 19], pitch: 42 },
      { name: "Economy Plus", rows: [20, 30], pitch: 34 },
      { name: "Economy", rows: [31, 44], pitch: 32 },
    ],
  },
  "A350-900": {
    name: "Airbus A350-900",
    manufacturer: "Airbus",
    seatsPerRow: 9,
    seatLetters: ["A", "B", "C", "D", "E", "F", "G", "H", "K"],
    aisleAfter: ["C", "F"], // two aisles
    windowSeats: ["A", "K"],
    middleSeats: ["B", "E", "H"],
    aisleSeats: ["C", "D", "F", "G"],
    totalRows: 40,
    firstRow: 1,
    exitRows: [1, 18, 19],
    wingRows: { start: 13, end: 27 },
    windowAlignedRows: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39],
    overwingExitRows: [18, 19],
    lavatoryRows: [0, 18, 41],
    galleryRows: [0, 41],
    bulkheadRows: [1, 19],
    cabinSections: [
      { name: "Business", rows: [1, 8], pitch: 46 },
      { name: "Premium Economy", rows: [9, 17], pitch: 38 },
      { name: "Economy", rows: [18, 40], pitch: 31 },
    ],
  },
};

// Generate all seats for an aircraft model
export function generateSeatMap(modelKey) {
  const model = AIRCRAFT_MODELS[modelKey];
  if (!model) return [];

  const seats = [];
  for (let row = model.firstRow; row <= model.totalRows; row++) {
    for (const letter of model.seatLetters) {
      seats.push({
        id: `${row}${letter}`,
        row,
        letter,
        isWindow: model.windowSeats.includes(letter),
        isMiddle: model.middleSeats.includes(letter),
        isAisle: model.aisleSeats.includes(letter),
        isExit: model.exitRows.includes(row),
        isOverWing: row >= model.wingRows.start && row <= model.wingRows.end,
        isWindowAligned: model.windowAlignedRows.includes(row),
        isBulkhead: model.bulkheadRows.includes(row),
        section: model.cabinSections.find(
          (s) => row >= s.rows[0] && row <= s.rows[1]
        ),
      });
    }
  }
  return seats;
}
