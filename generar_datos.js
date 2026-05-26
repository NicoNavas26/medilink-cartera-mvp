import fs from 'fs';

const hoy = new Date('2026-05-25T12:00:00Z');

// Función para restar días y simular el aging
const restarDias = (dias) => {
  const d = new Date(hoy);
  d.setDate(d.getDate() - dias);
  return d.toISOString().split('T')[0];
};

const pagadoresERP = ['EPS Sura', 'Sanitas', 'Nueva EPS', 'Coomeva', 'Compensar'];
const pacientes = ['Carlos Restrepo', 'Maria Gomez', 'Ana Martinez', 'Jorge Silva', 'Luis Fernando Ruiz', 'Camila Osorio', 'David Peña'];

const facturas = [];
let contador = 1000;

// 1. GENERAR 200 FACTURAS CON AGING DISTRIBUIDO
for (let i = 0; i < 200; i++) {
  contador++;
  const esParticular = Math.random() > 0.8; // 20% particulares
  const pagador = esParticular ? pacientes[Math.floor(Math.random() * pacientes.length)] : pagadoresERP[Math.floor(Math.random() * pagadoresERP.length)];
  
  // Distribución de Aging
  let diasAntiguedad;
  const rand = Math.random();
  if (rand < 0.4) diasAntiguedad = Math.floor(Math.random() * 30); // 40% (0-30 días)
  else if (rand < 0.7) diasAntiguedad = Math.floor(Math.random() * 30) + 31; // 30% (31-60 días)
  else if (rand < 0.9) diasAntiguedad = Math.floor(Math.random() * 30) + 61; // 20% (61-90 días)
  else diasAntiguedad = Math.floor(Math.random() * 60) + 91; // 10% (90+ días)

  const fechaEmision = restarDias(diasAntiguedad);
  const montoFacturado = Math.floor(Math.random() * 3000000) + 100000; // Entre 100k y 3.1M
  
  // Algunas particulares ya pagadas o morosas
  let estado = 'pendiente';
  let montoPagado = 0;
  if (esParticular && diasAntiguedad > 30) estado = 'moroso';
  if (esParticular && Math.random() > 0.7) {
    estado = 'pagada';
    montoPagado = montoFacturado;
  }

  facturas.push({
    numero_factura: `F-${contador}`,
    fecha_emision: fechaEmision,
    tipo_pagador: esParticular ? 'Particular' : 'ERP',
    nombre_pagador: pagador,
    monto_facturado: Math.round(montoFacturado / 1000) * 1000,
    monto_pagado: montoPagado,
    estado: estado,
    fecha_vencimiento: restarDias(diasAntiguedad - 30) // Vencen a los 30 días
  });
}

// Escribir el JSON en la carpeta public
fs.writeFileSync('./public/facturas-iniciales.json', JSON.stringify(facturas, null, 2));
console.log('✅ Archivo public/facturas-iniciales.json generado con 200 facturas.');

// 2. GENERAR ARCHIVOS CSV PARA CADA ERP
// Usaremos distintos nombres de columnas para que luzcas el Mapeador Dinámico
const cabecerasCSV = {
  'EPS Sura': 'factura_id,valor_abonado,fecha_transaccion,notas',
  'Sanitas': 'num_fac,pagado,fecha,comentarios',
  'Nueva EPS': 'numero_factura,monto_pagado,fecha_pago,observacion',
  'Coomeva': 'ID_Factura,Total_Transferido,Fecha,Detalle',
  'Compensar': 'Factura,Monto,Fecha_Abono,Motivo'
};

pagadoresERP.forEach(erp => {
  // Tomamos 15 facturas pendientes de este ERP
  const facturasErp = facturas.filter(f => f.nombre_pagador === erp && f.estado === 'pendiente').slice(0, 15);
  let lineasCsv = [cabecerasCSV[erp]];

  facturasErp.forEach((f, index) => {
    let montoAbonar = f.monto_facturado;
    let nota = 'Pago regular';

    // Generar casos de uso para el motor de reglas
    if (index < 3) {
      // GLOSAS (Pago menor)
      montoAbonar = f.monto_facturado - (Math.floor(Math.random() * 50000) + 10000);
      nota = 'Glosa por tarifas no pactadas';
    } else if (index === 3) {
      // EXCESO (Pago mayor)
      montoAbonar = f.monto_facturado + 50000;
      nota = 'Ajuste a favor clínica';
    }

    lineasCsv.push(`${f.numero_factura},${montoAbonar},2026-05-25,${nota}`);
  });

  // Agregar 2 Pagos Huérfanos por ERP
  lineasCsv.push(`F-99991,500000,2026-05-25,Factura no encontrada`);
  lineasCsv.push(`F-99992,120000,2026-05-25,Error de digitacion del ERP`);

  fs.writeFileSync(`./CSV-${erp.replace(/\s+/g, '')}.csv`, lineasCsv.join('\n'));
  console.log(`✅ Archivo CSV-${erp.replace(/\s+/g, '')}.csv generado con casos de prueba.`);
});

console.log('🚀 ¡Datos simulados creados con éxito! Ya puedes probar la app.');