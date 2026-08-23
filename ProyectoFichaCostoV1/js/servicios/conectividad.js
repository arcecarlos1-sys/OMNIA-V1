/* ============================================================
   conectividad.js
   Estado de conectividad de la aplicacion (indicador permanente).

   TAREA-07: indicador En línea / Sin conexión.

   En el frontend estático, la señal más fiable es `navigator.onLine`
   combinada con comprobaciones de red puntuales. V1 usa
   `navigator.onLine` como base.
   ============================================================ */

const observadores = [];
let enLineaActual = estaEnLinea();

/** Devuelve true si el navegador informa conexion activa. */
export function estaEnLinea() {
  return typeof navigator !== 'undefined' && navigator.onLine === true;
}

/** Estado simple de conectividad. */
export function estadoConectividad() {
  return Object.freeze({
    enLinea: enLineaActual,
  });
}

/**
 * Registra un observador que recibe el estado { enLinea } cuando cambia.
 */
export function observarConectividad(observador) {
  observadores.push(observador);
  observador(estadoConectividad());
  return () => {
    const indice = observadores.indexOf(observador);
    if (indice >= 0) observadores.splice(indice, 1);
  };
}

function actualizar() {
  const nuevo = estaEnLinea();
  if (nuevo === enLineaActual) return;
  enLineaActual = nuevo;
  for (const observador of observadores) {
    try {
      observador(estadoConectividad());
    } catch {
      // Un observador con errores no rompe la cadena.
    }
  }
}

// Refresca el estado al abrir la app y escucha cambios de red.
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('online', actualizar);
  window.addEventListener('offline', actualizar);
}