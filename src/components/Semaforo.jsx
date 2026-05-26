export default function Semaforo({ color }) {
    const colores = {
      verde: 'bg-green-500',
      amarillo: 'bg-yellow-400',
      rojo: 'bg-red-500'
    };
    
    return (
      <div className={`w-3 h-3 rounded-full shadow-sm ${colores[color] || 'bg-slate-300'}`} title={`Estado: ${color}`} />
    );
  }