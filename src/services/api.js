const RAW_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

// en produccion exigimos que la comunicacion con el backend viaje por https
const API_URL =
  import.meta.env.PROD && RAW_API_URL.startsWith('http://') && !RAW_API_URL.includes('localhost')
    ? RAW_API_URL.replace('http://', 'https://')
    : RAW_API_URL

export const GALERIA_FOTOS_SALAS = [
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1577412647305-991150c7d163?auto=format&fit=crop&w=900&q=80',
]

export const FOTO_RESPALDO = GALERIA_FOTOS_SALAS[0]

// limpia etiquetas < > para prevenir ataques XSS en textos
export function sanitizarTexto(texto) {
  if (typeof texto !== 'string') return ''
  return texto.replace(/[<>]/g, '').trim()
}

// solo acepta urls https seguras o imagenes rasterizadas validas (jpg, png, webp)
export function validarUrlImagen(url) {
  if (!url || typeof url !== 'string') return FOTO_RESPALDO
  const limpia = url.trim()
  if (
    limpia.startsWith('https://') ||
    limpia.startsWith('data:image/jpeg;') ||
    limpia.startsWith('data:image/png;') ||
    limpia.startsWith('data:image/webp;')
  ) {
    return limpia
  }
  return FOTO_RESPALDO
}

// genera un hash SHA-256 con salt para nunca guardar contraseñas en texto plano en el navegador
async function cifrarClaveLocal(clave) {
  const textoConSalt = `cowork_salt_v1:${clave}`
  const bytes = new TextEncoder().encode(textoConSalt)
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

const SALAS_INICIALES = [
  {
    id: 1,
    nombre: 'Sala Innovación Alpha',
    ubicacion: 'Piso 2 - Ala Norte',
    capacidad: 8,
    descripcion: 'Pantalla interactiva 4K, tablero de vidrio templado y red Wi-Fi dedicada.',
    activa: true,
    imagen: GALERIA_FOTOS_SALAS[0],
  },
  {
    id: 2,
    nombre: 'Cabina Focus Individual',
    ubicacion: 'Piso 1 - Zona Silencio',
    capacidad: 2,
    descripcion: 'Cabina acústica cerrada ideal para videollamadas importantes o concentración.',
    activa: true,
    imagen: GALERIA_FOTOS_SALAS[1],
  },
  {
    id: 3,
    nombre: 'Auditorio Creativo Nexus',
    ubicacion: 'Piso 3 - Terraza Central',
    capacidad: 24,
    descripcion: 'Espacio amplio para talleres y sustentaciones con proyector láser y sonido.',
    activa: true,
    imagen: GALERIA_FOTOS_SALAS[2],
  },
  {
    id: 4,
    nombre: 'Sala Ejecutiva Norte',
    ubicacion: 'Piso 4 - Torre B',
    capacidad: 12,
    descripcion: 'Mesa de juntas corporativa con tomas individuales y climatización propia.',
    activa: false,
    imagen: GALERIA_FOTOS_SALAS[3],
  },
  {
    id: 5,
    nombre: 'Estudio Luminoso Botánico',
    ubicacion: 'Piso 2 - Jardín Interior',
    capacidad: 6,
    descripcion: 'Iluminación natural todo el día, plantas naturales y monitores externos USB-C.',
    activa: true,
    imagen: GALERIA_FOTOS_SALAS[4],
  },
  {
    id: 6,
    nombre: 'Hub Colaborativo Sprint',
    ubicacion: 'Piso 1 - Ala Este',
    capacidad: 10,
    descripcion: 'Mesas modulares pensadas para equipos ágiles, sesiones de diseño y lluvia de ideas.',
    activa: true,
    imagen: GALERIA_FOTOS_SALAS[5],
  },
  {
    id: 7,
    nombre: 'Laboratorio Tech & Dev',
    ubicacion: 'Piso 3 - Zona Norte',
    capacidad: 14,
    descripcion: 'Puntos de red cableada gigabit, doble pantalla de apoyo y sillas ergonómicas.',
    activa: true,
    imagen: GALERIA_FOTOS_SALAS[6],
  },
  {
    id: 8,
    nombre: 'Sala Podcast & Media',
    ubicacion: 'Piso 4 - Zona Estudio',
    capacidad: 4,
    descripcion: 'Aislamiento acústico completo para grabaciones, demos de producto y entrevistas.',
    activa: false,
    imagen: GALERIA_FOTOS_SALAS[7],
  },
]

const RESERVAS_INICIALES = [
  {
    id: 1,
    usuario_id: 2,
    sala_id: 1,
    fecha: '2026-12-20',
    hora_inicio: '09:00',
    hora_fin: '11:00',
    estado: 'ACTIVA',
    motivo: 'Revisión de avances del proyecto web',
  },
  {
    id: 2,
    usuario_id: 2,
    sala_id: 5,
    fecha: '2026-12-21',
    hora_inicio: '14:00',
    hora_fin: '16:00',
    estado: 'ACTIVA',
    motivo: 'Pruebas de endpoints con el equipo',
  },
]

// cuentas base guardadas UNICAMENTE con su contrasena_hash SHA-256 (cero claves en texto plano)
const CUENTAS_BASE_CIFRADAS = [
  {
    id: 1,
    nombre: 'Administrador General',
    correo: 'admin@coworkspace.com',
    contrasena_hash: '213fef77d69eac1e280e192d2db9bdd35caf82b1586a7e2630c378b4dc07d8b5',
    rol: 'ADMIN',
  },
  {
    id: 2,
    nombre: 'Laura Gómez',
    correo: 'usuario@coworkspace.com',
    contrasena_hash: 'c61ba448132a8e82a5b81fd673676de6f423b3bc9488e93e7f053209e258f4cf',
    rol: 'USUARIO',
  },
]

function leerMapaFotos() {
  try {
    return JSON.parse(localStorage.getItem('cowork_fotos_salas') || '{}')
  } catch {
    return {}
  }
}

function guardarFotoDeSala(id, urlImagen) {
  const mapa = leerMapaFotos()
  mapa[id] = validarUrlImagen(urlImagen)
  localStorage.setItem('cowork_fotos_salas', JSON.stringify(mapa))
}

function obtenerCuentasCifradas() {
  // eliminamos cualquier version anterior que hubiera quedado sin cifrar
  localStorage.removeItem('cowork_cuentas_locales')
  try {
    const guardadas = localStorage.getItem('cowork_cuentas_hash_v1')
    if (guardadas) return JSON.parse(guardadas)
    localStorage.setItem(
      'cowork_cuentas_hash_v1',
      JSON.stringify(CUENTAS_BASE_CIFRADAS)
    )
    return CUENTAS_BASE_CIFRADAS
  } catch {
    return CUENTAS_BASE_CIFRADAS
  }
}

async function peticionApi(ruta, opciones = {}) {
  const controlador = new AbortController()
  const tiempoMaximo = setTimeout(() => controlador.abort(), 5000)

  const token = localStorage.getItem('cowork_token')
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }

  try {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers,
      signal: controlador.signal,
    })
    const datos = await respuesta.json().catch(() => null)
    if (!respuesta.ok) {
      throw new Error(datos?.mensaje || datos?.message || `Error ${respuesta.status}`)
    }
    return datos
  } finally {
    clearTimeout(tiempoMaximo)
  }
}

// --- funciones para Salas ---

export async function obtenerSalas() {
  const fotosGuardadas = leerMapaFotos()
  try {
    const desdeApi = await peticionApi('/salas')
    return desdeApi.map((s, i) => ({
      ...s,
      imagen:
        fotosGuardadas[s.id] ||
        s.imagen ||
        GALERIA_FOTOS_SALAS[i % GALERIA_FOTOS_SALAS.length],
    }))
  } catch {
    const guardadas = localStorage.getItem('cowork_salas_v2')
    if (guardadas) return JSON.parse(guardadas)
    localStorage.setItem('cowork_salas_v2', JSON.stringify(SALAS_INICIALES))
    return SALAS_INICIALES
  }
}

export async function crearSala(nuevaSala) {
  const datosMer = {
    nombre: sanitizarTexto(nuevaSala.nombre),
    ubicacion: sanitizarTexto(nuevaSala.ubicacion),
    capacidad: Number(nuevaSala.capacidad),
    descripcion: sanitizarTexto(nuevaSala.descripcion),
    activa: Boolean(nuevaSala.activa),
  }
  const imagenSegura = validarUrlImagen(nuevaSala.imagen)

  try {
    const creadaApi = await peticionApi('/salas', {
      method: 'POST',
      body: JSON.stringify(datosMer),
    })
    guardarFotoDeSala(creadaApi.id, imagenSegura)
    return { ...creadaApi, imagen: imagenSegura }
  } catch {
    const actuales = await obtenerSalas()
    const creadaLocal = { ...datosMer, id: Date.now(), imagen: imagenSegura }
    localStorage.setItem('cowork_salas_v2', JSON.stringify([creadaLocal, ...actuales]))
    return creadaLocal
  }
}

export async function actualizarSala(id, datosSala) {
  const datosMer = {
    nombre: sanitizarTexto(datosSala.nombre),
    ubicacion: sanitizarTexto(datosSala.ubicacion),
    capacidad: Number(datosSala.capacidad),
    descripcion: sanitizarTexto(datosSala.descripcion),
    activa: Boolean(datosSala.activa),
  }
  const imagenSegura = validarUrlImagen(datosSala.imagen)

  try {
    const editadaApi = await peticionApi(`/salas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datosMer),
    })
    guardarFotoDeSala(id, imagenSegura)
    return { ...editadaApi, id: Number(id), imagen: imagenSegura }
  } catch {
    const actuales = await obtenerSalas()
    const editadaLocal = { ...datosMer, id: Number(id), imagen: imagenSegura }
    const nuevaLista = actuales.map((s) => (s.id === Number(id) ? editadaLocal : s))
    localStorage.setItem('cowork_salas_v2', JSON.stringify(nuevaLista))
    return editadaLocal
  }
}

export async function eliminarSala(id) {
  try {
    await peticionApi(`/salas/${id}`, { method: 'DELETE' })
    return true
  } catch {
    const actuales = await obtenerSalas()
    const restantes = actuales.filter((s) => s.id !== Number(id))
    localStorage.setItem('cowork_salas_v2', JSON.stringify(restantes))
    return true
  }
}

// --- funciones para Reservas ---

export async function obtenerReservas() {
  try {
    return await peticionApi('/reservas')
  } catch {
    const guardadas = localStorage.getItem('cowork_reservas')
    if (guardadas) return JSON.parse(guardadas)
    localStorage.setItem('cowork_reservas', JSON.stringify(RESERVAS_INICIALES))
    return RESERVAS_INICIALES
  }
}

export async function crearReserva(nuevaReserva) {
  const usuarioActual = obtenerUsuarioActual()
  const datosLimpios = {
    usuario_id: Number(nuevaReserva.usuario_id || usuarioActual?.id || 2),
    sala_id: Number(nuevaReserva.sala_id),
    fecha: nuevaReserva.fecha,
    hora_inicio: nuevaReserva.hora_inicio,
    hora_fin: nuevaReserva.hora_fin,
    estado: 'ACTIVA',
    motivo: sanitizarTexto(nuevaReserva.motivo),
  }

  try {
    return await peticionApi('/reservas', {
      method: 'POST',
      body: JSON.stringify(datosLimpios),
    })
  } catch {
    const actuales = await obtenerReservas()
    const creada = {
      ...datosLimpios,
      id: Date.now(),
      usuario_nombre: usuarioActual?.nombre,
      usuario_correo: usuarioActual?.correo,
    }
    localStorage.setItem('cowork_reservas', JSON.stringify([creada, ...actuales]))
    return creada
  }
}

export async function actualizarReserva(id, datosReserva) {
  const datosLimpios = {
    sala_id: Number(datosReserva.sala_id),
    fecha: datosReserva.fecha,
    hora_inicio: datosReserva.hora_inicio,
    hora_fin: datosReserva.hora_fin,
    motivo: sanitizarTexto(datosReserva.motivo),
  }

  try {
    return await peticionApi(`/reservas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datosLimpios),
    })
  } catch {
    const actuales = await obtenerReservas()
    const actualizadas = actuales.map((r) =>
      r.id === Number(id) ? { ...r, ...datosLimpios } : r
    )
    localStorage.setItem('cowork_reservas', JSON.stringify(actualizadas))
    return actualizadas.find((r) => r.id === Number(id))
  }
}

export async function cambiarEstadoReserva(id, nuevoEstado) {
  try {
    return await peticionApi(`/reservas/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ estado: nuevoEstado }),
    })
  } catch {
    const actuales = await obtenerReservas()
    const actualizadas = actuales.map((r) =>
      r.id === Number(id) ? { ...r, estado: nuevoEstado } : r
    )
    localStorage.setItem('cowork_reservas', JSON.stringify(actualizadas))
    return actualizadas.find((r) => r.id === Number(id))
  }
}

// --- funciones para Usuarios ---

export async function autenticarUsuario(modo, formulario) {
  const ruta = modo === 'registro' ? '/usuarios/registro' : '/usuarios/login'
  const correoLimpio = sanitizarTexto(formulario.correo).toLowerCase()

  const datosLimpios = {
    ...(modo === 'registro'
      ? { nombre: sanitizarTexto(formulario.nombre), rol: 'USUARIO' }
      : {}),
    correo: correoLimpio,
    contrasena: formulario.contrasena,
  }

  try {
    const res = await peticionApi(ruta, {
      method: 'POST',
      body: JSON.stringify(datosLimpios),
    })
    if (res?.token) localStorage.setItem('cowork_token', res.token)
    if (res?.usuario) localStorage.setItem('cowork_usuario', JSON.stringify(res.usuario))
    return res
  } catch (errApi) {
    if (errApi.message && errApi.message.startsWith('Error ')) {
      throw errApi
    }

    const cuentas = obtenerCuentasCifradas()
    const hashIngresado = await cifrarClaveLocal(formulario.contrasena)

    if (modo === 'registro') {
      const yaExiste = cuentas.some((c) => c.correo === correoLimpio)
      if (yaExiste) {
        throw new Error('Este correo ya está registrado. Intenta iniciar sesión.')
      }

      const nuevaCuenta = {
        id: Date.now(),
        nombre: datosLimpios.nombre,
        correo: correoLimpio,
        contrasena_hash: hashIngresado,
        rol: 'USUARIO',
      }
      localStorage.setItem(
        'cowork_cuentas_hash_v1',
        JSON.stringify([...cuentas, nuevaCuenta])
      )

      const usuarioPublico = {
        id: nuevaCuenta.id,
        nombre: nuevaCuenta.nombre,
        correo: nuevaCuenta.correo,
        rol: 'USUARIO',
      }
      localStorage.setItem('cowork_usuario', JSON.stringify(usuarioPublico))
      return { usuario: usuarioPublico }
    }

    const encontrada = cuentas.find(
      (c) => c.correo === correoLimpio && c.contrasena_hash === hashIngresado
    )
    if (!encontrada) {
      throw new Error('Correo o contraseña incorrectos. Verifica tus datos.')
    }

    const usuarioPublico = {
      id: encontrada.id,
      nombre: encontrada.nombre,
      correo: encontrada.correo,
      rol: encontrada.rol,
    }
    localStorage.setItem('cowork_usuario', JSON.stringify(usuarioPublico))
    return { usuario: usuarioPublico }
  }
}

export function obtenerUsuarioActual() {
  try {
    const guardado = localStorage.getItem('cowork_usuario')
    return guardado ? JSON.parse(guardado) : null
  } catch {
    return null
  }
}

export function cerrarSesionUsuario() {
  localStorage.removeItem('cowork_token')
  localStorage.removeItem('cowork_usuario')
}