/* ============================================================
   app.js — Punto de entrada (ES Module)

   Crea la navegacion basica entre vistas vacias y registra
   el Service Worker para el futuro soporte PWA.

   TAREA-01: estructura inicial. Sin Firebase, sin Apps Script,
   sin IndexedDB, sin calculos ni procesamiento PDF.
   ============================================================ */

import { ENTORNO_ACTIVO, obtenerConfiguracion } from './config/configuracion.js';
import * as navegacion from './ui/navegacion.js';
import * as nuevaOperacion from './modulos/nueva-operacion.js';
import * as resultados from './modulos/resultados.js';
import * as facturas from './modulos/facturas.js';
import * as catalogos from './modulos/catalogos.js';
import * as administracion from './modulos/administracion.js';

const CONFIGURACION = obtenerConfiguracion(ENTORNO_ACTIVO);

/* --- Vista Login (previa a la autenticacion real) ------------ */

function renderLogin(contenedor) {
  contenedor.innerHTML = `
    <section class="tarjeta">
      <h2 class="titulo-tarjeta">Iniciar sesión</h2>
      <div class="aviso aviso-informacion">
        La autenticación con Firebase se integrará en una tarea posterior.
      </div>
      <form class="formulario" novalidate>
        <div class="campo">
          <label for="login-usuario">Correo</label>
          <input
            id="login-usuario"
            class="entrada"
            type="email"
            autocomplete="username"
            placeholder="usuario@ejemplo.com"
          />
        </div>
        <div class="campo">
          <label for="login-clave">Contraseña</label>
          <input
            id="login-clave"
            class="entrada"
            type="password"
            autocomplete="current-password"
            placeholder="••••••••"
          />
        </div>
        <div class="acciones-formulario">
          <button
            class="boton boton-primario"
            type="button"
            data-accion="login"
            disabled
          >
            Entrar
          </button>
        </div>
      </form>
    </section>
  `;
}

/* --- Registro y arranque de la aplicacion -------------------- */

function registrarVistas() {
  navegacion.registrarVista('login', 'Login', renderLogin);
  navegacion.registrarVista('nueva-operacion', 'Nueva Operación', nuevaOperacion.render);
  navegacion.registrarVista('resultados', 'Resultados', resultados.render);
  navegacion.registrarVista('facturas', 'Facturas', facturas.render);
  navegacion.registrarVista('catalogos', 'Catálogos', catalogos.render);
  navegacion.registrarVista('administracion', 'Administración', administracion.render);
}

function registrarServiceWorker() {
  const esquema = window.location.protocol;
  // Evita registrar el SW en vistas como file://
  if (esquema !== 'http:' && esquema !== 'https:') return;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('service-worker.js').catch(() => {
        // La ausencia del registro no impide el uso de la app.
      });
    });
  }
}

function iniciar() {
  navegacion.iniciar({
    contenido: '#contenido-app',
    barra: '#barra-navegacion',
  });

  registrarServiceWorker();
  registrarVistas();
  navegacion.mostrarVista('login');
}

iniciar();