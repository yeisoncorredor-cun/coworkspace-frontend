import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Building2,
  LayoutDashboard,
  DoorOpen,
  CalendarCheck,
  LogIn,
  UserCheck,
  Menu,
  X,
} from 'lucide-react'

function Navbar({ usuario }) {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const ubicacion = useLocation()

  // si hay sesion iniciada, el cuarto boton muestra el primer nombre del usuario
  const primerNombre = usuario?.nombre ? usuario.nombre.split(' ')[0] : 'Acceso'

  const enlaces = [
    { ruta: '/', texto: 'Inicio', icono: LayoutDashboard },
    { ruta: '/salas', texto: 'Salas', icono: DoorOpen },
    { ruta: '/reservas', texto: 'Reservas', icono: CalendarCheck },
    {
      ruta: '/login',
      texto: primerNombre,
      icono: usuario ? UserCheck : LogIn,
      esPerfil: Boolean(usuario),
    },
  ]

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="bg-emerald-600 text-white p-2 rounded-xl group-hover:rotate-6 group-hover:scale-105 transition-all duration-300 shadow-sm">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900">
              Cowork<span className="text-emerald-600">Space</span>
            </span>
          </Link>

          {/* menu en computador */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200/80">
            {enlaces.map((item) => {
              const Icono = item.icono
              const activo = ubicacion.pathname === item.ruta

              return (
                <Link
                  key={item.ruta}
                  to={item.ruta}
                  className={`relative flex items-center gap-2 px-4 py-1.5 rounded-xl text-sm font-semibold transition-colors duration-200 ${
                    activo ? 'text-white' : 'text-slate-600 hover:text-emerald-700'
                  }`}
                >
                  {activo && (
                    <motion.span
                      layoutId="boton-activo-nav"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 bg-emerald-600 rounded-xl shadow-md shadow-emerald-600/25"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <Icono className="w-4 h-4" />
                    {item.texto}
                    {/* etiqueta pequeña con el rol cuando ya inicio sesion */}
                    {item.esPerfil && (
                      <span
                        className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                          activo
                            ? 'bg-white/20 text-white'
                            : usuario.rol === 'ADMIN'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {usuario.rol}
                      </span>
                    )}
                  </span>
                </Link>
              )
            })}
          </nav>

          <button
            onClick={() => setMenuAbierto(!menuAbierto)}
            aria-label="Abrir menu"
            className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {menuAbierto ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* menu desplegable en celular */}
      <AnimatePresence>
        {menuAbierto && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="md:hidden bg-white border-b border-slate-200 overflow-hidden"
          >
            <div className="px-4 py-3 space-y-1">
              {enlaces.map((item) => {
                const Icono = item.icono
                const activo = ubicacion.pathname === item.ruta

                return (
                  <Link
                    key={item.ruta}
                    to={item.ruta}
                    onClick={() => setMenuAbierto(false)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      activo
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icono className="w-4 h-4" />
                      {item.texto}
                    </span>
                    {item.esPerfil && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                        {usuario.rol}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar