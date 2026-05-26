import { useState } from 'react';
import { useCartera } from '../store/CarteraContext';
import Header from '../components/Header';
import KpiCard from '../components/KpiCard';
import TablaFacturas from '../components/TablaFacturas';
import BadgeEstado from '../components/BadgeEstado';
import { Link, useNavigate } from 'react-router-dom';
import { formatearDinero } from '../utils/formato';
import { calcularAging } from '../data/reglas';

const COLOR_AGING = {
  '0-30': 'bg-green-100 text-green-800',
  '31-60': 'bg-yellow-100 text-yellow-800',
  '61-90': 'bg-orange-100 text-orange-800',
  '90+': 'bg-red-100 text-red-800'
};

const ELEMENTOS_POR_PAGINA = 50;

// Construye la lista de páginas visibles. Con muchas páginas, abreviamos con elipsis
// para no inundar la UI: [1, '...', actual-1, actual, actual+1, '...', total].
const generarPaginas = (actual, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const paginas = [1];
  if (actual > 3) paginas.push('...');
  const desde = Math.max(2, actual - 1);
  const hasta = Math.min(total - 1, actual + 1);
  for (let i = desde; i <= hasta; i++) paginas.push(i);
  if (actual < total - 2) paginas.push('...');
  paginas.push(total);
  return paginas;
};

export default function Dashboard() {
  const { facturas, glosas } = useCartera();
  const navigate = useNavigate();

  // Estados para nuestros filtros y vista de tabla
  const [filtroERP, setFiltroERP] = useState('Todos');
  const [filtroDrilldown, setFiltroDrilldown] = useState('Todos');
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [paginaActual, setPaginaActual] = useState(1);

  // Handlers wrapper: cualquier cambio de filtro debe regresar a la página 1
  const cambiarFiltroERP = (valor) => {
    setFiltroERP(valor);
    setFiltroDrilldown('Todos');
    setPaginaActual(1);
  };
  const cambiarFiltroDrilldown = (valor) => {
    setFiltroDrilldown(valor);
    setPaginaActual(1);
  };
  const cambiarBusqueda = (valor) => {
    setTerminoBusqueda(valor);
    setPaginaActual(1);
  };

  // 1. Filtrar por ERP primero (para los cálculos de los KPI)
  const facturasPorERP = filtroERP === 'Todos' 
    ? facturas 
    : facturas.filter(f => f.nombre_pagador === filtroERP);

  // 2. Calcular KPIs
  const totalFacturado = facturasPorERP.reduce((sum, f) => sum + Number(f.monto_facturado), 0);
  const totalPagado = facturasPorERP.reduce((sum, f) => sum + Number(f.monto_pagado || 0), 0); // Nuevo resumen
  const pagadas = facturasPorERP.filter(f => f.estado === 'pagada' || f.estado === 'pago_exceso');
  const pendientes = facturasPorERP.filter(f => f.estado === 'pendiente');
  const facturasEnGlosa = facturasPorERP.filter(f => f.estado === 'glosa');
  const vencidas = facturasPorERP.filter(f => new Date(f.fecha_vencimiento) < new Date() && (f.estado === 'pendiente' || f.estado === 'moroso'));

  // 1. Primero filtramos las glosas por el ERP seleccionado (igual que las facturas)
  const glosasPorERP = filtroERP === 'Todos' ? glosas : glosas.filter(g => g.nombre_pagador === filtroERP);

  // 2. Calculamos las pérdidas usando ese array filtrado
  const perdidasAceptadas = glosasPorERP.filter(g => g.estado === 'aceptada').reduce((sum, g) => sum + Number(g.diferencia), 0);
  const perdidasCastigadas = glosasPorERP.filter(g => g.estado === 'castigada').reduce((sum, g) => sum + Number(g.diferencia), 0);
  const totalPerdidas = perdidasAceptadas + perdidasCastigadas;

  // 3. Filtrar para la Tabla (Drill-down del KPI + búsqueda libre por número)
  const textoBusqueda = terminoBusqueda.trim().toLowerCase();
  const facturasParaTabla = facturasPorERP.filter(f => {
    if (textoBusqueda && !String(f.numero_factura).toLowerCase().includes(textoBusqueda)) return false;
    if (filtroDrilldown === 'Todos') return true;
    if (filtroDrilldown === 'Pendiente') return f.estado === 'pendiente';
    if (filtroDrilldown === 'Pagada') return f.estado === 'pagada' || f.estado === 'pago_exceso';
    if (filtroDrilldown === 'Glosa') return f.estado === 'glosa';
    if (filtroDrilldown === 'Perdidas') return f.estado === 'glosa_aceptada' || f.estado === 'cartera_castigada';
    if (filtroDrilldown === 'Vencida') return new Date(f.fecha_vencimiento) < new Date() && (f.estado === 'pendiente' || f.estado === 'moroso');
    return true;
  });

  // 4. Paginación sobre el resultado filtrado
  const totalPaginas = Math.max(1, Math.ceil(facturasParaTabla.length / ELEMENTOS_POR_PAGINA));
  const paginaSegura = Math.min(paginaActual, totalPaginas);
  const facturasPaginadas = facturasParaTabla.slice(
    (paginaSegura - 1) * ELEMENTOS_POR_PAGINA,
    paginaSegura * ELEMENTOS_POR_PAGINA
  );

  // Asignamos pesos únicos: Pagados primero, luego parciales/cerradas, glosa activa después, y de último pendientes/morosos
  const pesoEstado = {
    pagada: 1,
    pago_exceso: 2,
    parcial: 3,
    glosa_aceptada: 4,
    cartera_castigada: 5,
    glosa: 6,
    pendiente: 7,
    moroso: 8
  };

  // Definición de columnas con "sortValue" para que la tabla sepa cómo organizar la info
  const columnas = [
    { header: 'Factura', accessor: (fila) => <span className="font-medium">{fila.numero_factura}</span>, sortValue: (fila) => fila.numero_factura },
    { header: 'Pagador', accessor: (fila) => fila.nombre_pagador, sortValue: (fila) => fila.nombre_pagador },
    { header: 'Facturado', accessor: (fila) => formatearDinero(fila.monto_facturado), sortValue: (fila) => Number(fila.monto_facturado) },
    { header: 'Pagado', accessor: (fila) => formatearDinero(fila.monto_pagado || 0), sortValue: (fila) => Number(fila.monto_pagado || 0) },
    { header: 'Vencimiento', accessor: (fila) => fila.fecha_vencimiento, sortValue: (fila) => new Date(fila.fecha_vencimiento).getTime() },
    {
      header: 'Antigüedad (Aging)',
      accessor: (fila) => {
        const bucket = calcularAging(fila.fecha_emision);
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${COLOR_AGING[bucket] || 'bg-slate-100 text-slate-700'}`}>
            {bucket}
          </span>
        );
      },
      // Ordenamos por la fecha real para que los buckets queden en orden cronológico
      sortValue: (fila) => fila.fecha_emision ? new Date(fila.fecha_emision).getTime() : 0
    },
    { header: 'Estado', accessor: (fila) => <BadgeEstado estado={fila.estado} />, sortValue: (fila) => pesoEstado[fila.estado] || 99 }
  ];

  const erpsUnicos = [...new Set(facturas.map(f => f.nombre_pagador))];

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-screen">
      <Header 
        titulo="Dashboard General" 
        botonAccion={{ label: 'Cargar Pagos ERP', onClick: () => navigate('/subir') }}
      />
      
      <div className="p-8 space-y-8">
        
        {/* Barra de Filtros */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-semibold text-slate-600">Pagador:</span>
              <select
                value={filtroERP}
                onChange={(e) => cambiarFiltroERP(e.target.value)}
                className="border border-slate-300 rounded p-2 text-sm text-slate-700 focus:ring-2 focus:ring-teal-700 focus:border-teal-700 focus:outline-none"
              >
                <option value="Todos">Ver todos los pagadores</option>
                {erpsUnicos.map(erp => (
                  <option key={erp} value={erp}>{erp}</option>
                ))}
              </select>
            </div>
            <input
              type="search"
              value={terminoBusqueda}
              onChange={(e) => cambiarBusqueda(e.target.value)}
              placeholder="Buscar Factura (número exacto o parcial)..."
              className="border border-slate-300 rounded p-2 text-sm text-slate-700 w-72 focus:ring-2 focus:ring-teal-700 focus:border-teal-700 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-3">
            {filtroDrilldown !== 'Todos' && (
              <button
                onClick={() => cambiarFiltroDrilldown('Todos')}
                className="text-sm text-teal-700 font-medium hover:underline"
              >
                Limpiar filtro de estado &times;
              </button>
            )}
            <button
              onClick={() => alert('Iniciando descarga del reporte en Excel...')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-md shadow-sm transition-colors"
            >
              📥 Exportar a XLSX
            </button>
          </div>
        </div>

        {/* Fila de KPIs Interactivos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <KpiCard 
            label="Total Facturado" 
            valor={formatearDinero(totalFacturado)} 
            subtitulo={`${facturasPorERP.length} registradas`} 
            onClick={() => cambiarFiltroDrilldown('Todos')}
            activo={filtroDrilldown === 'Todos'}
          />
          <KpiCard 
            label="Monto Recaudado" 
            valor={formatearDinero(totalPagado)} 
            subtitulo={`${pagadas.length} facturas pagadas`} 
            onClick={() => cambiarFiltroDrilldown('Pagada')}
            activo={filtroDrilldown === 'Pagada'}
          />
          <KpiCard 
            label="Pendientes" 
            valor={pendientes.length} 
            subtitulo="Por cobrar" 
            onClick={() => cambiarFiltroDrilldown('Pendiente')}
            activo={filtroDrilldown === 'Pendiente'}
          />
          <KpiCard
            label="En Glosa"
            valor={facturasEnGlosa.length}
            subtitulo="Requieren revisión"
            onClick={() => cambiarFiltroDrilldown('Glosa')}
            activo={filtroDrilldown === 'Glosa'}
          />
          <KpiCard
            label="Vencidas"
            valor={vencidas.length}
            subtitulo="Fuera de plazo"
            onClick={() => cambiarFiltroDrilldown('Vencida')}
            activo={filtroDrilldown === 'Vencida'}
          />
          <KpiCard
            label="Pérdidas Asumidas"
            valor={formatearDinero(totalPerdidas)}
            subtitulo={`Aceptadas: ${formatearDinero(perdidasAceptadas)} · Castigadas: ${formatearDinero(perdidasCastigadas)}`}
            onClick={() => cambiarFiltroDrilldown('Perdidas')}
            activo={filtroDrilldown === 'Perdidas'}
          />
        </div>

        {/* Tabla Dinámica */}
        <div className="bg-white rounded-lg p-6 border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                {filtroDrilldown === 'Todos' ? 'Facturas' : `Facturas: ${filtroDrilldown}`}
                {filtroERP !== 'Todos' && ` (${filtroERP})`}
              </h2>
              <p className="text-sm text-slate-500 mt-1">Haz clic en las cabeceras (Facturado, Pagado, Estado...) para organizar la tabla.</p>
            </div>
            <Link to="/glosas" className="text-teal-700 hover:text-teal-800 text-sm font-medium transition-colors">
              Gestionar Glosas &rarr;
            </Link>
          </div>
          
          <TablaFacturas columnas={columnas} datos={facturasPaginadas} />

          {/* Controles de Paginación */}
          {facturasParaTabla.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Mostrando <span className="font-semibold text-slate-700">{(paginaSegura - 1) * ELEMENTOS_POR_PAGINA + 1}</span>
                {' - '}
                <span className="font-semibold text-slate-700">{Math.min(paginaSegura * ELEMENTOS_POR_PAGINA, facturasParaTabla.length)}</span>
                {' de '}
                <span className="font-semibold text-slate-700">{facturasParaTabla.length}</span> facturas
              </p>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPaginaActual(p => Math.max(1, p - 1))}
                  disabled={paginaSegura === 1}
                  className="px-3 py-1.5 text-sm font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  &larr; Anterior
                </button>

                {generarPaginas(paginaSegura, totalPaginas).map((p, i) =>
                  p === '...' ? (
                    <span key={`ellipsis-${i}`} className="px-2 text-slate-400 text-sm select-none">…</span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => setPaginaActual(p)}
                      className={`min-w-[2.25rem] px-3 py-1.5 text-sm font-medium rounded-md border transition-colors ${
                        p === paginaSegura
                          ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}

                <button
                  onClick={() => setPaginaActual(p => Math.min(totalPaginas, p + 1))}
                  disabled={paginaSegura === totalPaginas}
                  className="px-3 py-1.5 text-sm font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Siguiente &rarr;
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}