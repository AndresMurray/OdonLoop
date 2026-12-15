import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = ({ className = '', conTexto = false }) => {
  const { toggleTheme, isDark } = useTheme();
  const texto = isDark ? 'Modo claro' : 'Modo oscuro';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`inline-flex items-center gap-2 rounded-md text-ink-3 hover:text-ink hover:bg-hover transition-colors cursor-pointer ${conTexto ? 'h-9 px-2.5 text-sm w-full' : 'h-9 w-9 justify-center'} ${className}`}
      title={texto}
      aria-label={isDark ? 'Activar modo claro' : 'Activar modo oscuro'}
    >
      {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
      {conTexto && texto}
    </button>
  );
};

export default ThemeToggle;
