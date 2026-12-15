import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Button from '../components/Button';
import EstadoTurno from '../components/EstadoTurno';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Users, Lock, MessageCircle } from 'lucide-react';
import { authService } from '../api/authService';
import { userService } from '../api/userService';
import { getMisTurnos } from '../api/turnoService';
import { getMiStorage } from '../api/odontologoService';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { PlanModal } from '../components';
import LinkTurnos from '../components/LinkTurnos';
import { getToday } from '../utils/dateUtils';
import { linkRecordatorioTurno, nombrePacienteTurno } from '../utils/whatsapp';
import { trackEvent } from '../utils/analytics';
import { linkWhatsAppVentas } from '../config/marketing';

const HomeOdonto = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mostrarBienvenida, setMostrarBienvenida] = useState(() => Boolean(location.state?.bienvenida));
  const [userData, setUserData] = useState(() => authService.getUserData());
  const [planesModalOpen, setPlanesModalOpen] = useState(false);
  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fechaSeleccionada, setFechaSeleccionada] = useState(() => {
    return getToday();
  });

  // Storage
  const [storageInfo, setStorageInfo] = useState(null);

  useEffect(() => {
    if (!userData) {
      navigate('/login?tipo=odontologo');
      return;
    }
    if (userData.tipo_usuario !== 'odontologo') {
      navigate('/');
      return;
    }
  }, [navigate, userData]);

  useEffect(() => {
    const syncProfile = async () => {
      try {
        const latestProfile = await userService.getProfile();
        localStorage.setItem('user_data', JSON.stringify(latestProfile));
        setUserData(latestProfile);
      } catch (err) {
        console.error('Error syncing profile:', err);
      }
    };
    syncProfile();
    cargarTurnos();
    cargarStorage();
  }, []);

  const cargarTurnos = async () => {
    setLoading(true);
    try {
      const data = await getMisTurnos();
      setTurnos(data);
    } catch (err) {
      console.error('Error al cargar turnos:', err);
    } finally {
      setLoading(false);
    }
  };

  const cargarStorage = async () => {
    try {
      const data = await getMiStorage();
      setStorageInfo(data);
    } catch {
      // Silencioso - no es crítico
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const retrocederDia = () => {
    const fecha = new Date(fechaSeleccionada + 'T00:00:00');
    fecha.setDate(fecha.getDate() - 1);
    setFechaSeleccionada(fecha.toISOString().split('T')[0]);
  };

  const avanzarDia = () => {
    const fecha = new Date(fechaSeleccionada + 'T00:00:00');
    fecha.setDate(fecha.getDate() + 1);
    setFechaSeleccionada(fecha.toISOString().split('T')[0]);
  };

  const irHoy = () => {
    setFechaSeleccionada(getToday());
  };

  const formatearFechaLarga = (fechaStr) => {
    const fecha = new Date(fechaStr + 'T00:00:00');
    return fecha.toLocaleDateString('es-AR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
  };

  const formatearFecha = (fechaHoraStr) => {
    // fechaHoraStr viene como "YYYY-MM-DDTHH:MM:SS"
    const [, horaPart] = fechaHoraStr.split('T');
    const [hh, mm] = horaPart.split(':');
    return `${hh}:${mm} hs`;
  };

  if (!userData) {
    return null;
  }

  const turnosDelDia = turnos
    .filter(t => ['disponible', 'reservado', 'confirmado', 'completado'].includes(t.estado) && t.fecha_hora.split('T')[0] === fechaSeleccionada)
    .sort((a, b) => a.fecha_hora.localeCompare(b.fecha_hora));
  const citados = turnosDelDia.filter(t => t.estado === 'reservado' || t.estado === 'confirmado' || t.estado === 'completado');
  const libres = turnosDelDia.filter(t => t.estado === 'disponible');
  const esHoy = fechaSeleccionada === getToday();
  const tieneTurnos = Boolean(userData?.plan?.tiene_turnos);
  const usoStorage = storageInfo ? storageInfo.storage_used / storageInfo.storage_limit : 0;
  const tituloFecha = (() => {
    const t = formatearFechaLarga(fechaSeleccionada);
    return t.charAt(0).toUpperCase() + t.slice(1);
  })();

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-ink">
      <Navbar />

      <main className="flex-grow px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <header>
            <p className="text-xs font-medium text-ink-3">Inicio</p>
            <h1 className="mt-1 text-2xl font-semibold text-ink">Hola, {userData.first_name}</h1>
          </header>

          {/* Bienvenida al empezar la prueba gratis */}
          {mostrarBienvenida && (
            <section className="rounded-lg border border-line bg-surface p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-ink">Tu prueba gratis de 30 días ya empezó</h2>
                  <p className="mt-1 text-sm text-ink-3">Tres pasos para empezar a usar OdonLoop en el consultorio:</p>
                </div>
                <button type="button" onClick={() => setMostrarBienvenida(false)} className="text-sm text-ink-3 hover:text-ink cursor-pointer">Cerrar</button>
              </div>
              <ol className="mt-4 grid gap-3 text-sm text-ink-2 sm:grid-cols-3">
                <li className="rounded-md border border-line px-3 py-2.5"><span className="font-medium text-ink">1. Pacientes.</span> Cargalos en <Link to="/mis-pacientes" className="text-accent-ink hover:underline">Pacientes</Link>.</li>
                <li className="rounded-md border border-line px-3 py-2.5"><span className="font-medium text-ink">2. Horarios.</span> Generalos en la <Link to="/gestion-turnos" className="text-accent-ink hover:underline">Agenda</Link>.</li>
                <li className="rounded-md border border-line px-3 py-2.5"><span className="font-medium text-ink">3. Recordatorios.</span> Mandalos por WhatsApp con un click.</li>
              </ol>
              <a
                href={linkWhatsAppVentas(`Hola! Empecé la prueba de OdonLoop (${userData?.email}) y tengo una consulta para empezar.`)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('contact', { origen: 'bienvenida' })}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-accent-ink hover:underline"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                ¿Dudas para empezar? Escribinos por WhatsApp
              </a>
            </section>
          )}

          <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
            {/* Turnos del día */}
            <section className="min-w-0 flex-1 rounded-lg border border-line bg-surface">
              {tieneTurnos ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
                    <div>
                      <h2 className="text-base font-semibold text-ink">{esHoy ? 'Turnos de hoy' : tituloFecha}</h2>
                      <p className="text-xs text-ink-3">
                        {esHoy && <>{tituloFecha} · </>}{citados.length} {citados.length === 1 ? 'paciente citado' : 'pacientes citados'} · {libres.length} {libres.length === 1 ? 'horario libre' : 'horarios libres'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="inline-flex h-8 overflow-hidden rounded-md border border-line-strong bg-surface">
                        <button type="button" onClick={retrocederDia} aria-label="Día anterior" className="px-2 text-ink-2 hover:bg-hover cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
                        <button type="button" onClick={irHoy} disabled={esHoy} className="border-x border-line-strong px-2.5 text-xs font-medium text-ink hover:bg-hover disabled:text-ink-3 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default">Hoy</button>
                        <button type="button" onClick={avanzarDia} aria-label="Día siguiente" className="px-2 text-ink-2 hover:bg-hover cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
                      </div>
                      <Link to="/gestion-turnos" className="inline-flex h-8 items-center rounded-md px-2.5 text-sm font-medium text-accent-ink hover:bg-accent-soft">
                        Ir a la agenda
                      </Link>
                    </div>
                  </div>

                  {loading && !turnos.length ? (
                    <p className="px-4 py-12 text-center text-sm text-ink-3">Cargando turnos…</p>
                  ) : turnosDelDia.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <p className="text-sm font-medium text-ink">No hay turnos para este día.</p>
                      <p className="mt-1 text-sm text-ink-3">
                        Generá horarios libres desde la <Link to="/gestion-turnos" className="text-accent-ink hover:underline">Agenda</Link>.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-line">
                      {turnosDelDia.map(turno => {
                        const libre = turno.estado === 'disponible';
                        return (
                          <li key={turno.id} className="flex items-center gap-4 px-4 py-3">
                            <span className={`w-12 shrink-0 font-mono text-[13px] ${libre ? 'text-ink-3' : 'text-ink'}`}>{formatearFecha(turno.fecha_hora).replace(' hs', '')}</span>
                            <div className="min-w-0 flex-1">
                              {libre ? (
                                <p className="text-sm text-ink-3">Horario libre{!turno.visible && ' · oculto en el link'}</p>
                              ) : (
                                <>
                                  <p className="truncate text-sm font-medium text-ink">{nombrePacienteTurno(turno) || 'Paciente sin nombre'}</p>
                                  <p className="truncate text-xs text-ink-3">{[turno.motivo, `${turno.duracion_minutos} min`].filter(Boolean).join(' · ')}</p>
                                </>
                              )}
                            </div>
                            <EstadoTurno estado={turno.estado} />
                            {!libre && turno.estado !== 'completado' && (
                              <a
                                href={linkRecordatorioTurno(turno, userData)}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => trackEvent('recordatorio_whatsapp')}
                                title="Enviar recordatorio por WhatsApp"
                                className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-md border border-line-strong px-2.5 text-xs font-medium text-ink hover:bg-hover"
                              >
                                <MessageCircle className="w-3.5 h-3.5 text-success-ink" aria-hidden="true" />
                                Recordar
                              </a>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </>
              ) : (
                <div className="px-6 py-10">
                  <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
                    <Lock className="w-4 h-4 text-ink-3" aria-hidden="true" />
                    La agenda de turnos está en el Plan Medio y Premium
                  </h2>
                  <p className="mt-2 max-w-xl text-sm text-ink-3">
                    Con la agenda tus pacientes sacan turno online y reciben recordatorios automáticos por email 24 horas antes.
                  </p>
                  <Button className="mt-4" onClick={() => setPlanesModalOpen(true)}>Ver planes</Button>
                </div>
              )}
            </section>

            {/* Columna lateral */}
            <aside className="flex w-full flex-col gap-6 xl:w-80 xl:shrink-0">
              <nav aria-label="Accesos" className="rounded-lg border border-line bg-surface">
                <Link to="/mis-pacientes" className="flex items-center gap-3 border-b border-line px-4 py-3 hover:bg-subtle">
                  <Users className="w-4 h-4 text-ink-3" aria-hidden="true" />
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-ink">Pacientes</span>
                    <span className="block text-xs text-ink-3">Fichas, seguimientos y odontogramas</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-ink-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => (tieneTurnos ? navigate('/gestion-turnos') : setPlanesModalOpen(true))}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-subtle cursor-pointer"
                >
                  <CalendarIcon className="w-4 h-4 text-ink-3" aria-hidden="true" />
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-ink">Agenda</span>
                    <span className="block text-xs text-ink-3">{tieneTurnos ? 'Turnos, horarios libres y recordatorios' : 'Disponible en Plan Medio y Premium'}</span>
                  </span>
                  {tieneTurnos ? <ChevronRight className="w-4 h-4 text-ink-4" aria-hidden="true" /> : <Lock className="w-4 h-4 text-ink-4" aria-hidden="true" />}
                </button>
              </nav>

              <LinkTurnos userData={userData} compacto />

              {storageInfo && (
                <section className="rounded-lg border border-line bg-surface p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-sm font-semibold text-ink">Almacenamiento</h2>
                    <span className="text-xs text-ink-3 tabular">{Math.round(usoStorage * 100)}%</span>
                  </div>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-hover" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(usoStorage * 100)} aria-label="Espacio usado">
                    <div
                      className={`h-full rounded-full ${usoStorage > 0.9 ? 'bg-danger' : usoStorage > 0.7 ? 'bg-warning' : 'bg-accent'}`}
                      style={{ width: `${Math.min(100, usoStorage * 100)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-ink-3 tabular">
                    {formatBytes(storageInfo.storage_used)} de {formatBytes(storageInfo.storage_limit)} · {formatBytes(storageInfo.storage_available)} libres
                  </p>
                </section>
              )}
            </aside>
          </div>
        </div>
      </main>
      <PlanModal isOpen={planesModalOpen} onClose={() => setPlanesModalOpen(false)} />
      <Footer />
    </div>
  );
};

export default HomeOdonto;
