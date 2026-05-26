import { NavLink } from 'react-router-dom';

const MENU = [
  { path: '/', name: 'Dashboard' },
  { path: '/subir', name: 'Cargar ERP' },
  { path: '/huerfanos', name: 'Cola Huérfanos' },
  { path: '/glosas', name: 'Gestión Glosas' },
  { path: '/particular', name: 'Pago Particular' }
];

export default function Sidebar() {
  return (
    <div className="w-64 bg-indigo-950 text-white h-screen flex flex-col fixed left-0 top-0">
      <div className="p-6 text-2xl font-bold border-b border-indigo-900 tracking-wide">
        Medilink
      </div>
      <nav className="flex-1 p-4 space-y-2 mt-4">
        {MENU.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `block px-4 py-3 rounded-md transition-colors ${
                isActive ? 'bg-teal-700 font-medium shadow-md' : 'hover:bg-indigo-900 text-slate-300'
              }`
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
