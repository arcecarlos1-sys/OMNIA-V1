/* ============================================================
   nueva-operacion.js
   Vista Nueva Operacion.

   TAREA-01: vista vacia. No se implementa logica de calculo.
   Las formulas financieras viven unicamente en Google Sheets.
   ============================================================ */

export function render(contenedor) {
  contenedor.innerHTML = `
    <section class="tarjeta">
      <h2 class="titulo-tarjeta">Nueva Operación</h2>
      <p class="vista-vacia">
        Esta vista almacenará los datos de una nueva operación.
        El cálculo financiero se definirá en una tarea posterior y se
        resolverá exclusivamente en Google Sheets.
      </p>
    </section>
  `;
}