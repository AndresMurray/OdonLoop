/* eslint-disable no-unused-vars */
import { useState, useEffect, useMemo, Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { crearTurno, crearTurnosLote, getMisTurnos, cancelarTurno, completarTurno, actualizarTurno, getTurnosPorFecha, toggleVisibilidadTurno } from '../api/turnoService';
import { authService } from '../api/authService';
import Button from '../components/Button';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ConfirmModal from '../components/ConfirmModal';
import ModalAsignarPaciente from '../components/ModalAsignarPaciente';
import TurnoCalendar from '../components/TurnoCalendar';
import LinkTurnos from '../components/LinkTurnos';
import { getToday } from '../utils/dateUtils';
import { MessageCircle, ChevronLeft, ChevronRight, Plus, X, Eye, EyeOff, Trash2, Search, Loader2 } from 'lucide-react';
import EstadoTurno from '../components/EstadoTurno';
import { linkRecordatorioTurno, nombrePacienteTurno } from '../utils/whatsapp';
import { trackEvent } from '../utils/analytics';

const GestionTurnosOdonto = () => {
  const navigate = useNavigate();
  const [turnos, setTurnos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [modoCreacion, setModoCreacion] = useState('lote'); // 'individual' o 'lote'
  const [turnoEditando, setTurnoEditando] = useState(null);
  const [fechaFiltro, setFechaFiltro] = useState(() => {
    // Por defecto mostrar la fecha de hoy
    return getToday();
  }); // Filtro para turnos disponibles

  // Filtro de la agenda del día
  const [filtroAgenda, setFiltroAgenda] = useState('todos'); // 'todos' | 'reservados' | 'libres'

  // Estados para el modal de confirmación de cancelación
  const [modalCancelar, setModalCancelar] = useState({
    isOpen: false,
    turnoId: null,
    title: '',
    message: '',
    variant: 'danger'
  });

  // Estado para el modal de asignar paciente
  const [modalAsignarPaciente, setModalAsignarPaciente] = useState(false);

  // Estados para verificar horarios ocupados
  const [turnosDiaSeleccionado, setTurnosDiaSeleccionado] = useState([]);
  const [horarioOcupadoWarning, setHorarioOcupadoWarning] = useState('');

  // Estado del formulario para crear turno individual
  const [turnoIndividual, setTurnoIndividual] = useState({
    fecha: '',
    hora: '',
    duracion_minutos: 20,
    visible: true
  });

  // Estado del formulario para crear turnos en lote
  const [loteForm, setLoteForm] = useState({
    fecha_inicio: '',
    fecha_fin: '',
    hora_inicio: '08:00',
    hora_fin: '12:00',
    duracion_minutos: 20,
    dias_semana: [0, 1, 2, 3, 4], // Lunes a viernes por defecto
    visible: true
  });

  const userData = authService.getUserData();

  const diasSemanaOptions = [
    { value: 0, label: 'Lunes' },
    { value: 1, label: 'Martes' },
    { value: 2, label: 'Miércoles' },
    { value: 3, label: 'Jueves' },
    { value: 4, label: 'Viernes' },
    { value: 5, label: 'Sábado' },
    { value: 6, label: 'Domingo' }
  ];

  useEffect(() => {
    cargarTurnos();
  }, []);

  // Cargar turnos del día cuando se selecciona una fecha en el formulario individual
  useEffect(() => {
    if (showForm && modoCreacion === 'individual' && turnoIndividual.fecha) {
      cargarTurnosDia(turnoIndividual.fecha);
    }
  }, [showForm, modoCreacion, turnoIndividual.fecha]);

  const cargarTurnos = async () => {
    setLoading(true);
    try {
      const data = await getMisTurnos();
      setTurnos(data);
      setError('');
    } catch (err) {
      setError('Error al cargar los turnos');
    } finally {
      setLoading(false);
    }
  };

  // Cargar turnos de un día específico para verificar disponibilidad
  const cargarTurnosDia = async (fecha) => {
    if (!fecha) return;

    try {
      const data = await getTurnosPorFecha(fecha);
      setTurnosDiaSeleccionado(data);
    } catch (err) {
      setTurnosDiaSeleccionado([]);
    }
  };

  // Verificar si un horario está ocupado
  const verificarHorarioOcupado = (fecha, hora, duracion) => {
    if (!fecha || !hora || !turnosDiaSeleccionado.length) return false;

    const [horaInicio, minutoInicio] = hora.split(':').map(Number);
    const inicioMinutos = horaInicio * 60 + minutoInicio;
    const finMinutos = inicioMinutos + duracion;

    for (const turno of turnosDiaSeleccionado) {
      // Solo verificar turnos que no estén cancelados
      if (turno.estado === 'cancelado') continue;

      // Parsear directamente el string (formato: "2026-02-10T19:00:00")
      const [, horaStr] = turno.fecha_hora.split('T');
      const [turnoHora, turnoMinuto] = horaStr.split(':').map(Number);
      const turnoInicioMinutos = turnoHora * 60 + turnoMinuto;
      const turnoFinMinutos = turnoInicioMinutos + turno.duracion_minutos;

      // Verificar superposición
      if (inicioMinutos < turnoFinMinutos && finMinutos > turnoInicioMinutos) {
        return true;
      }
    }

    return false;
  };

  // Actualizar warning cuando cambie la hora o duración
  useEffect(() => {
    if (turnoIndividual.fecha && turnoIndividual.hora && turnoIndividual.duracion_minutos) {
      if (verificarHorarioOcupado(turnoIndividual.fecha, turnoIndividual.hora, parseInt(turnoIndividual.duracion_minutos))) {
        setHorarioOcupadoWarning('Este horario se superpone con un turno existente');
      } else {
        setHorarioOcupadoWarning('');
      }
    }
  }, [turnoIndividual.fecha, turnoIndividual.hora, turnoIndividual.duracion_minutos, turnosDiaSeleccionado]);

  const handleCrearTurnoIndividual = async (e) => {
    e.preventDefault();

    // Verificar si el horario está ocupado antes de enviar
    if (verificarHorarioOcupado(turnoIndividual.fecha, turnoIndividual.hora, parseInt(turnoIndividual.duracion_minutos))) {
      setError('El horario seleccionado se superpone con un turno existente. Por favor elige otro horario.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Crear fecha en formato ISO
      const fechaHora = `${turnoIndividual.fecha}T${turnoIndividual.hora}:00`;

      // Solo enviamos fecha_hora y duración, el backend obtiene el odontólogo del token
      const turnoData = {
        fecha_hora: fechaHora,
        duracion_minutos: parseInt(turnoIndividual.duracion_minutos),
        visible: turnoIndividual.visible
      };

      await crearTurno(turnoData);

      setSuccess('Turno creado exitosamente');
      setShowForm(false);
      setTurnoIndividual({
        fecha: '',
        hora: '',
        duracion_minutos: 20,
        visible: true
      });
      setTurnosDiaSeleccionado([]); // Limpiar turnos del día
      cargarTurnos();
    } catch (err) {
      // Intentar obtener el mensaje de error más específico
      let errorMessage = 'Error al crear el turno';

      if (err.response?.data) {
        if (typeof err.response.data === 'string') {
          errorMessage = err.response.data;
        } else if (err.response.data.detail) {
          errorMessage = err.response.data.detail;
        } else if (err.response.data.non_field_errors) {
          errorMessage = err.response.data.non_field_errors[0];
        } else if (err.response.data.fecha_hora) {
          errorMessage = `Error en fecha/hora: ${err.response.data.fecha_hora[0]}`;
        } else {
          errorMessage = JSON.stringify(err.response.data);
        }
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCrearTurnosLote = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await crearTurnosLote(loteForm);

      if (response.turnos_creados === 0) {
        setError(response.message || 'No se pudo crear ningún turno debido a conflictos de horario');
      } else if (response.conflictos > 0) {
        setSuccess(`${response.message}`);
      } else {
        setSuccess(response.message);
      }

      if (response.turnos_creados > 0) {
        setShowForm(false);
        setLoteForm({
          fecha_inicio: '',
          fecha_fin: '',
          hora_inicio: '08:00',
          hora_fin: '12:00',
          duracion_minutos: 20,
          dias_semana: [0, 1, 2, 3, 4],
          visible: true
        });
        cargarTurnos();
      }
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.detail || err.response?.data?.error || 'Error al crear los turnos');
    } finally {
      setLoading(false);
    }
  };

  const handleDiasSemanaChange = (dia) => {
    setLoteForm(prev => {
      const dias = prev.dias_semana.includes(dia)
        ? prev.dias_semana.filter(d => d !== dia)
        : [...prev.dias_semana, dia];
      return { ...prev, dias_semana: dias.sort() };
    });
  };

  const handleEditarTurno = (turno) => {
    // El backend envía fecha_hora en formato: "2026-02-10T19:00:00" (hora Argentina, sin timezone)
    // Parsear directamente el string sin conversión de timezone
    const [fechaStr, horaStr] = turno.fecha_hora.split('T');
    const [año, mes, dia] = fechaStr.split('-');
    const [hora, minuto] = horaStr.split(':');

    setTurnoEditando({
      id: turno.id,
      fecha: fechaStr, // Ya viene en formato YYYY-MM-DD
      hora: `${hora}:${minuto}`, // HH:MM
      duracion_minutos: turno.duracion_minutos,
      estado: turno.estado,
      paciente_id: turno.paciente?.id || null,
      paciente_nombre: turno.paciente?.nombre_completo || '',
      nombre_paciente_manual: turno.nombre_paciente_manual || '',
      apellido_paciente_manual: turno.apellido_paciente_manual || '',
      telefono_paciente_manual: turno.telefono_paciente_manual || ''
    });
  };

  const handleSeleccionarPaciente = (paciente) => {
    setTurnoEditando(prev => ({
      ...prev,
      paciente_id: paciente.id,
      paciente_nombre: paciente.nombre_completo,
      estado: 'reservado',
      nombre_paciente_manual: '',
      apellido_paciente_manual: '',
      telefono_paciente_manual: ''
    }));
  };

  const handleQuitarPaciente = () => {
    setTurnoEditando(prev => ({
      ...prev,
      paciente_id: null,
      paciente_nombre: '',
      estado: 'disponible'
    }));
  };

  const handleGuardarEdicion = async () => {
    if (!turnoEditando) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const fechaHora = `${turnoEditando.fecha}T${turnoEditando.hora}:00`;
      const updateData = {
        fecha_hora: fechaHora,
        duracion_minutos: parseInt(turnoEditando.duracion_minutos)
      };

      // Si tiene paciente_id asignado (paciente registrado)
      if (turnoEditando.paciente_id) {
        updateData.paciente = turnoEditando.paciente_id;
        updateData.estado = 'reservado';
      }
      // Si se está marcando como reservado manualmente (sin usuario)
      else if (turnoEditando.estado === 'reservado') {
        updateData.estado = 'reservado';
        updateData.nombre_paciente_manual = turnoEditando.nombre_paciente_manual;
        updateData.apellido_paciente_manual = turnoEditando.apellido_paciente_manual;
        updateData.telefono_paciente_manual = turnoEditando.telefono_paciente_manual || null;
      }

      await actualizarTurno(turnoEditando.id, updateData);
      setSuccess('Turno actualizado exitosamente');
      setTurnoEditando(null);
      cargarTurnos();
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al actualizar el turno');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelarTurno = (turnoId) => {
    // Buscar el turno para determinar el tipo y mostrar mensaje apropiado
    const turno = turnos.find(t => t.id === turnoId);

    if (!turno) {
      setError('No se encontró el turno');
      return;
    }

    let title = '';
    let message = '';
    let variant = 'danger';

    // Determinar el tipo de turno y el mensaje de confirmación
    if (turno.estado === 'disponible') {
      // Turno no reservado
      title = 'Cancelar turno disponible';
      message = 'Este turno se sacará de la lista de turnos disponibles.\n\n¿Desea continuar con la cancelación?';
      variant = 'info';
    } else if (turno.paciente && turno.paciente.nombre_completo && turno.paciente.email) {
      // Turno con paciente registrado que TIENE email
      title = 'Cancelar turno';
      message = `Este turno está reservado para: ${turno.paciente.nombre_completo}\n\nSe enviará automáticamente un email al paciente notificando la cancelación.\n\n¿Desea continuar?`;
      variant = 'danger';
    } else if (turno.paciente && turno.paciente.nombre_completo) {
      // Turno con paciente registrado pero SIN email (creado manualmente)
      title = 'Cancelar turno';
      message = `Este turno está reservado para: ${turno.paciente.nombre_completo}\n\nIMPORTANTE: Este paciente no tiene email registrado. Deberá contactarse con el paciente para notificar la cancelación.\n\n¿Desea continuar?`;
      variant = 'warning';
    } else if (turno.nombre_paciente_manual && turno.apellido_paciente_manual) {
      // Turno con reserva manual antigua (campos nombre_paciente_manual)
      const nombreCompleto = `${turno.nombre_paciente_manual} ${turno.apellido_paciente_manual}`;
      title = 'Cancelar turno - Reserva manual';
      message = `Este turno está reservado para: ${nombreCompleto}\n\nIMPORTANTE: Deberá contactarse con el paciente para notificar la cancelación.\n\n¿Desea continuar?`;
      variant = 'warning';
    } else {
      // Caso por defecto
      title = 'Cancelar turno';
      message = '¿Está seguro de cancelar este turno?';
      variant = 'danger';
    }

    // Abrir el modal con la información apropiada
    setModalCancelar({
      isOpen: true,
      turnoId,
      title,
      message,
      variant
    });
  };

  const confirmarCancelacion = async () => {
    const turnoId = modalCancelar.turnoId;

    // Cerrar el modal
    setModalCancelar({ ...modalCancelar, isOpen: false });

    setLoading(true);
    try {
      const response = await cancelarTurno(turnoId);

      // Usar la respuesta del backend para determinar el mensaje de éxito
      if (response.is_manual_booking) {
        // Obtener el nombre del paciente según qué campos estén disponibles
        let nombreCompleto = '';
        if (response.nombre_paciente_manual && response.apellido_paciente_manual) {
          // Reserva manual antigua
          nombreCompleto = `${response.nombre_paciente_manual} ${response.apellido_paciente_manual}`.trim();
        } else if (response.paciente && response.paciente.nombre_completo) {
          // Paciente registrado sin email
          nombreCompleto = response.paciente.nombre_completo;
        } else {
          nombreCompleto = 'el paciente';
        }
        setSuccess(`Turno cancelado. IMPORTANTE: Debes avisar manualmente a ${nombreCompleto} sobre la cancelación.`);
      } else if (response.email_sent) {
        setSuccess('Turno cancelado exitosamente. Se ha enviado un email al paciente notificando la cancelación.');
      } else {
        // Turno disponible (sin paciente asignado) o sin necesidad de notificación
        setSuccess('Turno cancelado exitosamente.');
      }

      cargarTurnos();
    } catch (err) {
      setError('Error al cancelar el turno');
    } finally {
      setLoading(false);
    }
  };
  const handleToggleVisible = async (turnoId) => {
    try {
      const turnoActualizado = await toggleVisibilidadTurno(turnoId);
      // Actualizar el turno en el estado local
      setTurnos(prev => prev.map(t => t.id === turnoId ? turnoActualizado : t));
    } catch (err) {
      setError('Error al cambiar la visibilidad del turno');
    }
  };




  const formatearFecha = (fechaHora) => {
    // El backend ahora envía la fecha en hora Argentina sin timezone
    // Parsear directamente el string ISO
    const [fechaStr, horaStr] = fechaHora.split('T');
    const [año, mes, dia] = fechaStr.split('-');
    const [hora, minuto] = horaStr.split(':');

    // Crear fecha local
    const fechaLocal = new Date(
      parseInt(año),
      parseInt(mes) - 1,
      parseInt(dia),
      parseInt(hora),
      parseInt(minuto)
    );

    const opciones = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };

    const fechaFormateada = fechaLocal.toLocaleDateString('es-AR', opciones);
    const horaFormateada = `${hora}:${minuto} hs`;

    return `${fechaFormateada}, ${horaFormateada}`;
  };

  // Agenda del día: libres, reservados, confirmados y atendidos, ordenados por hora
  const turnosDelDia = useMemo(() => {
    if (!fechaFiltro) return [];
    return turnos
      .filter(t => t.fecha_hora.split('T')[0] === fechaFiltro && t.estado !== 'cancelado')
      .sort((a, b) => a.fecha_hora.localeCompare(b.fecha_hora));
  }, [turnos, fechaFiltro]);

  const resumenDia = useMemo(() => ({
    total: turnosDelDia.length,
    confirmados: turnosDelDia.filter(t => t.estado === 'confirmado').length,
    reservados: turnosDelDia.filter(t => t.estado === 'reservado').length,
    libres: turnosDelDia.filter(t => t.estado === 'disponible').length,
  }), [turnosDelDia]);

  const turnosFiltrados = useMemo(() => {
    if (filtroAgenda === 'reservados') return turnosDelDia.filter(t => t.estado === 'reservado' || t.estado === 'confirmado');
    if (filtroAgenda === 'libres') return turnosDelDia.filter(t => t.estado === 'disponible');
    return turnosDelDia;
  }, [turnosDelDia, filtroAgenda]);

  const turnosActivosPorDia = useMemo(() => {
    const hoy = getToday();
    const mapa = {};
    turnos.forEach(t => {
      if (!['disponible', 'reservado', 'confirmado'].includes(t.estado)) return;
      const [fechaStr] = t.fecha_hora.split('T');
      if (fechaStr >= hoy) mapa[fechaStr] = (mapa[fechaStr] || 0) + 1;
    });
    return mapa;
  }, [turnos]);

  const cambiarFecha = (nuevaFecha) => {
    setFechaFiltro(nuevaFecha);
    setTurnoEditando(null);
  };

  const avanzarDia = () => {
    const fecha = new Date(fechaFiltro);
    fecha.setDate(fecha.getDate() + 1);
    cambiarFecha(fecha.toISOString().split('T')[0]);
  };

  const retrocederDia = () => {
    const fecha = new Date(fechaFiltro);
    fecha.setDate(fecha.getDate() - 1);
    cambiarFecha(fecha.toISOString().split('T')[0]);
  };

  const irHoy = () => {
    cambiarFecha(getToday());
  };

  const abrirCreacion = (modo) => {
    setModoCreacion(modo);
    setShowForm(true);
    setTurnoEditando(null);
  };

  const horaDe = (fechaHora) => fechaHora.split('T')[1].slice(0, 5);

  const tituloDia = (() => {
    const texto = new Date(fechaFiltro + 'T00:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  })();

  const esHoy = fechaFiltro === getToday();

  const claseInput = 'w-full h-9 px-3 text-sm bg-surface border border-line-strong text-ink rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent';
  const claseLabel = 'block text-sm font-medium text-ink-2 mb-1.5';

  const filtros = [
    { id: 'todos', label: 'Todos', cantidad: resumenDia.total },
    { id: 'reservados', label: 'Reservados', cantidad: resumenDia.reservados + resumenDia.confirmados },
    { id: 'libres', label: 'Libres', cantidad: resumenDia.libres },
  ];

  const detallePaciente = (turno) => {
    const contacto = turno.paciente?.telefono || turno.telefono_paciente_manual || turno.email_paciente_manual || turno.paciente?.email;
    const origen = turno.origen === 'online' ? 'reservó online' : null;
    return [contacto, origen].filter(Boolean).join(' · ');
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-ink">
      <Navbar />
      <main className="flex-grow px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-7xl space-y-5">
          {/* Encabezado */}
          <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-medium text-ink-3">Agenda</p>
              <h1 className="mt-1 text-2xl font-semibold text-ink">{tituloDia}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex h-9 overflow-hidden rounded-md border border-line-strong bg-surface">
                <button type="button" onClick={retrocederDia} aria-label="Día anterior" className="px-2.5 text-ink-2 hover:bg-hover cursor-pointer">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={irHoy}
                  disabled={esHoy}
                  className="border-x border-line-strong px-3 text-sm font-medium text-ink hover:bg-hover disabled:text-ink-3 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
                >
                  Hoy
                </button>
                <button type="button" onClick={avanzarDia} aria-label="Día siguiente" className="px-2.5 text-ink-2 hover:bg-hover cursor-pointer">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <Button variant="secondary" onClick={() => abrirCreacion('lote')}>
                Generar horarios
              </Button>
              <Button onClick={() => abrirCreacion('individual')}>
                <Plus className="w-4 h-4" aria-hidden="true" />
                Nuevo turno
              </Button>
            </div>
          </header>

          {/* Resumen del día */}
          <section aria-label="Resumen del día" className="grid grid-cols-2 overflow-hidden rounded-lg border border-line bg-surface md:grid-cols-4">
            {[
              ['Turnos del día', resumenDia.total],
              ['Confirmados', resumenDia.confirmados],
              ['Reservados sin confirmar', resumenDia.reservados],
              ['Horarios libres', resumenDia.libres],
            ].map(([label, valor], i) => (
              <div key={label} className={`border-line px-4 py-3 ${i % 2 === 0 ? 'border-r' : ''} ${i === 1 ? 'md:border-r' : ''} ${i < 2 ? 'border-b md:border-b-0' : ''}`}>
                <p className="text-xs text-ink-3">{label}</p>
                <p className="mt-0.5 text-xl font-semibold tabular text-ink">{valor}</p>
              </div>
            ))}
          </section>

          {/* Mensajes */}
          {error && (
            <div role="alert" className="flex items-start justify-between gap-3 rounded-md border border-danger-line bg-danger-soft px-4 py-3 text-sm text-danger-ink">
              <span>{error}</span>
              <button type="button" onClick={() => setError('')} aria-label="Cerrar mensaje" className="shrink-0 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
          )}
          {success && (
            <div role="status" className="flex items-start justify-between gap-3 rounded-md border border-success-line bg-success-soft px-4 py-3 text-sm text-success-ink">
              <span>{success}</span>
              <button type="button" onClick={() => setSuccess('')} aria-label="Cerrar mensaje" className="shrink-0 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
          )}

          {/* Crear turnos */}
          {showForm && (
            <section className="rounded-lg border border-line bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
                <div className="inline-flex rounded-md bg-hover p-0.5" role="tablist" aria-label="Tipo de carga">
                  {[['individual', 'Un turno'], ['lote', 'Varios horarios']].map(([modo, texto]) => (
                    <button
                      key={modo}
                      type="button"
                      role="tab"
                      aria-selected={modoCreacion === modo}
                      onClick={() => setModoCreacion(modo)}
                      className={`h-8 rounded px-3 text-sm cursor-pointer ${modoCreacion === modo ? 'bg-surface font-medium text-ink shadow-sm' : 'text-ink-3 hover:text-ink'}`}
                    >
                      {texto}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => setShowForm(false)} aria-label="Cerrar" className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-3 hover:bg-hover cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5">
                {modoCreacion === 'individual' ? (
                  <form onSubmit={handleCrearTurnoIndividual} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label htmlFor="turno-fecha" className={claseLabel}>Fecha</label>
                        <input
                          id="turno-fecha"
                          type="date"
                          required
                          value={turnoIndividual.fecha}
                          onChange={(e) => {
                            setTurnoIndividual({ ...turnoIndividual, fecha: e.target.value });
                            cargarTurnosDia(e.target.value);
                          }}
                          className={claseInput}
                          min={getToday()}
                        />
                      </div>
                      <div>
                        <label htmlFor="turno-hora" className={claseLabel}>Hora</label>
                        <input
                          id="turno-hora"
                          type="time"
                          required
                          value={turnoIndividual.hora}
                          onChange={(e) => setTurnoIndividual({ ...turnoIndividual, hora: e.target.value })}
                          className={claseInput}
                        />
                      </div>
                      <div>
                        <label htmlFor="turno-duracion" className={claseLabel}>Duración (minutos)</label>
                        <input
                          id="turno-duracion"
                          type="number"
                          required
                          value={turnoIndividual.duracion_minutos}
                          onChange={(e) => setTurnoIndividual({ ...turnoIndividual, duracion_minutos: parseInt(e.target.value) })}
                          className={claseInput}
                          min="10"
                          max="180"
                          step="5"
                        />
                      </div>
                    </div>

                    {horarioOcupadoWarning && (
                      <p className="rounded-md border border-warning-line bg-warning-soft px-3 py-2 text-sm text-warning-ink">{horarioOcupadoWarning}</p>
                    )}

                    {turnosDiaSeleccionado.filter(t => t.estado !== 'cancelado').length > 0 && (
                      <div className="rounded-md border border-line bg-subtle px-3 py-2">
                        <p className="text-sm font-medium text-ink-2">
                          Ese día ya tenés {turnosDiaSeleccionado.filter(t => t.estado !== 'cancelado').length} turnos:
                        </p>
                        <p className="mt-1 text-sm text-ink-3 tabular">
                          {turnosDiaSeleccionado
                            .filter(t => t.estado !== 'cancelado')
                            .map(t => `${horaDe(t.fecha_hora)} (${t.duracion_minutos} min)`)
                            .join(' · ')}
                        </p>
                      </div>
                    )}

                    <label className="flex items-start gap-3 text-sm text-ink-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={turnoIndividual.visible}
                        onChange={(e) => setTurnoIndividual({ ...turnoIndividual, visible: e.target.checked })}
                        className="mt-0.5 h-4 w-4 accent-accent"
                      />
                      <span>
                        <span className="font-medium text-ink">Visible para pacientes</span>
                        <span className="block text-ink-3">Si lo desactivás, el turno solo aparece en tu agenda.</span>
                      </span>
                    </label>

                    <div className="flex gap-2">
                      <Button type="submit" disabled={loading}>{loading ? 'Creando…' : 'Crear turno'}</Button>
                      <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleCrearTurnosLote} className="space-y-5">
                    <p className="text-sm text-ink-3">Generá varios horarios libres de una vez eligiendo fechas, días de la semana y franja horaria.</p>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                      <div>
                        <label htmlFor="lote-desde" className={claseLabel}>Desde</label>
                        <input id="lote-desde" type="date" required value={loteForm.fecha_inicio} onChange={(e) => setLoteForm({ ...loteForm, fecha_inicio: e.target.value })} className={claseInput} min={getToday()} />
                      </div>
                      <div>
                        <label htmlFor="lote-hasta" className={claseLabel}>Hasta</label>
                        <input id="lote-hasta" type="date" required value={loteForm.fecha_fin} onChange={(e) => setLoteForm({ ...loteForm, fecha_fin: e.target.value })} className={claseInput} min={loteForm.fecha_inicio || getToday()} />
                      </div>
                      <div>
                        <label htmlFor="lote-hora-inicio" className={claseLabel}>Hora de inicio</label>
                        <input id="lote-hora-inicio" type="time" required value={loteForm.hora_inicio} onChange={(e) => setLoteForm({ ...loteForm, hora_inicio: e.target.value })} className={claseInput} />
                      </div>
                      <div>
                        <label htmlFor="lote-hora-fin" className={claseLabel}>Hora de fin</label>
                        <input id="lote-hora-fin" type="time" required value={loteForm.hora_fin} onChange={(e) => setLoteForm({ ...loteForm, hora_fin: e.target.value })} className={claseInput} />
                      </div>
                      <div>
                        <label htmlFor="lote-duracion" className={claseLabel}>Duración (min)</label>
                        <input id="lote-duracion" type="number" required value={loteForm.duracion_minutos} onChange={(e) => setLoteForm({ ...loteForm, duracion_minutos: parseInt(e.target.value) })} className={claseInput} min="10" max="180" step="5" />
                      </div>
                    </div>

                    <fieldset>
                      <legend className={claseLabel}>Días de la semana</legend>
                      <div className="flex flex-wrap gap-2">
                        {diasSemanaOptions.map(dia => {
                          const activo = loteForm.dias_semana.includes(dia.value);
                          return (
                            <label key={dia.value} className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm cursor-pointer has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${activo ? 'border-accent bg-accent-soft text-accent-ink font-medium' : 'border-line-strong text-ink-2 hover:bg-hover'}`}>
                              <input type="checkbox" checked={activo} onChange={() => handleDiasSemanaChange(dia.value)} className="sr-only" />
                              {dia.label}
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    <label className="flex items-start gap-3 text-sm text-ink-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={loteForm.visible}
                        onChange={(e) => setLoteForm({ ...loteForm, visible: e.target.checked })}
                        className="mt-0.5 h-4 w-4 accent-accent"
                      />
                      <span>
                        <span className="font-medium text-ink">Visibles para pacientes</span>
                        <span className="block text-ink-3">Si lo desactivás, estos horarios solo aparecen en tu agenda.</span>
                      </span>
                    </label>

                    <div className="flex gap-2">
                      <Button type="submit" disabled={loading || loteForm.dias_semana.length === 0}>{loading ? 'Generando…' : 'Generar horarios'}</Button>
                      <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Button>
                    </div>
                  </form>
                )}
              </div>
            </section>
          )}

          <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
            {/* Agenda del día */}
            <section aria-label="Turnos del día" className="min-w-0 flex-1 rounded-lg border border-line bg-surface">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-3 sm:px-4 py-3">
                <div className="flex gap-1" role="tablist" aria-label="Filtrar turnos">
                  {filtros.map(f => (
                    <button
                      key={f.id}
                      type="button"
                      role="tab"
                      aria-selected={filtroAgenda === f.id}
                      onClick={() => setFiltroAgenda(f.id)}
                      className={`h-8 rounded px-3 text-sm cursor-pointer ${filtroAgenda === f.id ? 'bg-hover font-medium text-ink' : 'text-ink-2 hover:bg-hover'}`}
                    >
                      {f.label} <span className="text-ink-3 tabular">{f.cantidad}</span>
                    </button>
                  ))}
                </div>
              </div>

              {loading && !turnos.length ? (
                <div className="flex items-center justify-center gap-2 py-16 text-sm text-ink-3">
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Cargando turnos…
                </div>
              ) : turnosFiltrados.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <p className="text-sm font-medium text-ink">
                    {filtroAgenda === 'libres' ? 'No quedan horarios libres este día.' : filtroAgenda === 'reservados' ? 'No hay turnos reservados este día.' : 'No hay turnos cargados para este día.'}
                  </p>
                  {filtroAgenda === 'todos' && (
                    <p className="mt-1 text-sm text-ink-3">
                      Cargá un turno o generá horarios libres para que tus pacientes reserven.
                    </p>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full md:min-w-[760px] border-separate border-spacing-0 text-sm">
                    <thead>
                      <tr className="text-left text-xs text-ink-3">
                        <th scope="col" className="md:w-[9%] border-b border-line bg-subtle px-3 sm:px-4 py-2.5 font-medium">Hora</th>
                        <th scope="col" className="md:w-[28%] border-b border-line bg-subtle px-3 sm:px-4 py-2.5 font-medium">Paciente</th>
                        <th scope="col" className="hidden md:table-cell md:w-[22%] border-b border-line bg-subtle px-3 sm:px-4 py-2.5 font-medium">Motivo</th>
                        <th scope="col" className="hidden md:table-cell md:w-[9%] border-b border-line bg-subtle px-3 sm:px-4 py-2.5 font-medium">Duración</th>
                        <th scope="col" className="hidden sm:table-cell md:w-[13%] border-b border-line bg-subtle px-3 sm:px-4 py-2.5 font-medium">Estado</th>
                        <th scope="col" className="md:w-[19%] border-b border-line bg-subtle px-3 sm:px-4 py-2.5 text-right font-medium">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {turnosFiltrados.map((turno) => {
                        const libre = turno.estado === 'disponible';
                        const conPaciente = turno.estado === 'reservado' || turno.estado === 'confirmado';
                        const editando = turnoEditando && turnoEditando.id === turno.id;
                        return (
                          <Fragment key={turno.id}>
                            <tr>
                              <td className={`border-b border-line px-3 sm:px-4 py-3 font-mono text-[13px] ${libre ? 'text-ink-3' : 'text-ink'}`}>{horaDe(turno.fecha_hora)}</td>
                              <td className="border-b border-line px-3 sm:px-4 py-3">
                                {libre ? (
                                  <span className="text-ink-3">Horario libre</span>
                                ) : (
                                  <>
                                    <p className="font-medium text-ink">{nombrePacienteTurno(turno) || 'Paciente sin nombre'}</p>
                                    {detallePaciente(turno) && <p className="text-xs text-ink-3">{detallePaciente(turno)}</p>}
                                  </>
                                )}
                                <div className="mt-1.5 sm:hidden">
                                  <EstadoTurno estado={turno.estado} />
                                </div>
                              </td>
                              <td className="hidden md:table-cell border-b border-line px-3 sm:px-4 py-3 text-ink-2">{turno.motivo || <span className="text-ink-4">—</span>}</td>
                              <td className="hidden md:table-cell border-b border-line px-3 sm:px-4 py-3 text-ink-2 tabular">{turno.duracion_minutos} min</td>
                              <td className="hidden sm:table-cell border-b border-line px-3 sm:px-4 py-3">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <EstadoTurno estado={turno.estado} />
                                  {libre && !turno.visible && (
                                    <span className="inline-flex items-center gap-1 text-xs text-ink-3" title="No aparece en tu link de turnos online">
                                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> Oculto
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="border-b border-line px-3 sm:px-4 py-3">
                                <div className="flex items-center justify-end gap-1">
                                  {conPaciente && (
                                    <a
                                      href={linkRecordatorioTurno(turno, userData)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => trackEvent('recordatorio_whatsapp')}
                                      title="Enviar recordatorio por WhatsApp"
                                      aria-label="Enviar recordatorio por WhatsApp"
                                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-2.5 text-xs font-medium text-ink hover:bg-hover"
                                    >
                                      <MessageCircle className="w-3.5 h-3.5 text-success-ink" aria-hidden="true" />
                                      <span className="hidden sm:inline">Recordar</span>
                                    </a>
                                  )}
                                  {libre && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => (editando ? setTurnoEditando(null) : handleEditarTurno(turno))}
                                        className="inline-flex h-8 items-center rounded-md px-2.5 text-xs font-medium text-accent-ink hover:bg-accent-soft cursor-pointer"
                                      >
                                        {editando ? 'Cerrar' : 'Asignar'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleToggleVisible(turno.id)}
                                        title={turno.visible ? 'Ocultar en el link de turnos' : 'Mostrar en el link de turnos'}
                                        aria-label={turno.visible ? 'Ocultar en el link de turnos' : 'Mostrar en el link de turnos'}
                                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-3 hover:bg-hover hover:text-ink cursor-pointer"
                                      >
                                        {turno.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                      </button>
                                    </>
                                  )}
                                  {(libre || conPaciente) && (
                                    <button
                                      type="button"
                                      onClick={() => handleCancelarTurno(turno.id)}
                                      title={libre ? 'Quitar horario' : 'Cancelar turno'}
                                      aria-label={libre ? 'Quitar horario' : 'Cancelar turno'}
                                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-3 hover:bg-danger-soft hover:text-danger-ink cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>

                            {editando && (
                              <tr>
                                <td colSpan={6} className="border-b border-line bg-subtle px-4 py-4">
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                      <div>
                                        <label htmlFor={`editar-fecha-${turno.id}`} className={claseLabel}>Fecha</label>
                                        <input id={`editar-fecha-${turno.id}`} type="date" value={turnoEditando.fecha} onChange={(e) => setTurnoEditando({ ...turnoEditando, fecha: e.target.value })} className={claseInput} />
                                      </div>
                                      <div>
                                        <label htmlFor={`editar-hora-${turno.id}`} className={claseLabel}>Hora</label>
                                        <input id={`editar-hora-${turno.id}`} type="time" value={turnoEditando.hora} onChange={(e) => setTurnoEditando({ ...turnoEditando, hora: e.target.value })} className={claseInput} />
                                      </div>
                                      <div>
                                        <label htmlFor={`editar-duracion-${turno.id}`} className={claseLabel}>Duración (min)</label>
                                        <input id={`editar-duracion-${turno.id}`} type="number" value={turnoEditando.duracion_minutos} onChange={(e) => setTurnoEditando({ ...turnoEditando, duracion_minutos: e.target.value })} className={claseInput} min="10" max="180" step="5" />
                                      </div>
                                    </div>

                                    <div>
                                      <p className={claseLabel}>Paciente</p>
                                      {turnoEditando.paciente_id ? (
                                        <div className="flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-3 py-2">
                                          <span className="text-sm font-medium text-ink">{turnoEditando.paciente_nombre}</span>
                                          <Button size="sm" variant="ghost" onClick={handleQuitarPaciente}>Quitar</Button>
                                        </div>
                                      ) : (
                                        <Button size="sm" variant="secondary" onClick={() => setModalAsignarPaciente(true)}>
                                          <Search className="w-4 h-4" aria-hidden="true" />
                                          Buscar o crear paciente
                                        </Button>
                                      )}
                                    </div>

                                    <div className="flex gap-2">
                                      <Button size="sm" onClick={handleGuardarEdicion}>Guardar</Button>
                                      <Button size="sm" variant="secondary" onClick={() => setTurnoEditando(null)}>Cancelar</Button>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Columna lateral */}
            <aside className="flex w-full flex-col gap-5 xl:w-80 xl:shrink-0">
              <section className="rounded-lg border border-line bg-surface p-4">
                <TurnoCalendar
                  inline
                  turnosPorDia={turnosActivosPorDia}
                  fechaSeleccionada={fechaFiltro}
                  onSelectFecha={cambiarFecha}
                  highlightColor="blue"
                  label="turnos"
                  showTotal={false}
                />
              </section>
              <LinkTurnos userData={userData} compacto />
            </aside>
          </div>
        </div>
      </main>
      <Footer />

      <ConfirmModal
        isOpen={modalCancelar.isOpen}
        onClose={() => setModalCancelar({ ...modalCancelar, isOpen: false })}
        onConfirm={confirmarCancelacion}
        title={modalCancelar.title}
        message={modalCancelar.message}
        confirmText={modalCancelar.variant === 'info' ? 'Sí, quitar horario' : 'Sí, cancelar turno'}
        cancelText="No, volver"
        variant={modalCancelar.variant}
      />

      <ModalAsignarPaciente
        isOpen={modalAsignarPaciente}
        onClose={() => setModalAsignarPaciente(false)}
        onSeleccionar={handleSeleccionarPaciente}
      />
    </div>
  );
};

export default GestionTurnosOdonto;
