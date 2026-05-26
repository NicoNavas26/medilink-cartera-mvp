import { Link } from 'react-router-dom';

export default function Header({ titulo, botonAccion }) {
  return (
    <header className="bg-white border-b border-slate-200 px-8 py-5 flex justify-between items-center">
      <h1 className="text-2xl font-bold text-slate-800">{titulo}</h1>
      <div className="flex items-center gap-2">
        {botonAccion && (
          <button
            onClick={botonAccion.onClick}
            className="bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 rounded-md shadow-sm transition-colors text-sm font-medium mr-2"
          >
            {botonAccion.label}
          </button>
        )}
        <button
          type="button"
          onClick={() => alert('Tienes 3 glosas urgentes por revisar.')}
          title="Notificaciones"
          aria-label="Notificaciones"
          className="relative p-2 rounded-full text-slate-500 hover:text-teal-700 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-700"
        >
          <span className="text-xl leading-none">🔔</span>
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
        <Link
          to="/configuracion"
          title="Configuración"
          aria-label="Configuración"
          className="p-2 rounded-full text-slate-500 hover:text-teal-700 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-700"
        >
          <span className="text-xl leading-none">⚙️</span>
        </Link>
      </div>
    </header>
  );
}