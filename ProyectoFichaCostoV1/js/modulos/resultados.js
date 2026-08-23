/* ============================================================
   resultados.js
   Vista Resultados y ciclo de revision (TAREA-05/06).

   operacion.calcular -> Resultados -> MODIFICAR/RECALCULAR
   o continuar a ACEPTAR/GUARDAR.

   Los calculos intermedios no se guardan en V1; un nuevo calculo
   sustituye al activo.
   ============================================================ */

import * as operaciones from '../servicios/operaciones.js';
import * as espera from '../ui/espera.js';
import * as mensajes from '../ui/mensajes.js';
import * as nuevaOperacion from './nueva-operacion.js';
import { mostrarVista } from '../ui/navegacion.js';

/** Renderiza la vista Resultados con el estado actual de nueva-operacion. */
export function render(contenedor) {
  const estado = nuevaOperacion.estado;
  if (!estado.identificadorCalculo || !estado.resultados) {
    contenedor.innerHTML = `
      <section class="tarjeta">
        <h2 class="titulo-tarjeta">Resultados</h2>
        <p class="vista-vacia">
          Aún no hay un cálculo activo. Realiza un cálculo desde Nueva Operación.
        </p>
      </section>
    `;
    return;
  }

  contenedor.innerHTML = `
    <section class="tarjeta">
      <h2 class="titulo-tarjeta">Resultados</h2>
      <div class="aviso aviso-informacion">
        Cálculo provisional: <strong id="calc-id">${escapeHtml(estado.identificadorCalculo)}</strong>.
      </div>
      <h3>Datos utilizados</h3>
      <pre id="calc-datos" class="pre-resultados">${escapeHtml(JSON.stringify(estado.datosEntrada ?? estado, null, 2))}</pre>
      <h3>Resultados</h3>
      <pre id="calc-resultados" class="pre-resultados">${escapeHtml(JSON.stringify(estado.resultados, null, 2))}</pre>
      <div class="acciones-formulario">
        <button type="button" class="boton boton-secundario" data-accion="modificar">MODIFICAR</button>
        <button type="button" class="boton boton-secundario" data-accion="recalcular">RECALCULAR</button>
        <button type="button" class="boton boton-primario" data-accion="aceptar">ACEPTAR</button>
      </div>
    </section>
  `;

  vincularAcciones(contenedor);
}
/* --- Acciones del ciclo --------------------------------------- */

/** Transiciona a Resultados tras un calculo. */
export function mostrarResultados(estadoOperacion) {
  void estadoOperacion;
  mostrarVista('resultados');
}

function vincularAcciones(contenedor) {
  const asignar = (accion, manejador) => {
    const boton = contenedor.querySelector(`button[data-accion="${accion}"]`);
    if (boton) boton.addEventListener('click', manejador);
  };

  asignar('modificar', () => manejarModificar());
  asignar('recalcular', async () => manejarRecalcular());
  asignar('aceptar', async () => manejarAceptar());
}

async function manejarRecalcular() {
  const estado = nuevaOperacion.estado;
  if (!estado.identificadorCalculo) return;

  espera.mostrar('Recalculando…');
  const resultado = await operaciones.calcular(estado);
  espera.ocultar();

  if (!resultado.ok) {
    mensajes.error('No se pudo recalcular', resultado.mensaje || 'Intenta de nuevo.');
    return;
  }

  estado.identificadorCalculo = resultado.identificadorCalculo ?? estado.identificadorCalculo;
  estado.resultados = resultado.resultados ?? estado.resultados;
  mostrarVista('resultados');
}

function manejarModificar() {
  mostrarVista('nueva-operacion');
}

async function manejarAceptar() {
  const estado = nuevaOperacion.estado;
  if (!estado.identificadorCalculo) {
    mensajes.error('Sin cálculo', 'No hay un cálculo que aceptar.');
    return;
  }

  espera.mostrar('Guardando operación…');

  const entradaGuardado = {
    identificadorCalculo: estado.identificadorCalculo,
    cliente: estado.cliente,
    tipo: estado.tipo,
    fuente: estado.fuente,
    datosEntrada: estado.datosEntrada ?? estado,
    resultados: estado.resultados,
    producto: estado.producto ?? null,
    proveedor: estado.proveedor ?? null,
  };

  const resultado = await operaciones.guardar(entradaGuardado);
  espera.ocultar();

  if (!resultado.ok) {
    mensajes.error('No se pudo guardar', resultado.mensaje || 'La operación no se guardó.');
    return;
  }

  mensajes.exito('Operación guardada', `ID: ${resultado.identificadorOperacion ?? '---'}`);
  nuevaOperacion.reiniciar();
  mostrarVista('nueva-operacion');
}

function escapeHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}