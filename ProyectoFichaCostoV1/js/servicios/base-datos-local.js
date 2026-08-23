/* ============================================================
   base-datos-local.js
   Acceso PRINCIPAL a la base de datos local (IndexedDB).

   TAREA-07: PWA / trabajo offline.
   Todo el acceso a IndexedDB de la aplicacion pasa por este modulo.

   Base: 'aeme_ficha_costo_v1'
   Stores: contextoUsuario, productos, proveedores, facturas,
           lineasFacturas, operaciones, borradoresOperacion, metadatos.

   No hay colaSincronizacion, ni multiples sincronizadores, ni
   historico complejo, ni ofertas, ni conflictos automaticos.
   ============================================================ */

const NOMBRE_BASE = 'aeme_ficha_costo_v1';

const ALMACENES = [
  'contextoUsuario',
  'productos',
  'proveedores',
  'facturas',
  'lineasFacturas',
  'operaciones',
  'borradoresOperacion',
  'metadatos',
];

const VERSION_BASE = 1;

let base = null;
let aperturaEnCurso = null;

function dbDisponible() {
  return typeof indexedDB !== 'undefined' && typeof indexedDB.open === 'function';
}

function crearAlmacenes(db) {
  for (const nombre of ALMACENES) {
    if (!db.objectStoreNames.contains(nombre)) {
      db.createObjectStore(nombre);
    }
  }
}

/** Envuelve una petición IndexedDB en una promesa. */
function prometer(solicitud) {
  return new Promise((resolver, rechazar) => {
    solicitud.onsuccess = () => resolver(solicitud.result);
    solicitud.onerror = () => rechazar(solicitud.error || new Error('Error de IndexedDB.'));
  });
}

/** Ejecuta una operación dentro de una transacción y espera su completion. */
function prometerTransaccion(almacen, modo, operar) {
  return new Promise((resolver, rechazar) => {
    const transaccion = base.transaction(almacen, modo);
    transaccion.oncomplete = () => resolver();
    transaccion.onerror = () => rechazar(transaccion.error || new Error('Error de IndexedDB.'));
    transaccion.onabort = () => rechazar(transaccion.error || new Error('Operación abortada.'));
    operar(transaccion.objectStore(almacen));
  });
}

function abrirConexion() {
  return new Promise((resolver, rechazar) => {
    const solicitud = indexedDB.open(NOMBRE_BASE, VERSION_BASE);
    solicitud.onupgradeneeded = () => crearAlmacenes(solicitud.result);
    solicitud.onsuccess = () => resolver(solicitud.result);
    solicitud.onerror = () => rechazar(solicitud.error || new Error('No se pudo abrir la base de datos.'));
    solicitud.onblocked = () => rechazar(new Error('La base está bloqueada por otra pestaña.'));
  });
}

/**
 * Abre (y crea si hace falta) la base IndexedDB. Idempotente.
 */
export async function abrirBase() {
  if (base) return { ok: true, base };

  if (!dbDisponible()) {
    return {
      ok: false,
      codigo: 'INDEXEDDB_NO_DISPONIBLE',
      mensaje: 'IndexedDB no está disponible en este navegador.',
    };
  }

  try {
    aperturaEnCurso = aperturaEnCurso || abrirConexion();
    base = await aperturaEnCurso;
    aperturaEnCurso = null;
    // Otra pestaña pide una versión nueva: cerramos cortésmente.
    base.onversionchange = () => {
      try {
        base.close();
      } catch {
        // Nada que hacer si el cierre falla.
      }
      base = null;
    };
    return { ok: true, base };
  } catch (error) {
    aperturaEnCurso = null;
    return {
      ok: false,
      codigo: 'ERROR_ABRIR',
      mensaje: error?.message || 'No se pudo abrir la base de datos.',
    };
  }
}

function requiereBase() {
  if (!base) throw new Error('Base de datos local no abierta. Llama a abrirBase().');
  return base;
}

/** Guarda o reemplaza un registro en un almacén. */
export async function guardar(almacen, clave, valor) {
  try {
    requiereBase();
    await prometerTransaccion(almacen, 'readwrite', (almacenObjeto) => almacenObjeto.put(valor, clave));
    return { ok: true };
  } catch (error) {
    return { ok: false, codigo: 'ERROR_ESCRIBIR', mensaje: error?.message };
  }
}

/** Obtiene un registro por clave. */
export async function obtener(almacen, clave) {
  try {
    const db = requiereBase();
    const valor = await prometer(db.transaction(almacen, 'readonly').objectStore(almacen).get(clave));
    return valor === undefined
      ? { ok: true, vacio: true, valor: null }
      : { ok: true, vacio: false, valor };
  } catch (error) {
    return { ok: false, codigo: 'ERROR_LEER', mensaje: error?.message };
  }
}

/** Lista todos los registros de un almacén. */
export async function listar(almacen) {
  try {
    const db = requiereBase();
    const valores = await prometer(db.transaction(almacen, 'readonly').objectStore(almacen).getAll());
    return { ok: true, registros: valores ?? [] };
  } catch (error) {
    return { ok: false, codigo: 'ERROR_LISTAR', mensaje: error?.message };
  }
}

/** Elimina un registro por clave. */
export async function eliminar(almacen, clave) {
  try {
    await prometerTransaccion(almacen, 'readwrite', (almacenObjeto) => almacenObjeto.delete(clave));
    return { ok: true };
  } catch (error) {
    return { ok: false, codigo: 'ERROR_ELIMINAR', mensaje: error?.message };
  }
}

/**
 * Limpia SOLO los datos locales sensibles (contexto, facturas,
 * operaciones y borradores). NO borra la cache estatica PWA.
 */
export async function limpiarDatosSensibles() {
  if (!base) return { ok: true };
  const sensibles = ['contextoUsuario', 'facturas', 'lineasFacturas', 'operaciones', 'borradoresOperacion'];
  for (const nombre of sensibles) {
    try {
      await prometerTransaccion(nombre, 'readwrite', (almacenObjeto) => almacenObjeto.clear());
    } catch {
      // Si un almacén falla, se continúa con los demás.
    }
  }
  return { ok: true };
}