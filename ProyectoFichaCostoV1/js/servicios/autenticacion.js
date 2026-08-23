/* ============================================================
   autenticacion.js
   Servicio de autenticacion.

   TAREA-01: reservado para Firebase Authentication.
   AEME_CONTROL definira rol, cliente y permisos.
   Esta fase no se conecta con Firebase.
   ============================================================ */

export const estadoSesion = Object.freeze({
  nula: 'nula',
  activa: 'activa',
  desconocida: 'desconocida',
});

/**
 * Devuelve la informacion de sesion actual.
 * En la estructura inicial siempre devuelve "nula".
 */
export function obtenerSesion() {
  return Object.freeze({ estado: estadoSesion.nula, usuario: null });
}

/**
 * Inicia sesion. Reservado para la tarea de autenticacion.
 */
export async function iniciarSesion() {
  return { ok: false, error: 'Autenticación no implementada (estructura inicial).' };
}

/**
 * Cierra sesion. Reservado para la tarea de autenticacion.
 */
export async function cerrarSesion() {
  return { ok: false, error: 'Autenticación no implementada (estructura inicial).' };
}