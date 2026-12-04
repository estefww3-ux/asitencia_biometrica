import { useState, useEffect } from 'react';
import { Fingerprint, RefreshCw, CheckCircle } from 'lucide-react';

export default function FingerprintReader({ onCapture, label = 'Coloque su dedo en el sensor U.are.U 4500' }) {
  const [status, setStatus] = useState('idle');
  const [sdkDisponible, setSdkDisponible] = useState(false);
  const [detalle, setDetalle] = useState('Listo para escanear');

  useEffect(() => {
    if (window.Fingerprint && window.Fingerprint.WebApi) {
      setSdkDisponible(true);
      setDetalle('SDK DigitalPersona U.are.U 4500 detectado');
    } else {
      setSdkDisponible(false);
      setDetalle('Modo desarrollo (SDK USB no detectado en este navegador)');
    }
  }, []);

  const iniciarLectura = async () => {
    setStatus('scanning');
    setDetalle('Esperando huella en el lector óptico azul...');

    if (sdkDisponible) {
      try {
        const sdk = new window.Fingerprint.WebApi();
        sdk.onSamplesAcquired = (event) => {
          const samples = JSON.parse(event.samples);
          const plantillaBase64 = samples[0];
          setStatus('captured');
          setDetalle('Huella capturada correctamente desde U.are.U 4500');
          sdk.stopAcquisition();
          onCapture(plantillaBase64);
        };
        await sdk.startAcquisition(window.Fingerprint.SampleFormat.PngImage);
      } catch (err) {
        setStatus('error');
        setDetalle('Error al conectar con el servicio local de DigitalPersona.');
      }
      return;
    }

    setTimeout(() => {
      const plantillaSimulada = `FMD_U4500_${btoa(Date.now().toString())}`;
      setStatus('captured');
      setDetalle('Plantilla biométrica generada (Simulación)');
      onCapture(plantillaSimulada);
    }, 1300);
  };

  return (
    <div className={`scanner-box ${status}`}>
      <div
        className="scanner-reticle"
        style={{ color: status === 'captured' ? '#10b981' : '#00f0ff' }}
      >
        {status === 'scanning' && <div className="laser-beam" />}
        {status === 'captured' ? (
          <CheckCircle size={48} style={{ filter: 'drop-shadow(0 0 12px rgba(16, 185, 129, 0.7))' }} />
        ) : (
          <Fingerprint size={48} style={{ filter: 'drop-shadow(0 0 12px rgba(0, 240, 255, 0.7))' }} />
        )}
      </div>

      <h4 style={{ marginBottom: '0.4rem', fontSize: '1.05rem', fontWeight: 700 }}>{label}</h4>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginBottom: '1.25rem' }}>
        {detalle}
      </p>

      <button
        type="button"
        className="btn btn-accent"
        onClick={iniciarLectura}
        disabled={status === 'scanning'}
      >
        <RefreshCw size={16} className={status === 'scanning' ? 'spin' : ''} />
        {status === 'scanning'
          ? 'Leyendo sensor óptico...'
          : status === 'captured'
          ? 'Volver a capturar'
          : 'Activar Lector de Huella'}
      </button>
    </div>
  );
}