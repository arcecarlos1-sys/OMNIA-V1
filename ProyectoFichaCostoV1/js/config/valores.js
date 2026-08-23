/* ============================================================
   valores.js
   Valores concretos de configuracion POR ENTORNO.

   REGLA DE RAMAS (Vercel, frontend estatico, sin build):
   - Rama 'desarrollo'  -> ENTORNO_ACTIVO = 'PRUEBAS'
   - Rama 'main'        -> ENTORNO_ACTIVO = 'PRODUCCION'
   Cada rama lleva su propia copia de este archivo, por lo que
   cada despliegue usa sus valores sin paso de compilacion.

   Que va aqui (identificadores PUBLICOS del frontend):
   - firebase.apiKey     : Web API Key de Firebase (es publica
                           por diseño; la seguridad real la da
                           validar el idToken en Apps Script).
   - firebase.proyectoId : ID del proyecto Firebase.
   - backend.urlAppsScript: URL /exec del despliegue de Apps
                           Script de ese entorno.
   - backend.timeoutMs   : timeout de llamarApi().

   Que NO va aqui:
   - IDs de hojas privadas de clientes.
   - Service accounts, claves privadas o secretos (los que
     existan viven SOLO en Apps Script).
   ============================================================ */

export const ENTORNO_ACTIVO = 'PRUEBAS';

export const VALORES = {
  PRUEBAS: {
    firebase: {
      apiKey: '',
      proyectoId: '',
    },
    backend: {
      urlAppsScript: '',
      timeoutMs: 30000,
    },
  },

  PRODUCCION: {
    firebase: {
      apiKey: '',
      proyectoId: '',
    },
    backend: {
      urlAppsScript: '',
      timeoutMs: 30000,
    },
  },
};