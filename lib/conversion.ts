export type ConversionCategory = "length" | "area" | "mass" | "capacity";

type FromUnitId =
  | "haat"
  | "kos"
  | "hill_ropani"
  | "hill_aana"
  | "hill_paisa"
  | "hill_daam"
  | "terai_bigha"
  | "terai_kattha"
  | "terai_dhur"
  | "kampani_tola"
  | "dharni"
  | "seer"
  | "man_maund"
  | "mana"
  | "pathi"
  | "muri";

type ToUnitId =
  | "m"
  | "km"
  | "m2"
  | "ha"
  | "kg"
  | "g"
  | "L"
  | "mL";

type FromUnitDefinition = {
  category: ConversionCategory;
  displayName: string;
  baseUnit: string;
  factorToSI: number;
  note?: string;
};

type TargetUnitDefinition = {
  category: ConversionCategory;
  symbol: string;
  baseUnit: string;
  factorToSI: number;
};

export type ConversionResult = {
  value: number;
  unit: string;
  formula: string;
  note?: string;
};

export class ConversionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConversionError";
  }
}

const kosNote =
  "Kos is approximate. This service uses 3,657.6 m, commonly rounded to 3,658 m in the Government of Nepal Agriculture Marketing Information Bulletin.";

const landNote =
  "Based on customary Hill and Terai area tables: these values are arithmetic conversions of customary square-foot definitions using the exact 0.3048 m foot. The systems are distinct; the figures are not claimed to be gazetted and local practice may vary.";

const massNote =
  "Mass factors are from the Schedule to Nepal's Standard Measurement and Weight Act, 2025 BS (1968). Kampani tola is used here; historical mohar tola is a different unit.";

const capacityNote =
  "Capacity only—not mass. The Schedule to Nepal's Standard Measurement and Weight Act, 2025 BS (1968), tabulates pathi as 4.54596 L; mana = ⅛ pathi and muri = 20 pathi are supported by UNESCO rural-mathematics materials and Turner (1931).";

// Length factors: haat is 18 inches (using the exact 0.3048 m foot);
// kos is customary and approximate (Government of Nepal Agriculture Marketing
// Information Bulletin: 3,658 m).
//
// Area factors are arithmetic conversions of customary square-foot tables
// using 1 ft = 0.3048 m exactly. They are customary values, not asserted to
// be gazetted. Hill and Terai systems intentionally remain separate IDs.
//
// Mass factors are from the Schedule to Nepal's Standard Measurement and
// Weight Act, 2025 BS (1968). The historical mohar tola is not offered.
//
// Capacity pathi is from the same Act Schedule; mana/pathi and muri/pathi
// relations are supported by UNESCO rural-mathematics materials and Turner
// (1931). These are volume units and must not be treated as mass.
const FROM_UNITS: Record<FromUnitId, FromUnitDefinition> = {
  haat: {
    category: "length",
    displayName: "haat",
    baseUnit: "m",
    factorToSI: 0.4572,
  },
  kos: {
    category: "length",
    displayName: "kos",
    baseUnit: "m",
    factorToSI: 3657.6,
    note: kosNote,
  },
  hill_ropani: {
    category: "area",
    displayName: "Hill ropani",
    baseUnit: "m²",
    factorToSI: 508.73704704,
    note: landNote,
  },
  hill_aana: {
    category: "area",
    displayName: "Hill aana",
    baseUnit: "m²",
    factorToSI: 31.79606544,
    note: landNote,
  },
  hill_paisa: {
    category: "area",
    displayName: "Hill paisa",
    baseUnit: "m²",
    factorToSI: 7.94901636,
    note: landNote,
  },
  hill_daam: {
    category: "area",
    displayName: "Hill daam",
    baseUnit: "m²",
    factorToSI: 1.98725409,
    note: landNote,
  },
  terai_bigha: {
    category: "area",
    displayName: "Terai bigha",
    baseUnit: "m²",
    factorToSI: 6772.631616,
    note: landNote,
  },
  terai_kattha: {
    category: "area",
    displayName: "Terai kattha",
    baseUnit: "m²",
    factorToSI: 338.6315808,
    note: landNote,
  },
  terai_dhur: {
    category: "area",
    displayName: "Terai dhur",
    baseUnit: "m²",
    factorToSI: 16.93157904,
    note: landNote,
  },
  kampani_tola: {
    category: "mass",
    displayName: "Kampani tola",
    baseUnit: "kg",
    factorToSI: 0.0116638,
    note: massNote,
  },
  dharni: {
    category: "mass",
    displayName: "dharni",
    baseUnit: "kg",
    factorToSI: 2.3934096,
    note: massNote,
  },
  seer: {
    category: "mass",
    displayName: "seer",
    baseUnit: "kg",
    factorToSI: 0.9331,
    note: massNote,
  },
  man_maund: {
    category: "mass",
    displayName: "man / maund",
    baseUnit: "kg",
    factorToSI: 37.3242,
    note: massNote,
  },
  mana: {
    category: "capacity",
    displayName: "mana",
    baseUnit: "L",
    factorToSI: 0.568245,
    note: capacityNote,
  },
  pathi: {
    category: "capacity",
    displayName: "pathi",
    baseUnit: "L",
    factorToSI: 4.54596,
    note: capacityNote,
  },
  muri: {
    category: "capacity",
    displayName: "muri",
    baseUnit: "L",
    factorToSI: 90.9192,
    note: capacityNote,
  },
};

const TARGET_UNITS = {
  m: { category: "length", symbol: "m", baseUnit: "m", factorToSI: 1 },
  km: {
    category: "length",
    symbol: "km",
    baseUnit: "m",
    factorToSI: 1000,
  },
  m2: { category: "area", symbol: "m²", baseUnit: "m²", factorToSI: 1 },
  ha: {
    category: "area",
    symbol: "ha",
    baseUnit: "m²",
    factorToSI: 10_000,
  },
  kg: { category: "mass", symbol: "kg", baseUnit: "kg", factorToSI: 1 },
  g: {
    category: "mass",
    symbol: "g",
    baseUnit: "kg",
    factorToSI: 0.001,
  },
  L: {
    category: "capacity",
    symbol: "L",
    baseUnit: "L",
    factorToSI: 1,
  },
  mL: {
    category: "capacity",
    symbol: "mL",
    baseUnit: "L",
    factorToSI: 0.001,
  },
} as const satisfies Record<ToUnitId, TargetUnitDefinition>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFromUnitId(value: unknown): value is FromUnitId {
  return typeof value === "string" && Object.hasOwn(FROM_UNITS, value);
}

function isToUnitId(value: unknown): value is ToUnitId {
  return typeof value === "string" && Object.hasOwn(TARGET_UNITS, value);
}

/**
 * Convert a validated JSON-like request to a target SI unit.
 *
 * The source and target factors both describe units in the category's SI base
 * unit (m, m², kg, or L); using their ratio performs the same conversion
 * without needlessly overflowing an intermediate base-unit value.
 */
export function convertMeasurement(request: unknown): ConversionResult {
  if (!isRecord(request)) {
    throw new ConversionError("Request body must be a JSON object.");
  }

  const { value, fromUnit, toUnit } = request;

  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new ConversionError("value must be a finite number greater than zero.");
  }

  if (!isFromUnitId(fromUnit)) {
    throw new ConversionError("fromUnit must be a supported traditional unit ID.");
  }

  if (!isToUnitId(toUnit)) {
    throw new ConversionError("toUnit must be a supported SI unit ID.");
  }

  const source = FROM_UNITS[fromUnit];
  const target = TARGET_UNITS[toUnit];

  if (source.category !== target.category) {
    throw new ConversionError(
      `Cannot convert ${source.category} units to ${target.category} units.`,
    );
  }

  const conversionFactor = source.factorToSI / target.factorToSI;
  const result = value * conversionFactor;

  if (!Number.isFinite(result)) {
    throw new ConversionError(
      "The converted result is outside the range of finite numbers.",
    );
  }

  if (result === 0) {
    throw new ConversionError(
      "The converted result is too small to represent as a positive number.",
    );
  }

  const formula = `${value} ${source.displayName} × ${source.factorToSI} ${source.baseUnit}/${source.displayName} ÷ ${target.factorToSI} ${target.baseUnit}/${target.symbol}`;

  return {
    value: result,
    unit: target.symbol,
    formula,
    ...(source.note ? { note: source.note } : {}),
  };
}
