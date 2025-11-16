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
    <div className="max-w-6xl mx-auto py-8">
      <h2 className="text-2xl font-bold mb-4">Libro Mayor</h2>

      <div className="flex gap-2 mb-4">
        <select value={accountId} onChange={(e) => setAccountId(e.target.value)} className="border p-2">
          <option value="">-- seleccionar cuenta --</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>{`${a.code} - ${a.name}`}</option>
          ))}
        </select>
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="border p-2" />
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="border p-2" />
        <button onClick={load} disabled={loading} className="bg-gray-200 px-3 rounded">{loading ? 'Cargando...' : 'Cargar'}</button>
        <button onClick={exportCsv} disabled={!ledger} className="bg-green-200 px-3 rounded">Exportar CSV</button>
      </div>

      {error && <div className="bg-red-100 text-red-800 p-2 mb-4">{error}</div>}

      {ledger && (
        <div>
          <div className="flex justify-between mb-2">
            <div>Saldo inicial: <strong>{formatNum(Number(ledger.ledger.openingBalance))}</strong></div>
            <div>Totales: Débito <strong>{formatNum(totalDebit)}</strong> — Crédito <strong>{formatNum(totalCredit)}</strong></div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full mt-2 table-auto border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-2 text-left">Fecha</th>
                  <th className="p-2 text-left">Asiento</th>
                  <th className="p-2 text-left">Desc. asiento</th>
                  <th className="p-2 text-left">Desc. línea</th>
                  <th className="p-2 text-right">Débito</th>
                  <th className="p-2 text-right">Crédito</th>
                  <th className="p-2 text-right">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {movements.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-gray-500">Sin movimientos en el rango seleccionado</td>
                  </tr>
                )}
                {movements.map((m: any) => (
                  <tr key={m.id} className="border-t">
                    <td className="p-2">{m.date ? new Date(m.date).toLocaleDateString() : ''}</td>
                    <td className="p-2">{m.journalEntryId}</td>
                    <td className="p-2">{m.descriptionEntry}</td>
                    <td className="p-2">{m.descriptionLine}</td>
                    <td className="p-2 text-right">{formatNum(Number(m.debit || 0))}</td>
                    <td className="p-2 text-right">{formatNum(Number(m.credit || 0))}</td>
                    <td className="p-2 text-right">{formatNum(Number(m.runningBalance || 0))}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50">
                  <td colSpan={4} className="p-2 font-semibold">Totales</td>
                  <td className="p-2 text-right font-semibold">{formatNum(totalDebit)}</td>
                  <td className="p-2 text-right font-semibold">{formatNum(totalCredit)}</td>
                  <td className="p-2 text-right font-semibold">{formatNum(Number(ledger.ledger.finalBalance))}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
