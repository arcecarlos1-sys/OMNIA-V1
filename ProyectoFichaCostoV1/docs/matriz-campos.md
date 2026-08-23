# Matriz de campos — Ficha de Costo AEME / OMNIA V1

## Propósito

Registro de los campos usados por la aplicación, su origen y las reglas cerradas aprobadas.

## Estado

La matriz exacta de Google Sheets se completará a partir de la documentación aprobada por el equipo (la tarea actual no inventa campos).

## Convenciones

- **Columna A = CATEGORÍA** (regla cerrada).
- Los identificadores de negocio **nunca** son números de fila de Sheets.
- No se inventan campos ni reglas de negocio.

## Reglas cerradas aprobadas

- ROLES: `ADMIN` y `CLIENTE`.
- TIPOS DE OPERACIÓN (V1): `IMPORTACION_PROPIA_USD`, `IMPORTACION_EXTERNA_USD`, `PAGO_MN`. (No existe una cuarta operación "consolidación".)
- FUENTE: `REGISTRADA` (desde factura) y `MANUAL`.
- MANUAL **no** crea automáticamente productos/proveedores maestros.
- **Importación Propia** usa el campo `PRECIO COMPRA POR UNIDAD USD`.
- **TCO** conserva su nombre como `TCO`; no se reinterprets ni se renombra.
- `TCO` puede variar por cliente + tipo de operación.
- **Pago MN** usa `PAQ X CAJA` y `CAJAS` como sección auxiliar desplegable opcional.
- No se crea entidad `OFERTA` en V1.

## Catálogo

Acción `catalogo.obtener`:

```json
{ "productos": [], "proveedores": [], "categorias": [], "lineasFacturaDisponibles": [] }
```

## Facturas (campos detectados / revisables)

- Cabecera: proveedor, número, fecha, moneda, incoterm, flete, total, país.
- Líneas: producto, cantidad, unidad, precio, precio documentado relevante, origen.
- No se inventan valores ausentes.

## Pendiente

Completar la matriz de columnas exacta de Google Sheets con el equipo antes de la integración de cálculo.