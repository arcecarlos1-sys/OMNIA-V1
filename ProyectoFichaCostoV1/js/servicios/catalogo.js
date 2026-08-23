/* ============================================================
   catalogo.js
   Obtencion del catalogo operativo (productos, proveedores,
   categorias y lineas de factura disponibles).

   TAREA-03: Nueva Operación usa `catalogo.obtener`.
   No se crea entidad OFERTA en V1.

   El catalogo actual se obtiene del backend (accion
   'catalogo.obtener'). Si el backend no esta configurado, devuelve
   un error normalizado (no inventa catalogos).
   ============================================================ */

import { llamarApi } from './api.js';
import { obtenerSesion } from './autenticacion.js';
import * as local from './base-datos-local.js';
import { estaEnLinea } from './conectividad.js';

const catalogoEsperado = Object.freeze({
  productos: [],
  proveedores: [],
  categorias: [],
  lineasFacturaDisponibles: [],
});

/**
 * Obtiene el catalogo. Si no hay conexion, usa el catalogo local
 * (productos y proveedores guardados en IndexedDB).
 */
export async function obtener() {
  const sesion = obtenerSesion();
  if (!sesion || sesion.estado !== 'activa') {
    return { ok: false, codigo: 'SIN_SESION', mensaje: 'Inicia sesión para obtener el catálogo.' };
  }

  if (estaEnLinea()) {
    const resultado = await llamarApi('catalogo.obtener', {}, sesion.idToken);
    if (resultado.ok) return normalizar(resultado);
    // Si el backend falla, se intenta con el catalogo local.
  }

  return obtenerLocal();
}

async function obtenerLocal() {
  const productos = await local.listar('productos');
  const proveedores = await local.listar('proveedores');

  return {
    ok: true,
    productos: productos.ok ? productos.registros : [],
    proveedores: proveedores.ok ? proveedores.registros : [],
    categorias: [],
    lineasFacturaDisponibles: [],
  };
}

function normalizar(respuesta) {
  return {
    ok: true,
    productos: respuesta.productos ?? [],
    proveedores: respuesta.proveedores ?? [],
    categorias: respuesta.categorias ?? [],
    lineasFacturaDisponibles: respuesta.lineasFacturaDisponibles ?? [],
  };
}