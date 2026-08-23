/* ============================================================
   navegacion.js
   Registro central de vistas y construccion de la barra de
   navegacion.

   TAREA-01: navegacion basica entre vistas vacias:
   Login, Nueva Operacion, Resultados, Facturas, Catalogos,
   Administracion.
   ============================================================ */

const registro = new Map();
let contenedor = null;
let barra = null;
let vistaActiva = null;
let barraLista = false;

/**
 * Guarda las referencias a los contenedores de contenido y barra.
 */
export function iniciar(selectores) {
  contenedor = document.querySelector(selectores.contenido);
  barra = document.querySelector(selectores.barra);
}

/**
 * Registra una vista para poder mostrarla y crear su boton.
 * @param {string} clave Identificador unico de la vista.
 * @param {string} etiqueta Texto visible en la barra de navegacion.
 * @param {Function} render(contenedor) Dibuja la vista en el contenedor.
 */
export function registrarVista(clave, etiqueta, render) {
  registro.set(clave, { etiqueta, render });
}

/**
 * Muestra la vista indicada y marca su estado como activa.
 */
export function mostrarVista(clave) {
  if (!barraLista) {
    construirBarra();
    barraLista = true;
  }

  const vista = registro.get(clave);
  if (!vista || !contenedor) return;

  vistaActiva = clave;
  vista.render(contenedor);
  contenedor.scrollTop = 0;
  marcarActiva();
}

function construirBarra() {
  if (!barra) return;

  barra.innerHTML = '';

  const lista = document.createElement('ul');

  for (const [clave, vista] of registro) {
    const elemento = document.createElement('li');
    const boton = document.createElement('button');
    boton.setAttribute('type', 'button');
    boton.dataset.vista = clave;
    boton.textContent = vista.etiqueta;
    boton.addEventListener('click', () => mostrarVista(clave));

    elemento.appendChild(boton);
    lista.appendChild(elemento);
  }

  barra.appendChild(lista);
  marcarActiva();
}

function marcarActiva() {
  if (!barra) return;

  const botones = barra.querySelectorAll('button[data-vista]');
  for (const boton of botones) {
    const esActiva = boton.dataset.vista === vistaActiva;
    boton.classList.toggle('activa', esActiva);
    boton.setAttribute('aria-current', esActiva ? 'page' : 'false');
  }
}