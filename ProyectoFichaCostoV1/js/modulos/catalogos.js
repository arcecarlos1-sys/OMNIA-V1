/* ============================================================
   catalogos.js
   Vista Catálogos (TAREA-03/09). Solo ADMIN.

   Muestra productos y proveedores del catalogo y permite
   actualizar manualmente la copia local. No hay entidad OFERTA.
   ============================================================ */

import * as catalogo from '../servicios/catalogo.js';
import * as local from '../servicios/base-datos-local.js';
import { obtenerSesion } from '../servicios/autenticacion.js';
import * as mensajes from '../ui/mensajes.js';

/** Renderiza la vista Catálogos. */
export async function render(contenedor) {
  const sesion = obtenerSesion();
  if (!sesion || sesion.estado !== 'activa' || sesion.usuario?.rol !== 'ADMIN') {
    contenedor.innerHTML = '<p class="vista-vacia">Acceso restringido a ADMIN.</p>';
    return;
  }

  const dato = await catalogo.obtener();
  const productos = dato.ok ? dato.productos : [];
  const proveedores = dato.ok ? dato.proveedores : [];

  contenedor.innerHTML = `
    <section class="tarjeta">
      <h2 class="titulo-tarjeta">Catálogos</h2>
      <div class="acciones-formulario">
        <button type="button" class="boton boton-secundario" data-accion="actualizar">ACTUALIZAR CATÁLOGO</button>
      </div>
      <h3>Productos</h3>
      ${tablaProductos(productos)}
      <h3>Proveedores</h3>
      ${tablaProveedores(proveedores)}
      ${dato.ok ? '' : `<div class="aviso aviso-alerta">${escapeHtml(dato.mensaje || 'No se pudo obtener el catálogo.')}</div>`}
    </section>
  `;

  contenedor.querySelector('button[data-accion="actualizar"]')?.addEventListener('click', async () => {
    mensajes.informar('Actualizando catálogo…', 'Se reemplaza la copia local cuando el backend responde.');
    render(contenedor);
  });
}

function tablaProductos(productos) {
  if (!productos || productos.length === 0) return '<p class="vista-vacia">Sin productos.</p>';
  const filas = productos
    .map((p) => `<tr><td>${escapeHtml(p.nombre ?? p.identificadorProducto ?? '')}</td><td>${escapeHtml(p.unidad ?? '')}</td></tr>`)
    .join('');
  return `<table class="tabla-datos"><thead><tr><th>Producto</th><th>Unidad</th></tr></thead><tbody>${filas}</tbody></table>`;
}

function tablaProveedores(proveedores) {
  if (!proveedores || proveedores.length === 0) return '<p class="vista-vacia">Sin proveedores.</p>';
  const filas = proveedores
    .map((p) => `<tr><td>${escapeHtml(p.nombre ?? p.identificadorProveedor ?? '')}</td><td>${escapeHtml(p.pais ?? '')}</td></tr>`)
    .join('');
  return `<table class="tabla-datos"><thead><tr><th>Proveedor</th><th>País</th></tr></thead><tbody>${filas}</tbody></table>`;
}

function escapeHtml(texto) {
  return String(texto ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

void local;