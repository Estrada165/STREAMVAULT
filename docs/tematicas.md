# Temáticas festivas

Decoración por temporada (adaptada del sistema de Borahae Perú, sin librerías extra).

## Quién decide qué
| Quién | Dónde | Qué hace |
|---|---|---|
| Admin | Panel → **Temáticas** (`/admin/tematicas`) | Modo automático / forzar una / apagadas para todos; aprobar cada fiesta ("Automática"), cambiar sus fechas, **Probar** (vista previa como proveedor o distribuidor, en celular o PC, sin cerrar sesión; o "En mi panel") y "Verla en mi panel" (solo para él). |
| Proveedor | Configuración → Tienda → **Temáticas festivas** | La prende o apaga en su panel **y** en el de sus distribuidores. |
| Distribuidor | Mi perfil → **Temáticas festivas** | La prende o apaga solo para sí (si su proveedor la dejó prendida). También puede quitar el fondo animado o el banderín en ese dispositivo. |

Fiestas: Año Nuevo, San Valentín, Día de la Madre, Día del Padre, Fiestas Patrias, Primavera, Halloween (telarañas y arañitas), Día de los Muertos (1–2 nov), Black Friday y Navidad (luces que titilan).
Navidad y Año Nuevo vienen aprobadas por defecto; las demás entran solas cuando el admin las aprueba.
Probar sin tocar nada: agregar `?tematica=halloween` (o `?tematica=ninguna`) a la dirección.

## Archivos
- `src/tematicas/calendario.js` — fiestas, fechas (hora de Perú), aprobadas.
- `src/tematicas/store.js` — lee el ajuste (`settings.key = 'tematica'`), carga la fiesta y pinta `<html data-tematica>`.
- `src/tematicas/motor.jsx` — `crearTematica()`: banderín, accesorio del logo, partículas, tarjeta del menú.
- `src/tematicas/fiestas/*.jsx` — una fiesta por archivo.
- `src/tematicas/Ranura.jsx` — puntos de enganche: `barra`, `logo`, `fondo`, `escena`, `lateral` (en `PageWrapper`, `Sidebar` y `AuthLayout`).
- `src/tematicas/TematicaRuta.jsx` — interruptores (admin/proveedor/distribuidor) y saludo de temporada.
- `src/tematicas/base.css` — ganchos CSS (título de cada pantalla, adorno en lugar del punto del menú activo, tarjetas, botón principal, modales, sello en productos, pantallas vacías). El accesorio del logo va en % del logo; cada fiesta lo afina con `accesorio.ajuste`.
- `src/tematicas/TarjetaTematica.jsx` — tarjeta de Configuración y Mi perfil.
- `src/pages/admin/Tematicas.jsx` — panel del admin.
- `src/tematicas/VistaPrevia.jsx` + `VistaPreviaModal.jsx` — vista previa (`/vista-previa?rol=…&tematica=…`, solo admin, datos de ejemplo).
- `src/tematicas/Nota.jsx` — notita de temporada (carrito e inicio de sesión).
- SQL: `supabase/migrations/013_tematicas.sql`.

## Agregar una fiesta
1. Crear `src/tematicas/fiestas/miFiesta.jsx` con `crearTematica({...})` (ver `halloween.jsx`).
2. Agregarla en `TEMATICAS` (`calendario.js`) y en `MODULOS` (`store.js`), y su ícono en `META` del panel.
3. Probar con `?tematica=<id>` en celular de 360 px y laptop, claro y oscuro; luego aprobarla en el panel.
