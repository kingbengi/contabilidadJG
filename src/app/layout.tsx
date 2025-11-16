import type { Metadata } from 'next'
import { AuthProvider } from '@/components/AuthProvider'
import './globals.css'

export const metadata: Metadata = {
  title: 'Libro Diario - Gas Licuado',
  description: 'App para gestionar el libro diario contable',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className="bg-gray-50">
        <AuthProvider>
          <div className="min-h-screen flex flex-col">
            <header className="bg-white shadow-sm">
              <div className="max-w-6xl mx-auto flex items-center justify-between p-4">
                <div className="font-bold">Libro Diario</div>
                <nav className="space-x-4">
                  <a href="/dashboard" className="text-sm text-gray-700 hover:underline">Dashboard</a>
                  <a href="/journal/new" className="text-sm text-gray-700 hover:underline">Nuevo Asiento</a>
                  <a href="/journal" className="text-sm text-gray-700 hover:underline">Libro Diario</a>
                  <a href="/ledger" className="text-sm text-gray-700 hover:underline">Libro Mayor</a>
                  <a href="/accounts" className="text-sm text-gray-700 hover:underline">Cuentas</a>
                  <a href="/login" className="text-sm text-gray-700 hover:underline">Login</a>
                </nav>
              </div>
            </header>
            <main className="flex-1">{children}</main>
            <footer className="text-center text-xs text-gray-500 p-4">© {new Date().getFullYear()} Libro Diario</footer>
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
