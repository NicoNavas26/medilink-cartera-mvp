import { useState } from 'react';
import { useCartera } from '../store/CarteraContext';
import { calcularSemaforo } from '../data/reglas';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import TablaFacturas from '../components/TablaFacturas';
import Semaforo from '../components/Semaforo';
import BadgeEstado from '../components/BadgeEstado';
import { formatearDinero } from '../utils/formato';

export default function ListaGlosas() {
  const { glosas } = useCartera();
  const navigate = useNavigate();

  // 1. Estados para los filtros
  const [filtroERP, setFiltroERP] = useState('Todos');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [filtroUrgencia, setFiltroUrgencia] = useState('Todos');

  // 2. Extracción de listas únicas para llenar los dropdowns de forma dinámica
  const erpsUnicos = [...new Set(glosas.map(g => g.nombre_pagador))];
  const estadosUnicos = ['pendiente', 'respondida', 'aceptada', 'castigada'];

  // 3. Aplicación en cadena de los filtros
  const glosasFiltradas = glosas.filter(g => {
    const cumpleERP = filtroERP === 'Todos' || g.nombre_pagador === filtroERP;
    const cumpleEstado = filtroEstado === 'Todos' || g.estado === filtroEstado;
    const cumpleUrgencia = filtroUrgencia === 'Todos' || calcularSemaforo(g.plazo_vencimiento) === filtroUrgencia;
    
    return cumpleERP && cumpleEstado && cumpleUrgencia;
  });

  const columnas = [
    { header: 'Urgencia', accessor: (fila) => <Semaforo color={calcularSemaforo(fila.plazo_vencimiento)} /> },
    { header: 'Factura', accessor: (fila) => <span className="font-bold">{fila.numero_factura}</span> },
    { header: 'ERP', accessor: (fila) => fila.nombre_pagador },
    { header: 'Diferencia', accessor: (fila) => <span className="text-red-600 font-medium">{formatearDinero(fila.diferencia)}</span> },
    { header: 'Vence', accessor: (fila) => fila.plazo_vencimiento },
    { header: 'Estado', accessor: (fila) => <BadgeEstado estado={fila.estado} /> },
    { 
      header: 'Acción', 
      accessor: (fila) => (
        <Link to={`/glosas/${fila.id}`} className="text-teal-700 hover:underline font-medium text-sm">
          Gestionar &rarr;
        </Link>
      ) 
    }
  ];

  // Función rápida para resetear todos los filtros
  const limpiarFiltros = () => {
    setFiltroERP('Todos');
    setFiltroEstado('Todos');
    setFiltroUrgencia('Todos');
  };

  const algunFiltroActivo = filtroERP !== 'Todos' || filtroEstado !== 'Todos' || filtroUrgencia !== 'Todos';

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-screen">
      <Header titulo="Bandeja de Gestión de Glosas" />
      
      <div className="p-8 space-y-6">
        
        {/* Barra Superior de Filtros */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-wrap gap-6 items-center justify-between">
          <div className="flex flex-wrap gap-4 items-center">
            
            {/* Filtro ERP */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-500 uppercase">Pagador:</span>
              <select 
                value={filtroERP}
                onChange={(e) => setFiltroERP(e.target.value)}
                className="border border-slate-300 rounded p-1.5 text-sm text-slate-700 focus:ring-2 focus:ring-teal-700 focus:outline-none"
              >
                <option value="Todos">Todos</option>
                {erpsUnicos.map(erp => (
                  <option key={erp} value={erp}>{erp}</option>
                ))}
              </select>
            </div>

            {/* Filtro Estado */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-500 uppercase">Estado:</span>
              <select 
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="border border-slate-300 rounded p-1.5 text-sm text-slate-700 focus:ring-2 focus:ring-teal-700 focus:outline-none capitalize"
              >
                <option value="Todos">Todos</option>
                {estadosUnicos.map(est => (
                  <option key={est} value={est}>{est}</option>
                ))}
              </select>
            </div>

            {/* Filtro Urgencia (Semaforo) */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-500 uppercase">Urgencia:</span>
              <select 
                value={filtroUrgencia}
                onChange={(e) => setFiltroUrgencia(e.target.value)}
                className="border border-slate-300 rounded p-1.5 text-sm text-slate-700 focus:ring-2 focus:ring-teal-700 focus:outline-none capitalize"
              >
                <option value="Todos">Todas</option>
                <option value="rojo">🔴 Crítica (Vencida/Hoy)</option>
                <option value="amarillo">🟡 Media (1-3 días)</option>
                <option value="verde">🟢 Baja (+3 días)</option>
              </select>
            </div>

          </div>

          {/* Botón de limpiar filtros en caliente */}
          {algunFiltroActivo && (
            <button 
              onClick={limpiarFiltros}
              className="text-xs text-red-600 font-semibold hover:underline bg-red-50 px-2.5 py-1.5 rounded-md border border-red-100 transition-colors"
            >
              Limpiar Filtros &times;
            </button>
          )}
        </div>

        {/* Tabla de Resultados Filtrados */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Glosas Activas ({glosasFiltradas.length})</h2>
              <p className="text-sm text-slate-500">Haz clic en cualquier fila para resolver la glosa o editar su estado.</p>
            </div>
          </div>
          
          <TablaFacturas 
            columnas={columnas} 
            datos={glosasFiltradas} 
            onRowClick={(fila) => navigate(`/glosas/${fila.id}`)} 
          />
        </div>

      </div>
    </div>
  );
}