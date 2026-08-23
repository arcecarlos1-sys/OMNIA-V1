/* ============================================================
   service-worker.js
   Service Worker de Ficha de Costo AEME / OMNIA.

   TAREA-07: PWA con cache estatica y actualizacion CONTROLADA.
   - Cache de aplicacion (shell).
   - Estrategia cache-first para estaticos.
   - No hay sincronizacion aqui (es manual, iniciada por el usuario).
   - No se actualiza silenciosamente mientras el usuario trabaja:
     ante un nuevo SW instalado se envia la notificacion y la app
     muestra el aviso con boton ACTUALIZAR.
   ============================================================ */

const VERSION = 'v1.0.1';

const CACHE_SHELL = `ficha-costo-${VERSION}`;

const RECURSOS_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/variables.css',
  './css/base.css',
  './css/componentes.css',
  './css/app.css',
  './js/app.js',
  './js/config/configuracion.js',
  './js/config/valores.js',
  './js/servicios/api.js',
  './js/servicios/autenticacion.js',
  './js/servicios/base-datos-local.js',
  './js/servicios/catalogo.js',
  './js/servicios/conectividad.js',
  './js/servicios/firebase.js',
  './js/servicios/operaciones.js',
  './js/servicios/sincronizacion.js',
  './js/ui/espera.js',
  './js/ui/mensajes.js',
  './js/ui/navegacion.js',
  './js/utilidades/validacion.js',
  './js/utilidades/formato.js',
  './js/modulos/nueva-operacion.js',
  './js/modulos/resultados.js',
  './js/modulos/facturas.js',
  './js/modulos/catalogos.js',
  './js/modulos/administracion.js',
];

/* --- Instalacion ---------------------------------------------- */

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(CACHE_SHELL).then((cache) => cache.addAll(RECURSOS_SHELL)).then(() => self.skipWaiting()),
  );
});

/* --- Activación (limpia caches anteriores) --------------------- */

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((clave) => clave !== CACHE_SHELL).map((clave) => caches.delete(clave))))
      .then(() => self.clients.claim()),
  );
});

/* --- Fetch: solo shell (cache-first) --------------------------- */

self.addEventListener('fetch', (evento) => {
  if (evento.request.method !== 'GET') return;
  const url = new URL(evento.request.url);
  if (url.origin !== self.location.origin) return;

  evento.respondWith(
    caches.match(evento.request).then((cacheado) => {
      if (cacheado) return cacheado;
      return fetch(evento.request).catch(() => caches.match('./index.html'));
    }),
  );
});

/* --- Actualizacion controlada ---------------------------------- */

self.addEventListener('message', (evento) => {
  if (evento.data?.tipo === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});