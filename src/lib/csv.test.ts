import { describe, expect, it } from 'vitest'
import { parseCSV } from './csv'

describe('parseCSV', () => {
  it('parses headers and rows', () => {
    const csv = 'country,gdp\nUSA,25000\nFRA,3000'
    const result = parseCSV(csv)
    expect(result.headers).toEqual(['country', 'gdp'])
    expect(result.rows).toEqual([
      ['USA', '25000'],
      ['FRA', '3000'],
    ])
  })

  it('handles quoted fields containing commas', () => {
    const csv = 'name,note\n"Smith, John","said, hello"'
    const result = parseCSV(csv)
    expect(result.headers).toEqual(['name', 'note'])
    expect(result.rows).toEqual([['Smith, John', 'said, hello']])
  })

  it('handles escaped double quotes inside quoted fields', () => {
    const csv = 'text\n"He said ""hi"""'
    const result = parseCSV(csv)
    expect(result.rows).toEqual([['He said "hi"']])
  })

  it('skips blank lines', () => {
    const csv = 'a,b\n1,2\n\n3,4\n'
    const result = parseCSV(csv)
    expect(result.headers).toEqual(['a', 'b'])
    expect(result.rows).toEqual([
      ['1', '2'],
      ['3', '4'],
    ])
  })

  it('handles CRLF line endings', () => {
    const csv = 'a,b\r\n1,2\r\n'
    const result = parseCSV(csv)
    expect(result.headers).toEqual(['a', 'b'])
    expect(result.rows).toEqual([['1', '2']])
  })

  it('returns empty result for empty input', () => {
    const result = parseCSV('')
    expect(result.headers).toEqual([])
    expect(result.rows).toEqual([])
  })
})
