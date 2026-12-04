import { ShieldCheck, Usb } from 'lucide-react';

const TITULOS = {
  dashboard: 'Panel General de Control',
  personas: 'Directorio de Personal',
  registrar: 'Enrolamiento Biométrico (Nueva Persona)',
  asistencias: 'Terminal de Marcación Biométrica',
  reportes: 'Reportes y Exportación de Asistencia',
};

export default function Navbar({ activePage }) {
  return (
    <header className="navbar">
      <div>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 600 }}>
          {TITULOS[activePage] || 'Sistema Biométrico'}
        </h2>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span className="badge badge-info" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Usb size={14} /> DigitalPersona U.are.U 4500
        </span>
        <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <ShieldCheck size={14} /> Plantillas Cifradas
        </span>
      </div>
    </header>
  );
}