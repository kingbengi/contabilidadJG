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
      <body className="bg-slate-50 font-sans">
        <AuthProvider>
          <div className="min-h-screen flex flex-col">
            <header className="bg-white shadow-lg border-b border-slate-200">
              <div className="max-w-7xl mx-auto flex items-center justify-between p-4">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">JG</div>
                  <div className="font-bold text-xl text-slate-800">Libro Diario</div>
                </div>
                <nav className="hidden md:flex space-x-6">
                  <a href="/dashboard" className="text-slate-600 hover:text-blue-600 transition-colors font-medium">Dashboard</a>
                  <a href="/journal/new" className="text-slate-600 hover:text-blue-600 transition-colors font-medium">Nuevo Asiento</a>
                  <a href="/journal" className="text-slate-600 hover:text-blue-600 transition-colors font-medium">Libro Diario</a>
                  <a href="/ledger" className="text-slate-600 hover:text-blue-600 transition-colors font-medium">Libro Mayor</a>
                  <a href="/compras" className="text-slate-600 hover:text-blue-600 transition-colors font-medium">Compras</a>
                  <a href="/accounts" className="text-slate-600 hover:text-blue-600 transition-colors font-medium">Cuentas</a>
                  <a href="/login" className="text-slate-600 hover:text-blue-600 transition-colors font-medium">Login</a>
                </nav>
                <div className="md:hidden">
                  {/* Mobile menu button - for simplicity, just show text */}
                  <span className="text-slate-600">Menu</span>
                </div>
              </div>
            </header>
            <main className="flex-1 p-4">{children}</main>
            <footer className="bg-slate-100 text-center text-sm text-slate-500 p-4 border-t border-slate-200">
              © {new Date().getFullYear()} Libro Diario - Sistema de Contabilidad Profesional
            </footer>
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
