'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

type Purchase = {
  id: string
  date: string
  supplier: string
  invoiceNumber?: string
  description?: string
  quantity: number
  unitPrice: number
  totalAmount: number
  paymentMethod?: string
  dueDate?: string
  status: string
  notes?: string
  createdBy: { name: string }
}

export default function ComprasPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [purchases, setPurchases] = useState<Purchase[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [filters, setFilters] = useState({
    from: '',
    to: '',
    supplier: '',
    status: '',
  })
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    supplier: '',
    invoiceNumber: '',
    description: '',
    quantity: '',
    unitPrice: '',
    paymentMethod: 'CONTADO',
    dueDate: '',
    notes: '',
  })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    } else if (status === 'authenticated') {
      const fetchPurchases = async () => {
        try {
          const params = new URLSearchParams()
          if (filters.from) params.set('from', filters.from)
          if (filters.to) params.set('to', filters.to)
          if (filters.supplier) params.set('supplier', filters.supplier)
          if (filters.status) params.set('status', filters.status)

          const res = await fetch(`/api/purchases?${params.toString()}`)
          if (res.ok) {
            const data = await res.json()
            setPurchases(data.purchases || [])
          } else {
            setError('Error al cargar compras')
          }
        } catch (err) {
          setError('Error de conexión')
        } finally {
          setLoading(false)
        }
      }
      fetchPurchases()
    }
  }, [status, router, filters.from, filters.to, filters.supplier, filters.status])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      const res = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          quantity: parseFloat(formData.quantity),
          unitPrice: parseFloat(formData.unitPrice),
        }),
      })

      if (res.ok) {
        setShowForm(false)
        setFormData({
          date: new Date().toISOString().split('T')[0],
          supplier: '',
          invoiceNumber: '',
          description: '',
          quantity: '',
          unitPrice: '',
          paymentMethod: 'CONTADO',
          dueDate: '',
          notes: '',
        })
        // Reload purchases
        const params = new URLSearchParams()
        if (filters.from) params.set('from', filters.from)
        if (filters.to) params.set('to', filters.to)
        if (filters.supplier) params.set('supplier', filters.supplier)
        if (filters.status) params.set('status', filters.status)

        const reloadRes = await fetch(`/api/purchases?${params.toString()}`)
        if (reloadRes.ok) {
          const data = await reloadRes.json()
          setPurchases(data.purchases || [])
        }
      } else {
        const data = await res.json()
        setError(data.error || 'Error al crear compra')
      }
    } catch (err) {
      setError('Error de conexión')
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
    }).format(amount)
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
          <h2 className="text-3xl font-bold text-slate-800">Compras de Gas</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            {showForm ? 'Cancelar' : '+ Nueva Compra'}
          </button>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md mb-6">{error}</div>}

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6 p-4 bg-slate-50 rounded-md">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Desde</label>
            <input
              type="date"
              value={filters.from}
              onChange={(e) => setFilters({ ...filters, from: e.target.value })}
              className="border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Hasta</label>
            <input
              type="date"
              value={filters.to}
              onChange={(e) => setFilters({ ...filters, to: e.target.value })}
              className="border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Proveedor</label>
            <select
              value={filters.supplier}
              onChange={(e) => setFilters({ ...filters, supplier: e.target.value })}
              className="border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos</option>
              <option value="Abastible">Abastible</option>
              <option value="Gasco">Gasco</option>
              <option value="Lipigas">Lipigas</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Estado</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos</option>
              <option value="PENDING">Pendiente</option>
              <option value="PAID">Pagado</option>
              <option value="CANCELLED">Cancelado</option>
            </select>
          </div>
          <div className="flex items-end">
            <span className="text-sm text-slate-600">Los filtros se aplican automáticamente</span>
          </div>
        </div>

        {/* Form */}
        {showForm && (
          <div className="bg-slate-50 p-6 rounded-md mb-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Nueva Compra</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Fecha</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Proveedor</label>
                  <select
                    value={formData.supplier}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                    className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Seleccionar proveedor</option>
                    <option value="Abastible">Abastible</option>
                    <option value="Gasco">Gasco</option>
                    <option value="Lipigas">Lipigas</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Número de Factura</label>
                  <input
                    type="text"
                    value={formData.invoiceNumber}
                    onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                    placeholder="Ej: FAC-001"
                    className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Descripción de la compra"
                    className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Cantidad (Kg)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    placeholder="0.00"
                    className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Precio Unitario</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.unitPrice}
                    onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                    placeholder="0.00"
                    className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Total</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.quantity && formData.unitPrice ? (parseFloat(formData.quantity) * parseFloat(formData.unitPrice)).toFixed(2) : ''}
                    readOnly
                    className="w-full border border-slate-300 rounded-md p-2 bg-gray-50"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Método de Pago</label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="CONTADO">Contado</option>
                    <option value="CREDITO">Crédito</option>
                  </select>
                </div>
                {formData.paymentMethod === 'CREDITO' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Fecha de Vencimiento</label>
                    <input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notas</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Notas adicionales"
                  rows={3}
                  className="w-full border border-slate-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                Guardar Compra
              </button>
            </form>
          </div>
        )}

        {/* Purchases List */}
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse border border-slate-300 rounded-md">
            <thead>
              <tr className="bg-slate-100">
                <th className="p-3 text-left font-medium text-slate-700">Fecha</th>
                <th className="p-3 text-left font-medium text-slate-700">Proveedor</th>
                <th className="p-3 text-left font-medium text-slate-700">Factura</th>
                <th className="p-3 text-right font-medium text-slate-700">Cantidad</th>
                <th className="p-3 text-right font-medium text-slate-700">Precio Unit.</th>
                <th className="p-3 text-right font-medium text-slate-700">Total</th>
                <th className="p-3 text-center font-medium text-slate-700">Pago</th>
                <th className="p-3 text-center font-medium text-slate-700">Estado</th>
              </tr>
            </thead>
            <tbody>
              {purchases.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">No hay compras registradas</td>
                </tr>
              ) : (
                purchases.map((purchase, idx) => (
                  <tr key={purchase.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="p-3">{new Date(purchase.date).toLocaleDateString('es-CL')}</td>
                    <td className="p-3 font-medium">{purchase.supplier}</td>
                    <td className="p-3">{purchase.invoiceNumber || '-'}</td>
                    <td className="p-3 text-right">{purchase.quantity.toFixed(2)} kg</td>
                    <td className="p-3 text-right">{formatCurrency(purchase.unitPrice)}</td>
                    <td className="p-3 text-right font-semibold">{formatCurrency(purchase.totalAmount)}</td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        purchase.paymentMethod === 'CONTADO' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {purchase.paymentMethod === 'CONTADO' ? 'Contado' : 'Crédito'}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        purchase.status === 'PAID' ? 'bg-green-100 text-green-800' :
                        purchase.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {purchase.status === 'PAID' ? 'Pagado' :
                         purchase.status === 'PENDING' ? 'Pendiente' : 'Cancelado'}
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