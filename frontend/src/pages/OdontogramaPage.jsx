import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../components/Card';
import Button from '../components/Button';
import Alert from '../components/Alert';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Odontograma from '../components/Odontograma';
import StatusModal from '../components/StatusModal';
import { PlanModal } from '../components';
import { authService } from '../api/authService';
import { ArrowLeft, FileDown, FilePlus, List, Calendar, ChevronRight, Trash2, Lock, ClipboardPlus } from 'lucide-react';
import { 
  getOdontograma,
  crearOdontograma,
  listarOdontogramas,
  eliminarOdontograma,
  guardarRegistroDental,
  guardarDescripcionGeneral
} from '../api/odontogramaService';
import { exportarHistorialPacientePDF } from '../utils/exportarPDF';

const OdontogramaPage = () => {
  const { pacienteId } = useParams();
  const navigate = useNavigate();
  
  const [userData] = useState(() => authService.getUserData());
  const [planesModalOpen, setPlanesModalOpen] = useState(false);
  
  const [odontogramaData, setOdontogramaData] = useState(null);
  const [odontogramaId, setOdontogramaId] = useState(null);
  const odontogramaIdRef = useRef(null);
  const [totalOdontogramas, setTotalOdontogramas] = useState(0);
  // Descripción general editable
  const [descripcion, setDescripcion] = useState('');
  const [guardandoDescripcion, setGuardandoDescripcion] = useState(false);
  const [modalDescripcion, setModalDescripcion] = useState({ isOpen: false, status: 'loading', message: '' });
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [guardando, setGuardando] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [modoCaptura, setModoCaptura] = useState(false);
  const odontogramaRef = useRef(null);

  // Modal lista de odontogramas
  const [mostrarListaOdontogramas, setMostrarListaOdontogramas] = useState(false);
  const [listaOdontogramas, setListaOdontogramas] = useState([]);
  const [loadingLista, setLoadingLista] = useState(false);
  const [creandoNuevo, setCreandoNuevo] = useState(false);
  const [confirmandoEliminar, setConfirmandoEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    if (userData && !userData.plan?.tiene_odontograma) {
      setLoading(false);
      return;
    }
    cargarOdontograma();
  }, [pacienteId, userData]);

  const cargarOdontograma = async (odontogramaIdParam = null) => {
    setLoading(true);
    try {
      const data = await getOdontograma(pacienteId, odontogramaIdParam);
      setOdontogramaData(data);
      setOdontogramaId(data.odontograma_id);
      odontogramaIdRef.current = data.odontograma_id;
      setTotalOdontogramas(data.total_odontogramas || 0);
      setDescripcion(data.descripcion_general || '');
    } catch (error) {
      setAlert({
        type: 'error',
        message: 'Error al cargar el odontograma'
      });
    } finally {
      setLoading(false);
    }
  };

  // Crear nuevo odontograma
  const handleNuevoOdontograma = async () => {
    setCreandoNuevo(true);
    try {
      const data = await crearOdontograma(pacienteId);
      setOdontogramaData(data);
      setOdontogramaId(data.odontograma_id);
      odontogramaIdRef.current = data.odontograma_id;
      setTotalOdontogramas(data.total_odontogramas || 0);
      setDescripcion(data.descripcion_general || '');
      setAlert({
        type: 'success',
        message: 'Nuevo odontograma creado'
      });
      setTimeout(() => setAlert({ type: '', message: '' }), 3000);
    } catch (error) {
      setAlert({
        type: 'error',
        message: 'Error al crear nuevo odontograma'
      });
    } finally {
      setCreandoNuevo(false);
    }
  };

  // Cargar lista de odontogramas
  const handleVerOdontogramas = async () => {
    setLoadingLista(true);
    setMostrarListaOdontogramas(true);
    try {
      const data = await listarOdontogramas(pacienteId);
      setListaOdontogramas(data.odontogramas || []);
    } catch (error) {
      setAlert({
        type: 'error',
        message: 'Error al cargar la lista de odontogramas'
      });
      setMostrarListaOdontogramas(false);
    } finally {
      setLoadingLista(false);
    }
  };

  // Seleccionar un odontograma de la lista
  const handleSeleccionarOdontograma = (id) => {
    setMostrarListaOdontogramas(false);
    cargarOdontograma(id);
  };

  // Eliminar un odontograma
  const handleEliminarOdontograma = async (id) => {
    setEliminando(true);
    try {
      await eliminarOdontograma(pacienteId, id);
      // Actualizar la lista
      setListaOdontogramas(prev => prev.filter(item => item.id !== id));
      setConfirmandoEliminar(null);
      const nuevoTotal = totalOdontogramas - 1;
      setTotalOdontogramas(nuevoTotal);
      // Si se eliminó el que estaba cargado, cargar el último
      if (id === odontogramaId) {
        setMostrarListaOdontogramas(false);
        cargarOdontograma();
      }
      // Si no quedan más, cerrar el modal
      if (nuevoTotal <= 1) {
        setMostrarListaOdontogramas(false);
      }
      setAlert({ type: 'success', message: 'Odontograma eliminado' });
      setTimeout(() => setAlert({ type: '', message: '' }), 3000);
    } catch (error) {
      setAlert({ type: 'error', message: 'Error al eliminar el odontograma' });
    } finally {
      setEliminando(false);
    }
  };

  // Guardar la descripción general
  const handleGuardarDescripcion = async () => {
    setGuardandoDescripcion(true);
    setModalDescripcion({ isOpen: true, status: 'loading', message: 'Guardando descripción...' });
    try {
      await guardarDescripcionGeneral(pacienteId, descripcion, odontogramaId);
      setModalDescripcion({ 
        isOpen: true, 
        status: 'success',
        title: '¡Descripción guardada!',
        message: 'La descripción se guardó correctamente' 
      });
    } catch (error) {
      console.error('Error al guardar descripción:', error);
      setModalDescripcion({ 
        isOpen: true, 
        status: 'error',
        title: 'Error al guardar',
        message: 'No se pudo guardar la descripción. Por favor, intenta nuevamente.' 
      });
    } finally {
      setGuardandoDescripcion(false);
    }
  };

  // Manejar cambios en una pieza dental con autoguardado
  const handlePiezaChange = useCallback(async (numeroPieza, nuevoRegistro) => {
    setOdontogramaData(prevData => {
      if (!prevData) return prevData;
      return {
        ...prevData,
        odontograma: prevData.odontograma.map(item => {
          if (item.pieza_dental === numeroPieza) {
            return {
              ...item,
              registro: nuevoRegistro
            };
          }
          return item;
        })
      };
    });
    
    try {
      setGuardando(true);
      await guardarRegistroDental(parseInt(pacienteId), parseInt(numeroPieza), nuevoRegistro, odontogramaIdRef.current);
      setTimeout(() => setAlert({ type: '', message: '' }), 2000);
    } catch (error) {
      console.error(`Error al guardar pieza ${numeroPieza}:`, error);
      setAlert({
        type: 'error',
        message: `Error al guardar los cambios en la pieza ${numeroPieza}`
      });
    } finally {
      setGuardando(false);
    }
  }, [pacienteId]);

  // Navegar directamente a crear un nuevo seguimiento
  const handleNuevoSeguimiento = useCallback(() => {
    navigate(`/seguimiento-paciente/${pacienteId}?nuevo=true`, {
      state: { nuevoSeguimiento: true }
    });
  }, [navigate, pacienteId]);

  // Exportar PDF
  const handleExportarPDF = async () => {
    setExportando(true);
    try {
      setModoCaptura(true);
      await new Promise(resolve => setTimeout(resolve, 800));
      
      await exportarHistorialPacientePDF(
        pacienteId,
        odontogramaData?.paciente?.nombre_completo || 'Paciente',
        odontogramaRef,
        descripcion
      );
      setAlert({ type: 'success', message: 'PDF exportado exitosamente' });
      setTimeout(() => setAlert({ type: '', message: '' }), 3000);
    } catch (err) {
      console.error('Error al exportar PDF:', err);
      setAlert({ type: 'error', message: 'Error al exportar el PDF' });
    } finally {
      setModoCaptura(false);
      setExportando(false);
    }
  };

  const formatFecha = (fechaStr) => {
    if (!fechaStr) return '';
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (userData && !userData.plan?.tiene_odontograma) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col text-ink">
        <Navbar />
        <main className="flex-grow flex items-center justify-center p-4">
          <div className="max-w-xl w-full bg-surface border border-line rounded-lg p-8 text-center text-ink relative overflow-hidden shadow-sm animate-fadeIn">
            
            <Lock className="w-16 h-16 text-warning-ink mx-auto mb-4" />
            <h3 className="text-2xl font-semibold mb-3">
              Odontograma interactivo (Premium)
            </h3>
            <p className="text-ink-3 mb-6 text-sm leading-relaxed">
              El odontograma interactivo profesional te permite registrar tratamientos realizados y pendientes de manera visual en 52 piezas dentales en notación FDI. Esta funcionalidad está reservada para el Plan Premium.
            </p>
            <div className="flex gap-4 justify-center">
              <Button
                variant="outline"
                onClick={() => navigate(-1)}
                className="text-ink hover:bg-surface border-line"
              >
                Volver
              </Button>
              <Button
                onClick={() => setPlanesModalOpen(true)}
                className="bg-accent hover:bg-accent-hover border-none text-white px-6 font-semibold rounded-lg"
              >
                Conocé el Plan Premium
              </Button>
            </div>
          </div>
        </main>
        <PlanModal isOpen={planesModalOpen} onClose={() => setPlanesModalOpen(false)} />
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-ink">
      
      <Navbar />
      
      {/* Header */}
      <header className="px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 min-w-0">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate(-1)}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Button>
              <div>
                <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-ink">
                  Odontograma
                </h1>
                {odontogramaData?.paciente && (
                  <p className="text-ink-3 mt-1 text-sm">
                    {odontogramaData.paciente.nombre_completo}
                    {odontogramaData.paciente.dni && ` - DNI: ${odontogramaData.paciente.dni}`}
                  </p>
                )}
                {odontogramaData?.fecha_creacion && (
                  <p className="text-sm text-ink-3 flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3.5 h-3.5" />
                    Creado: {formatFecha(odontogramaData.fecha_creacion)}
                  </p>
                )}
              </div>
            </div>
            
            {/* Indicador de guardado y botón Seguimiento */}
            <div className="flex items-center gap-3 w-full sm:w-auto">
              {guardando && (
                <div className="flex items-center gap-2 text-accent-ink bg-accent-soft px-3 py-1.5 rounded-lg border border-accent-line">
                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-accent-line"></div>
                  <span className="text-xs font-medium">Guardando...</span>
                </div>
              )}
              <Button
                variant="primary"
                onClick={handleNuevoSeguimiento}
                className="px-8 py-2.5 w-full sm:w-auto sm:min-w-[200px] font-semibold text-sm rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all"
              >
                <ClipboardPlus className="w-4 h-4 mr-1" />
                Nuevo seguimiento
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow bg-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          
          <Alert
            type={alert.type}
            message={alert.message}
            onClose={() => setAlert({ type: '', message: '' })}
          />

          {loading ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
                <p className="mt-4 text-ink-3">Cargando odontograma...</p>
              </CardContent>
            </Card>
          ) : odontogramaData ? (
            <>
              <div ref={odontogramaRef}>
                <Odontograma 
                  odontograma={odontogramaData.odontograma} 
                  onChange={handlePiezaChange}
                  onNuevoOdontograma={handleNuevoOdontograma}
                  creandoNuevo={creandoNuevo}
                  onVerOdontogramas={handleVerOdontogramas}
                  totalOdontogramas={totalOdontogramas}
                  onExportarPDF={handleExportarPDF}
                  exportando={exportando}
                  modoCaptura={modoCaptura}
                />
              </div>
              {/* Cuadro de texto de descripción general */}
              <div className="max-w-2xl mx-auto mt-8 bg-surface rounded-lg shadow-sm p-6">
                <label htmlFor="descripcion-odontograma" className="block text-sm font-semibold text-ink mb-2">Descripción / recordatorios</label>
                <textarea
                  id="descripcion-odontograma"
                  className="w-full min-h-[100px] rounded-lg border-2 border-line-strong p-3 text-ink bg-surface focus:ring-2 focus:ring-accent focus:border-accent focus:outline-none transition-all resize-y"
                  placeholder="Escriba aquí recordatorios, tratamientos, notas generales del paciente..."
                  value={descripcion}
                  onChange={e => setDescripcion(e.target.value)}
                  disabled={guardandoDescripcion}
                />
                <div className="flex justify-end mt-3">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleGuardarDescripcion}
                    disabled={guardandoDescripcion}
                  >
                    {guardandoDescripcion ? 'Guardando...' : 'Guardar descripción'}
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-ink-3">No se pudo cargar el odontograma</p>
              </CardContent>
            </Card>
          )}

        </div>
      </main>
      
      <Footer />
      
      {/* Modal de confirmación de guardado */}
      <StatusModal
        isOpen={modalDescripcion.isOpen}
        status={modalDescripcion.status}
        title={modalDescripcion.title}
        message={modalDescripcion.message}
        onClose={() => setModalDescripcion({ ...modalDescripcion, isOpen: false })}
      />

      {/* Modal Lista de Odontogramas */}
      {mostrarListaOdontogramas && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-surface rounded-lg shadow-sm max-w-lg w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-line">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-ink">Odontogramas del paciente</h2>
                <button
                  onClick={() => setMostrarListaOdontogramas(false)}
                  className="text-ink-3 hover:text-ink-3 text-2xl leading-none"
                >
                  &times;
                </button>
              </div>
            </div>
            <div className="overflow-y-auto max-h-[60vh] p-4">
              {loadingLista ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
                </div>
              ) : listaOdontogramas.length === 0 ? (
                <p className="text-center text-ink-3 py-8">No hay odontogramas registrados</p>
              ) : (
                <div className="space-y-2">
                  {listaOdontogramas.map((item, index) => (
                    <div key={item.id} className="relative">
                      {confirmandoEliminar === item.id ? (
                        <div className="p-4 rounded-lg border-2 border-danger-line bg-danger-soft">
                          <p className="text-sm font-semibold text-danger-ink mb-3">
                            ¿Eliminar Odontograma #{listaOdontogramas.length - index}?
                          </p>
                          <p className="text-xs text-danger-ink mb-3">
                            Se eliminarán todos los registros dentales de este odontograma. Esta acción no se puede deshacer.
                          </p>
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => setConfirmandoEliminar(null)}
                              disabled={eliminando}
                              className="px-3 py-1.5 text-sm rounded-lg border border-line-strong text-ink-2 hover:bg-hover transition-all"
                            >
                              Cancelar
                            </button>
                            <button
                              onClick={() => handleEliminarOdontograma(item.id)}
                              disabled={eliminando}
                              className="px-3 py-1.5 text-sm rounded-lg bg-danger text-white hover:bg-danger-hover transition-all flex items-center gap-1"
                            >
                              {eliminando ? (
                                <>
                                  <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-line"></div>
                                  Eliminando...
                                </>
                              ) : (
                                'Sí, eliminar'
                              )}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          className={`flex items-stretch rounded-lg border-2 transition-all ${
                            item.id === odontogramaId
                              ? 'border-accent bg-accent-soft'
                              : 'border-line bg-surface hover:border-accent hover:bg-accent-soft'
                          }`}
                        >
                          <button
                            onClick={() => handleSeleccionarOdontograma(item.id)}
                            className="flex-1 text-left p-4"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-semibold text-ink">
                                  Odontograma #{listaOdontogramas.length - index}
                                  {item.id === odontogramaId && (
                                    <span className="ml-2 text-xs bg-accent text-white px-2 py-0.5 rounded-full">
                                      Actual
                                    </span>
                                  )}
                                </p>
                                <p className="text-sm text-ink-3 flex items-center gap-1 mt-1">
                                  <Calendar className="w-3.5 h-3.5" />
                                  {formatFecha(item.fecha_creacion)}
                                </p>
                                {item.odontologo_nombre && (
                                  <p className="text-xs text-ink-3 mt-0.5">
                                    Por: {item.odontologo_nombre}
                                  </p>
                                )}
                              </div>
                              <div className="text-right">
                                <span className="text-sm text-ink-3">
                                  {item.total_registros || 0} registros
                                </span>
                                <ChevronRight className="w-5 h-5 text-ink-3 mt-1 ml-auto" />
                              </div>
                            </div>
                            {item.descripcion_general && (
                              <p className="text-xs text-ink-3 mt-2 line-clamp-2 italic">
                                {item.descripcion_general}
                              </p>
                            )}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmandoEliminar(item.id);
                            }}
                            className="flex items-center px-3 border-l border-line text-ink-3 hover:text-danger-ink hover:bg-danger-soft transition-all rounded-r-lg"
                            title="Eliminar odontograma"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OdontogramaPage;
