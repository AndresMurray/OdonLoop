import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-subtle mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <p className="text-center text-ink-3 text-sm">
          © {currentYear} OdonLoop. Todos los derechos reservados.
          {' · '}
          <Link to="/terminos" className="hover:text-ink hover:underline">Términos y Condiciones</Link>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
