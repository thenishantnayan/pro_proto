import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const getNavLinks = (role) => {
  const links = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/projects', label: 'Projects' },
  ];

  if (role === 'student' || role === 'supervisor') {
    links.push({ to: '/projects/new', label: 'Create Project' });
  }

  if (role === 'admin') {
    links.push({ to: '/admin/users', label: 'Users' });
  }

  return links;
};

function Navbar() {
  const navigate = useNavigate();
  const { role, user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navLinks = getNavLinks(role);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="border-b border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <Link to="/dashboard" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Student Project Platform
          </Link>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {user?.name || 'User'} {role ? `(${role})` : ''}
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-3">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isDarkMode ? 'Light Mode' : 'Dark Mode'}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
