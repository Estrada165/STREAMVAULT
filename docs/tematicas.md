# Temáticas festivas

Decoración por temporada (adaptada del sistema de Borahae Perú, sin librerías extra).

## Quién decide qué
| Quién | Dónde | Qué hace |
|---|---|---|
| Admin | Panel → **Temáticas** (`/admin/tematicas`) | Modo automático / forzar una / apagadas para todos; aprobar cada fiesta ("Automática"), cambiar sus fechas, **Probar** (solo en esa pestaña) y "Verla en mi panel" (solo para él). |
| Proveedor | Configuración → Tienda → **Temáticas festivas** | La prende o apaga en su panel **y** en el de sus distribuidores. |
| Distribuidor | Mi perfil → **Temáticas festivas** | La prende o apaga solo para sí (si su proveedor la dejó prendida). También puede quitar el fondo animado o el banderín en ese dispositivo. |

Navidad y Año Nuevo vienen aprobadas por defecto; las demás entran solas cuando el admin las aprueba.
Probar sin tocar nada: agregar `?tematica=halloween` (o `?tematica=ninguna`) a la dirección.

## Archivos
- `src/tematicas/calendario.js` — fiestas, fechas (hora de Perú), aprobadas.
- `src/tematicas/store.js` — lee el ajuste (`settings.key = 'tematica'`), carga la fiesta y pinta `<html data-tematica>`.
- `src/tematicas/motor.jsx` — `crearTematica()`: banderín, accesorio del logo, partículas, tarjeta del menú.
- `src/tematicas/fiestas/*.jsx` — una fiesta por archivo.
- `src/tematicas/Ranura.jsx` — puntos de enganche: `barra`, `logo`, `fondo`, `lateral` (en `PageWrapper` y `Sidebar`).
- `src/tematicas/TematicaRuta.jsx` — interruptores (admin/proveedor/distribuidor) y saludo de temporada.
- `src/tematicas/base.css` — ganchos CSS (título de cada pantalla, menú activo, pestañas, tarjetas, botón principal).
- `src/tematicas/TarjetaTematica.jsx` — tarjeta de Configuración y Mi perfil.
- `src/pages/admin/Tematicas.jsx` — panel del admin.
- SQL: `supabase/migrations/013_tematicas.sql`.

## Agregar una fiesta
1. Crear `src/tematicas/fiestas/miFiesta.jsx` con `crearTematica({...})` (ver `halloween.jsx`).
2. Agregarla en `TEMATICAS` (`calendario.js`) y en `MODULOS` (`store.js`), y su ícono en `META` del panel.
3. Probar con `?tematica=<id>` en celular de 360 px y laptop, claro y oscuro; luego aprobarla en el panel.
