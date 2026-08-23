/* ============================================================
   mensajes.js
   Mensajes de informacion, exito y error para la interfaz.

   TAREA-02+: avisos persistentes y no invasivos en el area del
   usuario. Se apoyan en el contenedor #app.
   ============================================================ */

function nombrarContenedorApp() {
  return document.querySelector('#app');
}

function crearAviso(tipo, titulo, detalle) {
  const aviso = document.createElement('div');
  aviso.className = `aviso aviso-${tipo}`;
  aviso.setAttribute('role', tipo === 'alerta' ? 'alert' : 'status');

  const parrafo = document.createElement('p');
  const texto = detalle ? `${titulo} — ${detalle}` : titulo;
  parrafo.textContent = texto;

  aviso.appendChild(parrafo);
  return aviso;
}

/** Inserta un aviso informativo al inicio del contenido. */
export function informar(titulo, detalle) {
  insertar(crearAviso('informacion', titulo, detalle));
}

/** Inserta un aviso de exito. */
export function exito(titulo, detalle) {
  insertar(crearAviso('exito', titulo, detalle));
}

/** Inserta un aviso de error/alerta. */
export function error(titulo, detalle) {
  insertar(crearAviso('alerta', titulo, detalle));
}

function insertar(aviso) {
  const app = nombrarContenedorApp();
  if (!app || !app.parentNode) return;
  app.insertBefore(aviso, app.firstChild);
}