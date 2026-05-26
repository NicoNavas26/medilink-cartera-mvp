import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Papa from 'papaparse';
import Header from '../components/Header';

export default function SubirArchivo() {
  const [archivo, setArchivo] = useState(null);
  const [erp, setErp] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setArchivo(e.target.files[0]);
    setError('');
  };

  const handleSiguiente = () => {
    if (!archivo || !erp) {
      setError('Por favor selecciona un ERP y carga un archivo CSV o TXT.');
      return;
    }

    // Leemos el archivo usando PapaParse
    Papa.parse(archivo, {
      header: true, // Asume que la primera fila tiene los nombres de las columnas
      skipEmptyLines: true,
      complete: (resultados) => {
        if (resultados.data && resultados.data.length > 0) {
          // Si todo sale bien, viajamos a la página de mapeo llevando los datos en la "maleta" (state)
          navigate('/mapeo', {
            state: {
              datosOriginales: resultados.data,
              columnasCsv: resultados.meta.fields,
              erpSeleccionado: erp
            }
          });
        } else {
          setError('El archivo parece estar vacío o no tiene un formato válido.');
        }
      },
      error: (err) => {
        setError('Error al leer el archivo: ' + err.message);
      }
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-screen">
      <Header titulo="Cargar Pagos ERP" />
      
      <div className="p-8 max-w-2xl mx-auto w-full mt-10">
        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-8">
          <h2 className="text-lg font-bold text-slate-800 mb-6">Paso 1: Subir archivo de recaudo</h2>
          
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 border border-red-200 rounded-md text-sm">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Pagador / ERP</label>
              <select 
                value={erp} 
                onChange={(e) => setErp(e.target.value)}
                className="w-full border border-slate-300 rounded-md p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
              >
                <option value="">Selecciona el origen del archivo...</option>
                <option value="EPS Sura">EPS Sura</option>
                <option value="Sanitas">Sanitas</option>
                <option value="Nueva EPS">Nueva EPS</option>
                <option value="Coomeva">Coomeva</option>
                <option value="Compensar">Compensar</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Archivo de Pagos (.csv o .txt)</label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-md bg-slate-50 hover:bg-slate-100 transition-colors">
                <div className="space-y-1 text-center">
                  <svg className="mx-auto h-12 w-12 text-slate-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="flex text-sm text-slate-600 justify-center">
                    <label className="relative cursor-pointer bg-white rounded-md font-medium text-teal-700 hover:text-teal-600 focus-within:outline-none">
                      <span>Sube un archivo</span>
                      <input type="file" className="sr-only" accept=".csv,.txt" onChange={handleFileChange} />
                    </label>
                  </div>
                  <p className="text-xs text-slate-500">
                    {archivo ? archivo.name : 'CSV o TXT hasta 10MB'}
                  </p>
                </div>
              </div>
            </div>

            <button 
              onClick={handleSiguiente}
              className="w-full bg-teal-700 hover:bg-teal-800 text-white font-medium py-3 rounded-md shadow-sm transition-colors mt-4"
            >
              Siguiente: Mapear Columnas &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}