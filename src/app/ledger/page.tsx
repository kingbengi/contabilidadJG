"use client"

import { useEffect, useState } from 'react'

export default function LedgerPage() {
  const [accounts, setAccounts] = useState<any[]>([])
  const [accountId, setAccountId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [ledger, setLedger] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/accounts')
      .then((r) => r.json())
      .then((d) => setAccounts(d.accounts || []))
      .catch(() => {})
  }, [])

  async function load() {
    if (!accountId) {
      setError('Selecciona una cuenta')
      return
    }
    setError('')
    setLoading(true)
    try {
      const params = new URLSearchParams({ accountId })
      if (from) params.set('from', from)
      if (to) params.set('to', to)
      const res = await fetch('/api/ledger?' + params.toString())
      if (!res.ok) {
        const d = await res.json()
        setError(d?.error || 'Error al cargar el libro')
        setLedger(null)
        return
      }
      const data = await res.json()
      setLedger(data)
    } catch (e: any) {
      setError(e?.message || 'Error de red')
      setLedger(null)
    } finally {
      setLoading(false)
    }
  }

  function formatNum(n: number) {
    return n === null || n === undefined ? '-' : Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  function exportCsv() {
    if (!ledger) return
    const rows: string[] = []
    rows.push(['Libro Mayor', ledger.accountId || accountId].join(','))
    rows.push(['Periodo', from || '', to || ''].join(','))
    rows.push([] as unknown as string)
    rows.push(['Fecha', 'Asiento', 'Desc. asiento', 'Desc. línea', 'Débito', 'Crédito', 'Saldo'].join(','))
    rows.push(`"Saldo inicial",,, ,${formatNum(Number(ledger.ledger.openingBalance))},,${formatNum(Number(ledger.ledger.openingBalance))}`)
    for (const m of ledger.ledger.movements) {
      rows.push([
        m.date ? new Date(m.date).toLocaleDateString() : '',
        m.journalEntryId || '',
        `"${(m.descriptionEntry || '').replace(/"/g, '""')}"`,
        `"${(m.descriptionLine || '').replace(/"/g, '""')}"`,
        formatNum(Number(m.debit || 0)),
        formatNum(Number(m.credit || 0)),
        formatNum(Number(m.runningBalance || 0)),
      ].join(','))
    }
    rows.push([] as unknown as string)
    rows.push(['Saldo final', '', '', '', '', '', formatNum(Number(ledger.ledger.finalBalance))].join(','))

    const csv = rows.join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `libro_mayor_${accountId || ledger.accountId || 'unknown'}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const movements = ledger?.ledger?.movements || []
  const totalDebit = movements.reduce((s: number, m: any) => s + Number(m.debit || 0), 0)
  const totalCredit = movements.reduce((s: number, m: any) => s + Number(m.credit || 0), 0)

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-3xl font-bold text-slate-800 mb-6">Libro Mayor</h2>

        <div className="flex flex-wrap gap-4 mb-6 p-4 bg-slate-50 rounded-md">
          <div className="flex-1 min-w-48">
            <label className="block text-sm font-medium text-slate-700 mb-1">Cuenta</label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Seleccionar cuenta --</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{`${a.code} - ${a.name}`}</option>
              ))}
            </select>
          </div>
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
          <div className="flex items-end gap-2">
            <button
              onClick={load}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
            >
              {loading ? 'Cargando...' : 'Cargar'}
            </button>
            <button
              onClick={exportCsv}
              disabled={!ledger}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 transition-colors"
            >
              Exportar CSV
            </button>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md mb-6">{error}</div>}

        {ledger && (
          <div>
            <div className="flex justify-between items-center mb-4 p-4 bg-blue-50 rounded-md">
              <div className="text-lg font-semibold text-slate-800">
                Saldo Inicial: <span className="text-blue-600">{formatNum(Number(ledger.ledger.openingBalance))}</span>
              </div>
              <div className="text-lg font-semibold text-slate-800">
                Totales: Débito <span className="text-green-600">{formatNum(totalDebit)}</span> — Crédito <span className="text-red-600">{formatNum(totalCredit)}</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full table-auto border-collapse border border-slate-300 rounded-md">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="p-3 text-left font-medium text-slate-700">Fecha</th>
                    <th className="p-3 text-left font-medium text-slate-700">Asiento</th>
                    <th className="p-3 text-left font-medium text-slate-700">Desc. Asiento</th>
                    <th className="p-3 text-left font-medium text-slate-700">Desc. Línea</th>
                    <th className="p-3 text-right font-medium text-slate-700">Débito</th>
                    <th className="p-3 text-right font-medium text-slate-700">Crédito</th>
                    <th className="p-3 text-right font-medium text-slate-700">Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500">Sin movimientos en el rango seleccionado</td>
                    </tr>
                  )}
                  {movements.map((m: any, idx: number) => (
                    <tr key={m.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                      <td className="p-3">{m.date ? new Date(m.date).toLocaleDateString() : ''}</td>
                      <td className="p-3">{m.journalEntryId}</td>
                      <td className="p-3">{m.descriptionEntry}</td>
                      <td className="p-3">{m.descriptionLine}</td>
                      <td className="p-3 text-right text-green-600 font-medium">{formatNum(Number(m.debit || 0))}</td>
                      <td className="p-3 text-right text-red-600 font-medium">{formatNum(Number(m.credit || 0))}</td>
                      <td className="p-3 text-right font-semibold">{formatNum(Number(m.runningBalance || 0))}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-100 border-t border-slate-300">
                    <td colSpan={4} className="p-3 font-semibold text-slate-800">Saldo Final</td>
                    <td className="p-3 text-right font-semibold text-green-600">{formatNum(totalDebit)}</td>
                    <td className="p-3 text-right font-semibold text-red-600">{formatNum(totalCredit)}</td>
                    <td className="p-3 text-right font-semibold text-blue-600">{formatNum(Number(ledger.ledger.finalBalance))}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
