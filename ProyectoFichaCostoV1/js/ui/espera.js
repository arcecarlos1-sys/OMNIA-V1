/* ============================================================
   espera.js
   Indicador de espera para operaciones que superen 200 ms.

   TAREA-04/06: muestra "Calculando..."/"Guardando operación..."
   y bloquea el doble clic mientras dura la operacion.
   ============================================================ */

let capa = null;

/**
 * Muestra el indicador de espera superpuesto en la aplicacion.
 */
export function mostrar(texto = 'Procesando…') {
  ocultar();

  capa = document.createElement('div');
  capa.className = 'capa-espera';
  capa.setAttribute('aria-live', 'polite');
  capa.setAttribute('role', 'status');

  const interior = document.createElement('div');
  interior.className = 'contenido-espera';

  const indicador = document.createElement('span');
  indicador.className = 'indicador-espera';
  indicador.setAttribute('aria-hidden', 'true');

  const etiqueta = document.createElement('p');
  etiqueta.className = 'texto-espera';
  etiqueta.textContent = texto;

  interior.appendChild(indicador);
  interior.appendChild(etiqueta);
  capa.appendChild(interior);

  document.body.appendChild(capa);
}

/**
 * Oculta el indicador de espera si existe.
 */
export function ocultar() {
  if (!capa) return;
  if (capa.parentNode) capa.parentNode.removeChild(capa);
  capa = null;
}