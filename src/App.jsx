import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Salas from './pages/Salas'
import Reservas from './pages/Reservas'
import Login from './pages/Login'
import { obtenerUsuarioActual } from './services/api'

function App() {
  // guarda el usuario conectado y su rol (USUARIO o ADMIN) para todas las vistas
  const [usuario, setUsuario] = useState(() => obtenerUsuarioActual())

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar usuario={usuario} />

        <main className="flex-1 px-4 sm:px-6 pb-16">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/salas" element={<Salas usuario={usuario} />} />
            <Route path="/reservas" element={<Reservas usuario={usuario} />} />
            <Route
              path="/login"
              element={<Login usuario={usuario} alCambiarUsuario={setUsuario} />}
            />
          </Routes>
        </main>

        <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
          CoworkSpace · Plataforma de Reservas · Ingeniería Web CUN
        </footer>
      </div>
    </BrowserRouter>
  )
}

export default App