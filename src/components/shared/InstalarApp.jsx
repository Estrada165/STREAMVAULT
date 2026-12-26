import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconX, IconDownload, IconCheck, IconRefreshCw } from '@/assets/icons'
import { usePWA, instalar, plataforma, VERSION } from '@/lib/pwa'
import { useToast } from '@/components/ui'

const CLAVE = 'sv-pwa-invitacion'
const SEMANA = 7 * 864e5
const leer = (k) => { try { return localStorage.getItem(k) } catch { return null } }
const escribir = (k, v) => { try { localStorage.setItem(k, v) } catch { /* nada */ } }

// Íconos chiquitos para los pasos (como se ven en el navegador)
const Compartir = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="inline -mt-0.5"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>
const Puntos = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" className="inline -mt-0.5"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
const Pantalla = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="inline -mt-0.5"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 8v6M9 11l3 3 3-3M8 21h8"/></svg>

// Pasos según el celular o la computadora (cuando no hay botón directo)
function pasos({ so, nav }) {
  if (so === 'ios' && nav !== 'safari') return [<>Abre esta página en <b>Safari</b> (en iPhone solo Safari permite instalar).</>, <>Toca <b>Compartir</b> <Compartir/> y elige <b>Agregar a inicio</b>.</>]
  if (so === 'ios') return [<>Toca <b>Compartir</b> <Compartir/> en la barra de abajo.</>, <>Baja y elige <b>Agregar a inicio</b>.</>, <>Toca <b>Agregar</b>. Listo, ya está en tu pantalla.</>]
  if (so === 'android') return [<>Toca el menú <Puntos/> arriba a la derecha.</>, <>Elige <b>Instalar app</b> o <b>Agregar a pantalla de inicio</b>.</>, <>Confirma. La verás junto a tus otras apps.</>]
  if (nav === 'safari') return [<>En la barra de menú, abre <b>Archivo</b>.</>, <>Elige <b>Agregar al Dock</b>.</>]
  if (nav === 'firefox') return [<>Firefox no permite instalar apps web.</>, <>Ábrela en <b>Chrome</b> o <b>Edge</b> e instálala desde ahí.</>]
  return [<>Haz clic en el ícono <Pantalla/> de la barra de direcciones (a la derecha).</>, <>O abre el menú <Puntos/> y elige <b>Instalar StreamVault</b>.</>]
}

// Hoja de instalación: abajo, sobre un fondo traslúcido. Sirve para la invitación y para el botón del menú.
export function HojaInstalar({ open, onClose, invitacion = false }) {
  const { aviso, instalada } = usePWA()
  const toast = useToast()
  const p = plataforma()
  useEffect(() => {
    if (!open) return
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open, onClose])
  if (!open) return null

  async function instalarYa() {
    const r = await instalar()
    if (r === 'accepted') { toast.success('¡Listo! StreamVault ya está instalada'); onClose() }
  }

  return createPortal(
    <div className="pwa-hoja" role="dialog" aria-modal="true" aria-label="Instalar la app">
      <div className="pwa-velo" onClick={onClose} aria-hidden="true" />
      <section className="pwa-card">
        <button onClick={onClose} className="btn-ghost p-2 absolute right-3 top-3" aria-label="Cerrar"><IconX size={17} /></button>
        <div className="flex items-center gap-3 pr-8">
          <img src="/icons/icon-192.png" alt="" className="w-12 h-12 rounded-[14px] shadow-[0_6px_16px_var(--shadow-soft)]" />
          <div className="min-w-0">
            <p className="font-display font-semibold text-[1.05rem] text-[var(--ink)] leading-tight">{instalada ? 'Ya tienes la app' : 'Instala StreamVault'}</p>
            <p className="text-[12.5px] text-[var(--ink-muted)] mt-0.5">{instalada ? 'La estás usando como app instalada.' : 'Ábrela desde tu pantalla, como cualquier app. Pesa casi nada.'}</p>
          </div>
        </div>

        {!instalada && (aviso ? (
          <ul className="mt-4 space-y-1.5 text-[12.5px] text-[var(--ink-muted)]">
            {['Entra con un toque, sin buscar el enlace', 'Pantalla completa, sin barras del navegador', 'Siempre en la última versión'].map((t) => (
              <li key={t} className="flex items-center gap-2"><IconCheck size={14} className="text-[var(--a)] flex-shrink-0" />{t}</li>
            ))}
          </ul>
        ) : (
          <ol className="mt-4 space-y-2">
            {pasos(p).map((t, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[13px] text-[var(--ink-muted)] leading-snug">
                <span className="w-5 h-5 rounded-full grid place-items-center flex-shrink-0 text-[11px] font-mono font-semibold bg-[var(--a-soft)] text-[var(--a)] mt-px">{i + 1}</span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
        ))}

        <div className="mt-5 flex gap-2">
          {invitacion && !instalada && <button onClick={onClose} className="btn-ghost flex-1 justify-center">Ahora no</button>}
          {!instalada && aviso && <button onClick={instalarYa} className="btn-primary flex-[1.4] justify-center"><IconDownload size={16} />Instalar app</button>}
          {(instalada || !aviso) && !invitacion && <button onClick={onClose} className="btn-secondary flex-1 justify-center">Entendido</button>}
          {!instalada && !aviso && invitacion && <button onClick={onClose} className="btn-primary flex-[1.4] justify-center">Entendido</button>}
        </div>
        <p className="text-center text-[10.5px] text-[var(--ink-faint)] mt-3 font-mono">v{VERSION}</p>
      </section>
    </div>,
    document.body
  )
}

// Invitación: una vez al entrar (a los pocos segundos) y luego como mucho una vez por semana.
// No sale si ya está instalada, si hay otra ventana abierta o si el navegador no permite instalar.
export function InvitacionInstalar() {
  const { aviso, instalada } = usePWA()
  const [abierta, setAbierta] = useState(false)
  useEffect(() => {
    if (instalada || window.__svVista) return
    const ultima = Number(leer(CLAVE) || 0)
    if (Date.now() - ultima < SEMANA) return
    const { so, nav } = plataforma()
    let intentos = 0
    const id = setInterval(() => {
      if (++intentos > 30) return clearInterval(id)
      if (intentos < 6) return   // ~12 s después de entrar
      const posible = aviso || so === 'ios' || so === 'android' || (so === 'pc' && (nav === 'chrome' || nav === 'edge'))
      if (!posible || document.querySelector('[role="dialog"], .modal-overlay')) return
      clearInterval(id)
      escribir(CLAVE, String(Date.now()))
      setAbierta(true)
    }, 2000)
    return () => clearInterval(id)
  }, [aviso, instalada])
  return <HojaInstalar open={abierta} onClose={() => setAbierta(false)} invitacion />
}

// Aviso discreto cuando se publicó una versión nueva (la app puede quedar abierta días)
export function AvisoVersion() {
  const { nuevaVersion } = usePWA()
  const [oculto, setOculto] = useState(false)
  if (!nuevaVersion || oculto) return null
  return createPortal(
    <div className="pwa-version" role="status">
      <IconRefreshCw size={15} className="text-[var(--a)] flex-shrink-0" />
      <span className="flex-1 min-w-0">Hay una versión nueva de StreamVault</span>
      <button onClick={() => window.location.reload()} className="btn-primary btn-sm">Actualizar</button>
      <button onClick={() => setOculto(true)} className="btn-ghost p-1.5" aria-label="Después"><IconX size={14} /></button>
    </div>,
    document.body
  )
}
