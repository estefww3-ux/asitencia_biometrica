import { useState, useEffect } from 'react';
import FingerprintReader from '../components/FingerprintReader';
import StatusMessage from '../components/StatusMessage';
import { marcarAsistenciaBiometrica, obtenerAsistencias } from '../services/api';

export default function Asistencias() {
  const [registros, setRegistros] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [horaActual, setHoraActual] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => setHoraActual(new Date().toLocaleTimeString()), 1000);
    cargarHoy();
    return () => clearInterval(timer);
  }, []);

  const cargarHoy = () => {
    obtenerAsistencias()
      .then((res) => setRegistros(res.data))
      .catch(() => setRegistros([]));
  };

  const handleHuellaCapturada = async (plantilla) => {
    setFeedback({ type: 'info', message: 'Verificando coincidencia biométrica...' });
    try {
      const res = await marcarAsistenciaBiometrica(plantilla);
      setFeedback({
        type: 'success',
        message: `Asistencia registrada: ${res.data.persona} (${res.data.tipo} - ${res.data.hora})`,
      });
      cargarHoy();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Huella no reconocida en el sistema.',
      });
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '1.5rem' }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Hora del Servidor</p>
          <h2 style={{ fontSize: '2rem', color: 'var(--accent)', letterSpacing: '1px' }}>{horaActual}</h2>
        </div>

        <StatusMessage type={feedback.type} message={feedback.message} />

        <FingerprintReader
          label="Coloca tu dedo para marcar Entrada / Salida"
          onCapture={handleHuellaCapturada}
        />
      </div>

      <div className="card">
        <h3>Marcaciones Recientes (Hoy)</h3>
        <table>
          <thead>
            <tr>
              <th>Colaborador</th>
              <th>Hora</th>
              <th>Tipo</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {registros.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  Aún no hay marcaciones registradas hoy.
                </td>
              </tr>
            ) : (
              registros.map((reg) => (
                <tr key={reg.id}>
                  <td>{reg.nombreCompleto}</td>
                  <td>{reg.hora}</td>
                  <td>{reg.tipo}</td>
                  <td>
                    <span className={`badge ${reg.estado === 'Puntual' ? 'badge-success' : 'badge-warning'}`}>
                      {reg.estado}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}