/* ============================================================
   firebase.js
   Adaptador de identidad Firebase Authentication.

   TAREA-02: Firebase = identidad (UID, idToken renovable).
   AEME_CONTROL es aparte (rol, cliente, permisos, estado).

   En V1 el frontend es estatico; la integracion completa con
   Firebase requiere configurar el proyecto (apiKey, proyectoId)
   y, si se usa, el SDK en el entorno de despliegue (Vercel).

   Cuando falta configuracion, se devuelve un error normalizado
   SIN fabricar identidades. La seguridad real se valida en
   Apps Script con el idToken.
   ============================================================ */

import { obtenerConfiguracion } from '../config/configuracion.js';
import { peticionJson } from './api.js';

/**
 * Inicia sesion Firebase usando el REST API de Identity Toolkit.
 * Devuelve { ok, idToken?, uid?, error? }.
 *
 * Si el proyecto Firebase no está configurado, devuelve error.
 */
export async function iniciarSesionFirebase(correo, clave) {
  const firebase = obtenerConfiguracion().firebase ?? {};

  if (!correo || !clave) {
    return { ok: false, codigo: 'CREDENCIALES', mensaje: 'Correo y contraseña son obligatorios.' };
  }

  if (!firebase.apiKey || !firebase.proyectoId) {
    return {
      ok: false,
      codigo: 'FIREBASE_NO_CONFIGURADO',
      mensaje: 'Firebase no está configurado para este entorno.',
    };
  }

  const endpoint = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(firebase.apiKey)}`;

  const resultado = await peticionJson(endpoint, {
    email: correo,
    password: clave,
    returnSecureToken: true,
  });

  if (!resultado.ok) {
    return resultado.codigo === 'SIN_CONEXION'
      ? { ok: false, codigo: 'SIN_CONEXION', mensaje: resultado.mensaje }
      : { ok: false, codigo: 'CREDENCIALES_INVALIDAS', mensaje: 'Correo o contraseña incorrectos.' };
  }

  return {
    ok: true,
    uid: resultado.datos?.localId || null,
    idToken: resultado.datos?.idToken || null,
  };
}

/**
 * Cierra la sesion Firebase. En flujo estatico no hay token persistente
 * de servidor que revocar; el cierre se resuelve descartando la sesion
 * local y el ID Token.
 */
export async function cerrarSesionFirebase() {
  return { ok: true, mensaje: 'Sesión Firebase cerrada.' };
}