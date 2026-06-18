import { useEffect, useState, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

interface Professional {
  id: number;
  name: string;
  trade: string;
  province: string;
  city: string;
  description: string | null;
  photo: string | null;
  verified: boolean;
  plan: string;
  avgRating: number | null;
  _count: { reviews: number };
}

interface Trade {
  value: string;
  label: string;
}

const TRADE_LABELS: Record<string, string> = {
  PLOMERO: 'Plomero',
  GASISTA: 'Gasista',
  ELECTRICISTA: 'Electricista',
  PINTOR: 'Pintor',
  CARPINTERO: 'Carpintero',
  ALBANIL: 'Albañil',
  CERRAJERO: 'Cerrajero',
  JARDINERO: 'Jardinero',
  TECHISTA: 'Techista',
  PISCINERO: 'Piscinero',
  OTRO: 'Otro',
};

export default function Home() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [filterTrade, setFilterTrade] = useState('');
  const [filterCity, setFilterCity] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getTrades().then(setTrades).catch(() => {});
  }, []);

  const search = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filterTrade) params.trade = filterTrade;
      if (filterCity) params.city = filterCity;
      const res = await api.getProfessionals(params);
      setProfessionals(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { search(); }, []);

  return (
    <div className="max-w-5xl mx-auto px-4">
      <div className="min-h-[70vh] flex flex-col items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Encontrá el profesional que necesitás
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Plomeros, gasistas, electricistas y más en tu zona
          </p>

          <form onSubmit={search} className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
            <select
              value={filterTrade}
              onChange={(e) => setFilterTrade(e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Todos los oficios</option>
              {trades.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Ciudad..."
              value={filterCity}
              onChange={(e) => setFilterCity(e.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              type="submit"
              className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
            >
              Buscar
            </button>
          </form>
        </div>

      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Cargando...</div>
      ) : professionals.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No se encontraron profesionales. Intentá con otros filtros.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
          {professionals.map((p) => (
            <Link
              key={p.id}
              to={`/professional/${p.id}`}
              className="block p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{p.name}</h3>
                  <p className="text-sm text-blue-600 font-medium">
                    {TRADE_LABELS[p.trade] || p.trade}
                  </p>
                </div>
                {p.verified && (
                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                    Verificado
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500 mb-2">
                {p.city}, {p.province}
              </p>
              {p.description && (
                <p className="text-sm text-gray-600 line-clamp-2 mb-3">{p.description}</p>
              )}
              <div className="flex items-center gap-3 text-sm text-gray-500">
                {p.avgRating !== null && (
                  <span className="flex items-center gap-1">
                    <span className="text-yellow-500">★</span>
                    {p.avgRating.toFixed(1)} ({p._count.reviews})
                  </span>
                )}
                {p.plan === 'FEATURED' || p.plan === 'PREMIUM' ? (
                  <span className="px-2 py-0.5 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium">
                    Destacado
                  </span>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
