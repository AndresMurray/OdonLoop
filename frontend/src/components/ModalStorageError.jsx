import { HardDrive } from 'lucide-react';
import Button from './Button';

/**
 * Formatea bytes a la unidad más apropiada (B, KB, MB, GB)
 */
const formatBytes = (bytes) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

/**
 * Modal para mostrar error de almacenamiento insuficiente
 * @param {boolean} isOpen - Controla si el modal está visible
 * @param {object} storageData - Datos de almacenamiento { usado, disponible, limite, intentando }
 * @param {function} onClose - Callback para cerrar el modal
 */
const ModalStorageError = ({ isOpen, storageData, onClose }) => {
  if (!isOpen || !storageData) return null;

  const { usado, disponible, limite, intentando } = storageData;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-lg max-w-lg w-full p-6 shadow-sm animate-fadeIn">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-danger-soft p-3 rounded-full">
            <HardDrive className="w-7 h-7 text-danger-ink" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-ink">Sin espacio suficiente</h3>
            <p className="text-sm text-ink-3">No podés subir estos archivos</p>
          </div>
        </div>
        
        {/* Información del error */}
        <div className="bg-danger-soft border border-danger-line rounded-lg p-4 mb-4">
          <p className="text-base text-danger-ink font-medium mb-3">
            Intentás subir <span className="font-semibold">{formatBytes(intentando)}</span> pero solo tenés{' '}
            <span className="font-semibold">{formatBytes(disponible)}</span> disponible.
          </p>
          
          <div className="space-y-2 text-sm text-ink-2">
            <div className="flex justify-between items-center">
              <span className="text-ink-3">Espacio usado:</span>
              <span className="font-semibold text-ink">{formatBytes(usado)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-ink-3">Espacio disponible:</span>
              <span className="font-semibold text-success-ink">{formatBytes(disponible)}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-danger-line">
              <span className="text-ink-3">Límite total:</span>
              <span className="font-semibold text-ink">{formatBytes(limite)}</span>
            </div>
          </div>
        </div>

        {/* Sugerencia */}
        <div className="bg-accent-soft border border-accent-line rounded-lg p-3 mb-5">
          <p className="text-sm text-accent-ink">
            <span className="font-semibold">Sugerencia:</span> Eliminá archivos innecesarios para liberar espacio o solicitá una ampliación al administrador.
          </p>
        </div>

        {/* Botón cerrar */}
        <div className="flex justify-end">
          <Button
            variant="primary"
            onClick={onClose}
            className="px-6 bg-danger hover:bg-danger-hover"
          >
            Entendido
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ModalStorageError;
