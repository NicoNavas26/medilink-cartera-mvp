const formatterCOP = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0
});

export const formatearDinero = (monto) => formatterCOP.format(Number(monto) || 0);
