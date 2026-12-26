# App instalable (PWA) y versión

- `public/manifest.webmanifest`, íconos en `public/icons/`, `public/sw.js` y `public/offline.html`.
- El service worker **no guarda la app en caché**: siempre carga lo último publicado. Solo muestra
  `offline.html` si no hay internet.
- `src/lib/pwa.js`: registra el service worker, guarda el aviso de instalación (Chrome/Edge/Android)
  y revisa `/version.json` (lo genera `vite.config.js` en cada build) para avisar "Hay una versión nueva".
- `src/components/shared/InstalarApp.jsx`:
  - `HojaInstalar`: botón directo cuando el navegador lo permite; si no, los pasos (iPhone: Compartir →
    Agregar a inicio; Android: menú ⋮ → Instalar app; PC: ícono de la barra de direcciones).
  - `InvitacionInstalar`: sale ~12 s después de entrar, solo si no está instalada, y luego como mucho
    una vez por semana (`localStorage: sv-pwa-invitacion`).
  - `AvisoVersion`: barra discreta para recargar cuando hay un build nuevo.
- Menú lateral: "Instalar app" (debajo de Notificaciones; se oculta si ya está instalada) y la versión
  (`package.json` → `version`) abajo del todo.
