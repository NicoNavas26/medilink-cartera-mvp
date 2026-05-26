import { createContext, useContext, useState, useEffect } from 'react';

const CarteraContext = createContext();

export function useCartera() {
  return useContext(CarteraContext);
}

const crearEntradaHistorial = (accion, observacion) => ({
  accion,
  observacion: observacion || '',
  usuario: 'Usuario Demo',
  fecha: new Date().toISOString()
});

export function CarteraProvider({ children }) {
  const [facturas, setFacturas] = useState([]);
  const [glosas, setGlosas] = useState([]);
  const [pagosHuerfanos, setPagosHuerfanos] = useState([]);
  const [mapeosGuardados, setMapeosGuardados] = useState({});

  // Carga inicial del JSON
  useEffect(() => {
    cargarFacturasIniciales();
  }, []);

  const cargarFacturasIniciales = async () => {
    try {
      const res = await fetch('/facturas-iniciales.json');
      const data = await res.json();
      // Agregamos monto_pagado = 0 a la estructura original para poder iterar sobre él
      const dataMapeada = data.map(f => ({ ...f, monto_pagado: 0 }));
      setFacturas(dataMapeada);
    } catch (error) {
      console.error("Error cargando facturas:", error);
    }
  };

  const procesarPagosERP = (resultadosReglas, erpNombre) => {
    setFacturas(resultadosReglas.facturasActualizadas);

    // Al reprocesar el mismo ERP, descartamos las glosas pendientes anteriores
    // (las gestionadas se conservan) y los huérfanos previos del ERP.
    setGlosas(prev => {
      const conservadas = prev.filter(g => g.nombre_pagador !== erpNombre || g.estado !== 'pendiente');
      return [...conservadas, ...resultadosReglas.glosasNuevas];
    });
    setPagosHuerfanos(prev => {
      const otros = prev.filter(h => h.erp !== erpNombre);
      return [...otros, ...resultadosReglas.huerfanosNuevos];
    });
  };

  const resolverGlosa = (idGlosa, accion, observacion) => {
    const glosa = glosas.find(g => g.id === idGlosa);
    if (!glosa) return;

    setGlosas(prev => prev.map(g =>
      g.id === idGlosa
        ? {
            ...g,
            estado: accion,
            observacion,
            historial: [...(g.historial || []), crearEntradaHistorial(accion, observacion)]
          }
        : g
    ));

    // Aceptar o castigar cierra la factura como pérdida: refleja el cambio también en la tabla de facturas
    if (accion === 'aceptada' || accion === 'castigada') {
      const nuevoEstadoFactura = accion === 'aceptada' ? 'glosa_aceptada' : 'cartera_castigada';
      setFacturas(prev => prev.map(f =>
        f.numero_factura === glosa.numero_factura && f.nombre_pagador === glosa.nombre_pagador
          ? { ...f, estado: nuevoEstadoFactura }
          : f
      ));
    }
  };

  const revertirGlosa = (idGlosa) => {
    const glosa = glosas.find(g => g.id === idGlosa);
    if (!glosa) return;

    setGlosas(prev => prev.map(g =>
      g.id === idGlosa
        ? {
            ...g,
            estado: 'pendiente',
            observacion: '',
            historial: [...(g.historial || []), crearEntradaHistorial('revertida', 'Glosa devuelta a estado pendiente para reevaluar.')]
          }
        : g
    ));

    // Si la factura había sido marcada como pérdida, la regresamos a 'glosa' activa
    setFacturas(prev => prev.map(f =>
      f.numero_factura === glosa.numero_factura && f.nombre_pagador === glosa.nombre_pagador
        ? { ...f, estado: 'glosa' }
        : f
    ));
  };

  // El ERP aceptó la respuesta a la glosa y pagó el saldo: la factura queda 100% pagada
  const levantarGlosa = (idGlosa) => {
    const glosa = glosas.find(g => g.id === idGlosa);
    if (!glosa) return;

    const notaLevantada = 'El ERP aceptó la respuesta y pagó el saldo restante.';
    setGlosas(prev => prev.map(g =>
      g.id === idGlosa
        ? {
            ...g,
            estado: 'levantada',
            observacion: notaLevantada,
            historial: [...(g.historial || []), crearEntradaHistorial('levantada', notaLevantada)]
          }
        : g
    ));

    setFacturas(prev => prev.map(f =>
      f.numero_factura === glosa.numero_factura && f.nombre_pagador === glosa.nombre_pagador
        ? { ...f, estado: 'pagada', monto_pagado: Number(f.monto_facturado) }
        : f
    ));
  };

  const registrarPagoParticular = (numeroFactura, monto, fecha, medio, anotacion) => {
    setFacturas(prev => prev.map(f => {
      if (f.numero_factura === numeroFactura) {
        const montoEvaluar = Number(monto);
        const montoFacturado = Number(f.monto_facturado);
        
        let nuevoEstado = 'pendiente';
        if (montoEvaluar >= montoFacturado) {
          nuevoEstado = 'pagada';
        } else if (montoEvaluar > 0) {
          nuevoEstado = 'parcial'; // Cambia automáticamente a parcial si es menor al debido
        } else if (montoEvaluar === 0) {
          nuevoEstado = 'pendiente';
        }

        return { 
          ...f, 
          estado: nuevoEstado, 
          monto_pagado: montoEvaluar,
          fecha_pago: fecha,
          medio_pago: medio,
          anotacion_particular: anotacion // Guarda la fecha del próximo pago o aclaraciones
        };
      }
      return f;
    }));
  };

  const asignarHuerfano = (idHuerfano, numeroFactura) => {
    const huerfano = pagosHuerfanos.find(h => h.id === idHuerfano);
    const factura = facturas.find(f => f.numero_factura === numeroFactura);
    if (!huerfano || !factura) return;

    const montoPagado = Number(huerfano.monto);
    const montoFacturado = Number(factura.monto_facturado);

    let nuevoEstado;
    if (Math.abs(montoPagado - montoFacturado) < 0.01) {
      nuevoEstado = 'pagada';
    } else if (montoPagado > montoFacturado) {
      nuevoEstado = 'pago_exceso';
    } else {
      nuevoEstado = 'glosa';
    }

    setFacturas(prev => prev.map(f =>
      f.numero_factura === numeroFactura
        ? { ...f, monto_pagado: montoPagado, fecha_pago_erp: huerfano.fecha, estado: nuevoEstado }
        : f
    ));

    if (nuevoEstado === 'glosa') {
      const hoy = new Date();
      const vencimiento = new Date();
      vencimiento.setDate(hoy.getDate() + 5);

      setGlosas(prev => [...prev, {
        id: `glosa-${factura.numero_factura}-${Date.now()}`,
        numero_factura: factura.numero_factura,
        nombre_pagador: factura.nombre_pagador,
        monto_facturado: montoFacturado,
        monto_pagado: montoPagado,
        diferencia: montoFacturado - montoPagado,
        fecha_identificacion: hoy.toISOString().split('T')[0],
        plazo_vencimiento: vencimiento.toISOString().split('T')[0],
        observacion_erp: huerfano.observacion,
        estado: 'pendiente'
      }]);
    }

    setPagosHuerfanos(prev => prev.filter(h => h.id !== idHuerfano));
  };

  const descartarHuerfano = (idHuerfano, razon) => {
    setPagosHuerfanos(prev => prev.filter(h => h.id !== idHuerfano));
  };

  const guardarMapeo = (nombreERP, mapeo) => {
    setMapeosGuardados(prev => ({ ...prev, [nombreERP]: mapeo }));
  };

  return (
    <CarteraContext.Provider value={{
      facturas,
      glosas,
      pagosHuerfanos,
      mapeosGuardados,
      cargarFacturasIniciales,
      procesarPagosERP,
      resolverGlosa,
      revertirGlosa,
      levantarGlosa,
      registrarPagoParticular,
      asignarHuerfano,
      descartarHuerfano,
      guardarMapeo
    }}>
      {children}
    </CarteraContext.Provider>
  );
}