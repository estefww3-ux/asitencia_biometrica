import { useState } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Personas from './pages/Personas';
import RegistrarPersona from './pages/RegistrarPersona';
import Asistencias from './pages/Asistencias';
import Reportes from './pages/Reportes';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard onNavigate={setActivePage} />;
      case 'personas':
        return <Personas onNavigate={setActivePage} />;
      case 'registrar':
        return <RegistrarPersona onSuccess={() => setActivePage('personas')} />;
      case 'asistencias':
        return <Asistencias />;
      case 'reportes':
        return <Reportes />;
      default:
        return <Dashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <div className="main-wrapper">
        <Navbar activePage={activePage} />
        <main className="content-area">{renderPage()}</main>
      </div>
    </div>
  );
}