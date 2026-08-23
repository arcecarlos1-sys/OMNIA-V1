/* ============================================================
   conectividad.js
   Estado de conectividad de la aplicacion.

   TAREA-01: solo lectura del estado del navegador.
   ============================================================ */

/**
 * Devuelve true si el navegador informa conexion activa.
 */
export function estaEnLinea() {
  return navigator.onLine === true;
}

/**
 * Estado simple de conectividad.
 */
export function estadoConectividad() {
  return Object.freeze({
    enLinea: estaEnLinea(),
  });
}