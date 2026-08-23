/* ============================================================
   app.js — Punto de entrada (ES Module)

   TAREA-02..10: autenticacion, navegacion por rol, indicador de
   conectividad, PWA con actualizacion controlada, sincronizacion
   manual y logout con limpieza de datos locales sensibles.

   Todo el acceso de red pasa por js/servicios/api.js.
   Todo el acceso a IndexedDB pasa por js/servicios/base-datos-local.js.
   ============================================================ */

import * as navegacion from './ui/navegacion.js';
import * as espera from './ui/espera.js';
import * as mensajes from './ui/mensajes.js';
import * as autenticacion from './servicios/autenticacion.js';
import * as conectividad from './servicios/conectividad.js';
import * as sincronizacion from './servicios/sincronizacion.js';
import * as baseDatosLocal from './servicios/base-datos-local.js';
import * as nuevaOperacion from './modulos/nueva-operacion.js';
import * as resultados from './modulos/resultados.js';
import * as facturas from './modulos/facturas.js';
import * as catalogos from './modulos/catalogos.js';
import * as administracion from './modulos/administracion.js';

// Abre la base local sin bloquear el render.
baseDatosLocal.abrirBase().catch(() => {});

/* --- Vista Login ---------------------------------------------- */

function renderLogin(contenedor) {
  contenedor.innerHTML = `
    <section class="tarjeta">
      <h2 class="titulo-tarjeta">Iniciar sesión</h2>
      <form id="form-login" class="formulario" novalidate>
        <div class="campo">
          <label for="login-usuario">Correo</label>
          <input id="login-usuario" class="entrada" type="email" autocomplete="username" placeholder="usuario@ejemplo.com" />
        </div>
        <div class="campo">
          <label for="login-clave">Contraseña</label>
          <input id="login-clave" class="entrada" type="password" autocomplete="current-password" placeholder="••••••••" />
        </div>
        <div class="acciones-formulario">
          <button class="boton boton-primario" type="button" data-accion="login">ENTRAR</button>
        </div>
      </form>
    </section>
  `;

  const form = contenedor.querySelector('#form-login');
  const boton = form?.querySelector('button[data-accion="login"]');
  boton?.addEventListener('click', async () => {
    const correo = String(document.getElementById('login-usuario')?.value ?? '').trim();
    const clave = String(document.getElementById('login-clave')?.value ?? '');

    boton.disabled = true;
    espera.mostrar('Iniciando sesión…');
    const resultado = await autenticacion.iniciarSesion(correo, clave);
    espera.ocultar();

    if (!resultado.ok) {
      mensajes.error('No se pudo iniciar sesión', resultado.mensaje || 'Verifica tus datos.');
      boton.disabled = false;
      return;
    }
    boton.disabled = false;
  });
}

/* --- Cabecera / sesión ----------------------------------------- */

function manejarSesion(sesion) {
  const estadoEl = document.querySelector('#cabecera-estado');
  if (!estadoEl) return;

  if (sesion.estado === 'activa') {
    const nombre = sesion.usuario?.nombre || sesion.usuario?.correo || 'Usuario';
    const rol = sesion.usuario?.rol ?? '';
    estadoEl.innerHTML = `
      <span class="chip-usuario">${escapeHtml(nombre)} · ${escapeHtml(rol)}</span>
      <button type="button" class="boton boton-secundario boton-mini" data-accion="salir">SALIR</button>
    `;
    estadoEl.querySelector('button[data-accion="salir"]')?.addEventListener('click', async () => {
      await autenticacion.cerrarSesion();
    });
    navegacion.mostrarVista('nueva-operacion');
  } else {
    estadoEl.innerHTML = '';
    navegacion.mostrarVista('login');
  }
}

/* --- Conectividad y sincronización ----------------------------- */

function pintarConectividad(estado) {
  const cont = document.querySelector('#indicador-conectividad');
  if (cont) {
    cont.textContent = estado.enLinea ? 'En línea' : 'Sin conexión';
    cont.classList.toggle('en-linea', estado.enLinea);
    cont.classList.toggle('sin-linea', !estado.enLinea);
  }
  const boton = document.querySelector('#boton-sincronizar');
  if (boton) boton.disabled = !estado.enLinea;
}

async function manejarSincronizar() {
  espera.mostrar('Sincronizando…');
  const resultado = await sincronizacion.sincronizar();
  espera.ocultar();
  if (resultado.ok) mensajes.exito('Sincronización', resultado.mensaje);
  else mensajes.error('Sincronización', resultado.mensaje);
}

/* --- PWA / actualización controlada ---------------------------- */

function registrarServiceWorker() {
  const esquema = window.location.protocol;
  if (esquema !== 'http:' && esquema !== 'https:') return;
  if (!('serviceWorker' in navigator)) return;

  navigator.serviceWorker.register('service-worker.js').then((registro) => {
    escucharControlador();
    registro.addEventListener('updatefound', () => {
      const nuevo = registro.installing;
      let avisado = false;
      nuevo?.addEventListener('statechange', () => {
        if (nuevo.state === 'installed' && navigator.serviceWorker.controller && !avisado) {
          avisado = true;
          mostrarAvisoActualizacion(registro);
        }
      });
    });
  }).catch(() => {
    // El service worker es opcional; la app funciona igual.
  });
}

function mostrarAvisoActualizacion(registro) {
  const barra = document.querySelector('#barra-actualizacion');
  if (!barra) return;
  barra.hidden = false;
  barra.querySelector('button[data-accion="actualizar"]')?.addEventListener('click', async () => {
    if (registro.waiting) {
      registro.waiting.postMessage({ tipo: 'SKIP_WAITING' });
    }
  });
}

function escucharControlador() {
  navigator.serviceWorker?.addEventListener('controllerchange', () => {
    window.location.reload();
  });
}

/* --- Arranque --------------------------------------------------- */

function registrarVistas() {
  navegacion.registrarVista('login', 'Login', renderLogin);
  navegacion.registrarVista('nueva-operacion', 'Nueva Operación', nuevaOperacion.render, { permiso: 'nuevaOperacion' });
  navegacion.registrarVista('resultados', 'Resultados', resultados.render, { permiso: 'resultados' });
  navegacion.registrarVista('facturas', 'Facturas', facturas.render, { soloAdmin: true });
  navegacion.registrarVista('catalogos', 'Catálogos', catalogos.render, { soloAdmin: true });
  navegacion.registrarVista('administracion', 'Administración', administracion.render, { soloAdmin: true });
}

function iniciar() {
  navegacion.iniciar({
    contenido: '#contenido-app',
    barra: '#barra-navegacion',
  });

  registrarVistas();
  registrarServiceWorker();

  const sesion = autenticacion.obtenerSesion();
  navegacion.mostrarVista(sesion.estado === 'activa' ? 'nueva-operacion' : 'login');
}

autenticacion.observarSesion(manejarSesion);
conectividad.observarConectividad(pintarConectividad);

const botonSync = document.querySelector('#boton-sincronizar');
botonSync?.addEventListener('click', manejarSincronizar);

iniciar();

function escapeHtml(texto) {
  return String(texto ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}