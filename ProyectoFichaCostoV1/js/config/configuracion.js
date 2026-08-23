/* ============================================================
   configuracion.js
   Configuracion de la aplicacion preparada para los entornos
   PRUEBAS y PRODUCCION. Mantienen los entornos separados.

   TAREA-01: solo estructura de configuracion. No se definen
   todavia credenciales ni URLs de Backend/Apps Script.
   ============================================================ */

export const ENTORNOS = Object.freeze({
  PRUEBAS: 'PRUEBAS',
  PRODUCCION: 'PRODUCCION',
});

const configuraciones = Object.freeze({
  [ENTORNOS.PRUEBAS]: Object.freeze({
    clave: ENTORNOS.PRUEBAS,
    etiqueta: 'Pruebas',
    app: Object.freeze({
      nombre: 'Ficha de Costo AEME / OMNIA',
      version: '0.1.0',
    }),
  }),
  [ENTORNOS.PRODUCCION]: Object.freeze({
    clave: ENTORNOS.PRODUCCION,
    etiqueta: 'Producción',
    app: Object.freeze({
      nombre: 'Ficha de Costo AEME / OMNIA',
      version: '0.1.0',
    }),
  }),
});

/**
 * Entorno activo.
 * Cambiar a ENTORNOS.PRODUCCION antes de desplegar en produccion.
 */
export const ENTORNO_ACTIVO = ENTORNOS.PRUEBAS;

/**
 * Devuelve la configuracion del entorno indicado o, si no existe,
 * la del entorno PRUEBAS como valor seguro.
 */
export function obtenerConfiguracion(entorno = ENTORNO_ACTIVO) {
  return configuraciones[entorno] ?? configuraciones[ENTORNOS.PRUEBAS];
}