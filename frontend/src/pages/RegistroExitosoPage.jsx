import { Link, useLocation } from 'react-router-dom';
import { Mail, CheckCircle2, Users, MessageCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { DIAS_PRUEBA, linkWhatsAppVentas } from '../config/marketing';
import { trackEvent } from '../utils/analytics';

const PASOS = [
  { icon: Mail, titulo: 'Confirmá tu email', texto: `Tocá "Confirmar cuenta" en el mail que te mandamos. Ahí arrancan tus ${DIAS_PRUEBA} días gratis.` },
  { icon: Users, titulo: 'Cargá tus pacientes', texto: 'Empezá por los de esta semana. Y compartí tu link de turnos: tus pacientes reservan solos, sin registrarse.' },
  { icon: MessageCircle, titulo: 'Recordá turnos por WhatsApp', texto: 'Con un click desde la agenda, para que no falten.' },
];

/** Después del registro: el odontólogo solo tiene que confirmar el email para empezar la prueba. */
const RegistroExitosoPage = () => {
  const { state } = useLocation();
  const email = state?.email;

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-ink">
      <Navbar />
      <main className="flex-grow flex items-center justify-center px-4 py-12 relative z-10">
        <div className="max-w-2xl w-full bg-surface rounded-lg border border-line p-8 md:p-10 shadow-sm text-center space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent-soft border border-accent-line">
              <Mail className="w-8 h-8 text-accent-ink" />
            </div>
            <h1 className="text-3xl md:text-4xl font-semibold">
              {state?.nombre ? `¡Listo, ${state.nombre}!` : '¡Listo!'} Revisá tu email
            </h1>
            <p className="text-ink-2 text-base md:text-lg leading-relaxed">
              Te enviamos un mail{email ? <> a <strong className="text-ink">{email}</strong></> : ''}.
              Tocá <strong className="text-ink">Confirmar cuenta</strong> y entrás directo a tu consultorio digital,
              con todas las funciones durante {DIAS_PRUEBA} días gratis.
            </p>
          </div>

          <ol className="grid gap-3 text-left">
            {PASOS.map(({ icon, titulo, texto }, i) => {
              const Icon = icon;
              return (
                <li key={titulo} className="flex gap-4 items-start bg-subtle border border-line rounded-lg p-4">
                  <span className="shrink-0 w-9 h-9 rounded-full bg-accent flex items-center justify-center font-semibold">{i + 1}</span>
                  <div>
                    <p className="font-semibold flex items-center gap-2"><Icon className="w-4 h-4 text-accent-ink" />{titulo}</p>
                    <p className="text-ink-3 text-sm">{texto}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="space-y-3 text-sm text-ink-3">
            <p className="flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success-ink" />
              El enlace vale 48 horas. Si no lo ves, revisá la carpeta de spam o{' '}
              <Link to="/reenviar-verificacion" className="text-accent-ink font-semibold hover:underline">pedí uno nuevo</Link>.
            </p>
            <a
              href={linkWhatsAppVentas(`Hola! Me registré en OdonLoop${email ? ` (${email})` : ''} y necesito ayuda para empezar.`)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('contact', { origen: 'registro_exitoso' })}
              className="inline-flex items-center gap-2 bg-success hover:bg-success-hover text-white font-semibold rounded-lg px-5 py-3 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              ¿Necesitás ayuda? Escribinos por WhatsApp
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RegistroExitosoPage;
