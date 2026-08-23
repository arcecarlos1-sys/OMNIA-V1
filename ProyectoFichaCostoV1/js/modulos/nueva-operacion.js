/* ============================================================
   nueva-operacion.js
   Vista Nueva Operación (TAREA-03/04/05/06).
   ============================================================ */

import * as catalogo from '../servicios/catalogo.js';
import * as operaciones from '../servicios/operaciones.js';
import { obtenerSesion } from '../servicios/autenticacion.js';
import * as espera from '../ui/espera.js';
import * as mensajes from '../ui/mensajes.js';
import { textoNoVacio, esNumeroFinito } from '../utilidades/validacion.js';
import { llamarApi } from '../servicios/api.js';
import { mostrarResultados } from './resultados.js';

export const TIPOS = Object.freeze({
  IMPORTACION_PROPIA_USD: 'IMPORTACION_PROPIA_USD',
  IMPORTACION_EXTERNA_USD: 'IMPORTACION_EXTERNA_USD',
  PAGO_MN: 'PAGO_MN',
});

export const FUENTE = Object.freeze({
  REGISTRADA: 'REGISTRADA',
  MANUAL: 'MANUAL',
});

export let estado = estadoVacio();
let borradorCargado = false;

function estadoVacio() {
  return {
    cliente: null,
    tipo: null,
    fuente: null,
    producto: '',
    proveedor: '',
    origen: '',
    lineaFactura: '',
    precioCompraPorUnidadUSD: '',
    paqPorCaja: '',
    cajas: '',
    identificadorCalculo: null,
    resultados: null,
  };
}

/** Renderiza la vista Nueva Operación. */
export async function render(contenedor) {
  const sesion = obtenerSesion();
  if (!sesion || sesion.estado !== 'activa') {
    contenedor.innerHTML = '<p class="vista-vacia">Inicia sesión para crear una operación.</p>';
    return;
  }

  if (!borradorCargado) {
    const resultado = await operaciones.recuperarBorrador();
    if (resultado.ok && resultado.borrador) {
      estado = { ...estadoVacio(), ...(resultado.borrador.datos ?? {}) };
    }
    borradorCargado = true;
  }

  if (estado.cliente === null && sesion.cliente) {
    estado.cliente = sesion.cliente.identificadorCliente;
  }

  const catalogoObtenido = await catalogo.obtener();
  void catalogoObtenido;

  contenedor.innerHTML = `
    <section class="tarjeta">
      <h2 class="titulo-tarjeta">Nueva Operación</h2>
      <form id="form-nueva-operacion" class="formulario" novalidate>
        ${campoCliente(sesion)}
        ${campoSelect('operacion-tipo', 'Tipo de operación', TIPOS, estado.tipo, 'tipo')}
        ${campoSelect('operacion-fuente', 'Fuente', { REGISTRADA: 'Registrada (desde factura)', MANUAL: 'Manual' }, estado.fuente, 'fuente')}
        <div id="zona-datos"></div>
        <div id="zona-aux"></div>
        <div class="acciones-formulario">
          <button type="button" class="boton boton-primario" data-accion="calcular">CALCULAR</button>
        </div>
      </form>
    </section>
  `;

/* --- Campos --------------------------------------------------- */

function campoCliente(sesion) {
  const esAdmin = sesion.usuario?.rol === 'ADMIN';
  if (esAdmin) {
    return `
      <div class="campo">
        <label for="operacion-cliente">Cliente</label>
        <select id="operacion-cliente" class="entrada" data-campo="cliente">
          <option value="">Seleccionar cliente</option>
        </select>
      </div>
    `;
  }
  return `
    <div class="campo">
      <label for="operacion-cliente">Cliente</label>
      <input id="operacion-cliente" class="entrada" value="${escapeHtml(estado.cliente ?? '')}" readonly />
    </div>
  `;
}

function campoSelect(id, etiqueta, opciones, actual, nombreCampo) {
  const items = Object.entries(opciones)
    .map(([clave, nombre]) => {
      const sel = actual === clave ? ' selected' : '';
      return `<option value="${clave}"${sel}>${escapeHtml(nombre)}</option>`;
    })
    .join('');
  return `
    <div class="campo">
      <label for="${id}">${etiqueta}</label>
      <select id="${id}" class="entrada" data-campo="${nombreCampo}">${items}</select>
    </div>
  `;
}

function campoTexto(id, etiqueta, valor, nombreCampo) {
  return `
    <div class="campo">
      <label for="${id}">${etiqueta}</label>
      <input id="${id}" class="entrada" value="${escapeHtml(valor ?? '')}" data-campo="${nombreCampo}" />
    </div>
  `;
}

/* --- Zonas dinámicas ------------------------------------------- */

function pintarZonas(contenedor) {
  const zona = contenedor.querySelector('#zona-datos');
  const zonaAux = contenedor.querySelector('#zona-aux');
  if (!zona) return;
  zona.innerHTML = '';
  zonaAux.innerHTML = '';

  if (estado.fuente === FUENTE.REGISTRADA) {
    zona.innerHTML =
      '<div class="aviso aviso-informacion">Operación con líneas de factura registradas. Debe sincronizarse antes de CALCULAR.</div>' +
      campoTexto('op-linea', 'Línea de factura', estado.lineaFactura, 'lineaFactura');
  } else {
    zona.innerHTML =
      campoTexto('op-producto', 'Producto', estado.producto, 'producto') +
      campoTexto('op-proveedor', 'Proveedor', estado.proveedor, 'proveedor') +
      campoTexto('op-origen', 'Origen (país)', estado.origen, 'origen');
  }

  if (estado.tipo === TIPOS.IMPORTACION_PROPIA_USD) {
    zona.innerHTML += campoTexto('op-precio', 'PRECIO COMPRA POR UNIDAD USD', estado.precioCompraPorUnidadUSD, 'precioCompraPorUnidadUSD');
  }

  if (estado.tipo === TIPOS.PAGO_MN) {
    zonaAux.innerHTML = `
      <details class="seccion-auxiliar">
        <summary>Sección auxiliar: empaque</summary>
        ${campoTexto('op-paq', 'PAQ X CAJA', estado.paqPorCaja, 'paqPorCaja')}
        ${campoTexto('op-cajas', 'CAJAS', estado.cajas, 'cajas')}
      </details>
    `;
  }
}
  pintarZonas(contenedor);
  vincularEventos(contenedor);

  // ADMIN: poblar el selector de clientes desde el backend.
  if (sesion.usuario?.rol === 'ADMIN') {
    void cargarClientes(sesion, contenedor.querySelector('#operacion-cliente'));
  }
}
/* --- Eventos -------------------------------------------------- */

function vincularEventos(contenedor) {
  const form = contenedor.querySelector('#form-nueva-operacion');
  if (!form) return;

  for (const select of form.querySelectorAll('select[data-campo]')) {
    select.addEventListener('change', () => {
      estado[select.dataset.campo] = select.value;
      pintarZonas(contenedor);
      guardarBorradorSilencioso();
    });
  }

  for (const input of form.querySelectorAll('input[data-campo]')) {
    input.addEventListener('input', () => {
      estado[input.dataset.campo] = input.value;
      guardarBorradorSilencioso();
    });
  }

  const boton = form.querySelector('button[data-accion="calcular"]');
  if (boton) {
    boton.addEventListener('click', async () => {
      boton.disabled = true;
      await manejarCalcular();
      boton.disabled = false;
    });
  }
}

async function guardarBorradorSilencioso() {
  try {
    await operaciones.guardarBorrador(estado);
  } catch {
    // El autoguardado no interrumpe la sesion.
  }
}

function validar() {
  const faltan = [];
  if (!estado.cliente) faltan.push('Cliente');
  if (!estado.tipo) faltan.push('Tipo');
  if (!estado.fuente) faltan.push('Fuente');

  if (estado.fuente === FUENTE.MANUAL) {
    if (!textoNoVacio(estado.producto)) faltan.push('Producto');
    if (!textoNoVacio(estado.proveedor)) faltan.push('Proveedor');
  }

  if (estado.tipo === TIPOS.IMPORTACION_PROPIA_USD) {
    const numero = Number(estado.precioCompraPorUnidadUSD);
    if (!esNumeroFinito(numero) || numero <= 0) faltan.push('Precio compra por unidad USD > 0');
  }

  return faltan;
}

async function manejarCalcular() {
  const faltantes = validar();
  if (faltantes.length > 0) {
    mensajes.error('Revisa el formulario', faltantes.join(', '));
    return;
  }

  espera.mostrar('Calculando…');
  const resultado = await operaciones.calcular(estado);
  espera.ocultar();

  if (!resultado.ok) {
    // El formulario se conserva con sus valores (no se borra `estado`).
    mensajes.error('No se pudo calcular', resultado.mensaje || 'La operación no se calculó.');
    return;
  }

  estado.identificadorCalculo = resultado.identificadorCalculo ?? null;
  estado.resultados = resultado.resultados ?? null;
  mostrarResultados(estado);
}

/**
 * Pobla el selector de clientes para ADMIN consultando
 * 'administracion.clientes.listar'. Si el backend falla o no esta
 * configurado, el selector simplemente queda vacio (sin inventar
 * clientes). Contrato esperado:
 * { ok, registros: [{ identificadorCliente, nombre }] }
 */
async function cargarClientes(sesion, select) {
  if (!select) return;

  const resultado = await llamarApi('administracion.clientes.listar', {}, sesion.idToken);
  if (!resultado.ok || !Array.isArray(resultado.registros)) return;

  for (const cliente of resultado.registros) {
    const opcion = document.createElement('option');
    opcion.value = String(cliente.identificadorCliente ?? '');
    opcion.textContent = String(cliente.nombre ?? cliente.identificadorCliente ?? '');
    if (opcion.value) select.appendChild(opcion);
  }

  if (estado.cliente !== null && estado.cliente !== '') {
    select.value = String(estado.cliente);
  }
}

function escapeHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}