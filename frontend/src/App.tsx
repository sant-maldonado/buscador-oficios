import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import RegisterProfessional from './pages/RegisterProfessional';
import RegisterClient from './pages/RegisterClient';
import Login from './pages/Login';
import ProfessionalProfile from './pages/ProfessionalProfile';
import Dashboard from './pages/Dashboard';

function NavBar() {
  const { user, userType, logout } = useAuth();

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="text-lg font-bold text-blue-600">
          BuscadorOficios
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <Link to={userType === 'professional' ? '/dashboard' : '/'} className="text-gray-600 hover:text-gray-900">
                {user.name}
              </Link>
              <button onClick={() => { logout(); window.location.href = '/'; }}
                className="text-red-600 hover:text-red-800">
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-600 hover:text-gray-900">Iniciar sesión</Link>
              <Link to="/register/client"
                className="px-3 py-1.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700">
                Soy cliente
              </Link>
              <Link to="/register/professional"
                className="px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700">
                Soy profesional
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <NavBar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register/professional" element={<RegisterProfessional />} />
            <Route path="/register/client" element={<RegisterClient />} />
            <Route path="/login" element={<Login />} />
            <Route path="/professional/:id" element={<ProfessionalProfile />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
