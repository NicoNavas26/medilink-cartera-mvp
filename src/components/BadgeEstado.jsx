const COLORES = {
  pagada: 'bg-green-100 text-green-800',
  parcial: 'bg-blue-100 text-blue-800', // Color azul distintivo para pagos particulares parciales
  glosa: 'bg-orange-100 text-orange-800',
  pago_exceso: 'bg-purple-100 text-purple-800',
  moroso: 'bg-red-100 text-red-800',
  pendiente: 'bg-gray-100 text-gray-800',
  respondida: 'bg-blue-100 text-blue-800',
  aceptada: 'bg-green-100 text-green-800',
  castigada: 'bg-red-100 text-red-800',
  glosa_aceptada: 'bg-emerald-100 text-emerald-800',
  cartera_castigada: 'bg-rose-100 text-rose-800'
};

export default function BadgeEstado({ estado }) {
  const clase = COLORES[estado?.toLowerCase()] || 'bg-gray-100 text-gray-800';

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium uppercase ${clase}`}>
      {estado?.replace(/_/g, ' ')}
    </span>
  );
}