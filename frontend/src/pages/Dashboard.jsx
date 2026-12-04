import { useEffect, useState } from 'react';
import { Users, UserCheck, Clock, ArrowRight } from 'lucide-react';
import { obtenerResumenDashboard } from '../services/api';

export default function Dashboard({ onNavigate }) {
  const [stats, setStats] = useState({
    totalPersonas: 0,
    presentesHoy: 0,
    tardanzasHoy: 0,
  });

  useEffect(() => {
    obtenerResumenDashboard()
      .then((res) => setStats(res.data))
      .catch(() => {
        setStats({ totalPersonas: 24, presentesHoy: 19, tardanzasHoy: 2 });
      });
  }, []);

  return (
    <div>
      <div className="grid-stats">
        <div className="stat-card">
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Personal Registrado</p>
            <h3 style={{ fontSize: '1.8rem', marginTop: '0.3rem' }}>{stats.totalPersonas}</h3>
          </div>
          <Users size={32} color="#3b82f6" />
        </div>

        <div className="stat-card">
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Asistencias Hoy</p>
            <h3 style={{ fontSize: '1.8rem', marginTop: '0.3rem' }}>{stats.presentesHoy}</h3>
          </div>
          <UserCheck size={32} color="#10b981" />
        </div>

        <div className="stat-card">
          <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Tardanzas Hoy</p>
            <h3 style={{ fontSize: '1.8rem', marginTop: '0.3rem' }}>{stats.tardanzasHoy}</h3>
          </div>
          <Clock size={32} color="#f59e0b" />
        </div>
      </div>

      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3>Terminal de Control Biométrico</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.35rem' }}>
            Inicia el registro rápido de entradas y salidas con el lector DigitalPersona U.are.U 4500.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => onNavigate('asistencias')}>
          Ir a Marcar Asistencia <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}