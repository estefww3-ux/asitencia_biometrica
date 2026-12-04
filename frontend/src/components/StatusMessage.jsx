import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export default function StatusMessage({ type = 'info', message }) {
  if (!message) return null;

  const icons = {
    success: <CheckCircle2 size={18} />,
    error: <AlertCircle size={18} />,
    info: <Info size={18} />,
  };

  return (
    <div className={`alert alert-${type}`}>
      {icons[type]}
      <span>{message}</span>
    </div>
  );
}