/* ============================================================
   facturas.js
   Vista Facturas.

   TAREA-01: Vista vacia. No hay proceso de PDF todavia (pdfjs).
   ============================================================ */

export function render(contenedor) {
  contenedor.innerHTML = `
    <section class="tarjeta">
      <h2 class="titulo-tarjeta">Facturas</h2>
      <p class="vista-vacia">
        Esta vista gestionará la carga y revisión de facturas.
        El procesamiento de PDF se abordará en una tarea posterior.
      </p>
    </section>
  `;
}