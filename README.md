# Atlas CSV Choropleth

<!-- builder:badges:start -->
[![CI](https://github.com/aman-abeb/atlascsv-choropleth/actions/workflows/ci.yml/badge.svg)](https://github.com/aman-abeb/atlascsv-choropleth/actions/workflows/ci.yml) ![TypeScript](https://img.shields.io/badge/typescript-strict-3178C6?logo=typescript&logoColor=white) ![React](https://img.shields.io/badge/react-61DAFB?logo=react&logoColor=black) ![Vite](https://img.shields.io/badge/vite-646CFF?logo=vite&logoColor=white) ![License: MIT](https://img.shields.io/badge/license-MIT-green)
<!-- builder:badges:end -->


A Vite + React + TypeScript starter for building a choropleth map visualization from CSV data.

## Overview

This repository provides a minimal, verifiable foundation:

- A pure, dependency-free CSV parser (`src/lib/csv.ts`) that handles quoted fields, escaped quotes, commas inside quotes, CRLF/LF line endings, and blank lines.
- Unit tests for the parser (`src/lib/csv.test.ts`) running under Vitest.
- A bundled sample dataset (`src/data/sample-gdp.csv`) with ISO-3166 alpha-3 country codes and GDP values.
- A demo UI (`src/App.tsx`) with a file picker and drop zone that parses an uploaded CSV and displays the parsed row count.

## Getting started

```bash
npm install
npm run dev
```

Open the printed URL (default http://localhost:5173) and drop `src/data/sample-gdp.csv` onto the drop zone to verify the pipeline end to end.

## Available scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check (`tsc -b`) and build for production |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the Vitest suite once (`vitest run`, non-watch mode) |
| `npm run typecheck` | Run the TypeScript compiler via project references |

## CSV parsing API

```ts
import { parseCSV } from './lib/csv'

const { headers, rows } = parseCSV('country,gdp\nUSA,25000')
// headers: ['country', 'gdp']
// rows: [['USA', '25000']]
```

`parseCSV(text)` returns `{ headers: string[]; rows: string[][] }`:

- The first non-empty line is treated as the header row.
- Fields may be wrapped in double quotes; quoted fields may contain commas and escaped double quotes (`""`).
- Blank lines are skipped.
- Both `\n` and `\r\n` line endings are supported.

## Sample dataset

`src/data/sample-gdp.csv` contains ISO-3166 alpha-3 country codes and GDP values in billions of USD:

```csv
country_code,gdp_billion_usd
USA,27360
CHN,17963
...
```

## Project structure

```
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── README.md
└── src
    ├── main.tsx
    ├── App.tsx
    ├── vite-env.d.ts
    ├── lib
    │   ├── csv.ts
    │   └── csv.test.ts
    └── data
        └── sample-gdp.csv
```

## Testing

Tests run offline with no API keys and exit on their own:

```bash
npm test
```

