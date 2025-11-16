// Funciones de utilidad

/**
 * Formatea una cantidad a moneda chilena
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
  }).format(amount)
}

/**
 * Formatea una fecha al formato chileno
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('es-CL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

/**
 * Valida un email
 */
export function isValidEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

/**
 * Calcula el total de una transacción
 */
export function calculateTotal(quantity: number, unitPrice: number): number {
  return quantity * unitPrice
}

/**
 * Agrupa transacciones por día
 */
export function groupTransactionsByDate(transactions: any[]) {
  return transactions.reduce((acc, transaction) => {
    const date = formatDate(transaction.date)
    if (!acc[date]) {
      acc[date] = []
    }
    acc[date].push(transaction)
    return acc
  }, {} as Record<string, any[]>)
}

/**
 * Calcula totales por tipo de transacción
 */
export function calculateTotals(transactions: any[]) {
  return transactions.reduce(
    (acc, tx) => {
      if (tx.transactionType === 'ingreso' || tx.transactionType === 'venta') {
        acc.income += tx.totalAmount
      } else {
        acc.expenses += tx.totalAmount
      }
      acc.total += tx.totalAmount
      return acc
    },
    { income: 0, expenses: 0, total: 0 }
  )
}
