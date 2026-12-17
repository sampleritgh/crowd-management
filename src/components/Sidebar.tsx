import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { House, Menu, Power, SquareArrowDownRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Logo from './Logo';

const links = [
  { to: '/', label: 'Overview', icon: House },
  { to: '/entries', label: 'Crowd Entries', icon: SquareArrowDownRight },
];

export default function Sidebar() {
  const { logout } = useAuth();
  // Start collapsed on small screens so the content has room
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 768);

  // Collapse automatically when the window becomes narrow (phone / small tablet)
  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => e.matches && setCollapsed(true);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const itemClass =
    'relative flex items-center gap-3 w-full h-10 px-3 rounded-md text-[15px] text-white/90 transition-colors';

  return (
    <aside
      className={`${collapsed ? 'w-16' : 'w-60'} brand-pattern shrink-0 text-white flex flex-col transition-all duration-200`}
    >
      <div className={`h-16 flex items-center ${collapsed ? 'justify-center' : 'justify-between pl-5 pr-4'}`}>
        {!collapsed && <Logo />}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="p-1 rounded hover:bg-white/10"
        >
          <Menu size={20} />
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-1 px-2.5 space-y-1.5 mt-2">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end
            aria-label={label}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `${itemClass} ${collapsed ? 'justify-center' : ''} ${
                isActive
                  ? 'bg-white/25 before:absolute before:-left-1 before:top-1 before:bottom-1 before:w-[3px] before:rounded-full before:bg-white'
                  : 'hover:bg-white/10'
              }`
            }
          >
            <Icon size={20} strokeWidth={1.6} aria-hidden="true" className="shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="px-2.5 pb-5">
        <button
          type="button"
          onClick={logout}
          aria-label="Logout"
          className={`${itemClass} ${collapsed ? 'justify-center' : ''} hover:bg-white/10`}
        >
          <Power size={18} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
