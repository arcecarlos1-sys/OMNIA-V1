/* ============================================================
   navegacion.js
   Registro central de vistas y construccion de la barra de
   navegacion, con control de acceso por rol/permiso.

   TAREA-02+: vista Login y modulos posteriores a Nueva Operacion,
   Resultados, Facturas, Catalogos y Administracion. Las vistas
   ADMIN (facturas, administracion, catalogos) se ocultan para
   CLIENTE o se muestran segun permiso explicito.
   ============================================================ */

import { obtenerSesion } from '../servicios/autenticacion.js';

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
 * Registra una vista.
 *
 * @param {string} clave Identificador unico.
 * @param {string} etiqueta Texto visible.
 * @param {Function} render(contenedor).
 * @param {object} [acceso] { permiso?: string, soloAdmin?: boolean }.
 *   La vista se muestra si se cumple al menos un permiso dado, o si
 *   soloAdmin es true y el rol es ADMIN.
 */
export function registrarVista(clave, etiqueta, render, acceso = null) {
  registro.set(clave, { etiqueta, render, acceso });
}

/** Devuelve true si la sesion actual puede ver la vista indicada. */
export function puedeVer(clave) {
  const vista = registro.get(clave);
  if (!vista) return false;
  const permisoRequerido = vista.acceso?.permiso;
  const soloAdmin = vista.acceso?.soloAdmin === true;
  if (!permisoRequerido && !soloAdmin) return true;

  const sesion = obtenerSesion();
  if (!sesion || sesion.estado !== 'activa') return false;
  if (soloAdmin) return sesion.usuario?.rol === 'ADMIN';
  return sesion.permisos?.[permisoRequerido] === true;
}

/**
 * Devuelve la primera vista accesible para la sesión actual.
 * Prioriza las vistas funcionales y deja Login como último recurso.
 */
function primerAccesible() {
  for (const clave of registro.keys()) {
    if (clave !== 'login' && puedeVer(clave)) {
      return clave;
    }
  }

  return registro.has('login') ? 'login' : null;
}

/**
 * Muestra la vista indicada (si hay acceso) y marca su boton como activo.
 */
export function mostrarVista(clave) {
  if (!puedeVer(clave) || !contenedor) {
  const sesion = obtenerSesion();

  const destino =
    sesion?.estado === 'activa'
      ? primerAccesible()
      : (registro.has('login') ? 'login' : primerAccesible());

  if (destino && clave !== destino) {
    return mostrarVista(destino);
  }

  return;
}
  if (!barraLista) {
    construirBarra();
    barraLista = true;
  }

  vistaActiva = clave;
  registro.get(clave).render(contenedor);
  contenedor.scrollTop = 0;
  marcarActiva();
}

function accesoPermitido(clave) {
  return puedeVer(clave);
}

/**
 * Devuelve la clave de la primera vista registrada que la sesion
 * actual puede ver (orden de registro), o null si no hay ninguna.
 * Usada como destino alternativo cuando la vista pedida no es
 * accesible y no existe 'login'.
 */
function primerAccesible() {
  for (const clave of registro.keys()) {
    if (puedeVer(clave)) return clave;
  }
  return null;
}

function construirBarra() {
  if (!barra) return;

  barra.innerHTML = '';
  const lista = document.createElement('ul');

  for (const [clave, vista] of registro) {
    if (clave === 'login') continue;
    if (!accesoPermitido(clave)) continue;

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