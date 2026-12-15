import { useNavigate } from 'react-router-dom';
import { Clock, Info, MessageCircle, UserPlus } from 'lucide-react';
import { authService } from '../api/authService';
import { linkWhatsAppVentas } from '../config/marketing';
import { trackEvent } from '../utils/analytics';

/** Franja bajo el navbar: cuenta demo o días restantes de la prueba gratis. */
const AvisoCuenta = () => {
  const navigate = useNavigate();
  const userData = authService.getUserData();
  const suscripcion = userData?.tipo_usuario === 'odontologo' ? userData.suscripcion : null;
  if (!suscripcion || (!suscripcion.es_demo && !suscripcion.en_prueba)) return null;

  if (suscripcion.es_demo) {
    const crearCuenta = () => {
      trackEvent('demo_crear_cuenta');
      authService.logout();
      navigate('/register/odontologo');
    };
    return (
      <div className="border-b border-info-line bg-info-soft text-info-ink">
        <div className="px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm">
          <span className="flex items-center gap-2 font-medium">
            <Info className="w-4 h-4" aria-hidden="true" />
            Estás usando una demo con datos de ejemplo. Probá todo lo que quieras.
          </span>
          <button
            onClick={crearCuenta}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-accent px-3 font-medium text-white hover:bg-accent-hover transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Crear mi cuenta gratis
          </button>
        </div>
      </div>
    );
  }

  const dias = suscripcion.dias_prueba_restantes ?? 0;
  const urgente = dias <= 7;
  return (
    <div className={`border-b ${urgente ? 'border-warning-line bg-warning-soft text-warning-ink' : 'border-line bg-surface text-ink-2'}`}>
      <div className="px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-sm">
        <span className="flex items-center gap-2 font-medium">
          <Clock className="w-4 h-4" />
          {dias === 1 ? 'Tu prueba gratis termina mañana.' : `Te quedan ${dias} días de prueba gratis.`}
        </span>
        <a
          href={linkWhatsAppVentas(`Hola! Estoy probando OdonLoop (${userData.email}) y quiero activar mi suscripción.`)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('contact', { origen: 'aviso_prueba' })}
          className="inline-flex items-center gap-1.5 font-medium text-accent-ink underline underline-offset-2 hover:no-underline"
        >
          <MessageCircle className="w-4 h-4" />
          Activar suscripción
        </a>
      </div>
    </div>
  );
};

export default AvisoCuenta;
