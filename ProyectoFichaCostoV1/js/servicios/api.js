/* ============================================================
   api.js
   Punto UNICO de comunicacion remota.

   Toda la comunicacion de la aplicacion pasa por la funcion
   central `llamarApi(accion, datos, token, config)`.
   Los modulos NO distribuyen llamadas fetch.

   TAREA-02+: integracion con Google Apps Script. Si el backend
   no esta configurado devuelve un error normalizado; no se
   inventan respuestas.
   ============================================================ */

import { obtenerConfiguracion } from '../config/configuracion.js';

/**
 * Llama a una accion de Google Apps Script.
 *
 * @param {string} accion Nombre de la accion (p. ej. 'operacion.calcular').
 * @param {object} datos Cuerpo de la peticion especifico de la accion.
 * @param {string|null} [token] ID Token de Firebase vigente (opcional).
 * @param {object} [config] Configuracion de entorno (por defecto la activa).
 * @returns {Promise<object>} Respuesta normalizada { ok, codigo?, mensaje?, ... }.
 */
export async function llamarApi(accion, datos = {}, token = null, config) {
  const configEnv = config ?? obtenerConfiguracion();
  const backend = configEnv?.backend ?? {};
  const base = backend.urlAppsScript || '';

  if (!base) {
    return normalizarError({
      codigo: 'BACKEND_NO_CONFIGURADO',
      mensaje: 'El backend (Apps Script) no está configurado para este entorno.',
    });
  }

  const timeoutMs = backend.timeoutMs ?? 30000;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const temporizador = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  const cabeceras = { 'Content-Type': 'application/json' };
  if (token) cabeceras.Authorization = `Bearer ${token}`;

  try {
    const respuesta = await fetch(base, {
      method: 'POST',
      headers: cabeceras,
      body: JSON.stringify({ accion, datos }),
      signal: controller ? controller.signal : undefined,
    });

    if (!respuesta.ok) {
      return normalizarError({
        codigo: 'HTTP',
        mensaje: `La API respondió con estado ${respuesta.status}.`,
        estatusHttp: respuesta.status,
      });
    }

    const cuerpo = await respuesta.json();
    return normalizarRespuesta(cuerpo);
  } catch (error) {
    return normalizarError({
      codigo: 'SIN_CONEXION',
      mensaje:
        error && error.name === 'AbortError'
          ? 'La solicitud superó el tiempo de espera.'
          : (error?.message || 'No se pudo contactar con el backend.'),
    });
  } finally {
    if (controller && temporizador) clearTimeout(temporizador);
  }
}

/**
 * Petición JSON genérica a servicios externos de identidad
 * (Firebase REST). Mantiene TODO el uso de fetch de la aplicación
 * centralizado en este módulo.
 *
 * @param {string} url Endpoint absoluto del servicio externo.
 * @param {object} cuerpo Cuerpo JSON de la petición.
 * @param {number} [timeoutMs] Tiempo máximo de espera.
 * @returns {Promise<object>} { ok, datos? } o { ok:false, codigo, mensaje }.
 */
export async function peticionJson(url, cuerpo, timeoutMs = 30000) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const temporizador = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const respuesta = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo),
      signal: controller ? controller.signal : undefined,
    });

    const leido = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
      return {
        ok: false,
        codigo: 'HTTP',
        mensaje: `La solicitud respondió con estado ${respuesta.status}.`,
        estatusHttp: respuesta.status,
        detalles: leido,
      };
    }

    return { ok: true, datos: leido };
  } catch (error) {
    return {
      ok: false,
      codigo: 'SIN_CONEXION',
      mensaje:
        error && error.name === 'AbortError'
          ? 'La solicitud superó el tiempo de espera.'
          : (error?.message || 'No se pudo contactar con el servicio.'),
    };
  } finally {
    if (controller && temporizador) clearTimeout(temporizador);
  }
}

function normalizarRespuesta(cuerpo) {
  if (cuerpo && typeof cuerpo.ok !== 'undefined') {
    return cuerpo;
  }
  return normalizarError({
    codigo: 'RESPUESTA_INVALIDA',
    mensaje: 'Respuesta inválida del backend.',
  });
}

function normalizarError(datos) {
  return {
    ok: false,
    codigo: datos.codigo || 'ERROR',
    mensaje: datos.mensaje || 'Error desconocido.',
    estatusHttp: datos.estatusHttp,
  };
}