import { useSyncExternalStore } from 'react'

// ═══════════════════════════════════════════════════════════════
// App instalable (PWA) y aviso de versión nueva
// ═══════════════════════════════════════════════════════════════
// - Registra /sw.js (no guarda la app en caché: siempre carga lo último publicado).
// - Guarda el evento "beforeinstallprompt" (Chrome, Edge, Android) para instalar con un botón.
//   En iPhone/iPad (Safari) no existe: se muestran los pasos (Compartir → Agregar a inicio).
// - Cada cierto tiempo mira /version.json: si hay un build distinto, avisa para recargar.

let estado = { aviso: null, instalada: false, nuevaVersion: false }
const oyentes = new Set()
const set = (p) => { estado = { ...estado, ...p }; oyentes.forEach((f) => f()) }

export const esStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true

export function plataforma() {
  const ua = navigator.userAgent || ''
  const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  if (ios) return { so: 'ios', nav: /CriOS|FxiOS|EdgiOS/i.test(ua) ? 'otro' : 'safari' }
  if (/Android/i.test(ua)) return { so: 'android', nav: /SamsungBrowser/i.test(ua) ? 'samsung' : /Firefox/i.test(ua) ? 'firefox' : 'chrome' }
  return { so: 'pc', nav: /Edg\//.test(ua) ? 'edge' : /Firefox/i.test(ua) ? 'firefox' : /Safari/i.test(ua) && !/Chrome/i.test(ua) ? 'safari' : 'chrome' }
}

export function usePWA() {
  return useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f) }, () => estado)
}

export async function instalar() {
  const ev = estado.aviso
  if (!ev) return 'sin-aviso'
  ev.prompt()
  const { outcome } = await ev.userChoice.catch(() => ({ outcome: 'dismissed' }))
  set({ aviso: null })
  return outcome   // 'accepted' | 'dismissed'
}

async function revisarVersion() {
  if (document.visibilityState !== 'visible') return
  try {
    const r = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' })
    if (!r.ok) return
    const { build } = await r.json()
    if (build && build !== __APP_BUILD__) set({ nuevaVersion: true })
  } catch { /* sin conexión */ }
}

let iniciado = false
export function iniciarPWA() {
  if (iniciado) return
  iniciado = true
  set({ instalada: esStandalone() })
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); set({ aviso: e }) })
  window.addEventListener('appinstalled', () => set({ instalada: true, aviso: null }))
  window.matchMedia?.('(display-mode: standalone)').addEventListener?.('change', (e) => set({ instalada: e.matches }))
  if (import.meta.env.PROD && 'serviceWorker' in navigator && window.top === window.self) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
    // Versión nueva: al volver a la pestaña y cada 30 min
    document.addEventListener('visibilitychange', revisarVersion)
    setInterval(revisarVersion, 30 * 60 * 1000)
  }
}

export const VERSION = __APP_VERSION__
