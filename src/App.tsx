import { useCallback, useState, type ChangeEvent, type DragEvent } from 'react'
import { parseCSV } from './lib/csv'

export default function App() {
  const [rowCount, setRowCount] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleFile = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '')
        const { rows } = parseCSV(text)
        setRowCount(rows.length)
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to parse CSV')
        setRowCount(null)
      }
    }
    reader.onerror = () => setError('Failed to read file')
    reader.readAsText(file)
  }, [])

  const onDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      const file = e.dataTransfer.files?.[0]
      if (file) handleFile(file)
    },
    [handleFile],
  )

  const onChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFile(file)
    },
    [handleFile],
  )

  return (
    <main style={{ fontFamily: 'sans-serif', padding: '2rem' }}>
      <h1>Atlas CSV Choropleth</h1>
      <div
        onDrop={onDrop}
        onDragOver={(e) => e.preventDefault()}
        style={{
          border: '2px dashed #888',
          borderRadius: '8px',
          padding: '2rem',
          textAlign: 'center',
        }}
      >
        <p>Drop a CSV file here</p>
        <input type="file" accept=".csv,text/csv" onChange={onChange} />
      </div>
      {rowCount !== null && <p>Parsed rows: {rowCount}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </main>
  )
}
