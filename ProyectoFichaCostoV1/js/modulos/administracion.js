/* ============================================================
   administracion.js
   Vista Administración mínima operativa (TAREA-09). Solo ADMIN.

   No se construye administracion avanzada. Secciones:
   Clientes, Configuración financiera, Usuarios y Auditoría.

   Las escrituras se delegan a Apps Script (acciones
   'administracion.*'). La seguridad real se valida en backend.
   ============================================================ */

import { obtenerSesion } from '../servicios/autenticacion.js';
import { llamarApi } from '../servicios/api.js';
import * as espera from '../ui/espera.js';
import * as mensajes from '../ui/mensajes.js';

const SECCIONES = Object.freeze([
  { clave: 'clientes', etiqueta: 'Clientes' },
  { clave: 'configuracion', etiqueta: 'Configuración' },
  { clave: 'usuarios', etiqueta: 'Usuarios' },
  { clave: 'auditoria', etiqueta: 'Auditoría' },
]);

/** Renderiza la vista Administración. */
export function render(contenedor) {
  const sesion = obtenerSesion();
  if (!sesion || sesion.estado !== 'activa' || sesion.usuario?.rol !== 'ADMIN') {
    contenedor.innerHTML = '<p class="vista-vacia">Acceso restringido a ADMIN.</p>';
    return;
  }

  contenedor.innerHTML = `
    <section class="tarjeta">
      <h2 class="titulo-tarjeta">Administración</h2>
      <nav class="pestanas" aria-label="Secciones de administración">
        ${SECCIONES.map((s) => `<button type="button" class="pestana" data-seccion="${s.clave}">${s.etiqueta}</button>`).join('')}
      </nav>
      <div id="zona-admin"></div>
    </section>
  `;

  contenedor.querySelectorAll('button[data-seccion]').forEach((boton) => {
    boton.addEventListener('click', () => pintarSeccion(contenedor, boton.dataset.seccion));
  });

  pintarSeccion(contenedor, 'clientes');
}

async function pintarSeccion(contenedor, seccion) {
  const zona = contenedor.querySelector('#zona-admin');
  if (!zona) return;
  contenedor.querySelectorAll('button[data-seccion]').forEach((b) => b.classList.toggle('activa', b.dataset.seccion === seccion));

  zona.innerHTML = '<p class="vista-vacia">Cargando…</p>';

  if (seccion === 'clientes') zona.innerHTML = seccionClientesHtml();
  else if (seccion === 'configuracion') zona.innerHTML = seccionConfiguracionHtml();
  else if (seccion === 'usuarios') zona.innerHTML = seccionUsuariosHtml();
  else if (seccion === 'auditoria') await pintarAuditoria(zona);

  vincularAcciones(contenedor, seccion);
}

function seccionClientesHtml() {
  return `
    <h3>Clientes</h3>
    <div class="aviso aviso-informacion">Listar, crear y editar clientes se delega a Apps Script.</div>
    <button type="button" class="boton boton-secundario" data-accion="listar-clientes">LISTAR CLIENTES</button>
    <div class="campo"><label>Crear cliente</label><input class="entrada" data-campo="nombreCliente" placeholder="Nombre del cliente" /></div>
    <button type="button" class="boton boton-primario" data-accion="crear-cliente">CREAR CLIENTE</button>
    <div id="resultado-admin"></div>
  `;
}

function seccionConfiguracionHtml() {
  return `
    <h3>Configuración financiera</h3>
    <div class="aviso aviso-informacion">
      Por cliente y tipo: IMPORTACION_PROPIA_USD, IMPORTACION_EXTERNA_USD y PAGO_MN.
      TCO conserva su nombre y puede variar por cliente + tipo. No se editan fórmulas desde la app.
    </div>
    <button type="button" class="boton boton-secundario" data-accion="cargar-config">CARGAR CONFIGURACIÓN</button>
    <div id="resultado-admin"></div>
  `;
}

function seccionUsuarios() {
  return `
    <h3>Usuarios</h3>
    <div class="aviso aviso-informacion">
      Alta: formulario -> Apps Script -> identidad Firebase + AEME_CONTROL.
      La contraseña temporal no se muestra ni almacena en la app.
    </div>
    <button type="button" class="boton boton-secundario" data-accion="listar-usuarios">LISTAR USUARIOS</button>
    <div class="campo"><label>Correo administrativo</label><input class="entrada" data-campo="correo" placeholder="usuario@ejemplo.com" /></div>
    <div class="campo"><label>Rol</label><select class="entrada" data-campo="rol"><option>CLIENTE</option><option>ADMIN</option></select></div>
    <button type="button" class="boton boton-primario" data-accion="crear-usuario">CREAR USUARIO</button>
    <div id="resultado-admin"></div>
  `;
}
async function pintarAuditoria(zona) {
  const token = obtenerSesion().idToken;
  const resultado = await llamarApi('administracion.auditoria.listar', {}, token);
  if (!resultado.ok) {
    zona.innerHTML = `<div class="aviso aviso-alerta">${escapeHtml(resultado.mensaje || 'Sin acceso a la auditoría.')}</div>`;
    return;
  }
  const registros = Array.isArray(resultado.registros) ? resultado.registros : [];
  zona.innerHTML = `<h3>Auditoría</h3>${tablaAuditoria(registros)}`;
}

function tablaAuditoria(registros) {
  if (registros.length === 0) return '<p class="vista-vacia">Sin eventos.</p>';
  const filas = registros
    .map((r) => `<tr><td>${escapeHtml(r.fecha ?? '')}</td><td>${escapeHtml(r.usuario ?? '')}</td><td>${escapeHtml(r.accion ?? '')}</td><td>${escapeHtml(r.entidad ?? '')}</td><td>${escapeHtml(r.identificador ?? '')}</td></tr>`)
    .join('');
  return `
    <table class="tabla-datos">
      <thead><tr><th>Fecha</th><th>Usuario</th><th>Acción</th><th>Entidad</th><th>Identificador</th></tr></thead>
      <tbody>${filas}</tbody>
    </table>
  `;
}

function vincularAcciones(contenedor, seccion) {
  const zona = contenedor.querySelector('#zona-admin');
  if (!zona) return;

  const zonaResultado = () => zona.querySelector('#resultado-admin');

  const capturar = () => {
    const datos = {};
    for (const input of zona.querySelectorAll('[data-campo]')) {
      datos[input.dataset.campo] = input.value;
    }
    return datos;
  };

  const asignar = (accion, manejador) => {
    const boton = zona.querySelector(`button[data-accion="${accion}"]`);
    if (boton) boton.addEventListener('click', manejador);
  };

  asignar('listar-clientes', async () => {
    const r = await llamarApi('administracion.clientes.listar', {}, obtenerSesion().idToken);
    mostrarResultado(zonaResultado(), r);
  });

  asignar('crear-cliente', async () => {
    const r = await llamarApi('administracion.cliente.crear', capturar(), obtenerSesion().idToken);
    mostrarResultado(zonaResultado(), r);
  });

  asignar('cargar-config', async () => {
    const r = await llamarApi('administracion.configuracion.obtener', {}, obtenerSesion().idToken);
    mostrarResultado(zonaResultado(), r);
  });

  asignar('listar-usuarios', async () => {
    const r = await llamarApi('administracion.usuarios.listar', {}, obtenerSesion().idToken);
    mostrarResultado(zonaResultado(), r);
  });

  asignar('crear-usuario', async () => {
    espera.mostrar('Creando usuario…');
    const r = await llamarApi('administracion.usuario.crear', capturar(), obtenerSesion().idToken);
    espera.ocultar();
    mostrarResultado(zonaResultado(), r);
    if (r.ok) mensajes.exito('Usuario creado', 'Identificadores y permisos coordinados en AEME_CONTROL.');
  });

  void seccion;
}

function mostrarResultado(zona, resultado) {
  if (!zona) return;
  const detalle = resultado.ok ? JSON.stringify(resultado.datos ?? resultado, null, 2) : resultado.mensaje;
  zona.innerHTML = `<pre class="pre-resultados">${escapeHtml(detalle)}</pre>`;
}

function escapeHtml(texto) {
  return String(texto ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}