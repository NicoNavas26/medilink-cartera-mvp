// Exporta la función principal para procesar los pagos
export function aplicarMotorReglas(filasArchivo, facturasActuales, nombreERP) {
    let facturasActualizadas = [...facturasActuales];
    let glosasNuevas = [];
    let huerfanosNuevos = [];
    
    let resumen = {
      total: filasArchivo.length,
      conMatch: 0,
      conGlosa: 0,
      huerfanos: 0,
      exceso: 0
    };
  
    filasArchivo.forEach((fila, index) => {
      // 1. Buscar factura por número exacto y pagador
      const indexFactura = facturasActualizadas.findIndex(
        f => f.numero_factura === fila.numero_factura && f.nombre_pagador === nombreERP
      );
  
      // 2. Si no hay match -> Huérfano
      if (indexFactura === -1) {
        huerfanosNuevos.push({
          id: `huerfano-${Date.now()}-${index}`,
          erp: nombreERP,
          numero_buscado: fila.numero_factura,
          monto: fila.monto_pagado,
          fecha: fila.fecha_pago,
          observacion: fila.observacion,
          motivo: 'Factura no encontrada o ERP incorrecto'
        });
        resumen.huerfanos++;
        return; // Pasa a la siguiente fila
      }
  
      // 3. Si hay match, procesar montos
      let factura = { ...facturasActualizadas[indexFactura] };
      const montoFacturado = Number(factura.monto_facturado);
      const montoPagado = Number(fila.monto_pagado);
      
      factura.monto_pagado = montoPagado;
      factura.fecha_pago_erp = fila.fecha_pago;
      resumen.conMatch++;
  
      if (montoPagado === montoFacturado) {
        // Pago exacto
        factura.estado = 'pagada';
      } 
      else if (montoPagado < montoFacturado) {
        // Glosa (Pago parcial)
        factura.estado = 'glosa';
        resumen.conGlosa++;
        
        let hoy = new Date();
        let vencimientoGlosa = new Date();
        vencimientoGlosa.setDate(hoy.getDate() + 5); // 5 días para responder
  
        glosasNuevas.push({
          id: `glosa-${factura.numero_factura}-${Date.now()}`,
          numero_factura: factura.numero_factura,
          nombre_pagador: factura.nombre_pagador,
          monto_facturado: montoFacturado,
          monto_pagado: montoPagado,
          diferencia: montoFacturado - montoPagado,
          fecha_identificacion: hoy.toISOString().split('T')[0],
          plazo_vencimiento: vencimientoGlosa.toISOString().split('T')[0],
          observacion_erp: fila.observacion,
          estado: 'pendiente' // pendiente, aceptada, castigada, respondida
        });
      } 
      else if (montoPagado > montoFacturado) {
        // Pago en exceso
        factura.estado = 'pago_exceso';
        resumen.exceso++;
      }
  
      // Actualizamos la factura en el array temporal
      facturasActualizadas[indexFactura] = factura;
    });
  
    return { facturasActualizadas, glosasNuevas, huerfanosNuevos, resumen };
  }
  
  // Funciones utilitarias
  export function calcularSemaforo(fechaVencimiento) {
    const hoy = new Date();
    const limite = new Date(fechaVencimiento);
    const diasRestantes = Math.ceil((limite - hoy) / (1000 * 60 * 60 * 24));
  
    if (diasRestantes > 3) return 'verde';
    if (diasRestantes > 0 && diasRestantes <= 3) return 'amarillo';
    return 'rojo';
  }
  
  export function calcularAging(fechaEmision) {
    const hoy = new Date();
    const emision = new Date(fechaEmision);
    const dias = Math.ceil((hoy - emision) / (1000 * 60 * 60 * 24));
  
    if (dias <= 30) return '0-30';
    if (dias <= 60) return '31-60';
    if (dias <= 90) return '61-90';
    return '90+';
  }