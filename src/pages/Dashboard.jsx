import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  DoorOpen,
  CalendarCheck,
  Users,
  ArrowRight,
  Clock,
  MapPin,
  Sparkles,
} from 'lucide-react'
import { obtenerSalas, obtenerReservas, FOTO_RESPALDO } from '../services/api'

function Dashboard() {
  const [salas, setSalas] = useState([])
  const [reservas, setReservas] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    async function cargarDatos() {
      const [listaSalas, listaReservas] = await Promise.all([
        obtenerSalas(),
        obtenerReservas(),
      ])
      setSalas(listaSalas)
      setReservas(listaReservas)
      setCargando(false)
    }
    cargarDatos()
  }, [])

  const salasActivas = salas.filter((s) => s.activa)
  const reservasActivas = reservas.filter((r) => r.estado === 'ACTIVA')
  const capacidadTotal = salasActivas.reduce((acc, s) => acc + Number(s.capacidad), 0)
  const porcentajeDisponible =
    salas.length > 0 ? Math.round((salasActivas.length / salas.length) * 100) : 0
  const circunferencia = 214

  function buscarNombreSala(salaId) {
    const sala = salas.find((s) => s.id === Number(salaId))
    return sala ? sala.nombre : `Sala #${salaId}`
  }

  return (
    <div className="max-w-6xl mx-auto pt-8 space-y-8">
      {/* hero con whileInView (once: false) para repetir animacion al volver a subir */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.45 }}
        className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            Disponibilidad en tiempo real
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
            Tu próximo gran proyecto empieza en la{' '}
            <span className="relative inline-block text-emerald-600">
              sala ideal
              <svg
                viewBox="0 0 220 16"
                className="absolute -bottom-2 left-0 w-full h-3.5"
                fill="none"
              >
                <motion.path
                  d="M4 12C60 3 155 3 216 11"
                  stroke="#10b981"
                  strokeWidth="4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: false }}
                  transition={{ duration: 0.85, delay: 0.2 }}
                />
              </svg>
            </span>
          </h1>

          <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-xl">
            Explora los espacios habilitados en la sede, comprueba su aforo al instante y agenda tu bloque de trabajo sin choques de horario.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/reservas"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 hover:-translate-y-0.5 active:scale-95 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-emerald-600/25 transition-all duration-200"
            >
              Reservar espacio ahora
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/salas"
              className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold px-6 py-3.5 rounded-xl transition-colors duration-200"
            >
              Explorar catálogo ({salas.length})
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="relative h-52 rounded-2xl overflow-hidden shadow-md group bg-slate-100">
            <img
              src={salasActivas[0]?.imagen || FOTO_RESPALDO}
              alt="Espacio destacado"
              onError={(e) => {
                e.currentTarget.src = FOTO_RESPALDO
              }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 text-white text-xs font-bold bg-slate-900/75 backdrop-blur-xs px-3 py-1 rounded-lg">
              {salasActivas[0]?.nombre || 'Sede Principal'}
            </span>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 flex items-center gap-4">
            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 80 80" className="w-20 h-20 -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="#d1fae5"
                  strokeWidth="7"
                />
                <motion.circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circunferencia}
                  initial={{ strokeDashoffset: circunferencia }}
                  whileInView={{
                    strokeDashoffset:
                      circunferencia - (circunferencia * porcentajeDisponible) / 100,
                  }}
                  viewport={{ once: false }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                />
              </svg>
              <span className="absolute text-base font-extrabold text-emerald-900">
                {cargando ? '0%' : `${porcentajeDisponible}%`}
              </span>
            </div>

            <div>
              <p className="text-sm font-extrabold text-slate-900">
                Salas disponibles hoy
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                {cargando
                  ? 'Calculando espacios...'
                  : `${salasActivas.length} de ${salas.length} salas listas para usar`}
              </p>
              <span className="inline-block mt-2 text-[11px] font-bold text-emerald-700 bg-white border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {capacidadTotal} puestos habilitados
              </span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 3 indicadores con animacion que se recarga al hacer scroll */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs hover:-translate-y-1 hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">Salas activas</span>
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
              <DoorOpen className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-3">
            {cargando ? '...' : salasActivas.length}
          </p>
          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${porcentajeDisponible}%` }}
              viewport={{ once: false }}
              transition={{ duration: 0.9 }}
              className="h-full bg-emerald-500 rounded-full"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs hover:-translate-y-1 hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">Reservas activas</span>
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-3">
            {cargando ? '...' : reservasActivas.length}
          </p>
          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: reservasActivas.length > 0 ? '65%' : '10%' }}
              viewport={{ once: false }}
              transition={{ duration: 0.9 }}
              className="h-full bg-amber-500 rounded-full"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.35, delay: 0.25 }}
          className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs hover:-translate-y-1 hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500">Capacidad total</span>
            <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-3">
            {cargando ? '...' : `${capacidadTotal} puestos`}
          </p>
          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: '80%' }}
              viewport={{ once: false }}
              transition={{ duration: 0.9 }}
              className="h-full bg-sky-500 rounded-full"
            />
          </div>
        </motion.div>
      </section>

      {/* paneles inferiores con whileInView */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.15 }}
        transition={{ duration: 0.45 }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Salas destacadas</h2>
            <Link to="/salas" className="text-sm font-bold text-emerald-600 hover:underline">
              Ver las {salas.length} salas →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {salasActivas.slice(0, 4).map((sala) => (
              <Link
                key={sala.id}
                to="/salas"
                className="group border border-slate-200 rounded-2xl overflow-hidden hover:border-emerald-400 hover:shadow-md transition-all duration-200"
              >
                <div className="h-36 overflow-hidden bg-slate-100">
                  <img
                    src={sala.imagen || FOTO_RESPALDO}
                    alt={sala.nombre}
                    onError={(e) => {
                      e.currentTarget.src = FOTO_RESPALDO
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-slate-900 text-sm truncate">{sala.nombre}</p>
                    <span className="text-xs font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md shrink-0">
                      {sala.capacidad} pax
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    {sala.ubicacion}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">Próximas reservas</h2>
            <Link to="/reservas" className="text-sm font-bold text-emerald-600 hover:underline">
              Ver todas →
            </Link>
          </div>

          {reservasActivas.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No hay reservas activas.</p>
          ) : (
            <div className="space-y-3">
              {reservasActivas.slice(0, 4).map((reserva) => (
                <div
                  key={reserva.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-slate-900 text-sm">
                      {buscarNombreSala(reserva.sala_id)}
                    </p>
                    <span className="text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                      {reserva.estado}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{reserva.motivo}</p>
                  <p className="text-xs font-semibold text-amber-700 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {reserva.fecha} · {reserva.hora_inicio} a {reserva.hora_fin}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.section>
    </div>
  )
}

export default Dashboard