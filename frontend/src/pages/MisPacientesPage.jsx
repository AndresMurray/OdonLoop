import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Alert from '../components/Alert';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Search, FileText, Smile, UserPlus, Pencil, ChevronLeft, ChevronRight, Lock, Loader2 } from 'lucide-react';
import { getMisPacientes } from '../api/seguimientoService';
import ModalAsignarPaciente from '../components/ModalAsignarPaciente';
import ModalEditarPaciente from '../components/ModalEditarPaciente';
import { authService } from '../api/authService';
import { PlanModal } from '../components';

const MisPacientesPage = () => {
  const navigate = useNavigate();
  const [pacientes, setPacientes] = useState([]);
  const [pacientesFiltrados, setPacientesFiltrados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [alert, setAlert] = useState({ type: '', message: '', detail: '' });
  const [modalNuevoPaciente, setModalNuevoPaciente] = useState(false);
  const [pacienteEditar, setPacienteEditar] = useState(null);
  const [paginaActual, setPaginaActual] = useState(1);
  const [planesModalOpen, setPlanesModalOpen] = useState(false);
  const userData = authService.getUserData();
  const tieneOdontograma = userData?.plan?.tiene_odontograma;
  
  const ITEMS_POR_PAGINA = 20;

  useEffect(() => {
    cargarPacientes();
  }, []);

  useEffect(() => {
    // Filtrar pacientes localmente mientras el usuario escribe
    if (searchTerm.trim() === '') {
      setPacientesFiltrados(pacientes);
    } else {
      const filtered = pacientes.filter(p =>
        p.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.dni && p.dni.includes(searchTerm))
      );
      setPacientesFiltrados(filtered);
    }
    // Resetear a la primera página cuando cambian los filtros
    setPaginaActual(1);
  }, [searchTerm, pacientes]);

  const cargarPacientes = async () => {
    setLoading(true);
    try {
      const data = await getMisPacientes();
      setPacientes(data);
      setPacientesFiltrados(data);
    } catch (err) {
      setAlert({
        type: 'error',
        message: 'Error al cargar pacientes',
        detail: err.response?.data?.error || err.message
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerSeguimiento = (pacienteId) => {
    navigate(`/seguimiento-paciente/${pacienteId}`);
  };

  const handleVerOdontograma = (pacienteId) => {
    if (tieneOdontograma) {
      navigate(`/odontograma/${pacienteId}`);
    } else {
      setPlanesModalOpen(true);
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return 'Sin seguimientos';

    // Si la fecha viene como "YYYY-MM-DD", parsearla con partes locales
    // para evitar que JS la interprete como UTC y reste un día en UTC-3
    if (typeof fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      const [anio, mes, dia] = fecha.split('-').map(Number);
      const date = new Date(anio, mes - 1, dia);
      return date.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    }

    const date = new Date(fecha);
    return date.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Calcular paginación
  const totalPaginas = Math.ceil(pacientesFiltrados.length / ITEMS_POR_PAGINA);
  const indiceInicio = (paginaActual - 1) * ITEMS_POR_PAGINA;
  const indiceFin = indiceInicio + ITEMS_POR_PAGINA;
  const pacientesPaginados = pacientesFiltrados.slice(indiceInicio, indiceFin);

  const irAPaginaAnterior = () => {
    if (paginaActual > 1) {
      setPaginaActual(paginaActual - 1);
    }
  };

  const irAPaginaSiguiente = () => {
    if (paginaActual < totalPaginas) {
      setPaginaActual(paginaActual + 1);
    }
  };

  const obraSocialDe = (p) =>
    p.obra_social_otra ||
    p.obra_social_detalle?.sigla ||
    p.obra_social_detalle?.nombre ||
    '';

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-ink">
      <Navbar />

      <main className="flex-grow px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-7xl space-y-5">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-ink-3">Pacientes</p>
              <h1 className="mt-1 text-2xl font-semibold text-ink">Mis pacientes</h1>
            </div>
            <Button onClick={() => setModalNuevoPaciente(true)}>
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              Nuevo paciente
            </Button>
          </header>

          <Alert
            type={alert.type}
            message={alert.message}
            detail={alert.detail}
            onClose={() => setAlert({ type: '', message: '', detail: '' })}
          />

          <section className="rounded-lg border border-line bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
              <label className="relative flex w-full max-w-sm items-center">
                <span className="sr-only">Buscar paciente</span>
                <Search className="pointer-events-none absolute left-3 w-4 h-4 text-ink-3" aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Buscar por nombre o DNI"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-9 w-full rounded-md border border-line-strong bg-surface pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                />
              </label>
              <p className="text-sm text-ink-3 tabular">
                {searchTerm ? `${pacientesFiltrados.length} de ${pacientes.length}` : pacientes.length} {pacientes.length === 1 ? 'paciente' : 'pacientes'}
              </p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-2 py-16 text-sm text-ink-3">
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Cargando pacientes…
              </div>
            ) : pacientesFiltrados.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="text-sm font-medium text-ink">
                  {searchTerm ? 'No hay pacientes que coincidan con la búsqueda.' : 'Todavía no cargaste pacientes.'}
                </p>
                <p className="mt-1 text-sm text-ink-3">
                  {searchTerm ? 'Probá con otro nombre o DNI.' : 'Creá el primero con el botón “Nuevo paciente”.'}
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full md:min-w-[820px] border-separate border-spacing-0 text-sm">
                    <thead>
                      <tr className="text-left text-xs text-ink-3">
                        <th scope="col" className="md:w-[30%] border-b border-line bg-subtle px-4 py-2.5 font-medium">Paciente</th>
                        <th scope="col" className="hidden md:table-cell md:w-[20%] border-b border-line bg-subtle px-4 py-2.5 font-medium">Contacto</th>
                        <th scope="col" className="hidden md:table-cell md:w-[17%] border-b border-line bg-subtle px-4 py-2.5 font-medium">Obra social</th>
                        <th scope="col" className="hidden md:table-cell md:w-[13%] border-b border-line bg-subtle px-4 py-2.5 font-medium">Último seguimiento</th>
                        <th scope="col" className="md:w-[20%] border-b border-line bg-subtle px-4 py-2.5 text-right font-medium">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pacientesPaginados.map((paciente) => (
                        <tr key={paciente.id} className="hover:bg-subtle">
                          <td className="border-b border-line px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleVerSeguimiento(paciente.id)}
                              className="text-left font-medium text-ink hover:text-accent-ink hover:underline cursor-pointer"
                            >
                              {paciente.nombre_completo}
                            </button>
                            <p className="text-xs text-ink-3 tabular">
                              {[paciente.dni && `DNI ${paciente.dni}`, paciente.fecha_nacimiento && `Nac. ${formatearFecha(paciente.fecha_nacimiento)}`].filter(Boolean).join(' · ') || '—'}
                            </p>
                            {paciente.telefono && <p className="text-xs text-ink-3 tabular md:hidden">{paciente.telefono}</p>}
                            {paciente.alergias && (
                              <p className="mt-0.5 text-xs font-medium text-danger-ink">Alergias: {paciente.alergias}</p>
                            )}
                          </td>
                          <td className="hidden md:table-cell border-b border-line px-4 py-3 text-ink-2">
                            <p className="tabular">{paciente.telefono || <span className="text-ink-4">—</span>}</p>
                            {paciente.email && <p className="truncate text-xs text-ink-3">{paciente.email}</p>}
                          </td>
                          <td className="hidden md:table-cell border-b border-line px-4 py-3 text-ink-2">
                            <p>{obraSocialDe(paciente) || <span className="text-ink-4">Particular</span>}</p>
                            {paciente.numero_afiliado && <p className="text-xs text-ink-3 tabular">N.º {paciente.numero_afiliado}</p>}
                          </td>
                          <td className="hidden md:table-cell border-b border-line px-4 py-3 text-ink-2 tabular">
                            {paciente.ultimo_seguimiento ? formatearFecha(paciente.ultimo_seguimiento) : <span className="text-ink-4">Sin registros</span>}
                          </td>
                          <td className="border-b border-line px-4 py-3">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleVerSeguimiento(paciente.id)}
                                aria-label="Seguimiento"
                                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-2.5 text-xs font-medium text-ink hover:bg-hover cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                                <span className="hidden sm:inline">Seguimiento</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleVerOdontograma(paciente.id)}
                                title={tieneOdontograma ? 'Odontograma' : 'Odontograma: disponible en Plan Premium'}
                                aria-label="Odontograma"
                                className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-ink-2 hover:bg-hover cursor-pointer"
                              >
                                {tieneOdontograma ? <Smile className="w-3.5 h-3.5" aria-hidden="true" /> : <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                                <span className="hidden sm:inline">Odontograma</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setPacienteEditar(paciente)}
                                aria-label={`Editar datos de ${paciente.nombre_completo}`}
                                title="Editar datos"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-3 hover:bg-hover hover:text-ink cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {totalPaginas > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <p className="text-sm text-ink-3 tabular">
                      {indiceInicio + 1}–{Math.min(indiceFin, pacientesFiltrados.length)} de {pacientesFiltrados.length}
                    </p>
                    <div className="flex gap-2">
                      <Button variant="secondary" size="sm" onClick={irAPaginaAnterior} disabled={paginaActual === 1}>
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                        Anterior
                      </Button>
                      <Button variant="secondary" size="sm" onClick={irAPaginaSiguiente} disabled={paginaActual === totalPaginas}>
                        Siguiente
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>

      <Footer />

      {/* Modal Nuevo paciente */}
      <ModalAsignarPaciente
        isOpen={modalNuevoPaciente}
        onClose={() => setModalNuevoPaciente(false)}
        soloCrear={true}
        onSeleccionar={() => {
          // Al crear o asignar un paciente, refrescar la lista y cerrar el modal
          cargarPacientes();
          setModalNuevoPaciente(false);
          setAlert({ type: 'success', message: 'Paciente agregado a tu lista exitosamente' });
        }}
      />

      {/* Modal Editar paciente */}
      <ModalEditarPaciente
        isOpen={!!pacienteEditar}
        onClose={() => setPacienteEditar(null)}
        paciente={pacienteEditar}
        onGuardado={(pacienteActualizado) => {
          // Actualizar el paciente en la lista local
          setPacientes(prev =>
            prev.map(p => p.id === pacienteActualizado.id ? pacienteActualizado : p)
          );
          setAlert({ type: 'success', message: 'Paciente actualizado exitosamente' });
        }}
      />
      <PlanModal isOpen={planesModalOpen} onClose={() => setPlanesModalOpen(false)} />
    </div>
  );
};

export default MisPacientesPage;
