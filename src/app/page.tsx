export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center">
      <div className="text-center text-white px-6">
        <h1 className="text-5xl font-bold mb-4">Libro Diario</h1>
        <p className="text-xl mb-8 text-gray-300">Gas Licuado Abastible</p>
        <p className="text-lg mb-12 text-gray-400">Sistema de gestión contable para múltiples usuarios</p>
        
        <div className="space-y-4">
          <a
            href="/login"
            className="inline-block bg-green-600 hover:bg-green-700 px-8 py-3 rounded-lg font-semibold transition"
          >
            Iniciar Sesión
          </a>
          <p className="text-gray-400">¿No tienes cuenta? Contacta al administrador</p>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">📊 Reportes</h3>
            <p className="text-gray-400">Genera reportes detallados en PDF y Excel</p>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">👥 Múltiples Usuarios</h3>
            <p className="text-gray-400">Control de acceso por roles</p>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">📝 Transacciones</h3>
            <p className="text-gray-400">Registro seguro de todas las operaciones</p>
          </div>
        </div>
      </div>
    </div>
  )
}
