'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'

interface Transaction {
  id: string
  date: string
  concept: string
  quantity: number
  totalAmount: number
  transactionType: string
  client?: string
}

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const { data: session, status } = useSession()
  const router = useRouter()

  // Proteger ruta: redirige si no está autenticado
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      loadTransactions()
    }
  }, [status])

  const loadTransactions = async () => {
    try {
      const response = await fetch('/api/transactions')
      if (response.ok) {
        const data = await response.json()
        setTransactions(data)
      }
    } catch (error) {
      console.error('Error al cargar transacciones:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-slate-600">Cargando...</p>
        </div>
      </div>
    )
  }

  if (!session?.user) {
    return null
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Dashboard - Libro Diario</h1>
            <p className="text-sm text-slate-500 mt-1">
              {session.user.name} ({session.user.role})
            </p>
          </div>
          <button
            onClick={() => signOut({ redirect: true, callbackUrl: '/login' })}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
            <h3 className="text-slate-500 text-sm font-medium">Total Transacciones</h3>
            <p className="text-3xl font-bold text-slate-900 mt-2">{transactions.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
            <h3 className="text-slate-500 text-sm font-medium">Ingresos</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">
              $
              {transactions
                .filter((t) => t.transactionType === 'ingreso')
                .reduce((sum, t) => sum + t.totalAmount, 0)
                .toLocaleString('es-CL')}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200">
            <h3 className="text-slate-500 text-sm font-medium">Egresos</h3>
            <p className="text-3xl font-bold text-red-600 mt-2">
              $
              {transactions
                .filter((t) => t.transactionType === 'egreso')
                .reduce((sum, t) => sum + t.totalAmount, 0)
                .toLocaleString('es-CL')}
            </p>
          </div>
        </div>

        {/* Add Transaction Button */}
        <button
          onClick={() => setShowForm(!showForm)}
          className="mb-6 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-semibold text-sm transition-colors"
        >
          {showForm ? 'Cancelar' : '+ Nueva Transacción'}
        </button>

        {/* Form */}
        {showForm && (
          <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200 mb-8">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Nueva Transacción</h2>
            <form className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Concepto
                  </label>
                  <input
                    type="text"
                    className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: Venta de cilindros"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Tipo
                  </label>
                  <select className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                    <option value="ingreso">Ingreso</option>
                    <option value="egreso">Egreso</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Cantidad (Kg)
                  </label>
                  <input
                    type="number"
                    className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Precio Unitario
                  </label>
                  <input
                    type="number"
                    className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Total
                  </label>
                  <input
                    type="number"
                    className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0"
                    readOnly
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Cliente/Proveedor
                </label>
                <input
                  type="text"
                  className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Nombre del cliente o proveedor"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md font-semibold text-sm transition-colors"
              >
                Guardar Transacción
              </button>
            </form>
          </div>
        )}

        {/* Transactions List */}
        <div className="bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-xl font-bold text-slate-800">Transacciones Recientes</h2>
          </div>

          {loading ? (
            <div className="p-6 text-center text-slate-500">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2">Cargando...</p>
            </div>
          ) : transactions.length === 0 ? (
            <div className="p-6 text-center text-slate-500">No hay transacciones registradas</div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Fecha
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Concepto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Cantidad
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Monto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">
                    Tipo
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm text-slate-900">
                      {new Date(tx.date).toLocaleDateString('es-CL')}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-900">{tx.concept}</td>
                    <td className="px-6 py-4 text-sm text-slate-900">{tx.quantity} kg</td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                      ${tx.totalAmount.toLocaleString('es-CL')}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          tx.transactionType === 'ingreso'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {tx.transactionType}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  )
}
