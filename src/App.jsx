import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from './components/Navbar'

// Me armé esta tarjeta temporal para ir probando que mis 4 rutas ya cambian bien y con animación
function VistaTemporal({ titulo, descripcion }) {
  return (
    <motion.div
      key={titulo}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="max-w-4xl mx-auto mt-12 p-8 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl"
    >
      <h1 className="text-3xl font-bold text-indigo-400 mb-2">{titulo}</h1>
      <p className="text-slate-300">{descripcion}</p>
    </motion.div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950 text-white">
        {/* Pongo mi Navbar afuera de Routes para acordarme que así queda fijo en todas las pantallas */}
        <Navbar />

        {/* Aquí adentro va la parte dinámica que cambia según la ruta a la que entre */}
        <main className="px-4 sm:px-6 pb-16">
          <Routes>
            <Route
              path="/"
              element={
                <VistaTemporal
                  titulo="1. Dashboard CoworkSpace"
                  descripcion="Aquí veremos el resumen en vivo de salas activas y reservas del día."
                />
              }
            />
            <Route
              path="/salas"
              element={
                <VistaTemporal
                  titulo="2. Catálogo de Salas"
                  descripcion="Aquí listaremos las salas desde la API con buscador y botón para ver detalle o crear sala."
                />
              }
            />
            <Route
              path="/reservas"
              element={
                <VistaTemporal
                  titulo="3. Gestión de Reservas"
                  descripcion="Aquí estará el formulario validado (hora_fin > hora_inicio) y tus reservas activas."
                />
              }
            />
            <Route
              path="/login"
              element={
                <VistaTemporal
                  titulo="4. Acceso de Usuarios"
                  descripcion="Aquí validaremos correo y contraseña para roles USUARIO y ADMIN."
                />
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App