import { useState, useEffect } from 'react';
import { useCartera } from '../store/CarteraContext';
import Header from '../components/Header';
import BadgeEstado from '../components/BadgeEstado';
import { formatearDinero } from '../utils/formato';

export default function RegistroParticular() {
  const { facturas, registrarPagoParticular } = useCartera();
  
  // Estados del formulario
  const [facturaSeleccionada, setFacturaSeleccionada] = useState('');
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState('');
  const [medio, setMedio] = useState('');
  const [anotacion, setAnotacion] = useState('');
  const [mensaje, setMensaje] = useState(null);
  const [esEdicion, setEsEdicion] = useState(false);

  // Filtramos todas las facturas de particulares (sin excluir pagadas, para permitir su edición)
  const facturasParticulares = facturas.filter(f => f.tipo_pagador === 'Particular');

  // Encontrar los datos de la factura elegida en tiempo real
  const datosFacturaElegida = facturasParticulares.find(f => f.numero_factura === facturaSeleccionada);

  // Efecto para auto-rellenar el formulario si seleccionamos una factura que ya tenía datos (Edición/Corrección)
  useEffect(() => {
    if (datosFacturaElegida && datosFacturaElegida.monto_pagado > 0) {
      setMonto(datosFacturaElegida.monto_pagado);
      setFecha(datosFacturaElegida.fecha_pago || '');
      setMedio(datosFacturaElegida.medio_pago || '');
      setAnotacion(datosFacturaElegida.anotacion_particular || '');
      setEsEdicion(true);
    } else {
      setEsEdicion(false);
    }
  }, [facturaSeleccionada, datosFacturaElegida]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!facturaSeleccionada || monto === '' || !fecha || !medio) {
      setMensaje({ tipo: 'error', texto: 'Por favor completa los campos obligatorios' });
      return;
    }

    registrarPagoParticular(facturaSeleccionada, Number(monto), fecha, medio, anotacion);
    
    setMensaje({ 
      tipo: 'exito', 
      texto: esEdicion 
        ? `Registro de la factura ${facturaSeleccionada} corregido con éxito.` 
        : `Pago registrado con éxito para la factura ${facturaSeleccionada}.` 
    });
    
    // Limpiar campos
    setFacturaSeleccionada('');
    setMonto('');
    setFecha('');
    setMedio('');
    setAnotacion('');
    setEsEdicion(false);
    
    setTimeout(() => setMensaje(null), 4000);
  };

  const cargarParaEditar = (numeroFactura) => {
    setFacturaSeleccionada(numeroFactura);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Validación visual en tiempo real de abonos parciales
  const esMontoMenor = datosFacturaElegida && Number(monto) > 0 && Number(monto) < Number(datosFacturaElegida.monto_facturado);

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-screen">
      <Header titulo="Módulo de Recaudo: Pacientes Particulares" />
      
      <div className="p-8 max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Formulario (Ocupa 2 columnas en pantallas grandes) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg shadow-sm p-8 h-fit">
          <h2 className="text-lg font-bold text-slate-800 mb-2">
            {esEdicion ? 'Corregir / Modificar Registro' : 'Ingresar nuevo pago manual'}
          </h2>
          <p className="text-sm text-slate-500 mb-6">Selecciona una factura particular para registrar un abono o editar un error previo.</p>
          
          {mensaje && (
            <div className={`p-4 rounded-md mb-6 border ${mensaje.tipo === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
              {mensaje.texto}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Factura del Paciente <span className="text-red-500">*</span></label>
              <select 
                value={facturaSeleccionada} 
                onChange={(e) => {
                  setFacturaSeleccionada(e.target.value);
                  setMonto(''); setFecha(''); setMedio(''); setAnotacion('');
                }}
                className="w-full border border-slate-300 rounded-md p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
              >
                <option value="">Selecciona una factura...</option>
                {facturasParticulares.map(f => (
                  <option key={f.numero_factura} value={f.numero_factura}>
                    {f.numero_factura} - {f.nombre_pagador} (Total: {formatearDinero(f.monto_facturado)})
                  </option>
                ))}
              </select>
            </div>

            {datosFacturaElegida && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-md grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-slate-500">Monto Facturado Original:</span> <p className="font-bold text-slate-800">{formatearDinero(datosFacturaElegida.monto_facturado)}</p></div>
                <div><span className="text-slate-500">Estado Actual:</span> <p className="mt-0.5"><BadgeEstado estado={datosFacturaElegida.estado} /></p></div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Monto Recibido <span className="text-red-500">*</span></label>
                <input 
                  type="number" 
                  value={monto} 
                  onChange={(e) => setMonto(e.target.value)}
                  className="w-full border border-slate-300 rounded-md p-2.5 text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                  placeholder="Ej: 150000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Fecha de Transacción <span className="text-red-500">*</span></label>
                <input 
                  type="date" 
                  value={fecha} 
                  onChange={(e) => setFecha(e.target.value)}
                  className="w-full border border-slate-300 rounded-md p-2.5 text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                />
              </div>
            </div>

            {/* ALERTA DINÁMICA DE PAGO PARCIAL */}
            {esMontoMenor && (
              <div className="p-3 bg-blue-50 border border-blue-200 text-blue-800 rounded text-xs font-medium">
                El monto digitado es menor al debido. La factura cambiará automáticamente al estado "PARCIAL".
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Medio de Pago <span className="text-red-500">*</span></label>
              <select 
                value={medio} 
                onChange={(e) => setMedio(e.target.value)}
                className="w-full border border-slate-300 rounded-md p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
              >
                <option value="">Selecciona...</option>
                <option value="Transferencia">Transferencia Bancaria</option>
                <option value="Tarjeta">Tarjeta de Crédito / Débito</option>
                <option value="Efectivo">Efectivo</option>
              </select>
            </div>

            {/* CAMPO DE ANOTACIÓN SOLICITADO */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Anotaciones / Compromiso de Pago del Restante</label>
              <textarea 
                value={anotacion} 
                onChange={(e) => setAnotacion(e.target.value)}
                className="w-full border border-slate-300 rounded-md p-2.5 text-slate-800 focus:ring-2 focus:ring-teal-700 text-sm focus:outline-none"
                placeholder="Ej: Paciente promete pagar el saldo restante el 15 del próximo mes."
                rows="3"
              />
            </div>

            <button 
              type="submit"
              className={`w-full text-white font-medium py-3 rounded-md shadow-sm transition-colors mt-2 ${
                esEdicion ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-teal-700 hover:bg-teal-800'
              }`}
            >
              {esEdicion ? 'Guardar Corrección de Error' : 'Registrar Recaudo'}
            </button>
          </form>
        </div>

        {/* Panel lateral informátivo de Políticas del Prototipo */}
        <div className="bg-slate-100 border border-slate-200 p-6 rounded-lg h-fit text-sm space-y-4">
          <h3 className="font-bold text-slate-800">Control de Errores</h3>
          <p className="text-slate-600 leading-relaxed">
            Si cometes un error digitando un valor de más o de menos, no te preocupes. Puedes volver a seleccionar la misma factura arriba o hacer clic en <strong>Editar</strong> en la lista inferior para sobreescribir el monto con el número correcto.
          </p>
        </div>

        {/* TABLA INFERIOR: HISTORIAL COMPLETO DE PARTICULARES */}
        <div className="col-span-1 lg:col-span-3 bg-white border border-slate-200 rounded-lg shadow-sm p-6 mt-4">
          <h3 className="text-md font-bold text-slate-800 mb-4">Estado de Facturas de Pacientes Particulares</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">Factura</th>
                  <th className="px-4 py-3 text-left">Paciente</th>
                  <th className="px-4 py-3 text-left">Facturado</th>
                  <th className="px-4 py-3 text-left">Pagado</th>
                  <th className="px-4 py-3 text-left">Estado</th>
                  <th className="px-4 py-3 text-left">Compromiso / Anotación</th>
                  <th className="px-4 py-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                {facturasParticulares.map(f => (
                  <tr key={f.numero_factura} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium">{f.numero_factura}</td>
                    <td className="px-4 py-3">{f.nombre_pagador}</td>
                    <td className="px-4 py-3">{formatearDinero(f.monto_facturado)}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{formatearDinero(f.monto_pagado || 0)}</td>
                    <td className="px-4 py-3"><BadgeEstado estado={f.estado} /></td>
                    <td className="px-4 py-3 text-xs text-slate-500 italic max-w-xs truncate" title={f.anotacion_particular}>
                      {f.anotacion_particular || 'Ninguna'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => cargarParaEditar(f.numero_factura)}
                        className="px-3 py-1 bg-white border border-slate-300 rounded text-xs font-semibold text-teal-700 hover:bg-slate-50 shadow-sm transition-all"
                      >
                        Editar / Corregir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}