// Etiqueta de estado de un turno. Es la única fuente de colores de estado:
// usala en todas las pantallas para que "confirmado" se vea igual en todos lados.
export const ESTADOS_TURNO = {
  disponible: { label: 'Libre', className: 'border border-dashed border-line-strong text-ink-2 bg-transparent' },
  reservado: { label: 'Reservado', className: 'bg-info-soft text-info-ink border border-transparent' },
  confirmado: { label: 'Confirmado', className: 'bg-success-soft text-success-ink border border-transparent' },
  completado: { label: 'Atendido', className: 'bg-hover text-ink-2 border border-transparent' },
  cancelado: { label: 'Cancelado', className: 'bg-danger-soft text-danger-ink border border-transparent' },
  ausente: { label: 'Ausente', className: 'bg-warning-soft text-warning-ink border border-transparent' },
};

export const claseEstadoTurno = (estado) =>
  (ESTADOS_TURNO[estado] || { className: 'bg-hover text-ink-2 border border-transparent' }).className;

const EstadoTurno = ({ estado, className = '' }) => {
  const info = ESTADOS_TURNO[estado] || { label: estado, className: 'bg-hover text-ink-2 border border-transparent' };
  return (
    <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap ${info.className} ${className}`}>
      {info.label}
    </span>
  );
};

export default EstadoTurno;
