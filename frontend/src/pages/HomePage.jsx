import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getPlanes, crearDemo } from '../api/odontologoService';
import {
  CalendarCheck, ClipboardList, SmilePlus, FileDown, MessageCircle, Check, Minus, PlayCircle,
  ShieldCheck, DatabaseBackup, Smartphone, ChevronDown, Quote, BellRing, Users, Loader2,
} from 'lucide-react';
import {
  DIAS_PRUEBA, OFERTA_FUNDADOR, TESTIMONIOS, FUNDADOR, YOUTUBE_DEMO_URL, INSTAGRAM_URL, CONTACT_EMAIL, linkWhatsAppVentas,
  ofertaFundadorVigente, textoDiasOferta as calcularTextoDiasOferta, fechaFinOfertaTexto,
} from '../config/marketing';
import { trackEvent } from '../utils/analytics';

const FALLBACK_PLANES = [
  { plan_key: 'basico', nombre: 'Básico', precio: '$25.000/mes', limite_almacenamiento_gb: 1, tiene_turnos: false, tiene_recordatorios_email: false, tiene_odontograma: false, tiene_exportacion_pdf: false, descripcion: 'Seguimiento de pacientes con 1GB para imágenes y archivos.' },
  { plan_key: 'medio', nombre: 'Medio', precio: '$35.000/mes', limite_almacenamiento_gb: 1, tiene_turnos: true, tiene_recordatorios_email: true, tiene_odontograma: false, tiene_exportacion_pdf: false, descripcion: 'Todo lo del Básico más agenda de turnos y recordatorios.' },
  { plan_key: 'premium', nombre: 'Premium', precio: '$40.000/mes', limite_almacenamiento_gb: 10, tiene_turnos: true, tiene_recordatorios_email: true, tiene_odontograma: true, tiene_exportacion_pdf: true, descripcion: 'Todo incluido: odontograma, PDF y 10GB de almacenamiento.' },
];

const DOLORES = [
  { dolor: 'Pacientes que se olvidan del turno', solucion: 'Recordatorio automático por email el día anterior y por WhatsApp con un click.', icon: BellRing },
  { dolor: 'Fotos, radiografías y notas desperdigadas', solucion: 'El seguimiento de cada paciente, con sus archivos, en un solo lugar.', icon: ClipboardList },
  { dolor: 'La agenda en un cuaderno o en la cabeza', solucion: 'Turnos del día, reservados y libres, desde la compu o el celular.', icon: CalendarCheck },
];

const FUNCIONES = [
  {
    icon: CalendarCheck, titulo: 'Agenda',
    bajada: 'Tu agenda ordenada y con menos faltazos.',
    items: ['Turnos del día: reservados y disponibles', 'Recordatorio automático por email el día anterior', 'Recordatorio por WhatsApp con un click, con el mensaje ya escrito', 'Tu propio link para que tus pacientes saquen turno solos, sin registrarse'],
    imagenes: [{ src: '/landing/turnos.webp', alt: 'Agenda en OdonLoop' }, { src: '/landing/recordatorio-email.webp', alt: 'Recordatorio de turno por email', chica: true }],
  },
  {
    icon: ClipboardList, titulo: 'Seguimiento de pacientes',
    bajada: 'Toda la historia de atención de cada paciente, a mano.',
    items: ['Registro por fecha de cada atención', 'Fotos, radiografías y documentos adjuntos', 'Búsqueda y filtro por fecha', 'Tus pacientes y sus datos en Pacientes'],
    imagenes: [{ src: '/landing/seguimiento.webp', alt: 'Seguimiento de un paciente en OdonLoop' }],
  },
  {
    icon: SmilePlus, titulo: 'Odontograma interactivo',
    bajada: 'Marcá tratamientos en segundos, como en papel pero ordenado.',
    items: ['52 piezas con notación FDI (permanentes y temporales)', '5 caras por pieza: 1 click para el estado del tratamiento', 'Doble click para estados de la pieza: TC, corona, implante, ausente…', 'Puentes y prótesis, con autoguardado'],
    imagenes: [{ src: '/landing/odontograma.webp', alt: 'Odontograma interactivo de OdonLoop' }],
  },
  {
    icon: FileDown, titulo: 'Exportar a PDF',
    bajada: 'El seguimiento y el odontograma listos para imprimir o compartir.',
    items: ['Datos del paciente, odontograma y seguimientos', 'Un click desde la ficha del paciente', 'Tus datos siempre exportables'],
    imagenes: [{ src: '/landing/pdf.webp', alt: 'PDF de seguimiento generado por OdonLoop' }],
  },
];

const CONFIANZA = [
  { icon: DatabaseBackup, titulo: 'Backups automáticos todos los días', texto: 'Tu información se respalda sola, sin que hagas nada.' },
  { icon: ShieldCheck, titulo: 'Solo vos ves a tus pacientes', texto: 'Acceso con usuario y contraseña; cada profesional ve únicamente los suyos.' },
  { icon: Smartphone, titulo: 'Sin instalar nada', texto: 'Funciona en el navegador de tu compu, tablet o celular.' },
  { icon: MessageCircle, titulo: 'Soporte directo por WhatsApp', texto: 'Hablás con quien desarrolla OdonLoop, no con un bot.' },
];

const PREGUNTAS = [
  { p: '¿Cómo funciona la prueba gratis?', r: `Te registrás, confirmás tu email y entrás directo con todas las funciones del plan Premium durante ${DIAS_PRUEBA} días. No pedimos tarjeta. Antes de que termine te avisamos por email.` },
  { p: '¿Tengo que instalar algo?', r: 'No. Entrás desde odonloop.com con tu compu, tablet o celular.' },
  { p: '¿Cómo mando los recordatorios?', r: 'El recordatorio por email sale solo el día anterior al turno. Además, desde tu agenda tocás "Recordar" y se abre WhatsApp con el mensaje listo para enviar al paciente.' },
  { p: '¿Me ayudan a empezar?', r: 'Sí. Te capacitamos y te explicamos todo por WhatsApp o videollamada.' },
  { p: '¿Tengo que cargar a todos mis pacientes?', r: 'No hace falta hacerlo de una vez: empezá por los de esta semana y sumá el resto a medida que vienen. Además, con tu link de turnos los pacientes reservan solos, sin registrarse.' },
  { p: '¿Mis pacientes pueden sacar turno solos?', r: 'Sí. Tenés un link propio (por ejemplo odonloop.com/turnos/tu-nombre) para poner en tu Instagram o mandar por WhatsApp. El paciente elige un horario libre y reserva sin crear una cuenta; a vos te llega un aviso y lo ves en tu agenda. Disponible en los planes con agenda de turnos.' },
  { p: '¿Mis datos están seguros?', r: 'Se hacen backups automáticos todos los días, el acceso es con usuario y contraseña y cada odontólogo ve solo a sus pacientes. Además podés exportar la información a PDF cuando quieras.' },
  { p: '¿Qué pasa si dejo de pagar?', r: 'Tu cuenta se pausa pero tus datos quedan guardados. Si volvés, retomás donde lo dejaste.' },
  { p: '¿Reemplaza a la historia clínica?', r: 'Hoy OdonLoop es un registro de seguimiento para organizar tu consultorio. La historia clínica legal la seguís llevando según la normativa vigente.' },
  { p: '¿Cómo se paga?', r: 'Antes de que termine tu prueba te contactamos y coordinamos el pago por WhatsApp.' },
];

const Seccion = ({ id, children, className = '' }) => (
  <section id={id} className={`max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20 ${className}`}>{children}</section>
);

const TituloSeccion = ({ kicker, titulo, bajada }) => (
  <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
    {kicker && <p className="text-sm font-medium text-accent-ink">{kicker}</p>}
    <h2 className="text-3xl font-semibold text-ink">{titulo}</h2>
    {bajada && <p className="text-ink-2">{bajada}</p>}
  </div>
);

const Captura = ({ src, alt, className = '' }) => (
  <img src={src} alt={alt} loading="lazy" className={`rounded-lg border border-line shadow-sm ${className}`} />
);

const BotonesCTA = ({ origen, centrado = false, onDemo, cargandoDemo, errorDemo }) => (
  <div className={`space-y-3 ${centrado ? 'flex flex-col items-center' : ''}`}>
    <div className={`flex flex-wrap gap-3 ${centrado ? 'justify-center' : ''}`}>
      <Link
        to="/register/odontologo"
        onClick={() => trackEvent('cta_prueba', { origen })}
        className="inline-flex h-11 items-center rounded-md bg-accent px-5 font-medium text-white hover:bg-accent-hover transition-colors"
      >
        Probalo {DIAS_PRUEBA} días gratis
      </Link>
      <button
        onClick={onDemo}
        disabled={cargandoDemo}
        className="inline-flex h-11 items-center gap-2 rounded-md border border-line-strong bg-surface px-5 font-medium text-ink hover:bg-hover transition-colors cursor-pointer disabled:opacity-60"
      >
        {cargandoDemo ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <PlayCircle className="w-4 h-4" aria-hidden="true" />}
        Ver la demo
      </button>
    </div>
    <p className="text-sm text-ink-3">Sin tarjeta · sin instalar nada · soporte directo por WhatsApp</p>
    {errorDemo && <p className="text-sm text-warning-ink">{errorDemo}</p>}
  </div>
);


const HomePage = () => {
  const navigate = useNavigate();
  const [planes, setPlanes] = useState(FALLBACK_PLANES);
  const [cargandoDemo, setCargandoDemo] = useState(false);
  const [errorDemo, setErrorDemo] = useState('');

  useEffect(() => {
    getPlanes()
      .then((data) => { if (Array.isArray(data) && data.length) setPlanes(data); })
      .catch(() => {});
  }, []);

  const ofertaVigente = ofertaFundadorVigente();
  const textoDiasOferta = calcularTextoDiasOferta();
  const precioPremium = planes.find((plan) => plan.plan_key === 'premium')?.precio;

  const probarDemo = async () => {
    setCargandoDemo(true);
    setErrorDemo('');
    try {
      const data = await crearDemo();
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);
      localStorage.setItem('user_data', JSON.stringify(data.user));
      trackEvent('start_demo');
      navigate('/home-odontologo');
    } catch (error) {
      setErrorDemo(error.status === 429
        ? 'Se crearon muchas demos desde tu conexión. Probá de nuevo en un rato o creá tu cuenta gratis.'
        : 'No pudimos abrir la demo. Probá de nuevo en unos segundos.');
    } finally {
      setCargandoDemo(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col text-ink">
      <Navbar />

      <main className="flex-grow space-y-24 py-12 md:py-20">
        {/* ── Hero ── */}
        <Seccion className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <p className="text-sm font-medium text-ink-3">Software para consultorios odontológicos · Hecho en Argentina</p>
            <h1 className="text-4xl md:text-5xl font-semibold leading-[1.1] tracking-tight text-ink">
              Menos faltazos.{' '}
              <span className="text-accent-ink">Tu consultorio, ordenado.</span>
            </h1>
            <p className="text-ink-2 text-lg leading-relaxed max-w-xl">
              Turnos online con tu propio link, recordatorios por WhatsApp y email, el seguimiento de cada paciente con fotos
              y radiografías, odontograma interactivo y PDF. Todo en un solo lugar, desde tu compu o tu celular.
            </p>
            <BotonesCTA origen="hero" onDemo={probarDemo} cargandoDemo={cargandoDemo} errorDemo={errorDemo} />
            {ofertaVigente && (
              <a
                href="#planes"
                className="inline-flex flex-wrap items-center gap-2 border-l-2 border-accent pl-3 text-sm text-ink-2 hover:text-ink transition-colors"
              >
                <span><strong className="font-semibold text-ink">Precio fundador:</strong> Premium a {OFERTA_FUNDADOR.precio} congelado · {textoDiasOferta}</span>
              </a>
            )}
          </div>
          <div className="relative">
            <Captura src="/landing/odontograma.webp" alt="Odontograma interactivo de OdonLoop" className="w-full bg-surface" />
            <Captura src="/landing/menu-estado.webp" alt="Menú de estado del tratamiento" className="hidden sm:block absolute -bottom-16 right-4 w-36 md:w-40" />
          </div>
        </Seccion>

        {/* ── Dolores → solución ── */}
        <Seccion>
          <div className="grid md:grid-cols-3 gap-8">
            {DOLORES.map(({ dolor, solucion, icon }) => {
              const Icon = icon;
              return (
                <div key={dolor} className="border-t border-line-strong pt-5 space-y-2">
                  <Icon className="w-5 h-5 text-accent-ink" aria-hidden="true" />
                  <p className="text-sm text-ink-3">{dolor}</p>
                  <p className="font-medium text-ink">{solucion}</p>
                </div>
              );
            })}
          </div>
        </Seccion>

        {/* ── Funciones con capturas reales ── */}
        <Seccion id="funciones">
          <TituloSeccion kicker="Cómo funciona" titulo="Todo lo que usás todos los días" bajada="Estas son pantallas reales de OdonLoop (con pacientes de ejemplo)." />
          <div className="space-y-20">
            {FUNCIONES.map(({ icon, titulo, bajada, items, imagenes }, i) => {
              const Icon = icon;
              return (
                <div key={titulo} className="grid lg:grid-cols-2 gap-10 items-center">
                  <div className={`space-y-4 ${i % 2 ? 'lg:order-2' : ''}`}>
                    <Icon className="w-5 h-5 text-accent-ink" aria-hidden="true" />
                    <h3 className="text-2xl font-semibold text-ink">{titulo}</h3>
                    <p className="text-ink-2 text-lg">{bajada}</p>
                    <ul className="space-y-2">
                      {items.map((item) => (
                        <li key={item} className="flex gap-2 text-ink-2">
                          <Check className="w-4 h-4 text-accent-ink shrink-0 mt-1" aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="relative">
                    {imagenes.filter((img) => !img.chica).map((img) => (
                      <Captura key={img.src} {...img} className="w-full max-h-[520px] object-cover object-top" />
                    ))}
                    {imagenes.filter((img) => img.chica).map((img) => (
                      <Captura key={img.src} {...img} className="hidden sm:block absolute -bottom-10 -right-4 w-40 md:w-48" />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Seccion>

        {/* ── Confianza ── */}
        <Seccion>
          <TituloSeccion kicker="Tranquilidad" titulo="Tus datos, cuidados" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {CONFIANZA.map(({ icon, titulo, texto }) => {
              const Icon = icon;
              return (
                <div key={titulo} className="border-t border-line-strong pt-5 space-y-2">
                  <Icon className="w-5 h-5 text-ink-3" aria-hidden="true" />
                  <p className="font-medium text-ink">{titulo}</p>
                  <p className="text-sm text-ink-3">{texto}</p>
                </div>
              );
            })}
          </div>
        </Seccion>

        {/* ── Testimonios (solo si hay reales cargados) ── */}
        {TESTIMONIOS.length > 0 && (
          <Seccion>
            <TituloSeccion kicker="Lo que dicen" titulo="Colegas que ya lo usan" />
            <div className="grid md:grid-cols-2 gap-6">
              {TESTIMONIOS.map((t) => (
                <figure key={t.nombre} className="bg-surface border border-line shadow-sm rounded-lg p-6 space-y-4">
                  <Quote className="w-5 h-5 text-ink-4" aria-hidden="true" />
                  <blockquote className="text-lg text-ink-2">“{t.texto}”</blockquote>
                  <figcaption className="flex items-center gap-3">
                    {t.foto && <img src={t.foto} alt={t.nombre} className="w-12 h-12 rounded-full object-cover" />}
                    <div>
                      <p className="font-semibold">{t.nombre}</p>
                      {t.ciudad && <p className="text-sm text-ink-3">{t.ciudad}</p>}
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Seccion>
        )}

        {/* ── Precios ── */}
        <Seccion id="planes">
          <TituloSeccion kicker="Precios" titulo="Empezá gratis, pagá cuando te sirva" bajada={`Probás todo el plan Premium ${DIAS_PRUEBA} días sin cargar tarjeta.`} />
          {ofertaVigente && (
            <div className="mb-8 rounded-lg border border-accent-line bg-accent-soft p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-accent-ink">
                  Precio fundador · hasta el {fechaFinOfertaTexto}
                  <span className="text-ink-3">· {textoDiasOferta}</span>
                </p>
                <p className="text-2xl font-semibold text-ink">
                  Premium a {OFERTA_FUNDADOR.precio}, congelado por {OFERTA_FUNDADOR.meses} meses
                </p>
                <p className="text-ink-2">
                  Registrate antes del {fechaFinOfertaTexto} y lo mantenés al terminar tu prueba gratis.
                  {precioPremium && <> Precio normal: <span className="line-through">{precioPremium}</span>.</>}
                </p>
                <p className="text-ink-2">Incluye capacitación y soporte directo por WhatsApp.</p>
              </div>
              <div className="shrink-0 flex flex-col items-center gap-2">
                <Link
                  to="/register/odontologo"
                  onClick={() => trackEvent('cta_prueba', { origen: 'precio_fundador' })}
                  className="inline-flex h-11 items-center justify-center rounded-md bg-accent px-5 font-medium text-white hover:bg-accent-hover transition-colors"
                >
                  Registrarme con precio fundador
                </Link>
                <a
                  href={linkWhatsAppVentas('Hola! Tengo una consulta sobre el Precio Fundador de OdonLoop.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('contact', { origen: 'precio_fundador' })}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-ink hover:underline"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  ¿Consultas? Escribinos
                </a>
              </div>
            </div>
          )}
          <div className="grid md:grid-cols-3 gap-6 text-left">
            {planes.map((plan) => {
              const premium = plan.plan_key === 'premium';
              const incluye = [
                ['Seguimiento de pacientes', true],
                [`${plan.limite_almacenamiento_gb} GB para archivos`, true],
                ['Agenda y recordatorios', plan.tiene_turnos],
                ['Odontograma interactivo', plan.tiene_odontograma],
                ['Exportar a PDF', plan.tiene_exportacion_pdf],
              ];
              return (
                <div key={plan.plan_key} className={`relative rounded-lg p-6 flex flex-col justify-between gap-6 ${premium ? 'bg-surface border-2 border-accent' : 'bg-surface border border-line'}`}>
                  {premium && (
                    <span className="absolute -top-3 left-6 bg-accent text-white text-xs font-medium px-2 py-0.5 rounded">Recomendado</span>
                  )}
                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold">{plan.nombre}</h3>
                    <p className="text-3xl font-semibold">{plan.precio}</p>
                    <p className="text-ink-3 text-sm">{plan.descripcion}</p>
                    <ul className="space-y-2 text-sm">
                      {incluye.map(([texto, ok]) => (
                        <li key={texto} className={`flex gap-2 ${ok ? 'text-ink-2' : 'text-ink-4'}`}>
                          {ok ? <Check className="w-4 h-4 shrink-0 mt-0.5 text-accent-ink" aria-hidden="true" /> : <Minus className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />}
                          {texto}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    to="/register/odontologo"
                    onClick={() => trackEvent('cta_prueba', { origen: `plan_${plan.plan_key}` })}
                    className={`w-full h-10 inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors ${premium ? 'bg-accent hover:bg-accent-hover text-white' : 'border border-line-strong text-ink hover:bg-hover'}`}
                  >
                    Probar {DIAS_PRUEBA} días gratis
                  </Link>
                </div>
              );
            })}
          </div>
        </Seccion>

        {/* ── Preguntas frecuentes ── */}
        <Seccion id="preguntas">
          <TituloSeccion kicker="Preguntas frecuentes" titulo="Lo que nos suelen preguntar" />
          <div className="max-w-3xl mx-auto border-t border-line">
            {PREGUNTAS.map(({ p, r }) => (
              <details key={p} className="group border-b border-line py-4">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none">
                  <span className="font-medium text-ink">{p}</span>
                  <ChevronDown className="w-5 h-5 text-ink-3 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-ink-2 leading-relaxed">{r}</p>
              </details>
            ))}
          </div>
        </Seccion>

        {/* ── Quién está detrás ── */}
        <Seccion>
          <div className="max-w-3xl mx-auto bg-surface border border-line rounded-lg p-6 md:p-8 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            {FUNDADOR.foto ? (
              <img src={FUNDADOR.foto} alt={FUNDADOR.nombre} className="w-24 h-24 rounded-full object-cover shrink-0" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-hover text-ink-2 flex items-center justify-center text-2xl font-semibold shrink-0">
                {FUNDADOR.nombre.split(' ').map((p) => p[0]).slice(0, 2).join('')}
              </div>
            )}
            <div className="space-y-2">
              <p className="text-sm font-medium text-accent-ink">Quién está detrás</p>
              <p className="text-xl font-semibold">{FUNDADOR.nombre}</p>
              <p className="text-ink-2">{FUNDADOR.texto}</p>
            </div>
          </div>
        </Seccion>

        {/* ── CTA final ── */}
        <Seccion>
          <div className="rounded-lg bg-surface border border-line p-8 md:p-12 text-center space-y-6">
            <h2 className="text-3xl font-semibold text-ink">Probalo en tu consultorio esta semana</h2>
            <p className="text-ink-2 max-w-xl mx-auto">Registrate en 2 minutos y usá todo gratis durante {DIAS_PRUEBA} días. Si tenés dudas, te acompañamos por WhatsApp.</p>
            <BotonesCTA origen="final" centrado onDemo={probarDemo} cargandoDemo={cargandoDemo} errorDemo={errorDemo} />
          </div>
        </Seccion>

        {/* ── Pacientes y contacto ── */}
        <Seccion className="text-center text-sm text-ink-3 space-y-2">
          <p className="flex items-center justify-center gap-2">
            <Users className="w-4 h-4" />
            ¿Sos paciente? Pedile a tu odontólogo su link para sacar turno online, sin registrarte.
          </p>
          <p>
            <a href={YOUTUBE_DEMO_URL} target="_blank" rel="noopener noreferrer" className="hover:text-ink">Video de presentación</a>
            {' · '}
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hover:text-ink">Instagram</a>
            {' · '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-ink">{CONTACT_EMAIL}</a>
          </p>
        </Seccion>
      </main>

      {/* WhatsApp flotante */}
      <a
        href={linkWhatsAppVentas('Hola! Quiero saber más sobre OdonLoop.')}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('contact', { origen: 'whatsapp_flotante' })}
        aria-label="Escribinos por WhatsApp"
        className="fixed bottom-5 right-5 z-50 inline-flex h-11 items-center gap-2 rounded-full bg-success px-4 font-medium text-white shadow-lg hover:bg-success-hover transition-colors"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" />
        <span className="hidden sm:inline">¿Consultas? Escribinos</span>
      </a>

      <Footer />
    </div>
  );
};

export default HomePage;
