import { useEffect, useState } from 'react'

// Ayudas livianas de las temáticas (van en el paquete principal).
// El motor pesado (motor.jsx) solo se descarga junto con la fiesta que toca.
export const datoSvg = (s) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`

// ── Decoración que cada persona puede guardar/sacar en este dispositivo ──
//   barra: el banderín · fondo: la animación de fondo
export const DECO = { barra: 'sv-deco-barra', fondo: 'sv-deco-fondo' }
export const decoApagada = (k) => { try { return localStorage.getItem(DECO[k]) === 'off' } catch { return false } }
export function setDeco(k, apagada) {
  try { localStorage.setItem(DECO[k], apagada ? 'off' : 'on') } catch { /* sin almacenamiento */ }
  window.dispatchEvent(new CustomEvent('sv-deco', { detail: { k, apagada } }))
}
export function useDeco(k) {
  const [apagada, setApagada] = useState(() => decoApagada(k))
  useEffect(() => {
    const f = (e) => { if (e.detail?.k === k) setApagada(e.detail.apagada) }
    window.addEventListener('sv-deco', f)
    return () => window.removeEventListener('sv-deco', f)
  }, [k])
  return apagada
}

