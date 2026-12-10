import { describe, expect, it } from 'vitest'
import { interpolateViridis } from 'd3-scale-chromatic'
import type { Topology } from 'topojson-specification'
import { parseCSV } from './csv'
import {
  createSequentialScale,
  joinByIso,
  topoToFeatures,
  valueDomain,
  type CountryCollection,
} from './geo'
import sampleCsv from '../data/sample-gdp.csv?raw'

/** Minimal offline TopoJSON fixture: three square countries with ISO alpha-3 codes. */
const miniAtlas: Topology = {
  type: 'Topology',
  objects: {
    countries: {
      type: 'GeometryCollection',
      geometries: [
        { type: 'Polygon', arcs: [[0]], properties: { iso_a3: 'USA', name: 'United States' } },
        { type: 'Polygon', arcs: [[1]], properties: { iso_a3: 'FRA', name: 'France' } },
        { type: 'Polygon', arcs: [[2]], properties: { iso_a3: 'ZZZ', name: 'Unmapped land' } },
      ],
    },
  },
  arcs: [
    [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
      [0, 0],
    ],
    [
      [20, 0],
      [30, 0],
      [30, 10],
      [20, 10],
      [20, 0],
    ],
    [
      [40, 0],
      [50, 0],
      [50, 10],
      [40, 10],
      [40, 0],
    ],
  ],
}

/** Build an ISO-code -> value map from a CSV with the code in column 0 and the number in column 1. */
function csvValues(csvText: string): Map<string, number> {
  const { rows } = parseCSV(csvText)
  return new Map(rows.map((row): [string, number] => [row[0], Number(row[1])]))
}

/** Index a joined collection by ISO code for easy assertions. */
function valueByIso(collection: CountryCollection): Map<string, number | null> {
  return new Map(
    collection.features.map((f): [string, number | null] => [
      f.properties.iso_a3,
      f.properties.value ?? null,
    ]),
  )
}

describe('topoToFeatures', () => {
  it('converts a TopoJSON atlas into GeoJSON features with decoded coordinates', () => {
    const fc = topoToFeatures(miniAtlas)
    expect(fc.type).toBe('FeatureCollection')
    expect(fc.features).toHaveLength(3)

    const usa = fc.features[0]
    expect(usa.type).toBe('Feature')
    expect(usa.properties.iso_a3).toBe('USA')
    expect(usa.properties.name).toBe('United States')
    if (usa.geometry.type !== 'Polygon') {
      throw new Error('expected a Polygon geometry')
    }
    expect(usa.geometry.coordinates).toEqual([
      [
        [0, 0],
        [10, 0],
        [10, 10],
        [0, 10],
        [0, 0],
      ],
    ])
  })

  it('throws when the topology has no countries GeometryCollection', () => {
    const empty: Topology = { type: 'Topology', objects: {}, arcs: [] }
    expect(() => topoToFeatures(empty)).toThrow(/countries/)
  })
})

describe('joinByIso', () => {
  it('joins the bundled sample GDP CSV to features by ISO-3166 alpha-3 code', () => {
    const parsed = parseCSV(sampleCsv)
    expect(parsed.headers).toEqual(['country_code', 'gdp_billion_usd'])
    const values = csvValues(sampleCsv)
    expect(values.size).toBe(15)

    const joined = joinByIso(topoToFeatures(miniAtlas), values)
    expect(joined.features).toHaveLength(3)
    const byIso = valueByIso(joined)
    expect(byIso.get('USA')).toBe(27360)
    expect(byIso.get('FRA')).toBe(3030)
  })

  it('sets value to null for features with no matching CSV row', () => {
    const joined = joinByIso(topoToFeatures(miniAtlas), csvValues(sampleCsv))
    expect(valueByIso(joined).get('ZZZ')).toBeNull()
  })

  it('matches codes case-insensitively and ignores CSV rows without a feature', () => {
    const joined = joinByIso(
      topoToFeatures(miniAtlas),
      new Map([
        ['usa', 1],
        ['Fra', 2],
        ['XXX', 999],
      ]),
    )
    const byIso = valueByIso(joined)
    expect(byIso.get('USA')).toBe(1)
    expect(byIso.get('FRA')).toBe(2)
    expect(byIso.get('ZZZ')).toBeNull()
    expect(joined.features).toHaveLength(3)
  })
})

describe('valueDomain', () => {
  it('returns [min, max] of the joined values', () => {
    const joined = joinByIso(
      topoToFeatures(miniAtlas),
      new Map([
        ['USA', 10],
        ['FRA', 50],
      ]),
    )
    expect(valueDomain(joined)).toEqual([10, 50])
  })

  it('falls back to [0, 1] when nothing joined', () => {
    expect(valueDomain(topoToFeatures(miniAtlas))).toEqual([0, 1])
  })
})

describe('createSequentialScale', () => {
  it('maps the domain onto the Viridis interpolator', () => {
    const color = createSequentialScale([0, 100])
    expect(color(0)).toBe(interpolateViridis(0))
    expect(color(50)).toBe(interpolateViridis(0.5))
    expect(color(100)).toBe(interpolateViridis(1))
    expect(color(50)).not.toBe(color(0))
  })

  it('returns the missing color for null and undefined values', () => {
    const color = createSequentialScale([0, 100], '#eeeeee')
    expect(color(null)).toBe('#eeeeee')
    expect(color(undefined)).toBe('#eeeeee')
  })
})
