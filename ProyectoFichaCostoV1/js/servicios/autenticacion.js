/* ============================================================
   autenticacion.js
   Servicio de autenticacion y autorizacion.

   TAREA-02: acceso mediante Firebase y contexto autorizado.
   - Firebase = identidad (UID, idToken vigente).
   - AEME_CONTROL = rol, cliente, permisos y estado.
   - Sesion persistente LOCAL (se restaura al recargar).
   - ID Token renovable, NO permanente.

   Cuando Firebase/AEME_CONTROL no esten configurados (backend
   pendiente), los metodos devuelven errores normalizados sin
   fabricar identidades.
   ============================================================ */

import { llamarApi } from './api.js';

export const estadoSesion = Object.freeze({
  nula: 'nula',
  activa: 'activa',
  desconocida: 'desconocida',
});

// Estado interno. Se mantiene en memoria durante la ejecucion.
let sesion = Object.freeze({
  estado: estadoSesion.nula,
  usuario: null,
  cliente: null,
  permisos: null,
  idToken: null,
  tokenExpiracion: null,
});

const observadores = [];

/** Devuelve una copia inmutable del estado de sesion actual. */
export function obtenerSesion() {
  return Object.freeze({ ...sesion });
}

/** Devuelve el usuario autenticado actual (null si no hay sesion). */
export function obtenerUsuario() {
  return sesion.usuario;
}

/** Devuelve el contexto autorizado completo (usuario + cliente + permisos). */
export function obtenerContexto() {
  return Object.freeze({
    usuario: sesion.usuario,
    cliente: sesion.cliente,
    permisos: sesion.permisos,
  });
}

/** Devuelve el ID Token vigente (null si no hay o esta expirado). */
export function obtenerTokenVigente() {
  if (!sesion.idToken) return null;
  if (sesion.tokenExpiracion && Date.now() >= sesion.tokenExpiracion) return null;
  return sesion.idToken;
}

/**
 * Registra un observador que recibe la sesion al iniciar/cerrar/refrescar.
 * Devuelve una funcion para darse de baja.
 */
export function observarSesion(observador) {
  observadores.push(observador);
  observador(obtenerSesion());
  return () => {
    const indice = observadores.indexOf(observador);
    if (indice >= 0) observadores.splice(indice, 1);
  };
}

function notificar() {
  const actual = obtenerSesion();
  for (const observador of observadores) {
    try {
      observador(actual);
    } catch {
      // Un observador con errores no debe romper la cadena.
    }
  }
}

/**
 * Inicia sesion mediante Firebase. Al autenticar, obtiene el contexto
 * autorizado desde Apps Script (accion 'autenticacion.contexto').
 *
 * Si Firebase/backend no estan configurados, devuelve error normalizado.
 */
export async function iniciarSesion(correo, clave) {
  const { iniciarSesionFirebase } = await import('./firebase.js');
  const resultadoFirebase = await iniciarSesionFirebase(correo, clave);

  if (!resultadoFirebase.ok) {
    return normalizarResultado(resultadoFirebase, 'No se pudo iniciar sesión.');
  }

  const contexto = await refrescarContexto(resultadoFirebase.idToken);

  if (!contexto.ok) {
    // Login Firebase valido pero sin autorizacion (registrado).
    return normalizarResultado(contexto, 'Usuario no autorizado.');
  }

  return { ok: true, sesion: obtenerSesion() };
}

/**
 * Refresca el contexto autorizado desde Apps Script usando el token.
 * Actualiza AEME_CONTROL (usuario, cliente, permisos, estado).
 */
export async function refrescarContexto(idToken) {
  const token = idToken ?? obtenerTokenVigente();
  if (!token) {
    return { ok: false, codigo: 'SIN_TOKEN', mensaje: 'No hay sesión con token vigente.' };
  }

  const respuesta = await llamarApi('autenticacion.contexto', {}, token);
  if (!respuesta.ok) {
    return respuesta;
  }

  const usuario = respuesta.usuario ?? null;
  const permitido = usuario && usuario.activo === true;

  if (!permitido) {
    return {
      ok: false,
      codigo: 'NO_AUTORIZADO',
      mensaje: 'El usuario no está autorizado para acceder.',
    };
  }

  sesion = Object.freeze({
    estado: estadoSesion.activa,
    usuario,
    cliente: respuesta.cliente ?? null,
    permisos: respuesta.permisos ?? null,
    idToken: token,
    tokenExpiracion: Date.now() + 55 * 60 * 1000, // renovable, no permanente.
  });
  notificar();
  return { ok: true, sesion: obtenerSesion() };
}

/**
 * Cierra la sesion Firebase. Cuando exista IndexedDB, elimina los
 * datos locales sensibles; conserva la cache estatica PWA.
 */
export async function cerrarSesion() {
  const { cerrarSesionFirebase } = await import('./firebase.js');
  const resultado = await cerrarSesionFirebase();

  // Limpieza de datos sensibles locales (no borra cache estatica).
  const { limpiarDatosSensibles } = await import('./base-datos-local.js');
  await limpiarDatosSensibles();

  sesion = Object.freeze({
    estado: estadoSesion.nula,
    usuario: null,
    cliente: null,
    permisos: null,
    idToken: null,
    tokenExpiracion: null,
  });
  notificar();

  return resultado.ok
    ? { ok: true, mensaje: 'Sesión cerrada.' }
    : { ok: false, codigo: 'LOGOUT', mensaje: 'No se pudo cerrar la sesión Firebase.' };
}

function normalizarResultado(resultado, prefijo) {
  return {
    ok: false,
    codigo: resultado?.codigo || resultado?.error || 'ERROR',
    mensaje: resultado?.mensaje || resultado?.error || prefijo || 'Ocurrió un error.',
  };
}