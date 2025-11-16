"use client"

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'

type Entry = any

export default function JournalIndex() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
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
  }, [from, to])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-slate-800">Libro Diario</h2>
          <Link
            href="/journal/new"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
          >
            Nuevo Asiento
          </Link>
        </div>

        <div className="flex flex-wrap gap-4 mb-6 p-4 bg-slate-50 rounded-md">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Desde</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Hasta</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={load}
              className="px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 transition-colors"
            >
              Filtrar
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-slate-600">Cargando...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto border-collapse border border-slate-300 rounded-md">
              <thead>
                <tr className="bg-slate-100">
                  <th className="p-3 text-left font-medium text-slate-700">Fecha</th>
                  <th className="p-3 text-left font-medium text-slate-700">ID Asiento</th>
                  <th className="p-3 text-left font-medium text-slate-700">Descripción</th>
                  <th className="p-3 text-right font-medium text-slate-700">Total Débito</th>
                  <th className="p-3 text-right font-medium text-slate-700">Total Crédito</th>
                  <th className="p-3 text-center font-medium text-slate-700">Estado</th>
                </tr>
              </thead>
              <tbody>
                {entries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">No hay asientos en el rango seleccionado</td>
                  </tr>
                ) : (
                  entries.map((e, idx) => (
                    <tr key={e.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                      <td className="p-3">{new Date(e.date).toLocaleDateString()}</td>
                      <td className="p-3 font-medium">{e.id}</td>
                      <td className="p-3">{e.description}</td>
                      <td className="p-3 text-right text-green-600 font-medium">{Number(e.totalDebit || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="p-3 text-right text-red-600 font-medium">{Number(e.totalCredit || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${e.posted ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {e.posted ? 'Publicado' : 'Borrador'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
