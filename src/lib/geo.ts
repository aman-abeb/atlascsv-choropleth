import { feature } from 'topojson-client'
import type { FeatureCollection, Geometry } from 'geojson'
import type { Topology } from 'topojson-specification'
import { scaleSequential } from 'd3-scale'
import { interpolateViridis } from 'd3-scale-chromatic'

/**
 * Properties carried by every country feature in the bundled atlas.
 */
export interface CountryProperties {
  /** ISO-3166 alpha-3 country code, e.g. `"USA"`. */
  iso_a3: string
  /** Human-readable country name. */
  name?: string
  /** Numeric value joined from the CSV, or `null` when no row matched the code. */
  value?: number | null
  [key: string]: unknown
}

/** A GeoJSON FeatureCollection of country polygons. */
export type CountryCollection = FeatureCollection<Geometry, CountryProperties>

/** Callable color scale: numeric values map to colors, missing values to a fallback. */
export type ColorScale = (value: number | null | undefined) => string

/**
 * Convert a bundled TopoJSON atlas into a GeoJSON `FeatureCollection`.
 *
 * The atlas must expose its countries under `objects.countries` as a
 * `GeometryCollection` whose geometries carry an `iso_a3` property.
 *
 * @param topology - Parsed TopoJSON topology (e.g. the bundled world atlas).
 * @returns GeoJSON features with decoded coordinates and original properties.
 * @throws When the topology has no `countries` GeometryCollection.
 */
export function topoToFeatures(topology: Topology): CountryCollection {
  const countries = topology.objects.countries
  if (!countries || countries.type !== 'GeometryCollection') {
    throw new Error('Atlas topology must contain a "countries" GeometryCollection object')
  }
  const converted = feature(topology, countries)
  if (!converted || converted.type !== 'FeatureCollection') {
    throw new Error('Atlas "countries" object did not convert to a FeatureCollection')
  }
  return converted as CountryCollection
}

/**
 * Attach numeric CSV values to country features by ISO-3166 alpha-3 code.
 *
 * Codes are trimmed and matched case-insensitively. Features whose code has
 * no entry in `values` receive `value: null`; CSV rows without a matching
 * feature are ignored.
 *
 * @param collection - Country features from {@link topoToFeatures}.
 * @param values - Map of ISO-3166 alpha-3 code to numeric value.
 * @returns A new FeatureCollection with `properties.value` set on every feature.
 */
export function joinByIso(
  collection: CountryCollection,
  values: ReadonlyMap<string, number>,
): CountryCollection {
  const normalized = new Map<string, number>()
  for (const [code, value] of values) {
    normalized.set(code.trim().toUpperCase(), value)
  }
  return {
    ...collection,
    features: collection.features.map((f) => {
      const iso = (f.properties.iso_a3 ?? '').trim().toUpperCase()
      return {
        ...f,
        properties: { ...f.properties, value: normalized.get(iso) ?? null },
      }
    }),
  }
}

/**
 * Compute the `[min, max]` domain of the joined values, ignoring unmatched
 * features. Falls back to `[0, 1]` when no feature has a numeric value.
 *
 * @param collection - Country features with joined values.
 * @returns The `[min, max]` pair to feed into {@link createSequentialScale}.
 */
export function valueDomain(collection: CountryCollection): [number, number] {
  let min = Infinity
  let max = -Infinity
  for (const f of collection.features) {
    const v = f.properties.value
    if (typeof v === 'number' && Number.isFinite(v)) {
      if (v < min) min = v
      if (v > max) max = v
    }
  }
  return min > max ? [0, 1] : [min, max]
}

/**
 * Create a d3 sequential color scale over `domain` using the Viridis
 * interpolator. `null`/`undefined` values (unmatched features) map to
 * `missingColor` so they render as a neutral "no data" fill.
 *
 * @param domain - `[min, max]` of the joined numeric values.
 * @param missingColor - Fill used for features without data.
 * @returns A callable `(value) => cssColor` scale.
 */
export function createSequentialScale(
  domain: [number, number],
  missingColor = '#d9d9d9',
): ColorScale {
  const scale = scaleSequential(interpolateViridis).domain(domain)
  return (value) =>
    typeof value === 'number' && Number.isFinite(value) ? scale(value) : missingColor
}
