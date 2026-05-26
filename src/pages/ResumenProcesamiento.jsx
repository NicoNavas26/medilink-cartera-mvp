import { useLocation, Link, Navigate } from 'react-router-dom';
import Header from '../components/Header';
import KpiCard from '../components/KpiCard';

export default function ResumenProcesamiento() {
  const location = useLocation();
  const { resumen, erp } = location.state || {};

  if (!resumen) {
    return <Navigate to="/" />;
  }

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-screen">
      <Header titulo="Resultados del Procesamiento" />
      
      <div className="p-8 max-w-5xl mx-auto w-full">
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-8 text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">¡Archivo de {erp} Procesado!</h2>
          <p className="text-slate-500 text-lg">El motor de reglas ha terminado de cruzar la información.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KpiCard label="Total Filas Leídas" valor={resumen.total} subtitulo="En el archivo original" />
          <KpiCard label="Pagos Conciliados" valor={resumen.conMatch} subtitulo="Con match perfecto o en exceso" />
          <KpiCard label="Nuevas Glosas" valor={resumen.conGlosa} subtitulo="Pagos parciales detectados" />
          <KpiCard label="Pagos Huérfanos" valor={resumen.huerfanos} subtitulo="Facturas no encontradas" />
        </div>

        <div className="flex gap-4 justify-center">
          <Link to="/" className="px-6 py-3 bg-white border border-slate-300 text-slate-700 rounded-md shadow-sm hover:bg-slate-50 font-medium">
            Volver al Dashboard
          </Link>
          <Link to="/glosas" className="px-6 py-3 bg-teal-700 text-white rounded-md shadow-sm hover:bg-teal-800 font-medium">
            Revisar Glosas
          </Link>
          <Link to="/huerfanos" className="px-6 py-3 bg-indigo-900 text-white rounded-md shadow-sm hover:bg-indigo-800 font-medium">
            Revisar Huérfanos
          </Link>
        </div>
      </div>
    </div>
  );
}