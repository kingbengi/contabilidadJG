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
    <div className="max-w-3xl mx-auto py-8">
      <h2 className="text-2xl font-bold mb-4">Nuevo Asiento</h2>
      {error && <div className="bg-red-100 text-red-800 p-2 mb-4">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm">Descripción</label>
          <input value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border rounded p-2" />
        </div>
        <div>
          <label className="block text-sm">Creado por (user id)</label>
          <input value={createdBy} onChange={(e) => setCreatedBy(e.target.value)} className="w-full border rounded p-2" />
        </div>

        <div>
          <h3 className="font-semibold">Líneas</h3>
          {lines.map((line, i) => (
            <div key={i} className="grid grid-cols-4 gap-2 items-center mb-2">
              <select value={line.accountId} onChange={(e) => updateLine(i, { accountId: e.target.value })} className="col-span-1 border rounded p-2">
                <option value="">-- seleccionar cuenta --</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>{`${a.code} - ${a.name}`}</option>
                ))}
              </select>
              <input value={line.description || ''} onChange={(e) => updateLine(i, { description: e.target.value })} placeholder="Descripción" className="col-span-1 border rounded p-2" />
              <input type="number" value={line.debit || 0} onChange={(e) => updateLine(i, { debit: Number(e.target.value) })} placeholder="Débito" className="col-span-1 border rounded p-2" />
              <input type="number" value={line.credit || 0} onChange={(e) => updateLine(i, { credit: Number(e.target.value) })} placeholder="Crédito" className="col-span-1 border rounded p-2" />
            </div>
          ))}
          <button type="button" onClick={addLine} className="mt-2 px-3 py-1 bg-gray-200 rounded">Añadir línea</button>
        </div>

        <div>
          <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded">{loading ? 'Guardando...' : 'Guardar Asiento'}</button>
        </div>
      </form>
    </div>
  )
}
