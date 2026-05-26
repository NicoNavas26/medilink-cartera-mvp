import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useCartera } from '../store/CarteraContext';
import { aplicarMotorReglas } from '../data/reglas';
import Header from '../components/Header';

export default function MapeoColumnas() {
  const location = useLocation();
  const navigate = useNavigate();
  const { facturas, procesarPagosERP, mapeosGuardados, guardarMapeo } = useCartera();

  // Extraemos lo que nos mandó la página anterior
  const { datosOriginales, columnasCsv, erpSeleccionado } = location.state || {};

  // Estado para guardar qué columna del CSV corresponde a qué campo nuestro
  const [mapeo, setMapeo] = useState({
    numero_factura: '',
    monto_pagado: '',
    fecha_pago: '',
    observacion: ''
  });
  const [error, setError] = useState('');

  // Si ya habíamos guardado un mapeo para este ERP antes, lo cargamos
  useEffect(() => {
    if (erpSeleccionado && mapeosGuardados[erpSeleccionado]) {
      setMapeo(mapeosGuardados[erpSeleccionado]);
    }
  }, [erpSeleccionado, mapeosGuardados]);

  // Si alguien entra a esta URL directo sin pasar por SubirArchivo, lo devolvemos
  if (!datosOriginales) {
    return <Navigate to="/subir" />;
  }

  const handleSelectChange = (campoMedilink, columnaCsv) => {
    setMapeo(prev => ({ ...prev, [campoMedilink]: columnaCsv }));
  };

  const procesar = () => {
    // 1. Validar campos obligatorios
    if (!mapeo.numero_factura || !mapeo.monto_pagado) {
      setError("Debes mapear al menos el Número de Factura y el Monto Pagado.");
      return;
    }
    setError('');

    // 2. Guardar este mapeo para el futuro
    guardarMapeo(erpSeleccionado, mapeo);

    // 3. Traducir el array original al formato que entiende nuestro motor
    const filasEstandarizadas = datosOriginales.map(fila => ({
      numero_factura: fila[mapeo.numero_factura],
      monto_pagado: fila[mapeo.monto_pagado],
      fecha_pago: mapeo.fecha_pago ? fila[mapeo.fecha_pago] : new Date().toISOString().split('T')[0],
      observacion: mapeo.observacion ? fila[mapeo.observacion] : ''
    }));

    // 4. Ejecutar el motor de reglas (que hicimos en el Paso 4)
    const resultados = aplicarMotorReglas(filasEstandarizadas, facturas, erpSeleccionado);

    // 5. Guardar resultados en el contexto global
    procesarPagosERP(resultados, erpSeleccionado);

    // 6. Viajar al resumen
    navigate('/resumen', { state: { resumen: resultados.resumen, erp: erpSeleccionado } });
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-screen">
      <Header titulo={`Mapeo de Columnas: ${erpSeleccionado}`} />
      
      <div className="p-8 max-w-4xl mx-auto w-full">
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-8 mb-8">
          <h2 className="text-lg font-bold text-slate-800 mb-2">Paso 2: Emparejar campos</h2>
          <p className="text-sm text-slate-500 mb-6">Selecciona qué columna del archivo corresponde a los datos requeridos por Medilink.</p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 border border-red-200 rounded-md text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.keys(mapeo).map(campo => (
              <div key={campo} className="bg-slate-50 p-4 rounded-md border border-slate-200">
                <label className="block text-sm font-semibold text-slate-700 mb-2 capitalize">
                  {campo.replace('_', ' ')} {['numero_factura', 'monto_pagado'].includes(campo) && <span className="text-red-500">*</span>}
                </label>
                <select 
                  value={mapeo[campo]}
                  onChange={(e) => handleSelectChange(campo, e.target.value)}
                  className="w-full border border-slate-300 rounded-md p-2 bg-white text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                >
                  <option value="">Ignorar / No aplica</option>
                  {columnasCsv.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-end">
            <button onClick={procesar} className="bg-teal-700 hover:bg-teal-800 text-white font-medium px-8 py-3 rounded-md shadow-sm transition-colors">
              Procesar Pagos
            </button>
          </div>
        </div>

        {/* Vista previa de datos */}
        <h3 className="text-md font-bold text-slate-700 mb-3">Vista Previa del Archivo (Primeras 3 filas)</h3>
        <div className="overflow-x-auto bg-white border border-slate-200 rounded-lg shadow-sm">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {columnasCsv.map(col => (
                  <th key={col} className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {datosOriginales.slice(0, 3).map((fila, i) => (
                <tr key={i}>
                  {columnasCsv.map(col => (
                    <td key={col} className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{fila[col]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}