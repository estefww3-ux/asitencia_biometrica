import {
  Fingerprint,
  LayoutDashboard,
  Users,
  UserPlus,
  Clock,
  FileSpreadsheet,
} from 'lucide-react';

export default function Sidebar({ activePage, setActivePage }) {
  const menu = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'asistencias', label: 'Marcar Asistencia', icon: Clock },
    { id: 'registrar', label: 'Registrar Persona', icon: UserPlus },
    { id: 'personas', label: 'Personas', icon: Users },
    { id: 'reportes', label: 'Reportes', icon: FileSpreadsheet },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Fingerprint size={28} />
        <span>BioAsistencia</span>
      </div>

      <nav>
        {menu.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              onClick={() => setActivePage(item.id)}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}