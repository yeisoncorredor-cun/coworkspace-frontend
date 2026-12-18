import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Building2,
  LayoutDashboard,
  DoorOpen,
  CalendarCheck,
  LogIn,
  Menu,
  X,
} from 'lucide-react'

function Navbar() {
  // Acordarme: con este estado controlo si el menú del celu está abierto (true) o cerrado (false)
  const [menuAbierto, setMenuAbierto] = useState(false)

  // Uso useLocation para saber en qué ruta estoy parado (ej. "/salas") y así pintar el botón activo
  const ubicacionActual = useLocation()

  // Mi arreglo con las 4 páginas principales para recorrerlas con .map() y no repetir código
  const enlaces = [
    { ruta: '/', texto: 'Inicio', icono: LayoutDashboard },
    { ruta: '/salas', texto: 'Salas', icono: DoorOpen },
    { ruta: '/reservas', texto: 'Reservas', icono: CalendarCheck },
    { ruta: '/login', texto: 'Acceso', icono: LogIn },
  ]

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Mi logo de CoworkSpace (me lleva al inicio al hacer clic) */}
          <Link
            to="/"
            className="flex items-center gap-2.5 text-white font-bold text-xl group"
          >
            <div className="bg-indigo-600 p-2 rounded-xl group-hover:rotate-6 group-hover:bg-indigo-500 transition-all duration-300">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span>
              Cowork<span className="text-indigo-400">Space</span>
            </span>
          </Link>

          {/* Menú para PC y tablet (ojo: recordar que "hidden md:flex" lo esconde en celular) */}
          <div className="hidden md:flex items-center gap-2">
            {enlaces.map((item) => {
              const Icono = item.icono
              const activo = ubicacionActual.pathname === item.ruta

              return (
                <Link
                  key={item.ruta}
                  to={item.ruta}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    activo
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icono className="w-4 h-4" />
                  {item.texto}
                </Link>
              )
            })}
          </div>

          {/* Botón hamburguesa solo para celular (con "md:hidden" lo oculto cuando estoy en PC) */}
          <button
            onClick={() => setMenuAbierto(!menuAbierto)}
            aria-label="Abrir menú de navegación"
            className="md:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {menuAbierto ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Menú desplegable del celular (uso AnimatePresence para que se anime suave al abrir y cerrar) */}
      <AnimatePresence>
        {menuAbierto && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden bg-slate-900 border-b border-slate-800 overflow-hidden"
          >
            <div className="px-4 py-3 space-y-1">
              {enlaces.map((item) => {
                const Icono = item.icono
                const activo = ubicacionActual.pathname === item.ruta

                return (
                  <Link
                    key={item.ruta}
                    to={item.ruta}
                    onClick={() => setMenuAbierto(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      activo
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icono className="w-4 h-4" />
                    {item.texto}
                  </Link>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}

export default Navbar