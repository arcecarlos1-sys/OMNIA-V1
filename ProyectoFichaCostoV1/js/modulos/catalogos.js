/* ============================================================
   catalogos.js
   Vista Catalogos.

   TAREA-01: Vista vacia. Sin productos ni proveedores todavia.
   ============================================================ */

export function render(contenedor) {
  contenedor.innerHTML = `
    <section class="tarjeta">
      <h2 class="titulo-tarjeta">Catálogos</h2>
      <p class="vista-vacia">
        Este espacio alojará catálogos (por ejemplo, productos y
        proveedores) según se defina en tareas posteriores.
      </p>
    </section>
  `;
}