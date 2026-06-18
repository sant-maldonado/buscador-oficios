import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

interface Job {
  id: number;
  description: string;
  amount: number | null;
  commission: number | null;
  status: string;
  createdAt: string;
  completedAt: string | null;
  client: { id: number; name: string };
  professional: { id: number; name: string; trade: string };
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pendiente',
  IN_PROGRESS: 'En curso',
  COMPLETED: 'Completado',
  PAID: 'Pagado',
  CANCELLED: 'Cancelado',
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  IN_PROGRESS: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  PAID: 'bg-gray-100 text-gray-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

const TRADE_LABELS: Record<string, string> = {
  PLOMERO: 'Plomero', GASISTA: 'Gasista', ELECTRICISTA: 'Electricista',
  PINTOR: 'Pintor', CARPINTERO: 'Carpintero', ALBANIL: 'Albañil',
  CERRAJERO: 'Cerrajero', JARDINERO: 'Jardinero', TECHISTA: 'Techista',
  PISCINERO: 'Piscinero', OTRO: 'Otro',
};

export default function Dashboard() {
  const { user, userType, logout } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', description: '' });

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || '', phone: user.phone || '', description: '' });
      api.getJobs().then(setJobs).catch(() => {});
    }
  }, [user]);

  const handleUpdateStatus = async (jobId: number, status: string) => {
    try {
      const updated = await api.updateJobStatus(jobId, status);
      setJobs(jobs.map((j) => (j.id === jobId ? updated : j)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      await api.updateProfile(profileForm);
      setEditingProfile(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Panel de control</h1>
          <p className="text-gray-500">Bienvenido, {user?.name}</p>
        </div>
        <div className="flex gap-2">
          {userType === 'professional' && (
            <button onClick={() => setEditingProfile(!editingProfile)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm">
              Editar perfil
            </button>
          )}
          <button onClick={() => { logout(); window.location.href = '/'; }}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm">
            Cerrar sesión
          </button>
        </div>
      </div>

      {editingProfile && userType === 'professional' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Editar perfil</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
              <input type="text" value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
              <input type="text" value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
              <textarea value={profileForm.description}
                onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })} rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            </div>
            <div className="flex gap-2">
              <button onClick={handleUpdateProfile}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                Guardar
              </button>
              <button onClick={() => setEditingProfile(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Tus trabajos</h2>
        {jobs.length === 0 ? (
          <p className="text-gray-500">
            {userType === 'professional'
              ? 'Todavía no tenés trabajos solicitados.'
              : 'No solicitaste ningún trabajo todavía. Buscá un profesional para empezar.'}
          </p>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => (
              <div key={job.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-gray-900">
                      {userType === 'professional' ? job.client.name : job.professional.name}
                    </p>
                    {userType === 'client' && (
                      <p className="text-sm text-blue-600">
                        {TRADE_LABELS[job.professional.trade] || job.professional.trade}
                      </p>
                    )}
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full font-medium ${STATUS_COLORS[job.status]}`}>
                    {STATUS_LABELS[job.status]}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{job.description}</p>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>Creado: {new Date(job.createdAt).toLocaleDateString('es-AR')}</span>
                  {job.amount && <span>Monto: ${job.amount.toLocaleString('es-AR')}</span>}
                  {job.commission && <span>Comisión (8%): ${job.commission.toLocaleString('es-AR')}</span>}
                </div>

                {userType === 'professional' && job.status === 'PENDING' && (
                  <button onClick={() => handleUpdateStatus(job.id, 'IN_PROGRESS')}
                    className="mt-3 px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
                    Aceptar trabajo
                  </button>
                )}
                {job.status === 'IN_PROGRESS' && (
                  <button onClick={() => {
                    const amount = prompt('Monto total del trabajo:');
                    if (amount) handleUpdateStatus(job.id, 'COMPLETED', parseFloat(amount));
                  }}
                    className="mt-3 px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700">
                    Marcar como completado
                  </button>
                )}
                {userType === 'client' && job.status === 'COMPLETED' && (
                  <button onClick={() => handleUpdateStatus(job.id, 'PAID')}
                    className="mt-3 px-3 py-1 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-900">
                    Confirmar pago (comisión 8%)
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
