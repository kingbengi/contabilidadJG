'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

type Line = { accountId: string; description?: string; debit?: number; credit?: number }

export default function NewJournalPage() {
  const router = useRouter()
  const [description, setDescription] = useState('')
  const [createdBy, setCreatedBy] = useState('')
  const [lines, setLines] = useState<Line[]>([
    { accountId: '', debit: 0, credit: 0 },
    { accountId: '', debit: 0, credit: 0 },
  ])
  const [accounts, setAccounts] = useState<any[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function updateLine(index: number, patch: Partial<Line>) {
    setLines((s) => s.map((l, i) => (i === index ? { ...l, ...patch } : l)))
  }

  function addLine() {
    setLines((s) => [...s, { accountId: '', debit: 0, credit: 0 }])
  }

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await fetch('/api/accounts')
        if (!res.ok) return
        const data = await res.json()
        if (mounted && data.accounts) setAccounts(data.accounts)
      } catch (e) {
        // ignore
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    // client-side validations
    const validation = validatePayload({ description, createdBy, lines })
    if (!validation.ok) {
      setError(validation.error || 'Error de validación')
      setLoading(false)
      return
    }
    setLoading(true)

    try {
      const payload = { description, createdBy, lines }
      const res = await fetch('/api/journal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Error')
      } else {
        router.push('/dashboard')
      }
    } catch (err) {
      setError('Error de red')
    } finally {
      setLoading(false)
    }
  }

  function validatePayload(payload: { description: string; createdBy: string; lines: Line[] }) {
    const { createdBy, lines } = payload
    if (!createdBy || createdBy.trim().length === 0) return { ok: false, error: 'El campo "Creado por" es requerido (user id).' }
    if (!lines || lines.length < 2) return { ok: false, error: 'El asiento debe tener al menos dos líneas.' }

    let totalDebit = 0
    let totalCredit = 0

    for (let i = 0; i < lines.length; i++) {
      const l = lines[i]
      const debit = Number(l.debit || 0)
      const credit = Number(l.credit || 0)
      if (!l.accountId) return { ok: false, error: `Línea ${i + 1}: debe seleccionar una cuenta.` }
      if (debit < 0 || credit < 0) return { ok: false, error: `Línea ${i + 1}: débitos y créditos deben ser >= 0.` }
      if (debit === 0 && credit === 0) return { ok: false, error: `Línea ${i + 1}: debe tener un débito o crédito distinto de 0.` }
      if (debit > 0 && credit > 0) return { ok: false, error: `Línea ${i + 1}: no puede tener débito y crédito simultáneamente.` }
      totalDebit += debit
      totalCredit += credit
    }

    if (Math.abs(totalDebit - totalCredit) > 0.000001) return { ok: false, error: `Asiento desbalanceado: total débito ${totalDebit} ≠ total crédito ${totalCredit}.` }

    return { ok: true }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-3xl font-bold text-slate-800 mb-6">Nuevo Asiento Contable</h2>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md mb-6">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Descripción del Asiento</label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-slate-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ej: Compra de mercancías"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Creado por (ID de usuario)</label>
              <input
                value={createdBy}
                onChange={(e) => setCreatedBy(e.target.value)}
                className="w-full border border-slate-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ej: user123"
              />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Líneas del Asiento</h3>
            <div className="overflow-x-auto">
              <table className="w-full table-auto border-collapse border border-slate-300 rounded-md">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="p-3 text-left font-medium text-slate-700">Cuenta</th>
                    <th className="p-3 text-left font-medium text-slate-700">Descripción</th>
                    <th className="p-3 text-right font-medium text-slate-700">Débito</th>
                    <th className="p-3 text-right font-medium text-slate-700">Crédito</th>
                    <th className="p-3 text-center font-medium text-slate-700">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line, i) => (
                    <tr key={i} className="border-t border-slate-200">
                      <td className="p-3">
                        <select
                          value={line.accountId}
                          onChange={(e) => updateLine(i, { accountId: e.target.value })}
                          className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">-- Seleccionar cuenta --</option>
                          {accounts.map((a) => (
                            <option key={a.id} value={a.id}>{`${a.code} - ${a.name}`}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3">
                        <input
                          value={line.description || ''}
                          onChange={(e) => updateLine(i, { description: e.target.value })}
                          placeholder="Descripción línea"
                          className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          step="0.01"
                          value={line.debit || ''}
                          onChange={(e) => updateLine(i, { debit: Number(e.target.value) })}
                          placeholder="0.00"
                          className="w-full border border-slate-300 rounded-md p-2 text-right focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          step="0.01"
                          value={line.credit || ''}
                          onChange={(e) => updateLine(i, { credit: Number(e.target.value) })}
                          placeholder="0.00"
                          className="w-full border border-slate-300 rounded-md p-2 text-right focus:ring-2 focus:ring-blue-500"
                        />
                      </td>
                      <td className="p-3 text-center">
                        {lines.length > 2 && (
                          <button
                            type="button"
                            onClick={() => setLines((s) => s.filter((_, idx) => idx !== i))}
                            className="text-red-600 hover:text-red-800 font-medium"
                          >
                            Eliminar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={addLine}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Añadir Línea
            </button>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 transition-colors font-medium"
            >
              {loading ? 'Guardando...' : 'Guardar Asiento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
