import { useState } from 'react';
import { useCartera } from '../store/CarteraContext';
import Header from '../components/Header';
import TablaFacturas from '../components/TablaFacturas';
import { formatearDinero } from '../utils/formato';

export default function ColaHuerfanos() {
  const { pagosHuerfanos, descartarHuerfano } = useCartera();
  const [aviso, setAviso] = useState('');

  const handleAsignar = () => {
    setAviso('La asignación manual estará disponible en la próxima versión.');
    setTimeout(() => setAviso(''), 3500);
  };

  const handleDescartar = (id) => {
    if (window.confirm('¿Estás seguro de descartar este pago huérfano? No se aplicará a ninguna factura.')) {
      descartarHuerfano(id, 'Descartado manualmente por el usuario');
    }
  };

  const columnas = [
    { header: 'ERP Origen', accessor: (fila) => <span className="font-bold text-slate-700">{fila.erp}</span> },
    { header: 'Factura Buscada', accessor: (fila) => <span className="text-red-500 font-medium">{fila.numero_buscado}</span> },
    { header: 'Monto Pagado', accessor: (fila) => formatearDinero(fila.monto) },
    { header: 'Fecha de Pago', accessor: (fila) => fila.fecha },
    { header: 'Motivo / Observación', accessor: (fila) => <span className="text-xs">{fila.motivo} - {fila.observacion}</span> },
    { 
      header: 'Acciones', 
      accessor: (fila) => (
        <div className="flex gap-3">
          <button onClick={handleAsignar} className="text-teal-700 font-medium hover:underline text-sm">
            Asignar
          </button>
          <button onClick={() => handleDescartar(fila.id)} className="text-red-600 font-medium hover:underline text-sm">
            Descartar
          </button>
        </div>
      ) 
    }
  ];

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-screen">
      <Header titulo="Cola de Pagos Huérfanos" />
      <div className="p-8">
        <div className="bg-blue-50 border border-blue-200 text-blue-800 p-4 rounded-md mb-6 text-sm">
          <strong>¿Qué es esto?</strong> Aquí llegan los pagos de los ERP que no pudimos cruzar automáticamente porque el número de factura no existe en tu sistema o pertenece a otro pagador.
        </div>

        {aviso && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-md mb-4 text-sm">
            {aviso}
          </div>
        )}
        
        {pagosHuerfanos.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-lg border border-slate-200">
            <p className="text-slate-500 text-lg">¡Felicidades! No tienes pagos huérfanos pendientes.</p>
          </div>
        ) : (
          <TablaFacturas columnas={columnas} datos={pagosHuerfanos} />
        )}
      </div>
    </div>
  );
}