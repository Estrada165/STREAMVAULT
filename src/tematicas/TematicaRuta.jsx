import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'
import { useTematica, tematica } from './store'
import { porId } from './calendario'
import { datoSvg } from './motor'

const leer = (k) => { try { return localStorage.getItem(k) } catch { return null } }
const escribir = (k, v) => { try { localStorage.setItem(k, v) } catch { /* sin almacenamiento */ } }
const hayDialogo = () => !!document.querySelector('[role="dialog"], .modal-overlay')

// ¿Esta persona ve la temática? (el admin decide cuál; aquí solo se apaga)
//   admin        → su propio interruptor (users.tematicas_on)
//   proveedor    → el de su tienda (providers.tematicas_on)
//   distribuidor → el de la tienda de su proveedor Y el suyo
export function permisoDe(profile, provider) {
  if (!profile) return false
  const propio = profile.tematicas_on !== false
  const tienda = provider?.tematicas_on !== false
  if (profile.role === 'admin') return propio
  if (profile.role === 'proveedor') return tienda
  return tienda && propio
}

// Confeti liviano (sin librerías): unas tiras de colores que saltan desde el centro
export function lanzarConfeti(colores = ['#E8B04B', '#D63A4A', '#2E8B57']) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const caja = document.createElement('div')
  caja.className = 'tm-confeti'
  for (let i = 0; i < 46; i++) {
    const s = document.createElement('i')
    const ang = (Math.random() * 140 + 20) * (Math.PI / 180), v = 160 + Math.random() * 220
    s.style.setProperty('--x', `${Math.cos(ang) * v * (Math.random() < 0.5 ? -1 : 1)}px`)
    s.style.setProperty('--y', `${-Math.sin(ang) * v}px`)
    s.style.setProperty('--r', `${Math.random() * 720 - 360}deg`)
    s.style.background = colores[i % colores.length]
    s.style.animationDelay = `${Math.random() * 0.08}s`
    caja.appendChild(s)
  }
  document.body.appendChild(caja)
  setTimeout(() => caja.remove(), 1500)
}

// Guarda el interruptor personal (admin y distribuidor) o el de la tienda (proveedor)
export async function guardarInterruptor({ profile, provider, encendida }) {
  const deTienda = profile?.role === 'proveedor'
  const { error } = deTienda
    ? await supabase.rpc('sv_set_tematica_tienda', { p_on: encendida })
    : await supabase.rpc('sv_set_tematica_propia', { p_on: encendida })
  if (error) throw new Error(/sv_set_tematica|function|schema cache/i.test(error.message) ? 'Falta ejecutar el SQL 013 en Supabase.' : error.message)
  return deTienda ? { provider: { ...provider, tematicas_on: encendida } } : { profile: { ...profile, tematicas_on: encendida } }
}

// Saludo de temporada (una vez por fiesta y año en cada dispositivo): cae una gota con los colores
// de la fiesta y se abre al centro. Se cierra con la X, Esc, tocando afuera o con sus botones.
function Saludo({ id, texto, onClose, onApagar }) {
  const t = porId(id)
  const modulo = useTematica((s) => s.modulo)
  const cerrar = useRef(onClose); cerrar.current = onClose
  const [abierta, setAbierta] = useState(false)
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') cerrar.current() }
    window.addEventListener('keydown', esc)
    const a = setTimeout(() => setAbierta(true), 520)
    return () => { window.removeEventListener('keydown', esc); clearTimeout(a) }
  }, [])
  const encanta = () => { lanzarConfeti(modulo?.confeti); setTimeout(() => cerrar.current(), 650) }
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={t?.nombre || 'Nueva temporada'} className="tm-saludo">
      <div aria-hidden className="tm-saludo-velo" onClick={onClose}/>
      {!abierta ? <span aria-hidden className="tm-gota"/> : (
        <div className="tm-saludo-card">
          <div className="tm-saludo-portada">
            {[[8, 18, 22, -14, .5], [22, 62, 16, 10, .35], [76, 16, 18, 12, .45], [88, 58, 24, -8, .4], [36, 12, 12, 0, .3], [64, 70, 13, 18, .3]].map(([x, y, s, r, o], k) => (
              <span key={k} aria-hidden className="tm-saludo-adorno" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, opacity: o, transform: `rotate(${r}deg)` }}/>
            ))}
            <span className="tm-saludo-ilus">{modulo?.ilustracion && <img src={datoSvg(modulo.ilustracion)} alt=""/>}</span>
            <button onClick={onClose} aria-label="Cerrar" className="tm-saludo-x">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <div className="px-5 pt-3.5 pb-5 text-center">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'rgb(var(--tm-1))' }}>Nueva temporada</p>
            <p className="font-display text-[1.3rem] font-semibold leading-tight text-[var(--ink)] mt-0.5">{t?.nombre || 'Temporada festiva'}</p>
            <p className="mt-2 text-[13px] leading-snug text-[var(--ink-muted)]">{texto}</p>
            <div className="grid grid-cols-[1fr_1.35fr] gap-2 mt-4">
              <button onClick={onApagar} className="btn-secondary !text-[12.5px]">Sin adornos</button>
              <button onClick={encanta} className="btn-primary !text-[12.5px]">¡Me encanta!</button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  )
}

// Va una sola vez en el layout: arranca la temática, aplica los interruptores de proveedor y
// persona, y saluda una vez por temporada en este dispositivo.
export default function TematicaRuta() {
  const { profile, provider, isProveedor, refreshProfile } = useAuth()
  useEffect(() => { tematica.iniciar() }, [])
  const permitida = permisoDe(profile, provider)
  useEffect(() => {
    if (!profile) return
    tematica.setPermitida(permitida)
    try { localStorage.setItem('sv-tm-permitida', permitida ? 'on' : 'off') } catch { /* nada */ }
  }, [permitida, profile])

  const cargada = useTematica((s) => s.cargada)
  const saludo = useTematica((s) => s.modulo?.textos?.saludo)
  const [abierto, setAbierto] = useState(false)
  useEffect(() => {
    if (!cargada || !saludo || tematica.enPrueba()) return
    const clave = `sv-saludo-${cargada}-${new Date().getFullYear()}`
    if (leer(clave)) return
    let intentos = 0
    const id = setInterval(() => {
      if (++intentos > 40) return clearInterval(id)
      if (intentos < 2 || hayDialogo()) return
      clearInterval(id)
      escribir(clave, '1')
      setAbierto(true)
    }, 1500)
    return () => clearInterval(id)
  }, [cargada, saludo])

  // "Sin adornos": apaga el interruptor (el proveedor, el de su tienda; los demás, el suyo)
  async function apagar() {
    setAbierto(false)
    tematica.setPermitida(false)
    try { await guardarInterruptor({ profile, provider, encendida: false }); refreshProfile?.() }
    catch { /* sin el SQL 013 se apaga solo en esta visita */ }
  }

  if (!abierto || !cargada) return null
  return <Saludo key={cargada} id={cargada} texto={isProveedor ? `${saludo} Tus distribuidores también la verán, salvo que la apagues.` : saludo} onClose={() => setAbierto(false)} onApagar={apagar}/>
}
