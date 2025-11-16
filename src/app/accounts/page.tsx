'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

type Account = {
  id: string
  code: string
  name: string
  type: string
  isActive: boolean
}

export default function AccountsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: 'ASSET',
    isActive: true,
  })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    } else if (status === 'authenticated') {
      loadAccounts()
    }
  }, [status, router])

  const loadAccounts = async () => {
    try {
      const res = await fetch('/api/accounts')
      if (res.ok) {
        const data = await res.json()
        setAccounts(data.accounts || [])
      } else {
        setError('Error al cargar cuentas')
      }
    } catch (err) {
      setError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setShowForm(false)
        setFormData({ code: '', name: '', type: 'ASSET', isActive: true })
        loadAccounts()
      } else {
        const data = await res.json()
        setError(data.error || 'Error al crear cuenta')
      }
    } catch (err) {
      setError('Error de conexión')
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-slate-600">Cargando...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-slate-800">Cuentas Contables</h2>
          {session.user.role === 'ADMIN' && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              {showForm ? 'Cancelar' : '+ Nueva Cuenta'}
            </button>
          )}
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md mb-6">{error}</div>}

        {showForm && session.user.role === 'ADMIN' && (
          <div className="bg-slate-50 p-6 rounded-md mb-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Nueva Cuenta</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Código</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="ASSET">Activo</option>
                    <option value="LIABILITY">Pasivo</option>
                    <option value="EQUITY">Patrimonio</option>
                    <option value="INCOME">Ingreso</option>
                    <option value="EXPENSE">Gasto</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="mr-2"
                  />
                  <label htmlFor="isActive" className="text-sm font-medium text-slate-700">Activa</label>
                </div>
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                Crear Cuenta
              </button>
            </form>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse border border-slate-300 rounded-md">
            <thead>
              <tr className="bg-slate-100">
                <th className="p-3 text-left font-medium text-slate-700">Código</th>
                <th className="p-3 text-left font-medium text-slate-700">Nombre</th>
                <th className="p-3 text-left font-medium text-slate-700">Tipo</th>
                <th className="p-3 text-center font-medium text-slate-700">Estado</th>
              </tr>
            </thead>
            <tbody>
              {accounts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">No hay cuentas registradas</td>
                </tr>
              ) : (
                accounts.map((account, idx) => (
                  <tr key={account.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="p-3 font-medium">{account.code}</td>
                    <td className="p-3">{account.name}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        account.type === 'ASSET' ? 'bg-blue-100 text-blue-800' :
                        account.type === 'LIABILITY' ? 'bg-red-100 text-red-800' :
                        account.type === 'EQUITY' ? 'bg-green-100 text-green-800' :
                        account.type === 'INCOME' ? 'bg-purple-100 text-purple-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {account.type === 'ASSET' ? 'Activo' :
                         account.type === 'LIABILITY' ? 'Pasivo' :
                         account.type === 'EQUITY' ? 'Patrimonio' :
                         account.type === 'INCOME' ? 'Ingreso' : 'Gasto'}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        account.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {account.isActive ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}