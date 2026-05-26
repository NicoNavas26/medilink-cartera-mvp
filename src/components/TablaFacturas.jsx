import { useState, useMemo } from 'react';

export default function TablaFacturas({ columnas, datos, onRowClick }) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const handleSort = (index) => {
    let direction = 'asc';
    if (sortConfig.key === index && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key: index, direction });
  };

  const sortedDatos = useMemo(() => {
    if (sortConfig.key === null) return datos;
    
    return [...datos].sort((a, b) => {
      const col = columnas[sortConfig.key];
      // Utilizamos un sortValue si existe (para números o fechas), si no, lo comparamos como texto
      const valA = col.sortValue ? col.sortValue(a) : String(col.accessor(a) || '');
      const valB = col.sortValue ? col.sortValue(b) : String(col.accessor(b) || '');

      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [datos, sortConfig, columnas]);

  return (
    <div className="overflow-x-auto bg-white border border-slate-200 rounded-lg shadow-sm">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            {columnas.map((col, i) => {
              const activa = sortConfig.key === i;
              return (
                <th
                  key={i}
                  onClick={() => handleSort(i)}
                  className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors select-none group ${
                    activa ? 'bg-slate-100 text-teal-700' : 'text-slate-600'
                  }`}
                >
                  <div className="flex items-center space-x-1">
                    <span>{col.header}</span>
                    <span className={activa ? 'text-teal-700' : 'text-slate-400 group-hover:text-slate-600'}>
                      {activa ? (sortConfig.direction === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-200">
          {sortedDatos.length === 0 ? (
            <tr><td colSpan={columnas.length} className="px-6 py-8 text-center text-slate-500">No hay datos para mostrar</td></tr>
          ) : (
            sortedDatos.map((fila, i) => (
              <tr key={i} onClick={() => onRowClick && onRowClick(fila)} className={onRowClick ? 'cursor-pointer hover:bg-slate-50 transition-colors' : ''}>
                {columnas.map((col, j) => (
                  <td key={j} className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                    {col.accessor(fila)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}