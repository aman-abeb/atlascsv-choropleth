export interface ParsedCSV {
  headers: string[]
  rows: string[][]
}

export function parseCSV(text: string): ParsedCSV {
  const parsed: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false
  let i = 0

  const endField = () => {
    row.push(field)
    field = ''
  }

  const endRow = () => {
    endField()
    parsed.push(row)
    row = []
  }

  while (i < text.length) {
    const char = text[i]

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i += 2
        } else {
          inQuotes = false
          i += 1
        }
      } else {
        field += char
        i += 1
      }
      continue
    }

    if (char === '"') {
      inQuotes = true
      i += 1
      continue
    }

    if (char === ',') {
      endField()
      i += 1
      continue
    }

    if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') {
        i += 1
      }
      endRow()
      i += 1
      continue
    }

    field += char
    i += 1
  }

  if (field !== '' || row.length > 0) {
    endRow()
  }

  const nonEmpty = parsed.filter((r) => r.some((cell) => cell.trim() !== ''))
  if (nonEmpty.length === 0) {
    return { headers: [], rows: [] }
  }

  return { headers: nonEmpty[0], rows: nonEmpty.slice(1) }
}
