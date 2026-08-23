# Arquitectura — Ficha de Costo AEME / OMNIA V1

## Propósito

Aplicación web sencilla, modular y mantenible para crear y gestionar fichas de costo de AEME / OMNIA.

## Stack aprobado

- **Frontend:** HTML, CSS, JavaScript nativo con ES Modules. Sin frameworks frontend.
- **Hosting:** Vercel (frontend estático). Sin Node/Express como backend propio, sin Vercel Functions en V1.
- **Autenticación:** Firebase Authentication (identidad). `AEME_CONTROL` define autorización, rol, cliente y permisos.
- **Backend / API:** Google Apps Script. Toda la comunicación remota pasa por `js/servicios/api.js`.
- **Datos y cálculos:** Google Sheets. Las fórmulas financieras existen **únicamente** en Google Sheets; está prohibido duplicarlas en JavaScript o inventarlas.
- **Offline:** PWA + Service Worker + IndexedDB con sincronización manual iniciada por el usuario.

## Frontend

Estructura por capas:

- `js/app.js` — punto de entrada (ES Module): arranque, sesión, PWA, conectividad, navegación.
- `js/config/` — configuración por entorno PRUEBAS / PRODUCCIÓN.
- `js/servicios/` — acceso único a red (`api.js`), IndexedDB (`base-datos-local.js`), autenticación, catálogo, conectividad, sincronización, Firebase.
- `js/modulos/` — vistas: nueva-operación, resultados, facturas, catálogos, administración.
- `js/ui/` — navegación, espera >200 ms, mensajes.
- `js/utilidades/` — validación y formato.

## Hosting (Vercel)

- Frontend estático. Sin servidor propio.
- Entornos separados `PRUEBAS` y `PRODUCCIÓN` (ramas `desarrollo` → PRUEBAS, `main` → PRODUCCIÓN).

## Autenticación

- Firebase = identidad (UID, idToken renovable, no permanente).
- Sesión persistente LOCAL.
- `AEME_CONTROL` (en Apps Script) = rol, cliente, permisos y estado.
- Usuario Firebase válido pero no autorizado: acceso bloqueado y evento de auditoría.
- Logout: cierra Firebase y limpia datos locales sensibles; conserva la caché estática PWA.

## Backend / API (Google Apps Script)

- Punto único de entrada en el frontend: `js/servicios/api.js` (`llamarApi(accion, datos, token)`).
- El backend valida token, UID, AEME_CONTROL, usuario, cliente y permisos.
- No devuelve fórmulas ni IDs de hojas privadas de clientes.
- La seguridad real se valida SIEMPRE en Apps Script.

## Datos y cálculos (Google Sheets)

- `operacion.calcular` solicita el cálculo **provisional** a Sheets.
- `operacion.guardar` crea la operación **oficial** solo tras aceptar.
- `CALCULAR != GUARDAR`.
- Los cálculos intermedios no se guardan ni versionan en V1.

## Offline (PWA / IndexedDB / sincronización manual)

- Base IndexedDB: `aeme_ficha_costo_v1` con stores `contextoUsuario`, `productos`, `proveedores`, `facturas`, `lineasFacturas`, `operaciones`, `borradoresOperacion`, `metadatos`.
- Facturas locales en estados `BORRADOR_LOCAL`, `PENDIENTE_SINCRONIZAR`, `SINCRONIZADA`, `ERROR_SINCRONIZACION`.
- Sin colas complejas, sin múltiples sincronizadores, sin background sync.
- `CALCULAR` requiere conexión con Google Sheets (prohibido simularlo offline).

## Estructura de carpetas

Ver `README.md`.

## Flujo principal

```text
LOGIN
↓
NUEVA OPERACIÓN
↓
DATOS REGISTRADOS o MANUAL
↓
CALCULAR
↓
GOOGLE SHEETS
↓
RESULTADOS
↓
MODIFICAR / RECALCULAR
o
ACEPTAR
↓
GUARDAR
↓
NUEVA OPERACIÓN
```

## Flujo opcional (facturas / PDF)

```text
PDF → EXTRACCIÓN → REVISIÓN HUMANA → CONFIRMAR → GUARDAR
↓
PRODUCTOS / PROVEEDORES / DATOS REGISTRADOS
```

Solo ADMIN. Nunca se guarda la extracción automáticamente.