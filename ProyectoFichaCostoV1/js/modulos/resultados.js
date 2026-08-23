/* ============================================================
   resultados.js
   Vista Resultados.

   TAREA-01: vista vacia. Sin recalculo ni formulaciones.
   ============================================================ */

export function render(contenedor) {
  contenedor.innerHTML = `
    <section class="tarjeta">
      <h2 class="titulo-tarjeta">Resultados</h2>
      <p class="vista-vacia">
        Aquí se mostrarán los resultados de una operación ya calculada.
        Vista vacía en la estructura inicial.
      </p>
    </section>
  `;
}