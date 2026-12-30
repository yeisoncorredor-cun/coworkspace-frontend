import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Building2,
  Wifi,
  Coffee,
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

const MAX_INTENTOS = 5
const SEGUNDOS_BLOQUEO = 30

function Login({ usuario, alCambiarUsuario }) {
  const navegar = useNavigate()

  const [modo, setModo] = useState('login')
  const [mostrarClave, setMostrarClave] = useState(false)
  const [enviando, setEnviando] = useState(false)

  const [intentosFallidos, setIntentosFallidos] = useState(0)
  const [segundosRestantes, setSegundosRestantes] = useState(0)

  const [resumen, setResumen] = useState({ salas: 0, reservas: 0 })
  const [formulario, setFormulario] = useState({
    nombre: '',
    correo: '',
    contrasena: '',
  })
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  useEffect(() => {
    if (segundosRestantes <= 0) return
    const timer = setInterval(() => {
      setSegundosRestantes((prev) => {
        if (prev <= 1) {
          setIntentosFallidos(0)
          setError('')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [segundosRestantes])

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
  const textosFuerza = ['Muy corta', 'Básica', 'Aceptable', 'Buena', 'Excelente']
  const coloresFuerza = [
    'bg-slate-200',
    'bg-red-500',
    'bg-amber-500',
    'bg-emerald-500',
    'bg-emerald-600',
  ]

  async function manejarEnvio(e) {
    e.preventDefault()
    if (enviando || segundosRestantes > 0) return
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
    if (modo === 'registro' && !/^(?=.*[A-Za-z])(?=.*\d).{8,72}$/.test(claveLimpia)) {
      setError('La contraseña debe tener mínimo 8 caracteres, con letras y números.')
      return
    }
    if (claveLimpia.length < 6) {
      setError('La contraseña debe tener mínimo 6 caracteres.')
      return
    }

    setEnviando(true)
    try {
      const respuesta = await autenticarUsuario(modo, {
        ...formulario,
        correo: correoLimpio,
        contrasena: claveLimpia,
      })
      if (respuesta?.usuario) {
        setIntentosFallidos(0)
        alCambiarUsuario(respuesta.usuario)
        setExito(`¡Bienvenido, ${respuesta.usuario.nombre}!`)
        setTimeout(() => navegar('/salas'), 850)
      }
    } catch (err) {
      const nuevosIntentos = intentosFallidos + 1
      setIntentosFallidos(nuevosIntentos)

      if (nuevosIntentos >= MAX_INTENTOS) {
        setSegundosRestantes(SEGUNDOS_BLOQUEO)
        setError(
          `Demasiados intentos fallidos. Espera ${SEGUNDOS_BLOQUEO} segundos.`
        )
      } else {
        setError(
          `${err.message || 'Credenciales inválidas.'} (Intento ${nuevosIntentos}/${MAX_INTENTOS})`
        )
      }
    } finally {
      setEnviando(false)
    }
  }

  function manejarSalir() {
    cerrarSesionUsuario()
    alCambiarUsuario(null)
    setFormulario({ nombre: '', correo: '', contrasena: '' })
  }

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
          'Eliminar espacios y supervisar reservas de toda la sede',
        ]
      : [
          'Explorar catálogo completo de salas en tiempo real',
          'Agendar bloques de trabajo sin cruces de horario',
          'Modificar o cancelar cómodamente tus reservas activas',
        ]

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="max-w-xl mx-auto pt-10"
      >
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xl">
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

            <div className="mt-6 bg-slate-50 border border-slate-200/90 rounded-2xl p-5 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Funciones disponibles en tu cuenta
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
        className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12"
      >
        {/* panel izquierdo artistico con logo orbitando infinitamente y tarjeta flotante */}
        <div className="lg:col-span-5 relative min-h-[340px] lg:min-h-[560px] p-8 flex flex-col justify-between text-white overflow-hidden">
          <img
            src={FOTO_RESPALDO}
            alt="CoworkSpace sede"
            className="absolute inset-0 w-full h-full object-cover scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950/92 via-emerald-950/88 to-teal-900/85" />

          {/* brillo ambiental respirando suavemente de fondo */}
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.25, 0.45, 0.25] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full bg-emerald-400/30 blur-3xl"
          />

          {/* etiqueta superior viva */}
          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-xs font-bold text-emerald-200 border border-white/15">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              CoworkSpace · Sede Abierta
            </span>
          </div>

          {/* centro protagonista: logo animado con dos anillos que giran infinitamente */}
          <div className="relative z-10 my-6 flex flex-col items-center text-center space-y-6">
            <div className="relative w-28 h-28 flex items-center justify-center">
              {/* anillo exterior punteado girando infinito hacia la derecha */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-dashed border-emerald-300/40"
              >
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/80" />
              </motion.div>

              {/* segundo anillo girando infinito en sentido contrario */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-3 rounded-full border border-emerald-400/30 border-t-amber-300"
              />

              {/* cubo central del logo respirando suave */}
              <motion.div
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-slate-950 flex items-center justify-center shadow-2xl shadow-emerald-500/40"
              >
                <Building2 className="w-8 h-8" />
              </motion.div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={modo}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-2 max-w-xs"
              >
                <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  {modo === 'login' ? (
                    <>
                      Donde las buenas ideas encuentran su{' '}
                      <span className="text-emerald-300">espacio.</span>
                    </>
                  ) : (
                    <>
                      Empieza a crear en lugares que{' '}
                      <span className="text-emerald-300">inspiran.</span>
                    </>
                  )}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                  {modo === 'login'
                    ? 'Reserva salas luminosas, cabinas silenciosas y espacios listos para tu equipo.'
                    : 'Únete en segundos y disfruta de todos nuestros pisos y salas equipadas.'}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* tarjeta inferior de cristal flotando suavemente sin parar */}
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="relative z-10 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3.5 flex items-center justify-around text-xs font-semibold text-emerald-100"
          >
            <span className="flex items-center gap-1.5">
              <Wifi className="w-4 h-4 text-emerald-300" />
              Wi-Fi 600 Mb
            </span>
            <span className="w-px h-4 bg-white/20" />
            <span className="flex items-center gap-1.5">
              <Coffee className="w-4 h-4 text-amber-300" />
              Zona Café
            </span>
            <span className="w-px h-4 bg-white/20" />
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-300" />8 Salas
            </span>
          </motion.div>
        </div>

        {/* panel derecho con encabezado limpio y formulario */}
        <div className="lg:col-span-7 p-7 sm:p-11 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full space-y-6">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                {modo === 'login' ? 'Hola de nuevo' : 'Crea tu cuenta'}
              </h1>
              <p className="text-sm text-slate-500">
                {modo === 'login'
                  ? 'Ingresa tus credenciales para continuar a CoworkSpace.'
                  : 'Completa tus datos básicos para empezar a reservar.'}
              </p>
            </div>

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
                  <span>
                    {segundosRestantes > 0
                      ? `Por seguridad espera ${segundosRestantes}s antes de intentar de nuevo.`
                      : error}
                  </span>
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
                        placeholder="Ej. Andres ....."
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
                      placeholder={modo === 'registro' ? 'Mínimo 8, con letras y números' : 'Tu contraseña'}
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
                        Nivel de contraseña: {textosFuerza[fuerza]}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={enviando || segundosRestantes > 0}
                  className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 disabled:cursor-not-allowed hover:-translate-y-0.5 active:scale-98 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-emerald-600/25 transition-all cursor-pointer mt-2"
                >
                  {segundosRestantes > 0
                    ? `Espera ${segundosRestantes}s...`
                    : enviando
                    ? 'Ingresando...'
                    : modo === 'login'
                    ? 'Ingresar a CoworkSpace'
                    : 'Crear mi cuenta'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.form>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Login