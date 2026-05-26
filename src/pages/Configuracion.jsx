import { useState } from 'react';
import Header from '../components/Header';

function Toggle({ checked, onChange, label, descripcion }) {
  return (
    <label className="flex items-start justify-between gap-4 py-3 cursor-pointer">
      <div className="flex-1">
        <p className="text-sm font-medium text-slate-800">{label}</p>
        {descripcion && <p className="text-xs text-slate-500 mt-0.5">{descripcion}</p>}
      </div>
      <span className="relative inline-flex items-center shrink-0 mt-0.5">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="w-11 h-6 bg-slate-300 rounded-full peer peer-checked:bg-teal-700 transition-colors"></span>
        <span className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5"></span>
      </span>
    </label>
  );
}

export default function Configuracion() {
  // Automatización de glosas
  const [diasPlazoAlerta, setDiasPlazoAlerta] = useState(5);
  const [emailDiarioGlosas, setEmailDiarioGlosas] = useState(true);

  // Recordatorios de cartera
  const [notificarERPs, setNotificarERPs] = useState(false);
  const [notificarPacientes, setNotificarPacientes] = useState(false);

  const handleGuardar = () => {
    alert('Configuración guardada (Simulación)');
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-screen">
      <Header titulo="Configuración del Módulo" />

      <div className="p-8 max-w-3xl mx-auto w-full space-y-6">
        <p className="text-sm text-slate-500">
          Estos parámetros controlan las alertas y automatizaciones del módulo. Los cambios aplicarán a partir del próximo ciclo de procesamiento.
        </p>

        {/* Sección A: Automatización de Glosas */}
        <section className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-800">Automatización de Glosas</h2>
          <p className="text-sm text-slate-500 mt-1 mb-5">Define cuándo se considera una glosa "urgente" y cómo notificarla al equipo.</p>

          <div className="space-y-1 divide-y divide-slate-100">
            <div className="py-3">
              <label htmlFor="dias-plazo" className="block text-sm font-medium text-slate-800">
                Días de plazo legal para alerta
              </label>
              <p className="text-xs text-slate-500 mt-0.5 mb-2">
                El semáforo se pondrá rojo cuando falten menos días que este valor para vencer la glosa. (Configurable post-MVP)
              </p>
              <div className="flex items-center gap-3">
                <input
                  id="dias-plazo"
                  type="number"
                  min="1"
                  max="60"
                  value={diasPlazoAlerta}
                  onChange={(e) => setDiasPlazoAlerta(Number(e.target.value))}
                  className="w-24 border border-slate-300 rounded-md p-2 text-sm text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                />
                <span className="text-sm text-slate-500">días hábiles</span>
              </div>
            </div>

            <Toggle
              checked={emailDiarioGlosas}
              onChange={setEmailDiarioGlosas}
              label="Enviar email diario con resumen de glosas urgentes"
              descripcion="Cada mañana a las 8:00 AM al correo del responsable de cartera."
            />
          </div>
        </section>

        {/* Sección B: Recordatorios de Cartera Vencida */}
        <section className="bg-white border border-slate-200 rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-800">Recordatorios de Cartera Vencida</h2>
          <p className="text-sm text-slate-500 mt-1 mb-5">Automatiza el seguimiento de saldos pendientes con pagadores y pacientes.</p>

          <div className="space-y-1 divide-y divide-slate-100">
            <Toggle
              checked={notificarERPs}
              onChange={setNotificarERPs}
              label="Notificar automáticamente a ERPs por cartera > 60 días"
              descripcion="Genera un correo formal de gestión de cobranza al área financiera del pagador."
            />
            <Toggle
              checked={notificarPacientes}
              onChange={setNotificarPacientes}
              label="Enviar SMS/Email a Pacientes Particulares con saldo moroso"
              descripcion="Recordatorio amable con el saldo pendiente y los medios de pago disponibles."
            />
          </div>
        </section>

        <div className="flex justify-end">
          <button
            onClick={handleGuardar}
            className="bg-teal-700 hover:bg-teal-800 text-white font-medium px-6 py-2.5 rounded-md shadow-sm transition-colors"
          >
            Guardar Cambios
          </button>
        </div>
      </div>
    </div>
  );
}
