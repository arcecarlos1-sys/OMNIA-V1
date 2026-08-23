/* ============================================================
   operaciones.js
   Acciones de negocio de una operacion.

   TAREA-04/05/06: operacion.calcular y operacion.guardar.

   Objetivo: CALCULAR != GUARDAR. `calcular` obtiene un calculo
   PROVISIONAL desde Google Sheets; solo `guardar` crea la
   operacion oficial tras aceptar.

   Las formulas viven UNICAMENTE en Google Sheets. Aqui no se
   duplican ni se inventan.
   ============================================================ */

import { llamarApi } from './api.js';
import { obtenerTokenVigente, obtenerSesion } from './autenticacion.js';
import * as local from './base-datos-local.js';
import { estaEnLinea } from './conectividad.js';

export const tiposOperacion = Object.freeze({
  IMPORTACION_PROPIA_USD: 'IMPORTACION_PROPIA_USD',
  IMPORTACION_EXTERNA_USD: 'IMPORTACION_EXTERNA_USD',
  PAGO_MN: 'PAGO_MN',
});

export const fuenteOperacion = Object.freeze({
  REGISTRADA: 'REGISTRADA',
  MANUAL: 'MANUAL',
});

/**
 * Solicita el calculo provisional de la operacion a Google Sheets.
 * No guarda nada oficial.
 */
export async function calcular(entrada) {
  if (!estaEnLinea()) {
    return {
      ok: false,
      codigo: 'SIN_CONEXION',
      mensaje: 'CALCULAR requiere conexión con Google Sheets. No se puede calcular sin conexión.',
    };
  }

  const token = obtenerTokenVigente();
  if (!token) {
    return { ok: false, codigo: 'SIN_SESION', mensaje: 'Inicia sesión para calcular.' };
  }

  const pendiente = entrada?.facturaPendiente;
  if (pendiente) {
    return {
      ok: false,
      codigo: 'FACTURA_PENDIENTE',
      mensaje: 'La factura registrada aún no está sincronizada. Sincronízala antes de calcular.',
    };
  }

  return llamarApi('operacion.calcular', entrada, token);
}

/**
 * Guarda oficialmente una operacion aceptada.
 */
export async function guardar(entrada) {
  const token = obtenerTokenVigente();
  if (!token) {
    return { ok: false, codigo: 'SIN_SESION', mensaje: 'Inicia sesión para guardar.' };
  }

  return llamarApi('operacion.guardar', entrada, token);
}

/**
 * Conserva el borrador de Nueva Operación en IndexedDB.
 */
export async function guardarBorrador(datos) {
  await local.abrirBase();
  const sesion = obtenerSesion();
  const registro = {
    uuidLocal: generarUUID(),
    identificadorUsuario: sesion?.usuario?.identificadorUsuario ?? null,
    cliente: sesion?.cliente?.identificadorCliente ?? null,
    datos,
    guardadoEn: new Date().toISOString(),
  };
  const resultado = await local.guardar('borradoresOperacion', registro.uuidLocal, registro);
  return resultado.ok ? { ok: true, uuidLocal: registro.uuidLocal } : resultado;
}

/**
 * Recupera el ultimo borrador autograbado del usuario actual.
 */
export async function recuperarBorrador() {
  await local.abrirBase();
  const resultado = await local.listar('borradoresOperacion');
  if (!resultado.ok || resultado.registros.length === 0) {
    return { ok: true, borrador: null };
  }
  const ordenados = resultado.registros.sort((a, b) => (a.guardadoEn < b.guardadoEn ? 1 : -1));
  return { ok: true, borrador: ordenados[0] };
}

/** Genera un UUID simple (v4) sin dependencias. */
export function generarUUID() {
  const cripto = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : null;
  if (cripto) return cripto;
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (car) => {
    const r = Math.floor(Math.random() * 16);
    return (car === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}