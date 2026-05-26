export default function KpiCard({ label, valor, subtitulo, onClick, activo }) {
  return (
    <div 
      onClick={onClick}
      className={`bg-white border p-5 rounded-lg shadow-sm transition-all ${
        onClick ? 'cursor-pointer hover:border-teal-500 hover:shadow-md' : 'border-slate-200'
      } ${activo ? 'border-teal-500 ring-1 ring-teal-500' : 'border-slate-200'}`}
    >
      <h3 className="text-slate-500 text-sm font-medium">{label}</h3>
      <p className="text-3xl font-bold text-slate-800 mt-2">{valor}</p>
      {subtitulo && <p className="text-xs text-slate-400 mt-1">{subtitulo}</p>}
    </div>
  );
}