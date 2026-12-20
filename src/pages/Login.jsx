import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  LogOut,
  ArrowRight,
  KeyRound,
  DoorOpen,
  CalendarCheck,
} from 'lucide-react'
import {
  autenticarUsuario,
  cerrarSesionUsuario,
  obtenerSalas,
  obtenerReservas,
  FOTO_RESPALDO,
} from '../services/api'

function Login({ usuario, alCambiarUsuario }) {
  const navegar = useNavigate()

  const [modo, setModo] = useState('login')
  const [mostrarClave, setMostrarClave] = useState(false)
  const [mostrarPistaDemo, setMostrarPistaDemo] = useState(false)

  // resumen rapido para animar en la tarjeta cuando el usuario ya inicio sesion
  const [resumen, setResumen] = useState({ salas: 0, reservas: 0 })

  const [formulario, setFormulario] = useState({
    nombre: '',
    correo: '',
    contrasena: '',
  })
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  useEffect(() => {
    if (!usuario) return
    async function cargarMetricasPerfil() {
      const [listaSalas, listaReservas] = await Promise.all([
        obtenerSalas(),
        obtenerReservas(),
      ])
      setResumen({
        salas: listaSalas.filter((s) => s.activa).length,
        reservas: listaReservas.filter((r) => r.estado === 'ACTIVA').length,
      })
    }
    cargarMetricasPerfil()
  }, [usuario])

  function calcularFuerzaClave(clave) {
    let puntos = 0
    if (clave.length >= 6) puntos += 1
    if (clave.length >= 9) puntos += 1
    if (/[A-Z]/.test(clave) && /[0-9]/.test(clave)) puntos += 1
    if (/[^A-Za-z0-9]/.test(clave)) puntos += 1
    return puntos
  }

  const fuerza = calcularFuerzaClave(formulario.contrasena)
  const textosFuerza = ['Muy corta', 'Básica', 'Aceptable', 'Buena', 'Muy segura']
  const coloresFuerza = [
    'bg-slate-200',
    'bg-red-500',
    'bg-amber-500',
    'bg-emerald-500',
    'bg-emerald-600',
  ]

  async function manejarEnvio(e) {
    e.preventDefault()
    setError('')
    setExito('')

    const correoLimpio = formulario.correo.trim()
    const claveLimpia = formulario.contrasena.trim()
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (modo === 'registro' && formulario.nombre.trim().length < 3) {
      setError('Escribe tu nombre completo (mínimo 3 letras).')
      return
    }
    if (!regexCorreo.test(correoLimpio) || correoLimpio.length > 120) {
      setError('Ingresa un correo electrónico con formato válido.')
      return
    }
    if (claveLimpia.length < 6) {
      setError('La contraseña debe tener mínimo 6 caracteres.')
      return
    }

    try {
      const respuesta = await autenticarUsuario(modo, {
        ...formulario,
        correo: correoLimpio,
        contrasena: claveLimpia,
      })
      if (respuesta?.usuario) {
        alCambiarUsuario(respuesta.usuario)
        setExito(`Acceso concedido. Hola, ${respuesta.usuario.nombre}!`)
        setTimeout(() => navegar('/salas'), 850)
      }
    } catch (err) {
      setError(err.message || 'No fue posible autenticar tus datos.')
    }
  }

  function manejarSalir() {
    cerrarSesionUsuario()
    alCambiarUsuario(null)
    setFormulario({ nombre: '', correo: '', contrasena: '' })
  }

  // tarjeta de perfil amplia, aireada y con animaciones en cascada
  if (usuario) {
    const esAdmin = usuario.rol === 'ADMIN'
    const iniciales = usuario.nombre
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

    const permisos = esAdmin
      ? [
          'Registrar nuevas salas y subir fotografías al catálogo',
          'Editar aforo, ubicación y estado de mantenimiento',
          'Eliminar espacios y supervisar reservas activas',
        ]
      : [
          'Explorar catálogo completo de salas en tiempo real',
          'Agendar bloques de trabajo con validación de horario',
          'Modificar o cancelar tus propias reservas activas',
        ]

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="max-w-xl mx-auto pt-10"
      >
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xl">
          {/* portada superior amplia con zoom lento sutil */}
          <div className="relative z-0 h-40 overflow-hidden">
            <motion.img
              initial={{ scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              src={FOTO_RESPALDO}
              alt="Portada CoworkSpace"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-emerald-950/80 to-teal-900/75" />

            <div className="absolute top-4 left-6 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-100/90">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Credencial Digital CoworkSpace
            </div>

            <div className="absolute top-4 right-6 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-bold text-white">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              En línea
            </div>
          </div>

          <div className="relative z-10 px-7 sm:px-9 pb-8">
            {/* fila 1: SOLO el avatar sobresale hacia arriba; el boton salir queda abajo con aire */}
            <div className="flex items-start justify-between">
              <motion.div
                initial={{ scale: 0.75, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
                className="-mt-12 w-24 h-24 rounded-3xl bg-white p-1.5 shadow-xl border border-slate-100"
              >
                <div
                  className={`w-full h-full rounded-2xl font-extrabold text-2xl flex items-center justify-center text-white shadow-inner ${
                    esAdmin
                      ? 'bg-gradient-to-br from-emerald-600 to-teal-800'
                      : 'bg-gradient-to-br from-emerald-500 to-emerald-700'
                  }`}
                >
                  {iniciales}
                </div>
              </motion.div>

              <div className="pt-4">
                <button
                  onClick={manejarSalir}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-100 text-xs font-bold transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Cerrar sesión
                </button>
              </div>
            </div>

            {/* fila 2: nombre, correo y etiqueta bien separados de la barra superior (mt-5) */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.18 }}
              className="mt-5 space-y-1.5"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  {usuario.nombre}
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                    esAdmin
                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {usuario.rol}
                </span>
              </div>
              <p className="text-sm text-slate-500 font-medium">{usuario.correo}</p>
            </motion.div>

            {/* fila 3: dos tarjetas rapidas de estado con entrada animada */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.26 }}
              className="grid grid-cols-2 gap-3 mt-6"
            >
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/70 flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-white text-emerald-700 shadow-2xs">
                  <DoorOpen className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xl font-extrabold text-slate-900">{resumen.salas}</p>
                  <p className="text-xs text-slate-600 font-medium">Salas activas</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/70 flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-white text-amber-700 shadow-2xs">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xl font-extrabold text-slate-900">
                    {resumen.reservas}
                  </p>
                  <p className="text-xs text-slate-600 font-medium">Turnos vigentes</p>
                </div>
              </div>
            </motion.div>

            {/* fila 4: permisos que aparecen en cascada uno tras otro */}
            <div className="mt-6 bg-slate-50 border border-slate-200/90 rounded-2xl p-5 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Permisos activos de tu rol
              </p>
              <div className="space-y-2.5">
                {permisos.map((item, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.32 + idx * 0.09 }}
                    className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 font-medium bg-white border border-slate-200/70 px-3.5 py-2.5 rounded-xl hover:translate-x-1 hover:border-emerald-300 transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{item}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* fila 5: botones inferiores con micro-animacion */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.55 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-6"
            >
              <button
                onClick={() => navegar('/salas')}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 hover:-translate-y-0.5 active:scale-98 text-white text-sm font-bold shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <DoorOpen className="w-4 h-4" />
                {esAdmin ? 'Gestionar catálogo' : 'Explorar salas'}
              </button>
              <button
                onClick={() => navegar('/reservas')}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 hover:-translate-y-0.5 active:scale-98 text-slate-800 text-sm font-bold transition-all cursor-pointer"
              >
                <CalendarCheck className="w-4 h-4 text-emerald-600" />
                Ver agenda de reservas
              </button>
            </motion.div>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto pt-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-lg grid grid-cols-1 lg:grid-cols-12"
      >
        <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-[540px] p-8 flex flex-col justify-between text-white overflow-hidden">
          <img
            src={FOTO_RESPALDO}
            alt="CoworkSpace sede"
            className="absolute inset-0 w-full h-full object-cover scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/90 via-emerald-950/85 to-emerald-900/80" />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-bold text-emerald-200 border border-white/15">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Acceso Seguro CoworkSpace
            </span>
          </div>

          <div className="relative z-10 space-y-4 my-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={modo}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-2"
              >
                <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  {modo === 'login'
                    ? 'Tu espacio de trabajo te está esperando.'
                    : 'Únete a nuestra comunidad de trabajo.'}
                </h2>
                <p className="text-sm text-emerald-100/85 leading-relaxed">
                  {modo === 'login'
                    ? 'Inicia sesión para gestionar tus reservas activas o administrar la disponibilidad de la sede.'
                    : 'Crea tu cuenta personal en segundos para apartar salas de juntas y cabinas de enfoque.'}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="space-y-2 pt-2 text-xs text-emerald-100/90">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Reservas sin cruces de horario</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Control de permisos separado por rol</span>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-[11px] text-emerald-200/70">
            Las cuentas nuevas se asignan automáticamente al perfil estándar USUARIO.
          </p>
        </div>

        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full space-y-6">
            <div className="grid grid-cols-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
              {[
                { id: 'login', texto: 'Iniciar sesión' },
                { id: 'registro', texto: 'Crear cuenta' },
              ].map((tab) => {
                const activo = modo === tab.id
                return (
                  <button
                    type="button"
                    key={tab.id}
                    onClick={() => {
                      setModo(tab.id)
                      setError('')
                      setExito('')
                    }}
                    className={`relative py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      activo ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {activo && (
                      <motion.span
                        layoutId="switch-auth-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 bg-emerald-600 rounded-xl shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.texto}</span>
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  key="alerta-error"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: [0, -6, 6, -4, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-xs font-semibold flex items-center gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </motion.div>
              )}
              {exito && (
                <motion.div
                  key="alerta-exito"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-2xl text-xs font-semibold flex items-center gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {exito}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.form
                key={modo}
                initial={{ opacity: 0, x: modo === 'login' ? -14 : 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: modo === 'login' ? 14 : -14 }}
                transition={{ duration: 0.22 }}
                onSubmit={manejarEnvio}
                noValidate
                className="space-y-4"
              >
                {modo === 'registro' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Nombre completo *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        maxLength={100}
                        value={formulario.nombre}
                        onChange={(e) =>
                          setFormulario({ ...formulario, nombre: e.target.value })
                        }
                        placeholder="Ej. Yeison Ospina"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Correo electrónico *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      maxLength={120}
                      value={formulario.correo}
                      onChange={(e) =>
                        setFormulario({ ...formulario, correo: e.target.value })
                      }
                      placeholder="tucorreo@ejemplo.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Contraseña *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={mostrarClave ? 'text' : 'password'}
                      value={formulario.contrasena}
                      onChange={(e) =>
                        setFormulario({ ...formulario, contrasena: e.target.value })
                      }
                      placeholder="Mínimo 6 caracteres"
                      className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarClave(!mostrarClave)}
                      aria-label="Mostrar u ocultar contraseña"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {mostrarClave ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {modo === 'registro' && formulario.contrasena.length > 0 && (
                    <div className="mt-2 space-y-1">
                      <div className="grid grid-cols-4 gap-1.5 h-1.5">
                        {[1, 2, 3, 4].map((nivel) => (
                          <div
                            key={nivel}
                            className={`rounded-full transition-colors duration-300 ${
                              fuerza >= nivel ? coloresFuerza[fuerza] : 'bg-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-[11px] font-semibold text-slate-500">
                        Seguridad: {textosFuerza[fuerza]}
                      </p>
                    </div>
                  )}
                </div>

                {modo === 'registro' && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-xs text-slate-600">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      Tu cuenta se creará con rol <strong>USUARIO</strong>. Los permisos <strong>ADMIN</strong> solo los asigna la administración.
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 hover:-translate-y-0.5 active:scale-98 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
                >
                  {modo === 'login' ? 'Ingresar a CoworkSpace' : 'Crear mi cuenta'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.form>
            </AnimatePresence>

            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setMostrarPistaDemo(!mostrarPistaDemo)}
                className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-700 transition-colors cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                {mostrarPistaDemo
                  ? 'Ocultar cuentas de prueba QA'
                  : 'Ver cuentas preconfiguradas para pruebas QA'}
              </button>

              <AnimatePresence>
                {mostrarPistaDemo && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
                      <p>
                        <strong className="text-amber-700">Cuenta ADMIN:</strong>{' '}
                        admin@coworkspace.com · Clave: <code>Admin2026*</code>
                      </p>
                      <p>
                        <strong className="text-emerald-700">Cuenta USUARIO:</strong>{' '}
                        usuario@coworkspace.com · Clave: <code>Usuario2026*</code>
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Login