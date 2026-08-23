/* ============================================================
   facturas.js
   Vista Facturas (TAREA-08). Solo ADMIN.

   Flujo obligatorio:
   PDF -> EXTRACCION -> REVISION HUMANA -> CONFIRMAR -> GUARDAR.
   Nunca se guarda automaticamente la extraccion.

   Procesamiento PDF con estaticos locales en vendor/pdfjs
   (pendiente de colocar); mientras tanto la extraccion devuelve
   cabecera/lineas vacias para revision manual. No se inventan
   valores ausentes.
   ============================================================ */

import * as local from '../servicios/base-datos-local.js';
import { obtenerSesion } from '../servicios/autenticacion.js';
import { llamarApi } from '../servicios/api.js';
import * as espera from '../ui/espera.js';
import * as mensajes from '../ui/mensajes.js';
import { estaEnLinea } from '../servicios/conectividad.js';

export const estadoFactura = Object.freeze({
  BORRADOR_LOCAL: 'BORRADOR_LOCAL',
  PENDIENTE_SINCRONIZAR: 'PENDIENTE_SINCRONIZAR',
  SINCRONIZADA: 'SINCRONIZADA',
  ERROR_SINCRONIZACION: 'ERROR_SINCRONIZACION',
});

let cabecera = camposVacios();
let lineas = [];

function camposVacios() {
  return {
    proveedor: '',
    numero: '',
    fecha: '',
    moneda: '',
    incoterm: '',
    flete: '',
    total: '',
    pais: '',
  };
}

/** Renderiza la vista Facturas. */
export function render(contenedor) {
  const sesion = obtenerSesion();
  if (!sesion || sesion.estado !== 'activa' || sesion.usuario?.rol !== 'ADMIN') {
    contenedor.innerHTML = '<p class="vista-vacia">Acceso restringido a ADMIN.</p>';
    return;
  }

  contenedor.innerHTML = `
    <section class="tarjeta">
      <h2 class="titulo-tarjeta">Facturas</h2>
      <div class="campo">
        <label for="factura-pdf">Selecciona el PDF de la factura</label>
        <input id="factura-pdf" class="entrada" type="file" accept="application/pdf" />
      </div>
      <div id="zona-revision"></div>
      <div class="acciones-formulario" id="acciones-factura" hidden>
        <button type="button" class="boton boton-secundario" data-accion="cancelar">CANCELAR</button>
        <button type="button" class="boton boton-primario" data-accion="confirmar">CONFIRMAR Y GUARDAR</button>
      </div>
    </section>
  `;

  const entrada = contenedor.querySelector('#factura-pdf');
  entrada?.addEventListener('change', (evento) => {
    const archivo = evento.target.files?.[0];
    if (archivo) extraerYPresentarRevision(contenedor, archivo);
  });

  contenedor.querySelector('button[data-accion="confirmar"]')?.addEventListener('click', () => confirmarYGuardar(contenedor));
  contenedor.querySelector('button[data-accion="cancelar"]')?.addEventListener('click', () => reiniciarVista(contenedor));
}

async function extraerYPresentarRevision(contenedor, archivoPDF) {
  espera.mostrar('Extrayendo datos del PDF…');
  const extraido = await extraerDatos(archivoPDF);
  cabecera = { ...camposVacios(), ...extraido.cabecera };
  lineas = Array.isArray(extraido.lineas) ? extraido.lineas : [];
  espera.ocultar();
  pintarRevision(contenedor);
}

/**
 * Nota V1: requiere los estaticos de PDF.js en vendor/pdfjs.
 * Hasta que esten disponibles, devuelve cabecera/lineas vacios para
 * revision manual. No se inventa ningun valor.
 */
async function extraerDatos(archivoPDF) {
  const hashPdf = await sha256(archivoPDF);
  return { cabecera: {}, lineas: [], hashPdf };
}

async function sha256(archivo) {
  try {
    const buffer = await archivo.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null;
  }
}
function pintarRevision(contenedor) {
  const zona = contenedor.querySelector('#zona-revision');
  const acciones = contenedor.querySelector('#acciones-factura');
  if (!zona) return;

  zona.innerHTML = `
    <div class="aviso aviso-informacion">
      Revisa y corrige los datos detectados. Nada se guarda automaticamente.
    </div>
    ${campo('r-proveedor', 'Proveedor', cabecera.proveedor)}
    ${campo('r-numero', 'Número', cabecera.numero)}
    ${campo('r-fecha', 'Fecha', cabecera.fecha)}
    ${campo('r-moneda', 'Moneda', cabecera.moneda)}
    ${campo('r-incoterm', 'Incoterm', cabecera.incoterm)}
    ${campo('r-flete', 'Flete', cabecera.flete)}
    ${campo('r-total', 'Total', cabecera.total)}
    ${campo('r-pais', 'País', cabecera.pais)}
  `;

  for (const input of zona.querySelectorAll('input[data-campo]')) {
    input.addEventListener('input', () => {
      cabecera[input.dataset.campo] = input.value;
    });
  }

  if (acciones) acciones.hidden = false;
}

function campo(id, etiqueta, valor) {
  return `
    <div class="campo">
      <label for="${id}">${etiqueta}</label>
      <input id="${id}" class="entrada" value="${escapeHtml(valor ?? '')}" data-campo="${id.replace('r-', '')}" />
    </div>
  `;
}

async function confirmarYGuardar(contenedor) {
  const uuidLocal = generarUUID();
  const registro = {
    uuidLocal,
    cabecera,
    lineas,
    estadoSincronizacion: estadoFactura.PENDIENTE_SINCRONIZAR,
    creadoEn: new Date().toISOString(),
  };

  await local.abrirBase();

  if (estaEnLinea()) {
    espera.mostrar('Guardando factura…');
    const token = obtenerSesion().idToken;
    const resultado = await llamarApi('factura.guardar', { uuidLocal, cabecera, lineas }, token);
    espera.ocultar();

    if (resultado.ok) {
      registro.estadoSincronizacion = estadoFactura.SINCRONIZADA;
      registro.identificadorFactura = resultado.identificadorFactura ?? null;
      await local.guardar('facturas', uuidLocal, registro);
      mensajes.exito('Factura guardada', `ID: ${registro.identificadorFactura ?? uuidLocal}`);
      reiniciarVista(contenedor);
      return;
    }
  }

  // Sin conexion (o fallo): queda pendiente de sincronizar.
  await local.guardar('facturas', uuidLocal, registro);
  mensajes.informar('Factura guardada localmente', 'Pendiente de sincronizar cuando haya conexión.');
  reiniciarVista(contenedor);
}

function reiniciarVista(contenedor) {
  cabecera = camposVacios();
  lineas = [];
  render(contenedor);
}

function generarUUID() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = Math.floor(Math.random() * 16);
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
      });
}

function escapeHtml(texto) {
  return String(texto ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}