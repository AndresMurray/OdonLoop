import { useState, useEffect } from 'react';
import { getPlanes } from '../api/odontologoService';
import { X, Check, Sparkles } from 'lucide-react';

const PlanModal = ({ isOpen, onClose }) => {
  const [planes, setPlanes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fallbackPlanes = [
    {
      plan_key: 'basico',
      nombre: 'Plan Básico',
      precio: 'Gratis',
      limite_almacenamiento_gb: 1,
      tiene_turnos: false,
      tiene_recordatorios_email: false,
      tiene_odontograma: false,
      tiene_exportacion_pdf: false,
      descripcion: 'Seguimiento básico de pacientes con 1GB de almacenamiento para imágenes y archivos.'
    },
    {
      plan_key: 'medio',
      nombre: 'Plan Medio',
      precio: '$5.000/mes',
      limite_almacenamiento_gb: 1,
      tiene_turnos: true,
      tiene_recordatorios_email: true,
      tiene_odontograma: false,
      tiene_exportacion_pdf: false,
      descripcion: 'Todo lo del plan básico más agenda de turnos y recordatorios automáticos por email.'
    },
    {
      plan_key: 'premium',
      nombre: 'Plan Premium',
      precio: '$12.000/mes',
      limite_almacenamiento_gb: 10,
      tiene_turnos: true,
      tiene_recordatorios_email: true,
      tiene_odontograma: true,
      tiene_exportacion_pdf: true,
      descripcion: 'Todo lo del plan medio más 10GB de almacenamiento, odontograma interactivo profesional y exportación a PDF.'
    }
  ];

  useEffect(() => {
    if (isOpen) {
      const cargarPlanes = async () => {
        try {
          setLoading(true);
          const data = await getPlanes();
          if (Array.isArray(data) && data.length > 0) {
            setPlanes(data);
          } else {
            setPlanes(fallbackPlanes);
          }
        } catch (error) {
          console.error('Error al cargar planes, usando fallbacks:', error);
          setPlanes(fallbackPlanes);
        } finally {
          setLoading(false);
        }
      };
      cargarPlanes();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-surface border border-line text-ink rounded-lg shadow-sm max-w-4xl w-full mx-auto my-auto relative flex flex-col max-h-[90vh] overflow-hidden animate-fadeIn">
        {/* Decorative lights */}

        {/* Modal Header */}
        <div className="px-6 pt-6 pb-4 text-center shrink-0 border-b border-line relative z-10">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-ink-3 hover:text-ink bg-subtle hover:bg-hover rounded-full transition-colors z-20"
          >
            <X className="w-4 h-4" />
          </button>
          
          <span className="bg-accent-soft text-accent-ink border border-accent-line text-[10px] font-semibold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Suscripción
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold text-ink mt-1.5 tracking-tight">
            Encontrá el plan ideal para tu consultorio
          </h2>
          <p className="text-ink-3 mt-1 text-xs max-w-xl mx-auto">
            Hacé crecer tu práctica profesional con herramientas diseñadas a tu medida. Todos los planes incluyen actualizaciones constantes.
          </p>
        </div>

        {/* Planes list / grid (Scrollable Body) */}
        <div className="px-6 py-6 overflow-y-auto flex-grow z-10">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-accent-line mb-3"></div>
              <p className="text-ink-3 text-xs">Cargando planes de suscripción...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch mt-1">
              {planes.map((plan) => {
                const isPremium = plan.plan_key === 'premium';
                
                return (
                  <div
                    key={plan.plan_key}
                    className={`relative rounded-lg p-4 flex flex-col justify-between transition-all duration-300 ${
                      isPremium
                        ? 'bg-accent-soft border-2 border-accent shadow-sm scale-100 md:scale-100 z-10'
                        : 'bg-subtle border border-line hover:border-line'
                    }`}
                  >
                    {isPremium && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-white text-[9px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-lg uppercase tracking-wider">
                        <Sparkles className="w-3 h-3 fill-white" />
                        RECOMENDADO
                      </span>
                    )}

                    <div>
                      {/* Name & price */}
                      <div className="mb-2">
                        <h3 className="text-base font-semibold text-ink mb-0.5">{plan.nombre}</h3>
                        <p className="text-ink-3 text-[10px] min-h-[32px] leading-relaxed mb-2">
                          {plan.descripcion}
                        </p>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-xl font-semibold text-ink">{plan.precio}</span>
                        </div>
                      </div>

                      <hr className="border-line my-2.5" />

                      {/* Features */}
                      <ul className="space-y-1.5 mb-4">
                        <li className="flex items-start gap-2 text-xs text-ink-2">
                          <Check className="w-3.5 h-3.5 text-success-ink shrink-0 mt-0.5" />
                          <span>Seguimiento de pacientes</span>
                        </li>
                        <li className="flex items-start gap-2 text-xs text-ink-2">
                          <Check className="w-3.5 h-3.5 text-success-ink shrink-0 mt-0.5" />
                          <span>{plan.limite_almacenamiento_gb} GB almacenamiento</span>
                        </li>
                        <li className="flex items-start gap-2 text-xs text-ink-2">
                          {plan.tiene_turnos ? (
                            <Check className="w-3.5 h-3.5 text-success-ink shrink-0 mt-0.5" />
                          ) : (
                            <span className="w-3.5 h-3.5 block select-none border border-line rounded-full shrink-0 mt-0.5"></span>
                          )}
                          <span className={plan.tiene_turnos ? '' : 'text-ink-3 line-through opacity-70'}>
                            Agenda de turnos
                          </span>
                        </li>
                        <li className="flex items-start gap-2 text-xs text-ink-2">
                          {plan.tiene_recordatorios_email ? (
                            <Check className="w-3.5 h-3.5 text-success-ink shrink-0 mt-0.5" />
                          ) : (
                            <span className="w-3.5 h-3.5 block select-none border border-line rounded-full shrink-0 mt-0.5"></span>
                          )}
                          <span className={plan.tiene_recordatorios_email ? '' : 'text-ink-3 line-through opacity-70'}>
                            Recordatorios por mail
                          </span>
                        </li>
                        <li className="flex items-start gap-2 text-xs text-ink-2">
                          {plan.tiene_odontograma ? (
                            <Check className="w-3.5 h-3.5 text-success-ink shrink-0 mt-0.5" />
                          ) : (
                            <span className="w-3.5 h-3.5 block select-none border border-line rounded-full shrink-0 mt-0.5"></span>
                          )}
                          <span className={plan.tiene_odontograma ? '' : 'text-ink-3 line-through opacity-70'}>
                            Odontograma interactivo
                          </span>
                        </li>
                        <li className="flex items-start gap-2 text-xs text-ink-2">
                          {plan.tiene_exportacion_pdf ? (
                            <Check className="w-3.5 h-3.5 text-success-ink shrink-0 mt-0.5" />
                          ) : (
                            <span className="w-3.5 h-3.5 block select-none border border-line rounded-full shrink-0 mt-0.5"></span>
                          )}
                          <span className={plan.tiene_exportacion_pdf ? '' : 'text-ink-3 line-through opacity-70'}>
                            Exportar historial a PDF
                          </span>
                        </li>
                      </ul>
                    </div>

                    <a
                      href={`https://wa.me/5492262512370?text=${encodeURIComponent(`Hola! Estoy interesado en el ${plan.nombre} de Odonloop.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-all duration-200 block text-center ${
                        isPremium
                          ? 'bg-accent hover:bg-accent-hover text-white shadow-sm'
                          : 'bg-subtle hover:bg-hover text-ink'
                      }`}
                    >
                      Me interesa
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlanModal;
