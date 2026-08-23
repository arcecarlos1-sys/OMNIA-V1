/* ============================================================
   configuracion.js
   Configuracion de la aplicacion, separada por entorno.

   Los VALORES concretos viven en ./valores.js (un archivo por
   rama): rama 'desarrollo' = PRUEBAS, rama 'main' = PRODUCCION.
   Ver el encabezado de valores.js para la regla de ramas.

   Importante:
   - Los IDs de hojas privados de clientes NO viven aqui.
   - Aqui solo hay identificadores publicos del frontend
     (apiKey web de Firebase, URL de Apps Script). La seguridad
     real se valida en Apps Script contra AEME_CONTROL.
   ============================================================ */

import { ENTORNO_ACTIVO, VALORES } from './valores.js';

export const ENTORNOS = Object.freeze({
  PRUEBAS: 'PRUEBAS',
  PRODUCCION: 'PRODUCCION',
});

function construir(valorBase) {
  const base = valorBase ?? {};
  return {
    firebase: Object.freeze({ ...base.firebase }),
    backend: Object.freeze({ ...base.backend }),
  };
}

const configuraciones = Object.freeze({
  [ENTORNOS.PRUEBAS]: Object.freeze({
    clave: ENTORNOS.PRUEBAS,
    etiqueta: 'Pruebas',
    app: Object.freeze({
      nombre: 'Ficha de Costo AEME / OMNIA',
      version: '0.1.0',
    }),
    ...construir(VALORES[ENTORNOS.PRUEBAS]),
  }),
  [ENTORNOS.PRODUCCION]: Object.freeze({
    clave: ENTORNOS.PRODUCCION,
    etiqueta: 'Producción',
    app: Object.freeze({
      nombre: 'Ficha de Costo AEME / OMNIA',
      version: '0.1.0',
    }),
    ...construir(VALORES[ENTORNOS.PRODUCCION]),
  }),
});

/**
 * Devuelve la configuracion del entorno indicado o, si no existe,
 * la del entorno activo en valores.js como valor seguro.
 */
export function obtenerConfiguracion(entorno = ENTORNO_ACTIVO) {
  return configuraciones[entorno] ?? configuraciones[ENTORNO_ACTIVO];
}

/** Entorno activo segun valores.js (definido por rama). */
export function obtenerEntornoActivo() {
  return ENTORNO_ACTIVO;
}