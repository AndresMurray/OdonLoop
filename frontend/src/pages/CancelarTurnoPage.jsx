import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarX2, CheckCircle2, Loader2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getReservaParaCancelar, cancelarReserva } from '../api/publicoService';
import { trackEvent } from '../utils/analytics';

const ZONA = 'America/Argentina/Buenos_Aires';
const TARJETA = 'rounded-lg border border-line bg-surface shadow-sm p-6 md:p-8 space-y-5';

/** El paciente cancela su reserva online con el link que recibió. */
const CancelarTurnoPage = () => {
  const { token } = useParams();
  const [info, setInfo] = useState(null);
  const [estado, setEstado] = useState('cargando'); // cargando | listo | invalido | cancelado
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getReservaParaCancelar(token)
      .then((data) => { setInfo(data); setEstado('listo'); })
      .catch(() => setEstado('invalido'));
  }, [token]);

  const cancelar = async () => {
    setEnviando(true);
    setError('');
    try {
      await cancelarReserva(token);
      trackEvent('reserva_online_cancelada');
      setEstado('cancelado');
    } catch (e) {
      setError(e.message || 'No pudimos cancelar el turno. Probá de nuevo.');
    } finally {
      setEnviando(false);
    }
  };

  const fecha = info && new Date(info.turno.fecha_hora);
  const cuando = fecha && `${fecha.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: ZONA })} a las ${fecha.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: ZONA })} hs`;
  const linkOtroTurno = info?.odontologo?.slug ? `/turnos/${info.odontologo.slug}` : '/';

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-ink">
      <Navbar />
      <main className="flex-grow w-full max-w-xl mx-auto px-4 py-12">
        {estado === 'cargando' && <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent-ink" /></div>}

        {estado === 'invalido' && (
          <div className={`${TARJETA} text-center`}>
            <CalendarX2 className="w-10 h-10 mx-auto text-ink-3" />
            <h1 className="text-xl font-semibold">Este link ya no es válido</h1>
            <p className="text-ink-3">Puede que el turno ya se haya cancelado. Si tenés dudas, comunicate con el consultorio.</p>
          </div>
        )}

        {estado === 'listo' && (
          <div className={TARJETA}>
            <CalendarX2 className="w-10 h-10 text-danger-ink" />
            <h1 className="text-2xl font-semibold">Cancelar turno</h1>
            <p className="text-ink-2">
              Turno de <strong>{info.paciente}</strong> con <strong>{info.odontologo.nombre_completo}</strong>, el {cuando}.
            </p>
            {info.cancelable ? (
              <>
                <p className="text-sm text-ink-3">Al cancelarlo, el horario queda libre para otro paciente.</p>
                {error && <p className="rounded-lg bg-danger-soft text-danger-ink border border-danger-line px-4 py-3 text-sm">{error}</p>}
                <button
                  onClick={cancelar}
                  disabled={enviando}
                  className="w-full inline-flex items-center justify-center gap-2 bg-danger hover:bg-danger-hover text-white font-semibold rounded-lg py-4 disabled:opacity-60 cursor-pointer"
                >
                  {enviando && <Loader2 className="w-5 h-5 animate-spin" />}
                  Sí, cancelar mi turno
                </button>
              </>
            ) : (
              <p className="rounded-lg bg-warning-soft text-warning-ink border border-warning-line px-4 py-3 text-sm">
                Este turno ya no se puede cancelar desde acá. Comunicate con el consultorio.
              </p>
            )}
          </div>
        )}

        {estado === 'cancelado' && (
          <div className={`${TARJETA} text-center`}>
            <CheckCircle2 className="w-10 h-10 mx-auto text-success-ink" />
            <h1 className="text-2xl font-semibold">Turno cancelado</h1>
            <p className="text-ink-3">Le avisamos al consultorio. ¡Gracias por avisar!</p>
            <Link to={linkOtroTurno} className="inline-flex items-center justify-center bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg px-5 py-3">
              Elegir otro horario
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default CancelarTurnoPage;
