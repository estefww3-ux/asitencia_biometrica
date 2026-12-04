import { useEffect, useState } from 'react';
import { UserPlus, Trash2, Fingerprint } from 'lucide-react';
import { obtenerPersonas, eliminarPersona } from '../services/api';

export default function Personas({ onNavigate }) {
  const [personas, setPersonas] = useState([]);

  const cargar = () => {
    obtenerPersonas()
      .then((res) => setPersonas(res.data))
      .catch(() => setPersonas([]));
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleEliminar = async (id) => {
    if (!confirm('¿Eliminar esta persona y su plantilla biométrica?')) return;
    await eliminarPersona(id);
    cargar();
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3>Personal Enrolado</h3>
        <button className="btn btn-primary" onClick={() => onNavigate('registrar')}>
          <UserPlus size={17} /> Nuevo Registro
        </button>
      </div>

      <table>
        <thead>
          <tr>
            <th>DNI</th>
            <th>Nombre Completo</th>
            <th>Cargo</th>
            <th>Biometría</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {personas.length === 0 ? (
            <tr>
              <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                No hay personas registradas todavía.
              </td>
            </tr>
          ) : (
            personas.map((p) => (
              <tr key={p.id}>
                <td>{p.dni}</td>
                <td>{p.nombres} {p.apellidos}</td>
                <td>{p.cargo}</td>
                <td>
                  <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Fingerprint size={13} /> Huella Activa
                  </span>
                </td>
                <td>
                  <button
                    className="btn"
                    style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', padding: '0.45rem 0.7rem' }}
                    onClick={() => handleEliminar(p.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}