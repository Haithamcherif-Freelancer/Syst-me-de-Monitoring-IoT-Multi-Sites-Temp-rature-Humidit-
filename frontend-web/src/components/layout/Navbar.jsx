import { NavLink, useNavigate } from 'react-router-dom';
import { Activity, MapPin, Bell, Users, LogOut, ShieldCheck, Sun, Moon, Radio } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-yellow-400 text-black shadow-sm font-semibold'
        : 'text-neutral-600 dark:text-neutral-300 hover:bg-yellow-50 dark:hover:bg-neutral-900 hover:text-neutral-900 dark:hover:text-yellow-400'
    }`;

  return (
    <header className="bg-white/90 dark:bg-black/90 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <NavLink to="/dashboard" className="flex items-center gap-2.5 font-bold text-neutral-900 dark:text-white">
            <div className="p-1.5 rounded-xl bg-yellow-400 text-black shadow-sm">
              <Activity className="w-5 h-5" />
            </div>
            <span className="hidden sm:inline tracking-tight">IoT Monitor</span>
          </NavLink>

          <nav className="flex items-center gap-1">
            <NavLink to="/dashboard" className={linkClass}>
              <Activity className="w-4 h-4" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/locations" className={linkClass}>
              <MapPin className="w-4 h-4" />
              <span>Sites</span>
            </NavLink>
            <NavLink to="/alerts" className={linkClass}>
              <Bell className="w-4 h-4" />
              <span>Alertes</span>
            </NavLink>
            <NavLink to="/simulate" className={linkClass}>
              <Radio className="w-4 h-4" />
              <span>Simuler</span>
            </NavLink>
            {isAdmin && (
              <NavLink to="/users" className={linkClass}>
                <Users className="w-4 h-4" />
                <span>Utilisateurs</span>
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {import.meta.env.VITE_USE_MOCK === 'true' && (
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-yellow-100 text-yellow-900 dark:bg-yellow-400/15 dark:text-yellow-300 border border-yellow-300/60 dark:border-yellow-500/30">
              Mode Mock
            </span>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl text-neutral-600 dark:text-yellow-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            title={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
            aria-label="Changer le thème"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="hidden sm:flex items-center gap-1.5 text-xs text-neutral-700 dark:text-neutral-200 bg-neutral-100 dark:bg-neutral-900 px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800">
            {isAdmin && <ShieldCheck className="w-3.5 h-3.5 text-yellow-500 dark:text-yellow-400" />}
            <span className="font-medium">{user?.email}</span>
            <span className="text-neutral-400">({user?.role})</span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-neutral-600 dark:text-neutral-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
            title="Se déconnecter"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Déconnexion</span>
          </button>
        </div>
      </div>
    </header>
  );
}
