import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LogOut, UserRound, Menu, X, LayoutDashboard, CalendarDays, Users, CalendarPlus, ListChecks, ShieldCheck,
} from 'lucide-react';
import { authService } from '../api/authService';
import ConfirmLogoutModal from './ConfirmLogoutModal';
import ThemeToggle from './ThemeToggle';
import AvisoCuenta from './AvisoCuenta';

const NAV_POR_ROL = {
  odontologo: [
    { to: '/home-odontologo', label: 'Inicio', icon: LayoutDashboard },
    { to: '/gestion-turnos', label: 'Agenda', icon: CalendarDays },
    { to: '/mis-pacientes', label: 'Pacientes', icon: Users },
    { to: '/mi-perfil-odontologo', label: 'Mi perfil', icon: UserRound },
  ],
  paciente: [
    { to: '/home-paciente', label: 'Inicio', icon: LayoutDashboard },
    { to: '/solicitar-turno', label: 'Pedir turno', icon: CalendarPlus },
    { to: '/turnos', label: 'Mis turnos', icon: ListChecks },
    { to: '/mi-perfil', label: 'Mi perfil', icon: UserRound },
  ],
  admin: [
    { to: '/home-admin', label: 'Inicio', icon: LayoutDashboard },
    { to: '/admin/odontologos', label: 'Odontólogos', icon: ShieldCheck },
  ],
};

const getHomeUrl = (userData) => {
  if (!userData) return '/';
  if (userData.tipo_usuario === 'paciente') return '/home-paciente';
  if (userData.tipo_usuario === 'odontologo') return '/home-odontologo';
  if (userData.tipo_usuario === 'admin') return '/home-admin';
  return '/';
};

export const Logo = ({ className = '' }) => (
  <span className={`inline-flex items-center gap-2 font-semibold text-ink tracking-tight ${className}`}>
    <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-accent text-white" aria-hidden="true">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 3c-2 0-3 2-3 4 0 4 2 6 2 10 0 2 1 4 2 4s2-3 2-5 1-3 2-3 2 1 2 3 1 5 2 5 2-2 2-4c0-4 2-6 2-10 0-2-1-4-3-4-2 0-3 1-5 1S9 3 7 3z" />
      </svg>
    </span>
    <span className="text-[17px]">OdonLoop</span>
  </span>
);

const iniciales = (u) => {
  const a = (u?.first_name || u?.email || '?').trim()[0] || '?';
  const b = (u?.last_name || '').trim()[0] || '';
  return (a + b).toUpperCase();
};

const Navbar = () => {
  const navigate = useNavigate();
  const userData = authService.getUserData();
  const [drawerAbierto, setDrawerAbierto] = useState(false);
  const [mostrarLogoutModal, setMostrarLogoutModal] = useState(false);
  const items = userData ? NAV_POR_ROL[userData.tipo_usuario] || [] : [];
  const conSidebar = items.length > 0;

  // Con sesión iniciada, la navegación es una barra lateral fija: corre el contenido en pantallas grandes
  useEffect(() => {
    if (!conSidebar) return undefined;
    document.documentElement.classList.add('con-sidebar');
    return () => document.documentElement.classList.remove('con-sidebar');
  }, [conSidebar]);

  const confirmarLogout = () => {
    authService.logout();
    navigate('/');
  };

  if (!conSidebar) {
    return (
      <>
        <header className="sticky top-0 z-50 border-b border-line bg-surface">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <Link to={getHomeUrl(userData)} aria-label="OdonLoop, inicio"><Logo /></Link>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              {!userData && (
                <Link
                  to="/login"
                  className="inline-flex h-9 items-center rounded-md border border-line-strong bg-surface px-4 text-sm font-medium text-ink hover:bg-hover transition-colors"
                >
                  Iniciar sesión
                </Link>
              )}
            </div>
          </div>
        </header>
        <AvisoCuenta />
      </>
    );
  }

  const linkClase = ({ isActive }) =>
    `flex items-center gap-3 rounded-md px-2.5 h-9 text-sm transition-colors ${
      isActive ? 'bg-accent-soft text-accent-ink font-medium' : 'text-ink-2 hover:bg-hover hover:text-ink'
    }`;

  const contenidoSidebar = (
    <div className="flex h-full flex-col gap-6 px-3 py-4">
      <div className="flex items-center justify-between px-1.5">
        <Link to={getHomeUrl(userData)} aria-label="OdonLoop, inicio" onClick={() => setDrawerAbierto(false)}><Logo /></Link>
        <button
          type="button"
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-md text-ink-3 hover:bg-hover"
          onClick={() => setDrawerAbierto(false)}
          aria-label="Cerrar menú"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Principal" className="flex flex-col gap-0.5">
        {items.map(({ to, label, icon }) => {
          const Icono = icon;
          return (
            <NavLink key={to} to={to} className={linkClase} onClick={() => setDrawerAbierto(false)}>
              <Icono className="w-[18px] h-[18px]" aria-hidden="true" />
              {label}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-1 border-t border-line pt-3">
        <ThemeToggle conTexto />
        <button
          type="button"
          onClick={() => setMostrarLogoutModal(true)}
          className="flex items-center gap-2 h-9 px-2.5 rounded-md text-sm text-ink-3 hover:text-danger-ink hover:bg-hover transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          Cerrar sesión
        </button>
        <div className="mt-2 flex items-center gap-3 px-1.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-hover text-xs font-semibold text-ink-2">
            {iniciales(userData)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">
              {userData.first_name} {userData.last_name}
            </p>
            <p className="truncate text-xs text-ink-3">
              {userData.tipo_usuario === 'odontologo' && userData.plan ? `Plan ${userData.plan.nombre}` : userData.email}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Barra lateral fija en pantallas grandes */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-40 w-60 border-r border-line bg-surface">
        {contenidoSidebar}
      </aside>

      {/* Barra superior en celular y tablet */}
      <header className="lg:hidden sticky top-0 z-50 h-14 border-b border-line bg-surface">
        <div className="flex h-full items-center justify-between px-3">
          <button
            type="button"
            onClick={() => setDrawerAbierto(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink-2 hover:bg-hover"
            aria-label="Abrir menú"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to={getHomeUrl(userData)} aria-label="OdonLoop, inicio"><Logo /></Link>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-hover text-xs font-semibold text-ink-2" aria-hidden="true">
            {iniciales(userData)}
          </div>
        </div>
      </header>

      {drawerAbierto && (
        <div className="lg:hidden fixed inset-0 z-[60]">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerAbierto(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 max-w-[80vw] bg-surface border-r border-line shadow-lg animate-fadeIn">
            {contenidoSidebar}
          </aside>
        </div>
      )}

      <AvisoCuenta />

      <ConfirmLogoutModal
        isOpen={mostrarLogoutModal}
        onCancel={() => setMostrarLogoutModal(false)}
        onConfirm={confirmarLogout}
      />
    </>
  );
};

export default Navbar;
