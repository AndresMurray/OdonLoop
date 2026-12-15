import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import TerminosContenido from '../components/TerminosContenido';
import { TERMINOS_ACTUALIZACION } from '../config/terminos';

/** Términos y Condiciones, públicos (los mismos que acepta el odontólogo al activar su cuenta). */
const TerminosPage = () => (
  <div className="min-h-screen bg-canvas flex flex-col text-ink">
    <Navbar />
    <main className="flex-grow w-full max-w-3xl mx-auto px-4 py-10">
      <div className="rounded-lg border border-line bg-surface shadow-sm p-6 md:p-10">
        <h1 className="text-3xl font-semibold text-ink">Términos y Condiciones</h1>
        <p className="mt-1 mb-8 text-sm text-ink-3">Última actualización: {TERMINOS_ACTUALIZACION}</p>
        <TerminosContenido />
      </div>
    </main>
    <Footer />
  </div>
);

export default TerminosPage;
