// Tipos para la aplicación

export interface User {
  id: string
  email: string
  name?: string
  role: 'admin' | 'manager' | 'user'
  createdAt: Date
  updatedAt: Date
}

export interface Transaction {
  id: string
  date: Date
  concept: string
  description?: string
  quantity: number
  unitPrice: number
  totalAmount: number
  transactionType: 'ingreso' | 'egreso' | 'venta' | 'compra'
  category?: string
  client?: string
  reference?: string
  notes?: string
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export interface DailyBalance {
  id: string
  date: Date
  opening: number
  inflow: number
  outflow: number
  closing: number
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  success: boolean
  message: string
  user?: User
  token?: string
}
