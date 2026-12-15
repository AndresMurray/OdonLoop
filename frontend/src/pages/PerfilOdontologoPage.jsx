import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Alert from '../components/Alert';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { User, Save, Edit2, X, Key } from 'lucide-react';
import { getMiPerfil, actualizarMiPerfil } from '../api/odontologoService';
import { changePassword } from '../api/passwordService';

const PerfilOdontologoPage = () => {
  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editando, setEditando] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });
  
  // Estados para cambiar contraseña
  const [mostrarCambioPassword, setMostrarCambioPassword] = useState(false);
  const [cambiandoPassword, setCambiandoPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [passwordAlert, setPasswordAlert] = useState({ type: '', message: '' });
  
  // Estado del formulario de edición
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    telefono: '',
    fecha_nacimiento: '',
    consultorio: ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const perfilData = await getMiPerfil();
      
      setPerfil(perfilData);
      
      // Inicializar formulario con datos actuales
      setFormData({
        first_name: perfilData.first_name || '',
        last_name: perfilData.last_name || '',
        telefono: perfilData.telefono || '',
        fecha_nacimiento: perfilData.fecha_nacimiento || '',
        consultorio: perfilData.consultorio || ''
      });
      
    } catch {
      setAlert({
        type: 'error',
        message: 'Error al cargar el perfil'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleGuardar = async () => {
    setSaving(true);
    setAlert({ type: '', message: '' });
    
    try {
      const datosActualizados = await actualizarMiPerfil(formData);
      setPerfil(datosActualizados);
      setEditando(false);
      setAlert({
        type: 'success',
        message: 'Perfil actualizado correctamente'
      });
    } catch (error) {
      setAlert({
        type: 'error',
        message: error.response?.data?.error || 'Error al actualizar el perfil'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancelar = () => {
    // Restaurar datos originales
    if (perfil) {
      setFormData({
        first_name: perfil.first_name || '',
        last_name: perfil.last_name || '',
        telefono: perfil.telefono || '',
        fecha_nacimiento: perfil.fecha_nacimiento || '',
        consultorio: perfil.consultorio || ''
      });
    }
    setEditando(false);
  };

  const handlePasswordChange = async () => {
    setPasswordAlert({ type: '', message: '' });
    
    // Validaciones
    if (!passwordData.current_password || !passwordData.new_password || !passwordData.confirm_password) {
      setPasswordAlert({
        type: 'error',
        message: 'Todos los campos son requeridos'
      });
      return;
    }

    if (passwordData.new_password !== passwordData.confirm_password) {
      setPasswordAlert({
        type: 'error',
        message: 'Las contraseñas nuevas no coinciden'
      });
      return;
    }

    if (passwordData.new_password.length < 8) {
      setPasswordAlert({
        type: 'error',
        message: 'La nueva contraseña debe tener al menos 8 caracteres'
      });
      return;
    }

    setCambiandoPassword(true);
    try {
      await changePassword({
        current_password: passwordData.current_password,
        new_password: passwordData.new_password
      });
      
      setPasswordAlert({
        type: 'success',
        message: 'Contraseña actualizada correctamente'
      });
      
      // Limpiar formulario y ocultar después de 2 segundos
      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
      
      setTimeout(() => {
        setMostrarCambioPassword(false);
        setPasswordAlert({ type: '', message: '' });
      }, 2000);
    } catch (error) {
      setPasswordAlert({
        type: 'error',
        message: error.response?.data?.error || 'Error al cambiar la contraseña'
      });
    } finally {
      setCambiandoPassword(false);
    }
  };

  const handlePasswordInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return 'No especificada';
    const [anio, mes, dia] = fecha.split('-').map(Number);
    return new Date(anio, mes - 1, dia).toLocaleDateString('es-AR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getEstadoBadge = (estado) => {
    const estilos = {
      activo: 'bg-success-soft text-success-ink',
      pendiente: 'bg-warning-soft text-warning-ink',
      suspendido: 'bg-danger-soft text-danger-ink'
    };
    return estilos[estado] || 'bg-subtle text-ink';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col text-ink">
        <Navbar />
        <div className="flex-grow flex items-center justify-center relative z-10">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-line"></div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-ink">

      <Navbar />
      
      <div className="flex-grow p-6 relative z-10">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-6 space-y-3">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
              <div className="flex items-center gap-3 sm:gap-4">
                <h1 className="text-2xl font-semibold text-ink">Mi perfil</h1>
              </div>
              
              {!editando ? (
                <Button onClick={() => setEditando(true)} className="w-full sm:w-auto">
                  <Edit2 className="w-4 h-4 mr-2" />
                  Editar perfil
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button onClick={handleGuardar} disabled={saving} className="flex-1 sm:flex-initial">
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? 'Guardando...' : 'Guardar'}
                  </Button>
                  <Button variant="secondary" onClick={handleCancelar} className="flex-1 sm:flex-initial">
                    <X className="w-4 h-4 mr-2" />
                    Cancelar
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Alertas */}
          {alert.message && (
            <div className="mb-6">
              <Alert type={alert.type} message={alert.message} />
            </div>
          )}

          {/* Estado del odontólogo */}
          <div className="mb-6">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getEstadoBadge(perfil?.estado)}`}>
              {perfil?.estado_display}
            </span>
          </div>

          {/* Contenido */}
          <div className="space-y-6">
            {/* Datos Personales */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Datos personales
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {editando ? (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-ink-2 mb-1">Nombre</label>
                        <Input
                          name="first_name"
                          value={formData.first_name}
                          onChange={handleInputChange}
                          placeholder="Nombre"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-ink-2 mb-1">Apellido</label>
                        <Input
                          name="last_name"
                          value={formData.last_name}
                          onChange={handleInputChange}
                          placeholder="Apellido"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">Email</label>
                      <Input
                        value={perfil?.email || ''}
                        disabled
                        className="bg-subtle"
                      />
                      <p className="text-xs text-ink-3 mt-1">El email no se puede modificar</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">Teléfono</label>
                      <Input
                        name="telefono"
                        value={formData.telefono}
                        onChange={handleInputChange}
                        placeholder="Teléfono"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">Fecha de nacimiento</label>
                      <Input
                        type="date"
                        name="fecha_nacimiento"
                        value={formData.fecha_nacimiento}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink-2 mb-1">Dirección del consultorio</label>
                      <textarea
                        name="consultorio"
                        value={formData.consultorio}
                        onChange={handleInputChange}
                        rows="2"
                        className="w-full px-3 py-2 border border-line-strong rounded-md shadow-sm focus:ring-accent focus:border-accent"
                        placeholder="Ej: Av. Corrientes 1234, Piso 3, CABA"
                      />
                      <p className="text-xs text-ink-3 mt-1">Se incluirá en los recordatorios de turnos</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-ink-3">Nombre completo</span>
                      <span className="font-medium">{perfil?.nombre_completo || '-'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-ink-3">Email</span>
                      <span className="font-medium">{perfil?.email || '-'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-ink-3">Teléfono</span>
                      <span className="font-medium">{perfil?.telefono || '-'}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-ink-3">Fecha de nacimiento</span>
                      <span className="font-medium">{formatearFecha(perfil?.fecha_nacimiento)}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-ink-3">Consultorio</span>
                      <span className="font-medium text-right max-w-[60%]">{perfil?.consultorio || '-'}</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Cambiar Contraseña */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="w-5 h-5" />
                  Cambiar contraseña
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!mostrarCambioPassword ? (
                  <div>
                    <p className="text-ink-3 mb-4">Modificá tu contraseña de acceso al sistema</p>
                    <Button onClick={() => setMostrarCambioPassword(true)}>
                      <Key className="w-4 h-4 mr-2" />
                      Cambiar contraseña
                    </Button>
                  </div>
                ) : (
                  <>
                    {passwordAlert.message && (
                      <div className="mb-4">
                        <Alert type={passwordAlert.type} message={passwordAlert.message} />
                      </div>
                    )}
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-ink-2 mb-1">
                          Contraseña actual
                        </label>
                        <Input
                          type="password"
                          name="current_password"
                          value={passwordData.current_password}
                          onChange={handlePasswordInputChange}
                          placeholder="Ingresá tu contraseña actual"
                          disabled={cambiandoPassword}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-ink-2 mb-1">
                          Nueva contraseña
                        </label>
                        <Input
                          type="password"
                          name="new_password"
                          value={passwordData.new_password}
                          onChange={handlePasswordInputChange}
                          placeholder="Ingresá tu nueva contraseña"
                          disabled={cambiandoPassword}
                        />
                        <p className="text-xs text-ink-3 mt-1">Mínimo 8 caracteres</p>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-ink-2 mb-1">
                          Confirmar nueva contraseña
                        </label>
                        <Input
                          type="password"
                          name="confirm_password"
                          value={passwordData.confirm_password}
                          onChange={handlePasswordInputChange}
                          placeholder="Confirmá tu nueva contraseña"
                          disabled={cambiandoPassword}
                        />
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          onClick={handlePasswordChange}
                          disabled={cambiandoPassword}
                        >
                          <Save className="w-4 h-4 mr-2" />
                          {cambiandoPassword ? 'Cambiando...' : 'Guardar Nueva Contraseña'}
                        </Button>
                        <Button 
                          variant="secondary"
                          onClick={() => {
                            setMostrarCambioPassword(false);
                            setPasswordData({
                              current_password: '',
                              new_password: '',
                              confirm_password: ''
                            });
                            setPasswordAlert({ type: '', message: '' });
                          }}
                          disabled={cambiandoPassword}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Información de la cuenta */}
            <Card>
              <CardHeader>
                <CardTitle>Información de la cuenta</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between py-2">
                  <span className="text-ink-3">Fecha de alta</span>
                  <span className="font-medium">{formatearFecha(perfil?.fecha_alta?.split('T')[0])}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default PerfilOdontologoPage;
