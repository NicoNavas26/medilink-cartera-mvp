import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCartera } from '../store/CarteraContext';
import Header from '../components/Header';
import { formatearDinero } from '../utils/formato';

export default function DetalleGlosa() {
  const { id } = useParams();
  const navigate = useNavigate();
  // Traemos la nueva función revertirGlosa
  const { glosas, resolverGlosa, revertirGlosa, levantarGlosa } = useCartera();

  const [observacion, setObservacion] = useState('');

  const glosa = glosas.find(g => g.id === id);

  if (!glosa) {
    return <div className="p-8 text-center text-slate-500">Glosa no encontrada</div>;
  }

  const handleAccion = (accion) => {
    if (accion === 'castigada' && !window.confirm('¿Castigar esta cartera? Esta acción marcará la glosa como pérdida y afectará el balance.')) {
      return;
    }
    resolverGlosa(id, accion, observacion);
    setObservacion(''); // Limpiamos el campo
  };

  const handleLevantar = () => {
    if (window.confirm('¿Confirmas que el ERP pagó el saldo restante? La factura quedará 100% pagada y la glosa se cerrará como levantada.')) {
      levantarGlosa(id);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-screen">
      <Header 
        titulo={`Gestión de Glosa: ${glosa.numero_factura}`} 
        botonAccion={{ label: 'Volver a la lista', onClick: () => navigate('/glosas') }} 
      />
      
      <div className="p-8 max-w-4xl mx-auto w-full space-y-6">
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div><p className="text-xs text-slate-500 font-medium">ERP</p><p className="text-lg font-bold text-slate-800">{glosa.nombre_pagador}</p></div>
          <div><p className="text-xs text-slate-500 font-medium">Valor Facturado</p><p className="text-lg font-bold text-slate-800">{formatearDinero(glosa.monto_facturado)}</p></div>
          <div><p className="text-xs text-slate-500 font-medium">Valor Pagado</p><p className="text-lg font-bold text-slate-800">{formatearDinero(glosa.monto_pagado)}</p></div>
          <div><p className="text-xs text-red-500 font-medium">Diferencia (Glosa)</p><p className="text-xl font-black text-red-600">{formatearDinero(glosa.diferencia)}</p></div>
        </div>

        <div className="bg-orange-50 border border-orange-200 p-6 rounded-lg">
          <h3 className="text-orange-800 font-bold mb-2">Motivo reportado por el ERP:</h3>
          <p className="text-orange-900 font-medium italic">"{glosa.observacion_erp || 'Sin observación específica'}"</p>
        </div>

        {glosa.estado === 'pendiente' ? (
          <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
            <h3 className="text-slate-800 font-bold mb-4">Resolución</h3>
            <textarea
              className="w-full border border-slate-300 rounded-md p-3 focus:ring-2 focus:ring-teal-700 focus:outline-none mb-4 text-sm"
              rows="4"
              placeholder="Ingresa tus observaciones o justificaciones aquí antes de tomar una acción..."
              value={observacion}
              onChange={(e) => setObservacion(e.target.value)}
            ></textarea>
            
            <div className="flex gap-4">
              <button onClick={() => handleAccion('respondida')} className="flex-1 bg-teal-700 hover:bg-teal-800 text-white py-2 rounded shadow-sm font-medium">Responder</button>
              <button onClick={() => handleAccion('aceptada')} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded shadow-sm font-medium">Aceptar Glosa</button>
              <button onClick={() => handleAccion('castigada')} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded shadow-sm font-medium">Castigar Cartera</button>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-slate-100 p-6 rounded-lg border border-slate-200 flex justify-between items-center">
              <p className="text-slate-600 font-medium">Esta glosa ya fue procesada y se encuentra en estado: <span className="uppercase font-bold">{glosa.estado}</span></p>
              {glosa.estado !== 'levantada' && (
                <button
                  onClick={() => revertirGlosa(id)}
                  className="px-4 py-2 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded shadow-sm font-medium text-sm"
                >
                  Editar / Deshacer
                </button>
              )}
            </div>

            {glosa.estado === 'respondida' && (
              <div className="bg-green-50 border border-green-200 p-6 rounded-lg">
                <h3 className="text-green-800 font-bold mb-1">¿El ERP aceptó la respuesta y pagó el saldo?</h3>
                <p className="text-green-700 text-sm mb-4">
                  Si recibiste la diferencia de <span className="font-semibold">{formatearDinero(glosa.diferencia)}</span>, levanta la glosa para cerrar la factura como pagada al 100%.
                </p>
                <button
                  onClick={handleLevantar}
                  className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2.5 rounded-md shadow-sm transition-colors"
                >
                  💵 Levantar Glosa (Registrar Pago Final)
                </button>
              </div>
            )}
          </>
        )}

        {/* Bitácora: trazabilidad de quién hizo qué y cuándo */}
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
          <h3 className="text-slate-800 font-bold mb-4">Historial de Acciones</h3>
          {(!glosa.historial || glosa.historial.length === 0) ? (
            <p className="text-sm text-slate-500 italic">Aún no se han registrado acciones sobre esta glosa.</p>
          ) : (
            <ol className="space-y-3 border-l-2 border-slate-200 pl-4">
              {[...glosa.historial].reverse().map((entrada, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[1.4rem] top-1.5 w-3 h-3 rounded-full bg-teal-600 border-2 border-white shadow"></span>
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-sm font-semibold text-slate-800 uppercase">{entrada.accion.replace(/_/g, ' ')}</span>
                    <span className="text-xs text-slate-500">por <span className="font-medium text-slate-700">{entrada.usuario}</span></span>
                    <span className="text-xs text-slate-400">· {new Date(entrada.fecha).toLocaleString('es-CO')}</span>
                  </div>
                  {entrada.observacion && (
                    <p className="text-sm text-slate-600 mt-1 italic">"{entrada.observacion}"</p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}