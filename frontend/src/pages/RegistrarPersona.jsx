import { useState } from 'react';
import { Save } from 'lucide-react';
import FingerprintReader from '../components/FingerprintReader';
import StatusMessage from '../components/StatusMessage';
import { registrarPersonaConHuella } from '../services/api';

export default function RegistrarPersona({ onSuccess }) {
  const [form, setForm] = useState({
    dni: '',
    nombres: '',
    apellidos: '',
    cargo: '',
    dedo: 'Indice Derecho',
  });
  const [plantillaHuella, setPlantillaHuella] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!plantillaHuella) {
      setStatus({ type: 'error', message: 'Primero debes capturar la huella dactilar en el lector.' });
      return;
    }

    setLoading(true);
    try {
      await registrarPersonaConHuella({ ...form, plantillaHuella });
      setStatus({ type: 'success', message: 'Persona y plantilla biométrica guardadas correctamente.' });
      setTimeout(() => onSuccess && onSuccess(), 1200);
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Error al registrar en el servidor.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: '760px', margin: '0 auto' }}>
      <h3 style={{ marginBottom: '1.25rem' }}>Registro de Datos y Huella Dactilar</h3>
      <StatusMessage type={status.type} message={status.message} />

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>DNI / Documento</label>
            <input
              className="form-control"
              required
              maxLength={8}
              value={form.dni}
              onChange={(e) => setForm({ ...form, dni: e.target.value })}
              placeholder="Ej. 74859612"
            />
          </div>

          <div className="form-group">
            <label>Cargo / Área</label>
            <input
              className="form-control"
              required
              value={form.cargo}
              onChange={(e) => setForm({ ...form, cargo: e.target.value })}
              placeholder="Ej. Soporte Técnico"
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Nombres</label>
            <input
              className="form-control"
              required
              value={form.nombres}
              onChange={(e) => setForm({ ...form, nombres: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Apellidos</label>
            <input
              className="form-control"
              required
              value={form.apellidos}
              onChange={(e) => setForm({ ...form, apellidos: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Dedo registrado</label>
          <select
            className="form-control"
            value={form.dedo}
            onChange={(e) => setForm({ ...form, dedo: e.target.value })}
          >
            <option value="Indice Derecho">Índice Derecho</option>
            <option value="Pulgar Derecho">Pulgar Derecho</option>
            <option value="Indice Izquierdo">Índice Izquierdo</option>
            <option value="Pulgar Izquierdo">Pulgar Izquierdo</option>
          </select>
        </div>

        <div style={{ margin: '1.5rem 0' }}>
          <FingerprintReader
            label="Captura de Enrolamiento Biométrico"
            onCapture={(huella) => setPlantillaHuella(huella)}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          <Save size={17} /> {loading ? 'Guardando...' : 'Guardar Persona y Huella'}
        </button>
      </form>
    </div>
  );
}