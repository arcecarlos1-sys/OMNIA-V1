/* ============================================================
   sincronizacion.js
   Sincronizacion MANUAL iniciada por el usuario.

   TAREA-07/08: sin background sync, sin reintentos automaticos
   infinitos, sin colas complejas. Solo avanza las facturas que
   estan en estado PENDIENTE_SINCRONIZAR.
   ============================================================ */

import { llamarApi } from './api.js';
import { obtenerSesion } from './autenticacion.js';
import * as local from './base-datos-local.js';
import { estaEnLinea } from './conectividad.js';

let sincronizando = false;

/**
 * Inicia una sincronizacion manual de los datos pendientes.
 * No corre en segundo plano y evita ejecuciones sobrepuestas.
 */
export async function sincronizar() {
  if (sincronizando) {
    return { ok: false, codigo: 'YA_SINCRONIZANDO', mensaje: 'Ya hay una sincronización en curso.' };
  }
  if (!estaEnLinea()) {
    return { ok: false, codigo: 'SIN_CONEXION', mensaje: 'No hay conexión. No se puede sincronizar.' };
  }

  sincronizando = true;
  try {
    const sesion = obtenerSesion();
    if (!sesion || sesion.estado !== 'activa') {
      return { ok: false, codigo: 'SIN_SESION', mensaje: 'Inicia sesión antes de sincronizar.' };
    }

    // Avanza facturas pendientes de sincronizar.
    const resultadoFacturas = await sincronizarFacturasPendientes(sesion.idToken);
    const sincronizadas = resultadoFacturas.ok ? resultadoFacturas.sincronizadas : 0;
    const errores = resultadoFacturas.ok ? resultadoFacturas.errores : 1;

    return {
      ok: errores === 0,
      mensaje:
        errores === 0
          ? `${sincronizadas} factura(s) sincronizada(s).`
          : 'Hubo errores al sincronizar algunas facturas.',
      sincronizadas,
      errores,
    };
  } finally {
    sincronizando = false;
  }
}

async function sincronizarFacturasPendientes(token) {
  const localResult = await local.listar('facturas');
  if (!localResult.ok) return { ok: false, errores: 1, sincronizadas: 0 };

  let sincronizadas = 0;
  let errores = 0;

  for (const factura of localResult.registros) {
    if (factura.estadoSincronizacion !== 'PENDIENTE_SINCRONIZAR') continue;

    const resultado = await llamarApi('factura.sincronizar', { uuidLocal: factura.uuidLocal, datos: factura.datos }, token);
    if (resultado.ok) {
      await local.guardar('facturas', factura.uuidLocal, {
        ...factura,
        estadoSincronizacion: 'SINCRONIZADA',
        identificadorFactura: resultado.identificadorFactura ?? null,
      });
      sincronizadas++;
    } else {
      await local.guardar('facturas', factura.uuidLocal, {
        ...factura,
        estadoSincronizacion: 'ERROR_SINCRONIZACION',
      });
      errores++;
    }
  }

  return { ok: errores === 0, sincronizadas, errores };
}