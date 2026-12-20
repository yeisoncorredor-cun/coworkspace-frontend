import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CalendarCheck,
  Clock,
  MapPin,
  Users,
  User,
  Search,
  ShieldCheck,
  RotateCcw,
  Plus,
  Pencil,
  XCircle,
  CheckCircle2,
  AlertCircle,
  Lock,
  Sparkles,
  X,
} from 'lucide-react'
import {
  obtenerSalas,
  obtenerReservas,
  crearReserva,
  actualizarReserva,
  cambiarEstadoReserva,
  FOTO_RESPALDO,
} from '../services/api'

function Reservas({ usuario }) {
  const esAdmin = usuario?.rol === 'ADMIN'

  // fecha actual local YYYY-MM-DD para impedir reservas en dias pasados
  const ahora = new Date()
  const hoyLocal = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(ahora.getDate()).padStart(2, '0')}`

  const [salas, setSalas] = useState([])
  const [reservas, setReservas] = useState([])
  const [cargando, setCargando] = useState(true)

  const [filtroEstado, setFiltroEstado] = useState('TODAS')
  const [busquedaAdmin, setBusquedaAdmin] = useState('')
  // en modo admin el formulario esta plegado por defecto para priorizar el panel de supervision
  const [mostrarFormAdmin, setMostrarFormAdmin] = useState(false)

  const [idEditando, setIdEditando] = useState(null)
  const [formulario, setFormulario] = useState({
    sala_id: '',
    fecha: hoyLocal,
    hora_inicio: '09:00',
    hora_fin: '11:00',
    motivo: '',
  })

  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  useEffect(() => {
    async function cargarTodo() {
      const [listaSalas, listaReservas] = await Promise.all([
        obtenerSalas(),
        obtenerReservas(),
      ])
      setSalas(listaSalas)
      setReservas(listaReservas)

      const primeraActiva = listaSalas.find((s) => s.activa)
      if (primeraActiva) {
        setFormulario((prev) => ({ ...prev, sala_id: String(primeraActiva.id) }))
      }
      setCargando(false)
    }
    cargarTodo()
  }, [])

  const salasActivas = salas.filter((s) => s.activa)
  const salaSeleccionada = salas.find((s) => s.id === Number(formulario.sala_id))

  function buscarSala(salaId) {
    return salas.find((s) => s.id === Number(salaId))
  }

  // obtiene el nombre y correo del dueño de la reserva para mostrarlo al ADMIN
  function obtenerAutorReserva(reserva) {
    if (reserva.usuario_nombre) {
      return { nombre: reserva.usuario_nombre, correo: reserva.usuario_correo || '' }
    }
    try {
      const cuentas = JSON.parse(
        localStorage.getItem('cowork_cuentas_locales') || '[]'
      )
      const encontrada = cuentas.find((c) => Number(c.id) === Number(reserva.usuario_id))
      if (encontrada) return { nombre: encontrada.nombre, correo: encontrada.correo }
    } catch {
      // si falla lectura local usamos respaldo por id
    }
    if (Number(reserva.usuario_id) === 2) {
      return { nombre: 'Laura Gómez', correo: 'usuario@coworkspace.com' }
    }
    if (Number(reserva.usuario_id) === 1) {
      return { nombre: 'Administrador General', correo: 'admin@coworkspace.com' }
    }
    return { nombre: `Usuario #${reserva.usuario_id}`, correo: '' }
  }

  // el ADMIN supervisa todas las reservas; el USUARIO normal solo ve las suyas propias
  const reservasVisiblesPorRol = esAdmin
    ? reservas
    : reservas.filter((r) => Number(r.usuario_id) === Number(usuario?.id))

  const reservasActivasRol = reservasVisiblesPorRol.filter(
    (r) => r.estado === 'ACTIVA'
  ).length
  const reservasCanceladasRol = reservasVisiblesPorRol.filter(
    (r) => r.estado === 'CANCELADA'
  ).length

  function calcularDuracionTexto(inicio, fin) {
    if (!inicio || !fin) return null
    const [h1, m1] = inicio.split(':').map(Number)
    const [h2, m2] = fin.split(':').map(Number)
    const minutos = h2 * 60 + m2 - (h1 * 60 + m1)
    if (minutos <= 0) return { valido: false, texto: 'Hora fin debe ser mayor a inicio' }
    const horas = Math.floor(minutos / 60)
    const resto = minutos % 60
    return {
      valido: true,
      texto: `Duración del turno: ${horas > 0 ? `${horas}h ` : ''}${
        resto > 0 ? `${resto}m` : ''
      }`.trim(),
    }
  }

  const infoDuracion = calcularDuracionTexto(
    formulario.hora_inicio,
    formulario.hora_fin
  )

  function cargarParaEditar(reserva) {
    setError('')
    setExito('')
    setIdEditando(reserva.id)
    setFormulario({
      sala_id: String(reserva.sala_id),
      fecha: reserva.fecha,
      hora_inicio: reserva.hora_inicio,
      hora_fin: reserva.hora_fin,
      motivo: reserva.motivo || '',
    })
    if (esAdmin) setMostrarFormAdmin(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelarModoEdicion() {
    setIdEditando(null)
    setError('')
    setFormulario({
      sala_id: salasActivas[0] ? String(salasActivas[0].id) : '',
      fecha: hoyLocal,
      hora_inicio: '09:00',
      hora_fin: '11:00',
      motivo: '',
    })
    if (esAdmin) setMostrarFormAdmin(false)
  }

  async function manejarGuardarReserva(e) {
    e.preventDefault()
    if (!usuario) return
    setError('')
    setExito('')

    if (!formulario.sala_id) {
      setError('Selecciona una sala disponible.')
      return
    }
    if (!formulario.fecha || formulario.fecha < hoyLocal) {
      setError('Selecciona una fecha válida (no se permiten fechas pasadas).')
      return
    }
    if (!formulario.hora_inicio || !formulario.hora_fin) {
      setError('Completa la hora de inicio y de finalización.')
      return
    }
    if (formulario.hora_fin <= formulario.hora_inicio) {
      setError('La hora de finalización debe ser posterior a la hora de inicio.')
      return
    }
    if (formulario.hora_inicio < '07:00' || formulario.hora_fin > '21:00') {
      setError('El horario habilitado de la sede es de 07:00 a 21:00.')
      return
    }

    const motivoLimpio = formulario.motivo.trim()
    if (motivoLimpio.length < 5 || motivoLimpio.length > 200) {
      setError('Describe el motivo de la reserva (entre 5 y 200 caracteres).')
      return
    }

    // verifica choques contra TODAS las reservas activas de la sede (de cualquier usuario)
    const hayCruce = reservas.some((r) => {
      if (r.estado !== 'ACTIVA') return false
      if (idEditando !== null && r.id === idEditando) return false
      if (Number(r.sala_id) !== Number(formulario.sala_id)) return false
      if (r.fecha !== formulario.fecha) return false
      return (
        formulario.hora_inicio < r.hora_fin && formulario.hora_fin > r.hora_inicio
      )
    })

    if (hayCruce) {
      setError(
        'Esa sala ya está ocupada por otro turno activo en ese bloque horario.'
      )
      return
    }

    if (idEditando !== null) {
      const editada = await actualizarReserva(idEditando, formulario)
      setReservas(reservas.map((r) => (r.id === idEditando ? editada : r)))
      setExito('Los cambios de la reserva fueron guardados.')
      cancelarModoEdicion()
    } else {
      const nueva = await crearReserva({
        ...formulario,
        usuario_id: usuario.id,
      })
      setReservas([nueva, ...reservas])
      setFormulario((prev) => ({ ...prev, motivo: '' }))
      if (esAdmin) setMostrarFormAdmin(false)
      setExito('Reserva registrada con éxito en la agenda.')
    }

    setTimeout(() => setExito(''), 4000)
  }

  async function manejarCambiarEstado(reserva, nuevoEstado) {
    if (!usuario) return
    // solo el ADMIN puede reactivar una reserva cancelada
    if (nuevoEstado === 'ACTIVA' && !esAdmin) return

    if (nuevoEstado === 'CANCELADA') {
      const confirmar = window.confirm('¿Seguro que deseas cancelar este turno?')
      if (!confirmar) return
    }

    const actualizada = await cambiarEstadoReserva(reserva.id, nuevoEstado)
    setReservas(reservas.map((r) => (r.id === reserva.id ? actualizada : r)))
    setExito(
      nuevoEstado === 'ACTIVA'
        ? 'Turno reactivado por administración.'
        : 'Turno actualizado a estado CANCELADA.'
    )
    setTimeout(() => setExito(''), 4000)
  }

  // filtramos por pestaña de estado y (si es ADMIN) por buscador de cliente/sala/motivo
  const reservasFiltradas = reservasVisiblesPorRol.filter((r) => {
    const pasaEstado =
      filtroEstado === 'TODAS' ||
      (filtroEstado === 'ACTIVAS' && r.estado === 'ACTIVA') ||
      (filtroEstado === 'CANCELADAS' && r.estado === 'CANCELADA')

    if (!pasaEstado) return false
    if (!esAdmin || !busquedaAdmin.trim()) return true

    const texto = busquedaAdmin.toLowerCase()
    const sala = buscarSala(r.sala_id)
    const autor = obtenerAutorReserva(r)
    return (
      (sala?.nombre || '').toLowerCase().includes(texto) ||
      autor.nombre.toLowerCase().includes(texto) ||
      autor.correo.toLowerCase().includes(texto) ||
      (r.motivo || '').toLowerCase().includes(texto)
    )
  })

  // vista cuando no ha iniciado sesion
  if (!usuario) {
    return (
      <div className="max-w-xl mx-auto pt-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 text-center space-y-5 shadow-sm"
        >
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-slate-900">
              Inicia sesión para gestionar reservas
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Ingresa con tu cuenta de miembro para agendar tus turnos personales, o con cuenta administrativa para supervisar toda la sede.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold px-7 py-3.5 rounded-xl shadow-lg shadow-emerald-600/20 transition-all"
          >
            Ir a Iniciar sesión
          </Link>
        </motion.div>
      </div>
    )
  }

  // bloque reutilizable del formulario (visible fijo para USUARIO, o desplegable para ADMIN)
  const bloqueFormulario = (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Plus className="w-5 h-5 text-emerald-600" />
          {idEditando !== null
            ? 'Editar horario de reserva'
            : esAdmin
            ? 'Agendar bloqueo / turno institucional'
            : 'Agendar mi nuevo turno'}
        </h2>
        {(idEditando !== null || esAdmin) && (
          <button
            type="button"
            onClick={cancelarModoEdicion}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
            Cerrar
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {salaSeleccionada && (
          <motion.div
            key={salaSeleccionada.id}
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="relative h-36 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100"
          >
            <img
              src={salaSeleccionada.imagen || FOTO_RESPALDO}
              alt={salaSeleccionada.nombre}
              onError={(e) => {
                e.currentTarget.src = FOTO_RESPALDO
              }}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/25 to-transparent" />
            <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between text-white">
              <div>
                <p className="font-extrabold text-sm leading-tight">
                  {salaSeleccionada.nombre}
                </p>
                <p className="text-[11px] text-slate-200 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-emerald-400" />
                  {salaSeleccionada.ubicacion}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 bg-white/95 text-slate-900 text-[11px] font-extrabold px-2.5 py-1 rounded-lg">
                <Users className="w-3 h-3 text-emerald-600" />
                {salaSeleccionada.capacidad} pax
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={manejarGuardarReserva} noValidate className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Espacio a reservar *
          </label>
          <select
            value={formulario.sala_id}
            onChange={(e) =>
              setFormulario({ ...formulario, sala_id: e.target.value })
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-emerald-500"
          >
            {salasActivas.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre} — {s.ubicacion}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-1">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Fecha *
            </label>
            <input
              type="date"
              min={hoyLocal}
              value={formulario.fecha}
              onChange={(e) =>
                setFormulario({ ...formulario, fecha: e.target.value })
              }
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Hora inicio *
            </label>
            <input
              type="time"
              value={formulario.hora_inicio}
              onChange={(e) =>
                setFormulario({ ...formulario, hora_inicio: e.target.value })
              }
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Hora fin *
            </label>
            <input
              type="time"
              value={formulario.hora_fin}
              onChange={(e) =>
                setFormulario({ ...formulario, hora_fin: e.target.value })
              }
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {infoDuracion && (
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold ${
              infoDuracion.valido
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-700'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {infoDuracion.texto}
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-slate-700">
              Motivo de la sesión *
            </label>
            <span className="text-[11px] font-semibold text-slate-400">
              {formulario.motivo.length}/200
            </span>
          </div>
          <textarea
            rows="2"
            maxLength={200}
            value={formulario.motivo}
            onChange={(e) =>
              setFormulario({ ...formulario, motivo: e.target.value })
            }
            placeholder="Ej. Reunión de proyecto o mantenimiento programado"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500 resize-none"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
        >
          {idEditando !== null ? 'Guardar cambios' : 'Confirmar reserva'}
        </button>
      </form>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto pt-8 space-y-7">
      {/* encabezado que cambia completamente segun si eres ADMIN o USUARIO */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.4 }}
        className={`border rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 ${
          esAdmin
            ? 'bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 border-emerald-800/50 text-white'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="space-y-2">
          {esAdmin ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-300 text-xs font-extrabold">
              <ShieldCheck className="w-3.5 h-3.5" />
              PANEL DE SUPERVISIÓN · ROL ADMIN
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Mis Turnos Personales · {usuario.nombre}
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {esAdmin ? (
              <>
                Control general de{' '}
                <span className="text-emerald-400">reservas en sede</span>
              </>
            ) : (
              <>
                Programa tus{' '}
                <span className="text-emerald-600">reservas y turnos</span>
              </>
            )}
          </h1>

          <p
            className={`text-sm sm:text-base max-w-xl ${
              esAdmin ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {esAdmin
              ? 'Supervisa los turnos agendados por todos los miembros, audita quién ocupa cada sala, cancela o reactiva reservas.'
              : 'Aparta tu sala favorita sin cruces de horario y consulta únicamente tus reservas personales.'}
          </p>
        </div>

        {esAdmin ? (
          <button
            onClick={() => {
              setIdEditando(null)
              setError('')
              setMostrarFormAdmin(!mostrarFormAdmin)
            }}
            className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-5 py-3.5 rounded-xl shadow-lg transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-5 h-5" />
            {mostrarFormAdmin ? 'Ocultar formulario' : 'Bloquear / Agendar sala'}
          </button>
        ) : (
          <div className="flex items-center gap-3 bg-emerald-50/70 border border-emerald-200 px-5 py-3.5 rounded-2xl shrink-0">
            <div className="p-2.5 rounded-xl bg-emerald-600 text-white">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-slate-900 leading-none">
                {cargando ? '..' : reservasActivasRol}
              </p>
              <p className="text-xs font-semibold text-emerald-800 mt-1">
                Mis turnos activos
              </p>
            </div>
          </div>
        )}
      </motion.section>

      {/* alerta global de confirmacion */}
      <AnimatePresence>
        {exito && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-2xl text-sm font-semibold flex items-center gap-2.5 shadow-xs"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            {exito}
          </motion.div>
        )}
      </AnimatePresence>

      {/* exclusivo de ADMIN: 3 tarjetas metricas de auditoria general */}
      {esAdmin && (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">
                Total en sistema
              </p>
              <p className="text-3xl font-extrabold text-slate-900 mt-1">
                {reservas.length}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-100 text-slate-700">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-bold text-emerald-700 uppercase">
                Turnos activos
              </p>
              <p className="text-3xl font-extrabold text-slate-900 mt-1">
                {reservasActivasRol}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase">
                Cancelados
              </p>
              <p className="text-3xl font-extrabold text-slate-900 mt-1">
                {reservasCanceladasRol}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-red-50 text-red-600">
              <XCircle className="w-5 h-5" />
            </div>
          </motion.div>
        </section>
      )}

      {/* formulario desplegable cuando el ADMIN presiona Bloquear/Agendar o Editar */}
      <AnimatePresence>
        {esAdmin && mostrarFormAdmin && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {bloqueFormulario}
          </motion.div>
        )}
      </AnimatePresence>

      {/* distribucion: 1 columna ancha de auditoria para ADMIN, o 2 columnas para USUARIO */}
      <div
        className={
          esAdmin
            ? 'space-y-5'
            : 'grid grid-cols-1 lg:grid-cols-12 gap-7 items-start'
        }
      >
        {!esAdmin && <div className="lg:col-span-5">{bloqueFormulario}</div>}

        <section className={esAdmin ? 'space-y-4' : 'lg:col-span-7 space-y-4'}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {esAdmin ? (
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={busquedaAdmin}
                  onChange={(e) => setBusquedaAdmin(e.target.value)}
                  placeholder="Filtrar por cliente, correo, sala o motivo..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            ) : (
              <h2 className="text-lg font-extrabold text-slate-900">
                Mis reservas ({reservasFiltradas.length})
              </h2>
            )}

            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 w-fit">
              {[
                { id: 'TODAS', texto: 'Todas' },
                { id: 'ACTIVAS', texto: 'Activas' },
                { id: 'CANCELADAS', texto: 'Canceladas' },
              ].map((tab) => {
                const activo = filtroEstado === tab.id
                return (
                  <button
                    key={tab.id}
                    onClick={() => setFiltroEstado(tab.id)}
                    className={`relative px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      activo ? 'text-white' : 'text-slate-600 hover:text-emerald-700'
                    }`}
                  >
                    {activo && (
                      <motion.span
                        layoutId="filtro-reservas-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 bg-emerald-600 rounded-lg"
                      />
                    )}
                    <span className="relative z-10">{tab.texto}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {cargando ? (
            <p className="text-center text-slate-500 py-12">Cargando agenda...</p>
          ) : reservasFiltradas.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-2">
              <p className="font-bold text-slate-800">
                {esAdmin
                  ? 'No se encontraron reservas con ese criterio'
                  : 'Aún no tienes reservas en esta pestaña'}
              </p>
              <p className="text-xs text-slate-500">
                {esAdmin
                  ? 'Prueba limpiando el buscador o cambiando el filtro de estado.'
                  : 'Completa el formulario de la izquierda para apartar tu primer espacio.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {reservasFiltradas.map((reserva, idx) => {
                const sala = buscarSala(reserva.sala_id)
                const esActiva = reserva.estado === 'ACTIVA'
                const autor = obtenerAutorReserva(reserva)

                return (
                  <motion.article
                    key={reserva.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.15 }}
                    transition={{ duration: 0.32, delay: (idx % 4) * 0.05 }}
                    className={`bg-white border rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                      esActiva
                        ? 'border-slate-200 hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-300'
                        : 'border-slate-200/80 bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <img
                        src={sala?.imagen || FOTO_RESPALDO}
                        alt={sala?.nombre || 'Sala'}
                        onError={(e) => {
                          e.currentTarget.src = FOTO_RESPALDO
                        }}
                        className="w-18 h-18 rounded-2xl object-cover shrink-0 bg-slate-100"
                      />

                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-extrabold text-slate-900 text-base">
                            {sala ? sala.nombre : `Sala #${reserva.sala_id}`}
                          </h3>
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                              esActiva
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {esActiva && (
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                            )}
                            {reserva.estado}
                          </span>
                        </div>

                        {/* etiqueta exclusiva de ADMIN mostrando que cliente hizo esa reserva */}
                        {esAdmin && (
                          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                            <User className="w-3.5 h-3.5 text-emerald-700" />
                            Reservado por: {autor.nombre}
                            {autor.correo && (
                              <span className="text-slate-400 font-medium">
                                ({autor.correo})
                              </span>
                            )}
                          </p>
                        )}

                        <p className="text-xs sm:text-sm text-slate-600">
                          {reserva.motivo || 'Sesión colaborativa'}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs font-bold text-amber-700">
                          <span className="inline-flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-lg">
                            <Clock className="w-3.5 h-3.5" />
                            {reserva.fecha} · {reserva.hora_inicio} - {reserva.hora_fin}
                          </span>
                          {sala && (
                            <span className="text-slate-400 font-semibold flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                              {sala.ubicacion}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col gap-2 shrink-0">
                      {esActiva ? (
                        <>
                          <button
                            onClick={() => cargarParaEditar(reserva)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Editar
                          </button>
                          <button
                            onClick={() =>
                              manejarCambiarEstado(reserva, 'CANCELADA')
                            }
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-colors cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Cancelar
                          </button>
                        </>
                      ) : (
                        esAdmin && (
                          <button
                            onClick={() => manejarCambiarEstado(reserva, 'ACTIVA')}
                            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Reactivar turno
                          </button>
                        )
                      )}
                    </div>
                  </motion.article>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Reservas