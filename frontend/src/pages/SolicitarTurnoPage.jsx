import { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { getTurnosDisponibles, reservarTurno, getMisTurnos, cancelarTurno } from '../api/turnoService';
import { getOdontologos } from '../api/odontologoService';
import { authService } from '../api/authService';
import { Search, UserRound } from 'lucide-react';
import Button from '../components/Button';
import { Card } from '../components/Card';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Pagination from '../components/Pagination';
import ConfirmModal from '../components/ConfirmModal';
import LoadingModal from '../components/LoadingModal';
import TurnoCalendar from '../components/TurnoCalendar';
import { getToday } from '../utils/dateUtils';

// Normalizar texto: minúsculas + sin tildes
const normalizar = (str) =>
  str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const SolicitarTurnoPage = () => {
  const location = useLocation();
  const vistaInicial = location.state?.vistaInicial || 'buscar';
  const [odontologos, setOdontologos] = useState([]);
  const [searchOdontologo, setSearchOdontologo] = useState('');
  const [odontologoSeleccionado, setOdontologoSeleccionado] = useState(null);
  const [mostrarResultados, setMostrarResultados] = useState(false);
  const [turnosDisponibles, setTurnosDisponibles] = useState([]);
  const [misTurnos, setMisTurnos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [vistaActual, setVistaActual] = useState(vistaInicial); // 'buscar' o 'misTurnos'
  const [motivo, setMotivo] = useState('');
  const [turnoSeleccionado, setTurnoSeleccionado] = useState(null);
  const [fechaFiltro, setFechaFiltro] = useState(() => {
    // Por defecto mostrar la fecha de hoy
    return getToday();
  });
  const [paginaActual, setPaginaActual] = useState(1);
  const [paginaActualDisponibles, setPaginaActualDisponibles] = useState(1);
  const turnosPorPagina = 5;
  const turnosDisponiblesPorPagina = 6;
  const [confirmModal, setConfirmModal] = useState({ open: false, turnoId: null });
  const [filtroMisTurnos, setFiltroMisTurnos] = useState('futuros'); // 'futuros' o 'pasados'
  const [reservaModal, setReservaModal] = useState({ open: false, status: 'loading', message: '' });

  const userData = authService.getUserData();

  // Filtrar odontólogos con normalización (case + accent insensitive)
  const odontologosFiltrados = useMemo(() => {
    const term = searchOdontologo.trim();
    if (!term) return [];
    const termNorm = normalizar(term);
    return odontologos.filter(o => {
      const nombreCompleto = normalizar(`${o.user.first_name} ${o.user.last_name}`);
      const especialidad = normalizar(o.especialidad || '');
      return nombreCompleto.includes(termNorm) || especialidad.includes(termNorm);
    });
  }, [searchOdontologo, odontologos]);

  useEffect(() => {
    cargarOdontologos();
    cargarMisTurnos();
  }, []);

  useEffect(() => {
    // Resetear paginación cuando cambia la vista
    setPaginaActual(1);
  }, [vistaActual]);

  useEffect(() => {
    // Resetear paginación de disponibles cuando cambia la fecha o búsqueda
    setPaginaActualDisponibles(1);
  }, [fechaFiltro, turnosDisponibles]);

  const cargarOdontologos = async () => {
    try {
      const data = await getOdontologos();
      setOdontologos(data);
    } catch (err) {
    }
  };

  const cargarMisTurnos = async () => {
    try {
      const data = await getMisTurnos();
      setMisTurnos(data);
      setPaginaActual(1); // Resetear a la primera página cuando cargan los turnos
    } catch (err) {
    }
  };

  const buscarTurnos = async (odontologoId) => {
    if (!odontologoId) return;

    setLoading(true);
    setError('');
    try {
      const data = await getTurnosDisponibles(odontologoId);
      setTurnosDisponibles(data);
      if (data.length === 0) {
        setError('No hay turnos disponibles para este odontólogo');
      }
    } catch (err) {
      setError('Error al buscar turnos disponibles');
    } finally {
      setLoading(false);
    }
  };

  const handleSeleccionarOdontologo = (odontologo) => {
    setOdontologoSeleccionado(odontologo);
    setSearchOdontologo(`${odontologo.user.first_name} ${odontologo.user.last_name}`);
    setMostrarResultados(false);
    buscarTurnos(odontologo.id);
  };

  // Verificar si el paciente ya tiene un turno activo con el odontólogo seleccionado
  const turnoExistenteConOdontologo = useMemo(() => {
    if (!odontologoSeleccionado) return null;
    const hoy = getToday();
    return misTurnos.find(t => {
      if (t.estado !== 'reservado' && t.estado !== 'confirmado') return false;
      const [fechaStr] = t.fecha_hora.split('T');
      if (fechaStr < hoy) return false;
      return t.odontologo && String(t.odontologo.id) === String(odontologoSeleccionado.id);
    });
  }, [misTurnos, odontologoSeleccionado]);

  const handleReservarTurno = async (turnoId) => {
    setReservaModal({ open: true, status: 'loading', message: '' });
    setError('');
    setSuccess('');

    try {
      await reservarTurno(turnoId, motivo);
      setReservaModal({ open: true, status: 'success', message: '¡Tu turno fue reservado exitosamente!' });
      setTurnoSeleccionado(null);
      setMotivo('');
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Error al reservar el turno';
      setReservaModal({ open: true, status: 'error', message: errorMsg });
    }
  };

  const handleCerrarReservaModal = () => {
    const wasSuccess = reservaModal.status === 'success';
    setReservaModal({ open: false, status: 'loading', message: '' });
    if (wasSuccess) {
      cargarMisTurnos();
      setVistaActual('misTurnos');
    }
  };

  const handleCancelarTurno = async (turnoId) => {
    setConfirmModal({ open: true, turnoId });
  };

  const confirmarCancelacion = async () => {
    const turnoId = confirmModal.turnoId;
    setConfirmModal({ open: false, turnoId: null });

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await cancelarTurno(turnoId);
      setSuccess('Turno cancelado exitosamente');
      cargarMisTurnos();
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al cancelar el turno');
    } finally {
      setLoading(false);
    }
  };

  const formatearFecha = (fechaHora) => {
    // El backend ya envía la fecha en hora local de Argentina
    // Simplemente parseamos sin conversión de timezone
    const fecha = new Date(fechaHora);

    return fecha.toLocaleDateString('es-AR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  const avanzarDia = () => {
    const fecha = new Date(fechaFiltro);
    fecha.setDate(fecha.getDate() + 1);
    setFechaFiltro(fecha.toISOString().split('T')[0]);
  };

  const retrocederDia = () => {
    const fecha = new Date(fechaFiltro);
    fecha.setDate(fecha.getDate() - 1);
    setFechaFiltro(fecha.toISOString().split('T')[0]);
  };

  const irHoy = () => {
    setFechaFiltro(getToday());
  };

  const getTurnosFiltrados = () => {
    return turnosDisponibles.filter(turno => {
      const fechaTurno = new Date(turno.fecha_hora);
      const fechaFiltroDate = new Date(fechaFiltro + 'T00:00:00');

      // Comparar solo la fecha (día/mes/año) en hora local
      return fechaTurno.getFullYear() === fechaFiltroDate.getFullYear() &&
        fechaTurno.getMonth() === fechaFiltroDate.getMonth() &&
        fechaTurno.getDate() === fechaFiltroDate.getDate();
    });
  };

  const getTurnosDisponiblesPaginados = () => {
    const turnosFiltrados = getTurnosFiltrados();
    const inicio = (paginaActualDisponibles - 1) * turnosDisponiblesPorPagina;
    const fin = inicio + turnosDisponiblesPorPagina;
    return turnosFiltrados.slice(inicio, fin);
  };

  const totalPaginasDisponibles = Math.ceil(getTurnosFiltrados().length / turnosDisponiblesPorPagina);

  const getEstadoColor = (estado) => {
    const colores = {
      disponible: 'bg-success-soft text-success-ink',
      reservado: 'bg-accent-soft text-accent-ink',
      confirmado: 'bg-accent-soft text-accent-ink',
      completado: 'bg-subtle text-ink',
      cancelado: 'bg-danger-soft text-danger-ink'
    };
    return colores[estado] || 'bg-subtle text-ink';
  };

  const getTurnosOrganizados = () => {
    const ahora = new Date();

    if (filtroMisTurnos === 'futuros') {
      return misTurnos.filter(t => {
        const fechaTurno = new Date(t.fecha_hora);
        return fechaTurno > ahora && (t.estado === 'reservado' || t.estado === 'confirmado');
      }).sort((a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora));
    } else {
      return misTurnos.filter(t => {
        const fechaTurno = new Date(t.fecha_hora);
        return fechaTurno <= ahora || t.estado === 'completado' || t.estado === 'cancelado';
      }).sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora));
    }
  };

  const getTurnosPaginados = () => {
    const turnosOrganizados = getTurnosOrganizados();
    const inicio = (paginaActual - 1) * turnosPorPagina;
    const fin = inicio + turnosPorPagina;
    return turnosOrganizados.slice(inicio, fin);
  };

  const totalPaginas = Math.ceil(getTurnosOrganizados().length / turnosPorPagina);

  // Mapa de turnos disponibles por día para el calendario (solo hoy y futuro)
  const turnosDisponiblesPorDia = useMemo(() => {
    const hoy = getToday();
    const mapa = {};
    turnosDisponibles.forEach(t => {
      const fechaTurno = new Date(t.fecha_hora);
      const dateStr = `${fechaTurno.getFullYear()}-${String(fechaTurno.getMonth() + 1).padStart(2, '0')}-${String(fechaTurno.getDate()).padStart(2, '0')}`;
      if (dateStr >= hoy) {
        mapa[dateStr] = (mapa[dateStr] || 0) + 1;
      }
    });
    return mapa;
  }, [turnosDisponibles]);

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-ink">
      
      <Navbar />
      <div className="flex-grow p-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-ink">Solicitar turno</h1>
              <p className="text-ink-3 font-semibold text-sm mt-1">{userData.nombre} {userData.apellido}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-6 flex flex-col sm:flex-row gap-2 sm:gap-4">
            <button
              onClick={() => setVistaActual('buscar')}
              className={`px-4 sm:px-6 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base ${vistaActual === 'buscar'
                ? 'bg-accent text-white'
                : 'bg-surface border border-line text-ink-2 hover:bg-surface hover:text-ink'
                }`}
            >
              Buscar turnos
            </button>
            <button
              onClick={() => setVistaActual('misTurnos')}
              className={`px-4 sm:px-6 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base ${vistaActual === 'misTurnos'
                ? 'bg-accent text-white'
                : 'bg-surface border border-line text-ink-2 hover:bg-surface hover:text-ink'
                }`}
            >
              Mis turnos ({misTurnos.filter(t => {
                const [fechaStr] = t.fecha_hora.split('T');
                const hoy = getToday();
                return fechaStr >= hoy && (t.estado === 'reservado' || t.estado === 'confirmado');
              }).length})
            </button>
          </div>

          {/* Mensajes */}
          {error && (
            <div className="mb-4 p-4 bg-danger-soft border border-danger-line text-danger-ink rounded-lg">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-4 bg-success-soft border border-success-line text-success-ink rounded-lg">
              {success}
            </div>
          )}

          {/* Vista Buscar Turnos */}
          {vistaActual === 'buscar' && (
            <div className="space-y-6">
              {/* Seleccionar Odontólogo */}
              <Card className="p-6 sm:p-8">
                <h2 className="text-2xl font-semibold mb-4 text-ink">Buscar odontólogo</h2>
                
                {!odontologoSeleccionado ? (
                  <div className="space-y-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-3" />
                      <input
                        type="text"
                        placeholder="Empezá a escribir el nombre del odontólogo..."
                        value={searchOdontologo}
                        onChange={(e) => {
                          setSearchOdontologo(e.target.value);
                          setMostrarResultados(true);
                        }}
                        onFocus={() => setMostrarResultados(true)}
                        autoFocus
                        className="w-full pl-10 pr-4 py-3 bg-canvas border border-line text-ink rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent text-base placeholder-ink-4"
                      />
                    </div>

                    {/* Resultados de búsqueda */}
                    {mostrarResultados && searchOdontologo.trim() && (
                      <div className="border border-line bg-subtle rounded-lg shadow-sm max-h-80 overflow-y-auto">
                        {odontologosFiltrados.length === 0 ? (
                          <div className="p-6 text-center text-ink-3">
                            <UserRound className="w-12 h-12 text-ink-3 mx-auto mb-2" />
                            <p>No se encontró ningún odontólogo</p>
                          </div>
                        ) : (
                          <div className="divide-y divide-line">
                            {odontologosFiltrados.map((odontologo) => (
                              <button
                                key={odontologo.id}
                                onClick={() => handleSeleccionarOdontologo(odontologo)}
                                className="w-full p-4 text-left hover:bg-surface hover:text-ink transition-colors flex items-center gap-3 bg-transparent"
                              >
                                <UserRound className="w-8 h-8 text-accent-ink shrink-0" />
                                <div>
                                  <p className="font-semibold text-ink">
                                    {odontologo.user.first_name} {odontologo.user.last_name}
                                  </p>
                                  <p className="text-sm text-ink-3">{odontologo.especialidad}</p>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-accent-soft border border-accent-line rounded-lg p-4">
                      <div className="flex items-center gap-3">
                        <UserRound className="w-8 h-8 text-accent-ink shrink-0" />
                        <div className="flex-1">
                          <p className="font-semibold text-ink">
                            {odontologoSeleccionado.user.first_name} {odontologoSeleccionado.user.last_name}
                          </p>
                          <p className="text-sm text-ink-2">{odontologoSeleccionado.especialidad}</p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setOdontologoSeleccionado(null);
                            setSearchOdontologo('');
                            setTurnosDisponibles([]);
                            setError('');
                          }}
                        >
                          Cambiar
                        </Button>
                      </div>
                    </div>
                    {loading && (
                      <div className="text-center py-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-line mx-auto"></div>
                        <p className="mt-2 text-ink-3 text-sm font-semibold">Cargando turnos disponibles...</p>
                      </div>
                    )}
                  </div>
                )}
              </Card>

              {/* Turnos Disponibles */}
              {turnosDisponibles.length > 0 && (
                <Card className="p-6 sm:p-8">
                  <div className="mb-4">
                    <h2 className="text-2xl font-semibold mb-4 text-ink">
                      Turnos disponibles
                    </h2>

                    {/* Calendario */}
                    <TurnoCalendar
                      turnosPorDia={turnosDisponiblesPorDia}
                      fechaSeleccionada={fechaFiltro}
                      onSelectFecha={setFechaFiltro}
                      highlightColor="green"
                      label="disponibles"
                      showTotal={false}
                    />

                    {/* Separador */}
                    <div className="h-px bg-subtle mt-2 mb-4"></div>

                    {/* Navegación por día */}
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-2">
                      {/* Mobile: Layout vertical */}
                      <div className="md:hidden w-full space-y-3">
                        <div className="flex gap-2">
                          <div className="flex-1 px-3 py-2 bg-surface border border-line rounded-lg text-center font-semibold text-ink shadow-sm flex items-center justify-center">
                            {new Date(fechaFiltro + 'T00:00:00').toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                          </div>
                          <Button
                            size="sm"
                            onClick={irHoy}
                            className="whitespace-nowrap shadow-sm"
                          >
                            Hoy
                          </Button>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={retrocederDia}
                            className="flex-1 bg-surface border border-line hover:bg-hover transition-all duration-150 text-ink rounded-lg px-4 py-1.5 text-sm font-semibold shadow-sm cursor-pointer"
                          >
                            ← Anterior
                          </button>
                          <button
                            onClick={avanzarDia}
                            className="flex-1 bg-surface border border-line hover:bg-hover transition-all duration-150 text-ink rounded-lg px-4 py-1.5 text-sm font-semibold shadow-sm cursor-pointer"
                          >
                            Siguiente →
                          </button>
                        </div>
                      </div>

                      {/* Desktop: Layout horizontal */}
                      <button
                        onClick={retrocederDia}
                        className="hidden md:block shrink-0 bg-surface border border-line hover:bg-hover transition-all duration-150 text-ink rounded-lg px-4 py-1.5 text-sm font-semibold shadow-sm cursor-pointer"
                      >
                        ← Día Anterior
                      </button>

                      <div className="hidden md:flex items-center gap-3">
                        <div className="px-4 py-2 bg-surface border border-line rounded-lg text-center font-semibold text-ink shadow-sm flex items-center justify-center min-w-[120px]">
                          {new Date(fechaFiltro + 'T00:00:00').toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                        </div>
                        <Button
                          size="sm"
                          onClick={irHoy}
                          variant="primary"
                          className="px-4 shadow-sm"
                        >
                          Hoy
                        </Button>
                      </div>

                      <button
                        onClick={avanzarDia}
                        className="hidden md:block shrink-0 bg-surface border border-line hover:bg-hover transition-all duration-150 text-ink rounded-lg px-4 py-1.5 text-sm font-semibold shadow-sm cursor-pointer"
                      >
                        Día siguiente →
                      </button>
                    </div>

                    <p className="text-sm text-ink-2 mt-3 text-center">
                      Mostrando <span className="font-semibold">{getTurnosFiltrados().length}</span> turnos disponibles para el {new Date(fechaFiltro + 'T00:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>

                {getTurnosFiltrados().length === 0 ? (
                  <p className="text-ink-3 text-center py-8">No hay turnos disponibles para esta fecha</p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {getTurnosDisponiblesPaginados().map((turno) => (
                        <div
                          key={turno.id}
                          className="p-4 bg-subtle rounded-lg border border-line hover:border-accent transition-colors animate-fadeIn"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <p className="font-semibold text-ink">
                                {formatearFecha(turno.fecha_hora)}
                              </p>
                              <p className="text-sm text-ink-3">
                                Duración: {turno.duracion_minutos} minutos
                              </p>
                              {turno.motivo && (
                                <p className="text-sm text-ink-3 mt-1">{turno.motivo}</p>
                              )}
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getEstadoColor(turno.estado)}`}>
                              {turno.estado}
                            </span>
                          </div>

                            {turnoSeleccionado === turno.id ? (
                              <div className="space-y-3 mt-4">
                                {turnoExistenteConOdontologo && (
                                  <div className="p-3 bg-warning-soft border border-warning-line rounded-lg">
                                    <p className="text-sm text-warning-ink font-semibold">
                                      Ya tenés un turno {turnoExistenteConOdontologo.estado} con {turnoExistenteConOdontologo.odontologo.nombre_completo} para el {formatearFecha(turnoExistenteConOdontologo.fecha_hora)}.
                                    </p>
                                    <p className="text-xs text-warning-ink mt-1">
                                      Estás por sacar un turno adicional con el mismo odontólogo.
                                    </p>
                                  </div>
                                )}
                                <textarea
                                  value={motivo}
                                  onChange={(e) => setMotivo(e.target.value)}
                                  placeholder="Motivo de la consulta (opcional)"
                                  className="w-full px-3 py-2 bg-canvas border border-line text-ink rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent placeholder-ink-4"
                                  rows="2"
                                />
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    onClick={() => handleReservarTurno(turno.id)}
                                    disabled={loading}
                                  >
                                    Confirmar reserva
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => {
                                      setTurnoSeleccionado(null);
                                      setMotivo('');
                                    }}
                                  >
                                    Cancelar
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                className="w-full mt-3"
                                onClick={() => setTurnoSeleccionado(turno.id)}
                              >
                                Reservar este turno
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Paginación */}
                      {totalPaginasDisponibles > 1 && (
                        <div className="mt-6">
                          <Pagination
                            currentPage={paginaActualDisponibles}
                            totalPages={totalPaginasDisponibles}
                            onPageChange={setPaginaActualDisponibles}
                            itemsPerPage={turnosDisponiblesPorPagina}
                            totalItems={getTurnosFiltrados().length}
                          />
                        </div>
                      )}
                    </>
                  )}
                </Card>
              )}
            </div>
          )}

          {/* Vista Mis turnos */}
          {vistaActual === 'misTurnos' && (
            <div className="space-y-6">
              <Card className="p-6 sm:p-8">
                <h2 className="text-2xl font-semibold mb-4 text-ink">Mis turnos</h2>

                {/* Filtro Futuros / Pasados */}
                <div className="flex gap-2 mb-4">
                  <button
                    onClick={() => { setFiltroMisTurnos('futuros'); setPaginaActual(1); }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filtroMisTurnos === 'futuros'
                      ? 'bg-accent text-white'
                      : 'bg-surface border border-line text-ink-2 hover:bg-surface hover:text-ink'
                      }`}
                  >
                    Próximos
                  </button>
                  <button
                    onClick={() => { setFiltroMisTurnos('pasados'); setPaginaActual(1); }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filtroMisTurnos === 'pasados'
                      ? 'bg-accent text-white'
                      : 'bg-surface border border-line text-ink-2 hover:bg-surface hover:text-ink'
                      }`}
                  >
                    Pasados
                  </button>
                </div>
                {misTurnos.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-ink-3 mb-4">No tienes turnos programados</p>
                    <Button onClick={() => setVistaActual('buscar')}>
                      Buscar turnos disponibles
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="space-y-4 mb-4">
                      {getTurnosPaginados().map((turno) => {
                        const hoy = getToday();
                        const [fechaTurnoStr] = turno.fecha_hora.split('T');
                        const esPasado = fechaTurnoStr < hoy;

                        return (
                          <div
                            key={turno.id}
                            className={`p-4 rounded-lg ${esPasado ? 'bg-subtle border border-line opacity-50' : 'bg-surface border border-line'}`}
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2 flex-wrap">
                                  <p className={`font-semibold ${esPasado ? 'text-ink-3' : 'text-ink'}`}>
                                    {formatearFecha(turno.fecha_hora)}
                                  </p>
                                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getEstadoColor(turno.estado)}`}>
                                    {turno.estado}
                                  </span>
                                  {esPasado && (
                                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-canvas border border-line text-ink-3">
                                      Pasado
                                    </span>
                                  )}
                                </div>
                                {turno.odontologo && (
                                  <p className={`text-sm ${esPasado ? 'text-ink-3' : 'text-ink-2'}`}>
                                    Odontólogo: {turno.odontologo.nombre_completo}
                                  </p>
                                )}
                                <p className={`text-sm ${esPasado ? 'text-ink-3' : 'text-ink-2'}`}>
                                  Duración: {turno.duracion_minutos} minutos
                                </p>
                                {turno.motivo && (
                                  <p className={`text-sm mt-1 ${esPasado ? 'text-ink-3' : 'text-ink-3'}`}>Motivo: {turno.motivo}</p>
                                )}
                              </div>
                              {!esPasado && (turno.estado === 'reservado' || turno.estado === 'confirmado') && (
                                <Button
                                  size="sm"
                                  variant="danger"
                                  onClick={() => handleCancelarTurno(turno.id)}
                                  disabled={loading}
                                >
                                  Cancelar
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <Pagination
                      currentPage={paginaActual}
                      totalPages={totalPaginas}
                      onPageChange={setPaginaActual}
                      itemsPerPage={turnosPorPagina}
                      totalItems={misTurnos.length}
                    />
                  </>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>
      <Footer />

      <ConfirmModal
        isOpen={confirmModal.open}
        onClose={() => setConfirmModal({ open: false, turnoId: null })}
        onConfirm={confirmarCancelacion}
        title="Cancelar Turno"
        message="¿Estás seguro de que querés cancelar este turno? Esta acción no se puede deshacer."
        confirmText="Sí, cancelar turno"
        cancelText="No, mantener turno"
        variant="danger"
      />

      <LoadingModal
        isOpen={reservaModal.open}
        status={reservaModal.status}
        message={reservaModal.message}
        onClose={handleCerrarReservaModal}
      />
    </div>
  );
};

export default SolicitarTurnoPage;
