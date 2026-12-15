import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Stethoscope, ArrowLeft } from 'lucide-react';
import { useForm } from '../hooks/useForm';
import { validators } from '../utils/validators';
import { userService } from '../api/userService';
import { trackEvent } from '../utils/analytics';
import Input from '../components/Input';
import Button from '../components/Button';
import Form from '../components/Form';
import Alert from '../components/Alert';
import { Card, CardContent } from '../components/Card';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const RegisterOdontologoPage = () => {
  const navigate = useNavigate();
  const [alert, setAlert] = useState({ type: '', message: '' });

  const validationRules = {
    email: [validators.required, validators.email],
    password: [validators.required, validators.minLength(8)],
    password2: [validators.required],
    first_name: [validators.required],
    last_name: [validators.required],
    telefono: [validators.required],
    fecha_nacimiento: [validators.required],
  };

  const {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
  } = useForm(
    {
      email: '',
      password: '',
      password2: '',
      first_name: '',
      last_name: '',
      telefono: '',
      fecha_nacimiento: '',
      bio: '',
      consultorio: '',
      tipo_usuario: 'odontologo',
    },
    validationRules
  );

  const password2Error =
    values.password2 && values.password !== values.password2
      ? 'Las contraseñas no coinciden'
      : errors.password2;

  const onSubmit = async (formValues) => {
    try {
      await userService.register(formValues);
      trackEvent('generate_lead', { origen: 'registro_odontologo' });
      navigate('/registro-exitoso', {
        replace: true,
        state: { email: formValues.email, nombre: formValues.first_name },
      });
    } catch (error) {
      setAlert({
        type: 'error',
        message: error.message || 'Error al registrar usuario',
      });
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-ink">
      
      <Navbar />
      <div className="flex-grow flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="max-w-2xl mx-auto w-full">
        <Link
          to="/"
          className="inline-flex items-center text-ink hover:text-ink-2 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver al inicio
        </Link>

        <Card className="shadow-sm">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-accent-soft rounded-full">
                  <Stethoscope className="w-12 h-12 text-accent-ink" />
                </div>
              </div>
              <h2 className="text-3xl font-semibold text-ink tracking-tight">
                Registro de odontólogo
              </h2>
              <p className="mt-2 text-sm text-ink-3">
                Completa el formulario para crear tu cuenta profesional
              </p>
            </div>

            <Alert
              type={alert.type}
              message={alert.message}
              onClose={() => setAlert({ type: '', message: '' })}
            />

            <Form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Nombre"
                    name="first_name"
                    value={values.first_name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.first_name && errors.first_name}
                    placeholder="Juan"
                    required
                  />

                  <Input
                    label="Apellido"
                    name="last_name"
                    value={values.last_name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.last_name && errors.last_name}
                    placeholder="Pérez"
                    required
                  />
                </div>

                <Input
                  label="Email"
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.email && errors.email}
                  placeholder="doctor@ejemplo.com"
                  required
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Teléfono"
                    name="telefono"
                    value={values.telefono}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.telefono && errors.telefono}
                    placeholder="+54 11 1234-5678"
                    required
                  />

                  <Input
                    label="Fecha de nacimiento"
                    name="fecha_nacimiento"
                    type="date"
                    value={values.fecha_nacimiento}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.fecha_nacimiento && errors.fecha_nacimiento}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-ink-2">
                    Biografía profesional (opcional)
                  </label>
                  <textarea
                    name="bio"
                    value={values.bio}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    rows="3"
                    className="w-full px-4 py-2 bg-surface border border-line rounded-lg text-ink placeholder-ink-4 focus:ring-1 focus:ring-accent focus:border-accent transition duration-200"
                    placeholder="Cuéntanos sobre tu experiencia y especialidades..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-ink-2">
                    Dirección del consultorio (opcional)
                  </label>
                  <textarea
                    name="consultorio"
                    value={values.consultorio}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    rows="2"
                    className="w-full px-4 py-2 bg-surface border border-line rounded-lg text-ink placeholder-ink-4 focus:ring-1 focus:ring-accent focus:border-accent transition duration-200"
                    placeholder="Ej: Av. Corrientes 1234, Piso 3, CABA"
                  />
                  <p className="text-xs text-ink-3">Se incluirá en los recordatorios de turnos de tus pacientes</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Contraseña"
                    name="password"
                    type="password"
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.password && errors.password}
                    placeholder="Mínimo 8 caracteres"
                    required
                  />

                  <Input
                    label="Confirmar contraseña"
                    name="password2"
                    type="password"
                    value={values.password2}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.password2 && password2Error}
                    placeholder="Repite tu contraseña"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full py-3 bg-hover hover:bg-hover"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Registrando...' : 'Crear cuenta profesional'}
                </Button>
              </div>
            </Form>

            <div className="mt-6 text-center">
              <p className="text-sm text-ink-3">
                ¿Ya tienes cuenta?{' '}
                <Link
                  to="/login?tipo=odontologo"
                  className="text-accent-ink hover:text-accent-ink font-semibold"
                >
                  Inicia sesión
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
      </div>
      <Footer />
    </div>
  );
};

export default RegisterOdontologoPage;
