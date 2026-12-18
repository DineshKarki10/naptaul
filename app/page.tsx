"use client";

import { useState, type FormEvent } from "react";

type CategoryKey = "length" | "area" | "mass" | "capacity";

type UnitOption = {
  id: string;
  label: string;
};

type Category = {
  label: string;
  mark: string;
  fromUnits: UnitOption[];
  toUnits: UnitOption[];
  reference: string;
};

type ConversionResult = {
  value: number;
  unit: string;
  formula?: string;
  note?: string;
};

const categories: Record<CategoryKey, Category> = {
  length: {
    label: "Length",
    mark: "↔",
    fromUnits: [
      { id: "haat", label: "Haat" },
      { id: "kos", label: "Kos" },
    ],
    toUnits: [
      { id: "m", label: "Metres (m)" },
      { id: "km", label: "Kilometres (km)" },
    ],
    reference: "Haat = 0.4572 m. Kos is approximately 3,657.6 m.",
  },
  area: {
    label: "Land area",
    mark: "▧",
    fromUnits: [
      { id: "hill_ropani", label: "Hill · Ropani" },
      { id: "hill_aana", label: "Hill · Aana" },
      { id: "hill_paisa", label: "Hill · Paisa" },
      { id: "hill_daam", label: "Hill · Daam" },
      { id: "terai_bigha", label: "Terai · Bigha" },
      { id: "terai_kattha", label: "Terai · Kattha" },
      { id: "terai_dhur", label: "Terai · Dhur" },
    ],
    toUnits: [
      { id: "m2", label: "Square metres (m²)" },
      { id: "ha", label: "Hectares (ha)" },
    ],
    reference:
      "Hill (ropani, aana, paisa, daam) and Terai (bigha, kattha, dhur) measures are distinct systems. Choose the region used by your source.",
  },
  mass: {
    label: "Mass",
    mark: "◉",
    fromUnits: [
      { id: "kampani_tola", label: "Kampani · Tola" },
      { id: "dharni", label: "Dharni" },
      { id: "seer", label: "Seer" },
      { id: "man_maund", label: "Man / Maund" },
    ],
    toUnits: [
      { id: "kg", label: "Kilograms (kg)" },
      { id: "g", label: "Grams (g)" },
    ],
    reference:
      "Reference values: Kampani tola = 0.0116638 kg; dharni = 2.3934096 kg; seer = 0.93310 kg; man/maund = 37.3242 kg.",
  },
  capacity: {
    label: "Capacity",
    mark: "⌑",
    fromUnits: [
      { id: "mana", label: "Mana" },
      { id: "pathi", label: "Pathi" },
      { id: "muri", label: "Muri" },
    ],
    toUnits: [
      { id: "L", label: "Litres (L)" },
      { id: "mL", label: "Millilitres (mL)" },
    ],
    reference:
      "A legal pathi is 4.54596 L; mana is ⅛ pathi and muri is 20 pathi. These are capacity measures, not a universal measure of mass.",
  },
};

const categoryKeys = Object.keys(categories) as CategoryKey[];

export default function Home() {
  const [categoryKey, setCategoryKey] = useState<CategoryKey>("length");
  const [amount, setAmount] = useState("1");
  const [fromUnit, setFromUnit] = useState(categories.length.fromUnits[0].id);
  const [toUnit, setToUnit] = useState(categories.length.toUnits[0].id);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const category = categories[categoryKey];

  function chooseCategory(nextCategory: CategoryKey) {
    setCategoryKey(nextCategory);
    setFromUnit(categories[nextCategory].fromUnits[0].id);
    setToUnit(categories[nextCategory].toUnits[0].id);
    setResult(null);
    setError("");
  }

  async function handleConvert(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResult(null);

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter a number greater than zero to convert.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          value: numericAmount,
          fromUnit,
          toUnit,
        }),
      });
      const payload = (await response.json()) as ConversionResult & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error || "The conversion could not be completed.");
      }

      setResult(payload);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "The conversion could not be completed. Try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  const formattedValue =
    result &&
    new Intl.NumberFormat("en", { maximumSignificantDigits: 8 }).format(
      result.value,
    );

  return (
    <main className="page-shell">
      <header className="site-header">
          <a className="brand" href="#top" aria-label="Naptol home">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span>naptol</span>
        </a>
        <nav className="header-nav" aria-label="Page navigation">
          <a href="#converter">Converter</a>
          <a href="#measurement-notes">Measurement notes</a>
        </nav>
      </header>

      <section className="intro" id="top" aria-labelledby="page-title">
        <div className="intro-copy">
          <p className="eyebrow">Local measures, made clear</p>
          <h1 id="page-title">A familiar measure.<br />A shared standard.</h1>
          <p className="intro-description">
            Convert Nepali traditional units to SI, with the unit and its
            context kept in view.
          </p>
        </div>
        <div className="intro-aside" aria-label="About Naptol">
          <span className="aside-rule" aria-hidden="true" />
          <p>
            Built for everyday reference.
            <br />
            Checked against the source standard.
          </p>
        </div>
      </section>

      <section className="converter-card" id="converter" aria-labelledby="converter-title">
        <div className="category-bar">
          <p className="category-heading" id="converter-title">
            Choose a measure
          </p>
          <div className="category-list" aria-label="Conversion categories">
            {categoryKeys.map((key) => (
              <button
                aria-pressed={categoryKey === key}
                className={`category-button${categoryKey === key ? " is-selected" : ""}`}
                disabled={isLoading}
                key={key}
                onClick={() => chooseCategory(key)}
                type="button"
              >
                <span className="category-mark" aria-hidden="true">
                  {categories[key].mark}
                </span>
                {categories[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="converter-grid">
          <form
            aria-busy={isLoading}
            className="conversion-form"
            onSubmit={handleConvert}
          >
            <div className="form-heading">
              <p className="eyebrow">Traditional to SI</p>
              <h2>Set your measure</h2>
              <p>Choose a local unit and the SI unit you need.</p>
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="amount">Amount</label>
                <div className="input-wrap">
                  <input
                    autoComplete="off"
                    id="amount"
                    inputMode="decimal"
                    min="0"
                    onChange={(event) => {
                      setAmount(event.target.value);
                      setResult(null);
                      setError("");
                    }}
                    required
                    step="any"
                    type="number"
                    value={amount}
                    disabled={isLoading}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="from-unit">Traditional unit</label>
                <select
                  disabled={isLoading}
                  id="from-unit"
                  onChange={(event) => {
                    setFromUnit(event.target.value);
                    setResult(null);
                    setError("");
                  }}
                  value={fromUnit}
                >
                  {category.fromUnits.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="direction-line" aria-hidden="true">
              <span />
              <span className="direction-icon">↓</span>
              <span />
            </div>

            <div className="field target-field">
              <label htmlFor="to-unit">Show result in</label>
              <select
                disabled={isLoading}
                id="to-unit"
                onChange={(event) => {
                  setToUnit(event.target.value);
                  setResult(null);
                  setError("");
                }}
                value={toUnit}
              >
                {category.toUnits.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.label}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button className="convert-button" disabled={isLoading} type="submit">
              {isLoading ? (
                <>
                  <span className="loading-dot" aria-hidden="true" />
                  Converting…
                </>
              ) : (
                "Convert to SI"
              )}
            </button>
            <p className="form-footnote">
              Results are calculated by the conversion service.
            </p>
          </form>

          <div className="result-column">
            <section
              aria-atomic="true"
              aria-live="polite"
              className={`result-panel${result ? " has-result" : ""}`}
              aria-label="Conversion result"
            >
              <div className="result-panel-top">
                <span className="result-kicker">SI result</span>
                <span className="result-symbol" aria-hidden="true">
                  ↗
                </span>
              </div>
              {result ? (
                <div className="result-content">
                  <p className="result-value">{formattedValue}</p>
                  <p className="result-unit">{result.unit}</p>
                  {result.formula && (
                    <p className="result-detail">
                      <span>Formula</span>
                      {result.formula}
                    </p>
                  )}
                  {result.note && (
                    <p className="result-note">{result.note}</p>
                  )}
                </div>
              ) : (
                <div className="empty-result">
                  <span className="empty-mark" aria-hidden="true">
                    —
                  </span>
                  <p>Your converted measure will appear here.</p>
                </div>
              )}
              <p className="result-caption">
                {amount || "—"} {category.fromUnits.find((unit) => unit.id === fromUnit)?.label}
                <span aria-hidden="true"> → </span>
                SI
              </p>
            </section>

            <aside
              className="measurement-note"
              id="measurement-notes"
              aria-labelledby="note-heading"
            >
              <div className="note-icon" aria-hidden="true">i</div>
              <div>
                <h3 id="note-heading">A note on this measure</h3>
                <p>{category.reference}</p>
                <p className="note-caveat">
                  Traditional measures may vary by region or standard. Use the
                  service note for result-specific approximations.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <footer className="page-footer">
        <span>Naptol</span>
        <p>Keep the local context. Carry the measure forward.</p>
      </footer>
    </main>
  );
}
