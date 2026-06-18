import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [form, setForm] = useState({ email: '', password: '', type: 'professional' });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(form.email, form.password, form.type);
      navigate(form.type === 'professional' ? '/dashboard' : '/');
    } catch (err: any) {
      setError(err.error || err.message || 'Error de conexión. ¿El backend está corriendo?');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Iniciar sesión</h1>
        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-4 mb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="type" value="professional" checked={form.type === 'professional'}
                onChange={(e) => setForm({ ...form, type: e.target.value })} className="accent-blue-600" />
              <span className="text-sm">Soy profesional</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="type" value="client" checked={form.type === 'client'}
                onChange={(e) => setForm({ ...form, type: e.target.value })} className="accent-blue-600" />
              <span className="text-sm">Soy cliente</span>
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
            <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
          </div>
          <button type="submit"
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition">
            Ingresar
          </button>
        </form>
        <div className="mt-4 text-center text-sm text-gray-600 space-y-1">
          <p>¿No tenés cuenta?{' '}
            <Link to="/register/professional" className="text-blue-600 hover:underline">Registrarme como profesional</Link>
          </p>
          <p>
            <Link to="/register/client" className="text-blue-600 hover:underline">Registrarme como cliente</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
