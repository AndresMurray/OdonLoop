import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Check } from 'lucide-react';

/**
 * Menú contextual para seleccionar tipo de tratamiento y estado
 * Se muestra cuando el usuario hace clic en una cara del diente
 */
const TratamientoMenu = ({ 
  onClose, 
  onSelect, 
  isWholeToothMenu = false,
  estadosActuales = []  // Array de estados actualmente seleccionados
}) => {
  const menuRef = useRef(null);
  const [estadosSeleccionados, setEstadosSeleccionados] = useState(
    Array.isArray(estadosActuales) ? estadosActuales : []
  );

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  // Estados de pieza completa
  const estadosPieza = [
    { value: 'ausente', label: 'Ausente (X)', color: 'text-red-600', description: 'Diente faltante' },
    { value: 'extraccion', label: 'Extracción (X)', color: 'text-blue-600', description: 'Para extraer' },
    { value: 'tc_realizado', label: 'Tratamiento Conducto Realizado (TC)', color: 'text-red-600', description: 'Endodoncia completada' },
    { value: 'tc_pendiente', label: 'Tratamiento Conducto Pendiente (TC)', color: 'text-blue-600', description: 'Endodoncia por hacer' },
    { value: 'corona_realizada', label: 'Corona Realizada (◯)', color: 'text-red-600', description: 'Corona colocada' },
    { value: 'corona_pendiente', label: 'Corona Pendiente (◯)', color: 'text-blue-600', description: 'Corona a colocar' },
    { value: 'implante', label: 'Implante (I)', color: 'text-green-600', description: 'Implante dental' },
    { value: 'restauracion_total', label: 'Restauración Total', color: 'text-red-600', description: 'Diente completamente restaurado' },
    { value: 'movilidad', label: 'Movilidad (MOV)', color: 'text-purple-600', description: 'Movilidad dentaria' },
  ];

  const handleEstadoSelect = (estado) => {
    // Usar tipo de tratamiento por defecto 'marca'
    onSelect({
      tipo: 'marca',
      estado: estado
    });
  };

  const handleToggleEstado = (estadoValue) => {
    const nuevosEstados = estadosSeleccionados.includes(estadoValue)
      ? estadosSeleccionados.filter(e => e !== estadoValue)
      : [...estadosSeleccionados, estadoValue];
    setEstadosSeleccionados(nuevosEstados);
    onSelect({ estadoPieza: nuevosEstados });
  };

  // Menú para pieza completa
  if (isWholeToothMenu) {
    return createPortal(
      <>
        {/* Backdrop semi-transparente */}
        <div 
          className="fixed inset-0 bg-ink/30 flex items-center justify-center p-4"
          style={{ zIndex: 9998 }}
          onClick={onClose}
        >
        <div 
          ref={menuRef}
          className="bg-surface rounded-lg shadow-lg border border-line p-4 w-[320px] max-w-[90vw] max-h-[80vh] overflow-y-auto text-ink"
          style={{ zIndex: 9999 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-base text-ink">Estados de la pieza</h3>
            <button 
              onClick={onClose}
              className="text-ink-3 hover:text-ink p-1.5 rounded-md hover:bg-hover transition-colors"
              title="Cerrar"
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>
          </div>

          <div className="text-xs text-ink-3 mb-3">
            Podés seleccionar varios estados
          </div>

          <div className="space-y-1.5">
            {estadosPieza.map(estado => {
              const isSelected = estadosSeleccionados.includes(estado.value);
              return (
                <button
                  key={estado.value}
                  onClick={() => handleToggleEstado(estado.value)}
                  className={`w-full text-left px-3 py-2.5 rounded-md border transition-colors ${
                    isSelected 
                      ? 'bg-accent-soft border-accent-line' 
                      : 'bg-surface border-line hover:bg-hover'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center mt-0.5 ${
                      isSelected 
                        ? 'bg-accent border-accent' 
                        : 'border-line-strong bg-surface'
                    }`}>
                      {isSelected && <Check size={12} className="text-white" />}
                    </div>
                    <div className="flex-1">
                      <div className={`font-semibold text-sm ${estado.color}`}>{estado.label}</div>
                      <div className="text-xs text-ink-3 mt-0.5">{estado.description}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-3 border-t border-line flex gap-2">
            <button
              onClick={() => {
                setEstadosSeleccionados([]);
                onSelect({ estadoPieza: [] });
              }}
              className="w-full h-9 px-3 rounded-md border border-line-strong bg-surface text-danger-ink hover:bg-danger-soft transition-colors text-sm font-medium"
            >
              Limpiar todos
            </button>
          </div>
          </div>
          </div>
        </>,
      document.body
    );
  }

  // Menú para cara individual
  return createPortal(
    <>
      {/* Backdrop semi-transparente */}
      <div 
        className="fixed inset-0 bg-ink/30 flex items-center justify-center p-4"
        style={{ zIndex: 9998 }}
        onClick={onClose}
      >
      <div 
        ref={menuRef}
        className="bg-surface rounded-lg shadow-lg border border-line p-4 w-[320px] max-w-[90vw] max-h-[80vh] overflow-y-auto text-ink"
        style={{ zIndex: 9999 }}
        onClick={(e) => e.stopPropagation()}
      >
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold text-base text-ink">
          Estado de la cara
        </h3>
        <button 
          onClick={onClose}
          className="text-ink-3 hover:text-ink p-1.5 rounded-md hover:bg-hover transition-colors"
          title="Cerrar"
          aria-label="Cerrar"
        >
          <X size={18} />
        </button>
      </div>

      <div className="space-y-1.5">
        {[
          { valor: 'pendiente', texto: 'Pendiente', detalle: 'Se marca en azul', muestra: 'bg-blue-500' },
          { valor: 'realizado', texto: 'Realizado', detalle: 'Se marca en rojo', muestra: 'bg-red-500' },
          { valor: 'realizado_filtrado', texto: 'Realizado filtrado', detalle: 'Rojo con borde azul', muestra: 'bg-red-500 ring-2 ring-blue-500 ring-offset-1' },
        ].map((op) => (
          <button
            key={op.valor}
            type="button"
            onClick={() => handleEstadoSelect(op.valor)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md border border-line bg-surface hover:bg-hover text-left transition-colors"
          >
            <span className={`w-4 h-4 rounded-sm shrink-0 ${op.muestra}`} aria-hidden="true" />
            <span className="flex-1">
              <span className="block text-sm font-medium text-ink">{op.texto}</span>
              <span className="block text-xs text-ink-3">{op.detalle}</span>
            </span>
          </button>
        ))}

        <button
          type="button"
          onClick={() => {
            onSelect({
              tipo: 'absceso',
              estado: 'activo'
            });
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md border border-line bg-surface hover:bg-hover text-left transition-colors"
        >
          <span className="w-4 h-4 rounded-sm shrink-0 bg-yellow-500" aria-hidden="true" />
          <span className="flex-1">
            <span className="block text-sm font-medium text-ink">Absceso / fístula</span>
            <span className="block text-xs text-ink-3">Se marca en amarillo</span>
          </span>
        </button>

        <div className="mt-3 pt-3 border-t border-line flex gap-2">
          <button
            onClick={() => onSelect(null)}
            className="flex-1 h-9 px-3 rounded-md border border-line-strong bg-surface text-danger-ink hover:bg-danger-soft transition-colors text-sm font-medium"
          >
            Limpiar
          </button>
          <button
            onClick={onClose}
            className="flex-1 h-9 px-3 rounded-md border border-line-strong bg-surface text-ink hover:bg-hover transition-colors text-sm font-medium"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
    </div>
    </>,
    document.body
  );
};

export default TratamientoMenu;
