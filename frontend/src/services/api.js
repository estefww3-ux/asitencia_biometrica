import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const obtenerPersonas = () => api.get('/personas');
export const registrarPersonaConHuella = (datos) => api.post('/personas', datos);
export const eliminarPersona = (id) => api.delete(`/personas/${id}`);

export const marcarAsistenciaBiometrica = (plantillaHuella) =>
  api.post('/asistencias/marcar', { huella: plantillaHuella });

export const obtenerAsistencias = (filtros = {}) =>
  api.get('/asistencias', { params: filtros });

export const obtenerResumenDashboard = () => api.get('/asistencias/resumen');

export default api;