# Contratos de API — Ficha de Costo AEME / OMNIA V1

## Propósito

Registro de los contratos de comunicación entre el frontend y Google Apps Script. Refleja el código implementado en `js/servicios/api.js`.

## Principio

Toda la comunicación remota pasa por `js/servicios/api.js`:

- `llamarApi(accion, datos, token)` — acciones de Google Apps Script.
- `peticionJson(url, cuerpo)` — servicios externos de identidad (Firebase REST). Ningún otro módulo usa `fetch`.

## Formato de petición (Apps Script)

```text
POST {backend.urlAppsScript}
Content-Type: application/json
Authorization: Bearer {idToken}        ← cuando hay sesión

{ "accion": "<nombre>", "datos": { ... } }
```

## Formato de respuesta normalizada

```json
{ "ok": true, "...": "campos propios de la acción" }
{ "ok": false, "codigo": "TEXTO", "mensaje": "Descripción legible" }
```

Códigos generados en el frontend antes de llegar al backend:
`BACKEND_NO_CONFIGURADO`, `HTTP` (incluye `estatusHttp`), `SIN_CONEXION`, `RESPUESTA_INVALIDA`, y los de negocio local: `SIN_SESION`, `SIN_TOKEN`, `NO_AUTORIZADO`, `FACTURA_PENDIENTE`, `YA_SINCRONIZANDO`.

## Acciones definidas

| Acción | Datos enviados | Respuesta esperada |
| --- | --- | --- |
| `autenticacion.contexto` | `{}` | `{ ok, usuario:{activo, rol, nombre, correo}, cliente, permisos }` |
| `catalogo.obtener` | `{}` | `{ ok, productos[], proveedores[], categorias[], lineasFacturaDisponibles[] }` |
| `operacion.calcular` | estado de la operación | `{ ok, identificadorCalculo, resultados }` — cálculo PROVISIONAL, no guarda |
| `operacion.guardar` | `{ identificadorCalculo, cliente, tipo, fuente, datosEntrada, resultados, producto?, proveedor? }` | `{ ok, identificadorOperacion }` — crea la operación oficial |
| `factura.guardar` | `{ uuidLocal, cabecera, lineas }` | `{ ok, identificadorFactura }` |
| `factura.sincronizar` | `{ uuidLocal, datos }` | `{ ok, identificadorFactura }` |
| `administracion.clientes.listar` | `{}` | `{ ok, registros[] }` |
| `administracion.cliente.crear` | `{ nombreCliente }` | `{ ok, ... }` |
| `administracion.configuracion.obtener` | `{}` | `{ ok, ... }` — configuración financiera por cliente+tipo (TCO) |
| `administracion.usuarios.listar` | `{}` | `{ ok, registros[] }` |
| `administracion.usuario.crear` | campos del formulario | `{ ok, ... }` — coordinado con AEME_CONTROL |
| `administracion.auditoria.listar` | `{}` | `{ ok, registros:[{fecha,usuario,accion,entidad,identificador}] }` |

Reglas cerradas reflejadas: `CALCULAR != GUARDAR`; las fórmulas viven solo en Google Sheets y el backend nunca las devuelve.

## Seguridad

- El ID Token de Firebase viaja en cada petición con sesión.
- La seguridad real se valida SIEMPRE en Apps Script contra `AEME_CONTROL` (rol, cliente, permisos, estado).
- No confiar en el frontend; no devolver IDs de hojas privadas de clientes.