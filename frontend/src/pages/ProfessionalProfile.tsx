import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Professional {
  id: number;
  name: string;
  phone: string;
  trade: string;
  province: string;
  city: string;
  address: string | null;
  description: string | null;
  photo: string | null;
  verified: boolean;
  plan: string;
  documentId: string | null;
  avgRating: number | null;
  reviews: {
    id: number;
    rating: number;
    comment: string | null;
    createdAt: string;
    client: { name: string };
  }[];
  _count: { reviews: number; jobs: number };
}

const TRADE_LABELS: Record<string, string> = {
  PLOMERO: 'Plomero', GASISTA: 'Gasista', ELECTRICISTA: 'Electricista',
  PINTOR: 'Pintor', CARPINTERO: 'Carpintero', ALBANIL: 'Albañil',
  CERRAJERO: 'Cerrajero', JARDINERO: 'Jardinero', TECHISTA: 'Techista',
  PISCINERO: 'Piscinero', OTRO: 'Otro',
};

export default function ProfessionalProfile() {
  const { id } = useParams();
  const { user, userType } = useAuth();
  const navigate = useNavigate();
  const [prof, setProf] = useState<Professional | null>(null);
  const [loading, setLoading] = useState(true);
  const [showJobForm, setShowJobForm] = useState(false);
  const [jobDesc, setJobDesc] = useState('');
  const [jobError, setJobError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.getProfessional(parseInt(id))
      .then(setProf)
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCreateJob = async () => {
    if (!jobDesc.trim()) return;
    setJobError('');
    try {
      await api.createJob({ professionalId: prof!.id, description: jobDesc });
      setShowJobForm(false);
      setJobDesc('');
      alert('Solicitud enviada correctamente');
    } catch (err: any) {
      setJobError(err.error || 'Error al crear solicitud');
    }
  };

  if (loading) return <div className="text-center py-12 text-gray-500">Cargando...</div>;
  if (!prof) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">{prof.name}</h1>
              {prof.verified && (
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                  Verificado
                </span>
              )}
            </div>
            <p className="text-lg text-blue-600 font-medium">{TRADE_LABELS[prof.trade] || prof.trade}</p>
            <p className="text-gray-500">{prof.city}, {prof.province}</p>
            {prof.address && <p className="text-gray-500 text-sm">{prof.address}</p>}
          </div>
          {prof.plan === 'FEATURED' || prof.plan === 'PREMIUM' ? (
            <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm rounded-full font-medium">Destacado</span>
          ) : null}
        </div>

        {prof.avgRating !== null && (
          <div className="flex items-center gap-2 mb-3">
            <span className="text-yellow-500 text-lg">★</span>
            <span className="font-semibold">{prof.avgRating.toFixed(1)}</span>
            <span className="text-gray-500">({prof._count.reviews} reseñas)</span>
          </div>
        )}

        {prof.description && <p className="text-gray-700 mb-4">{prof.description}</p>}

        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <span>📞 {prof.phone}</span>
        </div>

        {userType === 'client' && (
          <button
            onClick={() => setShowJobForm(!showJobForm)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
          >
            Solicitar presupuesto
          </button>
        )}

        {showJobForm && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-2">Solicitar presupuesto</h3>
            {jobError && <div className="mb-2 p-2 bg-red-100 text-red-700 text-sm rounded">{jobError}</div>}
            <textarea
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              placeholder="Describí el trabajo que necesitas..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2 text-sm"
            />
            <div className="flex gap-2">
              <button onClick={handleCreateJob}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm">
                Enviar solicitud
              </button>
              <button onClick={() => setShowJobForm(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm">
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Reseñas ({prof.reviews.length})
        </h2>
        {prof.reviews.length === 0 ? (
          <p className="text-gray-500">Todavía no hay reseñas.</p>
        ) : (
          <div className="space-y-4">
            {prof.reviews.map((r) => (
              <div key={r.id} className="border-b border-gray-100 pb-4 last:border-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-gray-900">{r.client.name}</span>
                  <span className="text-yellow-500">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                </div>
                {r.comment && <p className="text-gray-600 text-sm">{r.comment}</p>}
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(r.createdAt).toLocaleDateString('es-AR')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
