# Naptol

Naptol is a small, database-free web app for converting traditional Nepali units into SI units. It keeps the Hill and Terai land systems distinct, preserves the context behind approximate measures, and presents conversions in a clean, accessible interface.

## Features

- Convert traditional Nepali units to SI units.
- Separate Hill (`ropani`, `aana`, `paisa`, `daam`) and Terai (`bigha`, `kattha`, `dhur`) land-area systems.
- Cover length, land area, mass, and capacity.
- Server-side conversion logic with request validation and unit-category checks.
- Responsive, keyboard-accessible interface with result-specific notes.
- No database, authentication, or external conversion service.

## Getting started

### Requirements

- Node.js **20.9.0 or newer**
- npm

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm run start
```

### Lint

```bash
npm run lint
```

## How it works

```text
Browser
  └─ app/page.tsx
       │  POST /api/convert
       ▼
  app/api/convert/route.ts
       │  convertMeasurement()
       ▼
  lib/conversion.ts
```

The UI is a client component that collects an amount, a traditional unit, and a target SI unit. It sends the request to the route handler, which validates the payload and calls the typed conversion library. Conversion factors live in one place so the API remains the single source of truth.

## Conversion reference

### Length

| Traditional unit | ID | SI factor | Notes |
| --- | --- | ---: | --- |
| Haat | `haat` | 0.4572 m | 18 inches |
| Kos | `kos` | 3,657.6 m | Approximate customary value; commonly rounded to 3,658 m |

### Land area

Hill system:

| Traditional unit | ID | SI factor |
| --- | --- | ---: |
| Ropani | `hill_ropani` | 508.73704704 m² |
| Aana | `hill_aana` | 31.79606544 m² |
| Paisa | `hill_paisa` | 7.94901636 m² |
| Daam | `hill_daam` | 1.98725409 m² |

Terai system:

| Traditional unit | ID | SI factor |
| --- | --- | ---: |
| Bigha | `terai_bigha` | 6,772.631616 m² |
| Kattha | `terai_kattha` | 338.6315808 m² |
| Dhur | `terai_dhur` | 16.93157904 m² |

Land factors are arithmetic conversions of customary square-foot definitions using the exact international foot of 0.3048 m. They are not claimed to be a gazetted legal survey standard, and local practice can vary.

### Mass

| Traditional unit | ID | SI factor |
| --- | --- | ---: |
| Kampani tola | `kampani_tola` | 0.0116638 kg |
| Dharni | `dharni` | 2.3934096 kg |
| Seer | `seer` | 0.93310 kg |
| Man / maund | `man_maund` | 37.3242 kg |

These values follow the Schedule to Nepal's Standard Measurement and Weight Act, 2025 BS (1968). The historical **Mohar tola** is a different unit and is not offered by this prototype.

### Capacity

| Traditional unit | ID | SI factor |
| --- | --- | ---: |
| Pathi | `pathi` | 4.54596 L |
| Mana | `mana` | 0.568245 L |
| Muri | `muri` | 90.9192 L |

Capacity measures are volumes, not masses. The legal `pathi` value comes from the Act Schedule; `mana = ⅛ pathi` and `muri = 20 pathi` follow the rural measurement relationships documented by UNESCO and Turner. This app does not convert capacity to kilograms because the mass of a given volume depends on the commodity and how it is packed.

## API

### `POST /api/convert`

**Request**

```json
{
  "value": 2,
  "fromUnit": "haat",
  "toUnit": "m"
}
```

**Success response**

```json
{
  "value": 0.9144,
  "unit": "m",
  "formula": "2 haat × 0.4572 m/haat ÷ 1 m/m"
}
```

Some units include a `note` field explaining an approximation or source.

**Example**

```bash
curl -X POST http://localhost:3000/api/convert \
  -H "Content-Type: application/json" \
  -d '{"value":1,"fromUnit":"pathi","toUnit":"L"}'
```

**Errors**

The endpoint returns HTTP 400 with `{ "error": "..." }` for malformed JSON, unsupported units, non-positive values, or mismatched categories. A unit from one category cannot be converted to a unit from another category.

## Project structure

```text
app/
  api/convert/route.ts   POST conversion endpoint
  globals.css            Visual system and responsive styles
  layout.tsx             Root layout and metadata
  page.tsx               Interactive converter UI
lib/
  conversion.ts          Typed factors, validation, and conversion logic
```

## Accuracy and scope

- This is a working prototype; it does not include persistence, accounts, or a database.
- Only finite values greater than zero are accepted.
- Unit families are validated server-side to prevent mismatched conversions.
- Kos is marked approximate in the UI and response notes.
- Hill and Terai land values remain distinct; cross-system conversions go through SI rather than treating the systems as an exact integer relationship.
- Capacity is treated as volume and is never silently converted to mass.
- No commodity density or local-vessel calibration is included.

## Sources

- **Standard Measurement and Weight Act, 2025 BS (1968)**, Nepal Law Commission, Schedule related to Section 15. [Archived English copy](https://web.archive.org/web/20220521000914/https://www.lawcommission.gov.np/en/wp-content/uploads/2018/10/standard-measurement-and-weight-act-2025-1968.pdf)
- **Nepal Bureau of Standards & Metrology**, Nepali text of the same Act. [Archived copy](https://web.archive.org/web/20240105105332/https://www.nbsm.gov.np/downloadfile/standards_naap_and_taul_ain_1517388176.pdf)
- **Government of Nepal, Ministry of Agriculture Development**, *Agriculture Marketing Information Bulletin (Special Issue 2072 BS)*, customary land and length conversion table. [PDF](https://caidmp.gov.np/downloadsfiles/special-issue-book-2072_price-%281%29-1692180081.pdf)
- **Wagley et al. (2008)**, *Developing Culturally Contextualised Mathematics Resource Materials*, UNESCO Office in Kathmandu, for rural mana–pathi–muri relationships. [PDF](https://researchportal.murdoch.edu.au/view/delivery/61MUN_INST/12135268850007891/13137103350007891)
- **Turner, R. L. (1931)**, *A Comparative and Etymological Dictionary of the Nepali Language*, for historical unit relationships. [Digital edition](https://dsal.uchicago.edu/dictionaries/turner/)

---

The package and working directory use the name `naptaul`; the product name in the interface is **Naptol**.
