/* ============================================================
   formato.js
   Utilidades de presentacion y formato.

   TAREA-01: sin formulas ni calculos financieros.
   No se definen formatos monetarios/reglas de negocio todavia.
   ============================================================ */

/**
 * Formatea un numero con separadores de miles segun el locale es.
 */
export function formatearNumero(valor) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return '';
  return new Intl.NumberFormat('es').format(numero);
}

/**
 * Formatea una fecha ISO a formato corto (dd/mm/aaaa).
 * Si no puede interpretarse, devuelve cadena vacia.
 */
export function formatearFecha(fecha) {
  const objeto = fecha instanceof Date ? fecha : new Date(fecha);
  if (Number.isNaN(objeto.getTime())) return '';
  return new Intl.DateTimeFormat('es').format(objeto);
}