import { useState } from 'react';
import { Search, Download } from 'lucide-react';
import { obtenerAsistencias } from '../services/api';

export default function Reportes() {
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [resultados, setResultados] = useState([]);

  const buscar = async (e) => {
    e.preventDefault();
    try {
      const res = await obtenerAsistencias({ fechaInicio, fechaFin });
      setResultados(res.data);
    } catch {
      setResultados([]);
    }
  };

  const exportarCSV = () => {
    if (resultados.length === 0) return;
    const encabezados = 'DNI,Nombre,Fecha,Hora,Tipo,Estado\n';
    const filas = resultados
      .map((r) => `${r.dni},"${r.nombreCompleto}",${r.fecha},${r.hora},${r.tipo},${r.estado}`)
      .join('\n');

    const blob = new Blob([encabezados + filas], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reporte_asistencias_${fechaInicio || 'general'}.csv`;
    link.click();
  };

  return (
    <div className="card">
      <h3 style={{ marginBottom: '1rem' }}>Consulta y Exportación de Reportes</h3>

      <form onSubmit={buscar} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Desde</label>
          <input type="date" className="form-control" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Hasta</label>
          <input type="date" className="form-control" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary">
          <Search size={16} /> Filtrar
        </button>
        <button type="button" className="btn btn-accent" onClick={exportarCSV} disabled={resultados.length === 0}>
          <Download size={16} /> Exportar CSV / Excel
        </button>
      </form>

      <table>
        <thead>
          <tr>
            <th>DNI</th>
            <th>Colaborador</th>
            <th>Fecha</th>
            <th>Hora</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {resultados.length === 0 ? (
            <tr>
              <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                Selecciona un rango de fechas para ver los registros.
              </td>
            </tr>
          ) : (
            resultados.map((r) => (
              <tr key={r.id}>
                <td>{r.dni}</td>
                <td>{r.nombreCompleto}</td>
                <td>{r.fecha}</td>
                <td>{r.hora}</td>
                <td>{r.estado}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}