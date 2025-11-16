"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'

type Entry = any

export default function JournalIndex() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (from) params.set('from', from)
      if (to) params.set('to', to)
      const res = await fetch('/api/journal?' + params.toString())
      if (res.ok) {
        const data = await res.json()
        setEntries(data.entries || [])
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto py-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Libro Diario</h2>
        <Link href="/journal/new" className="bg-blue-600 text-white px-4 py-2 rounded">Nuevo Asiento</Link>
      </div>

      <div className="flex gap-2 mb-4">
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="border p-2" />
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="border p-2" />
        <button onClick={load} className="bg-gray-200 px-3 rounded">Filtrar</button>
      </div>

      {loading ? (
        <p>Cargando...</p>
      ) : (
        <table className="w-full table-auto">
          <thead>
            <tr className="text-left">
              <th className="px-2 py-1">Fecha</th>
              <th className="px-2 py-1">ID</th>
              <th className="px-2 py-1">Descripción</th>
              <th className="px-2 py-1">Débito</th>
              <th className="px-2 py-1">Crédito</th>
              <th className="px-2 py-1">Estado</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.id} className="border-t">
                <td className="px-2 py-1">{new Date(e.date).toLocaleDateString()}</td>
                <td className="px-2 py-1">{e.id}</td>
                <td className="px-2 py-1">{e.description}</td>
                <td className="px-2 py-1">{Number(e.totalDebit || 0).toLocaleString()}</td>
                <td className="px-2 py-1">{Number(e.totalCredit || 0).toLocaleString()}</td>
                <td className="px-2 py-1">{e.posted ? 'Publicado' : 'Borrador'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
