/* ============================================================
   validacion.js
   Validaciones basicas reutilizables.

   TAREA-01: solo funciones genericas.
   No se definen reglas de negocio (se definiran en
   tareas posteriores con la matriz de campos aprobada).
   ============================================================ */

/**
 * Devuelve true si el valor no es null ni undefined.
 */
export function estaDefinido(valor) {
  return valor !== null && valor !== undefined;
}

/**
 * Devuelve true si el texto tiene contenido tras eliminar espacios.
 */
export function textoNoVacio(texto) {
  return typeof texto === 'string' && texto.trim().length > 0;
}

/**
 * Devuelve true si el valor es un numero finito.
 */
export function esNumeroFinito(valor) {
  return typeof valor === 'number' && Number.isFinite(valor);
}