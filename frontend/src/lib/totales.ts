/**
 * Utilidad para calcular los totales en vivo del editor de presupuestos.
 *
 * IMPORTANTE:
 * Esta lógica replica el cálculo realizado por el backend
 * (PresupuestoService.CalcularTotales). El backend sigue siendo la fuente
 * de verdad; este cálculo es únicamente una ayuda visual para el usuario.
 */

export interface PresupuestoItemCalculo {
  cantidad: number;
  precioUnitario: number;
  descuentoPct: number;
  alicuotaIva: number;
}

export interface TotalesCalculados {
  subtotal: number;
  iva: number;
  total: number;
}

/**
 * Replica el comportamiento de Math.Round(valor, 2) del backend
 * utilizando MidpointRounding.ToEven (Banker's Rounding).
 */
function redondear2(valor: number): number {
  const factor = 100;
  const escalado = valor * factor;
  const piso = Math.floor(escalado);
  const diferencia = escalado - piso;

  let redondeado: number;

  if (Math.abs(diferencia - 0.5) < 1e-9) {
    redondeado = piso % 2 === 0 ? piso : piso + 1;
  } else {
    redondeado = Math.round(escalado);
  }

  return redondeado / factor;
}

export function calcularTotales(
  items: PresupuestoItemCalculo[]
): TotalesCalculados {
  let subtotal = 0;
  let iva = 0;

  for (const item of items) {
    const subtotalLinea =
      item.cantidad *
      item.precioUnitario *
      (1 - item.descuentoPct / 100);

    subtotal += subtotalLinea;

    const ivaLinea = redondear2(
      subtotalLinea * (item.alicuotaIva / 100)
    );

    iva += ivaLinea;
  }

  const total = subtotal + iva;

  return {
    subtotal: redondear2(subtotal),
    iva: redondear2(iva),
    total: redondear2(total),
  };
}