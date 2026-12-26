import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconX, IconPhone, IconMonitor, IconEye, IconStore, IconUsers } from '@/assets/icons'
import { TEMATICAS } from './calendario'

// Vista previa como proveedor o distribuidor, en celular o computadora, sin cerrar sesión.
// Carga /vista-previa en un iframe (datos de ejemplo; nada se guarda).
const TAMANOS = { celular: [390, 800], pc: [1366, 820] }

function Segmento({ valor, onChange, opciones, etiqueta }) {
  return (
    <div className="inset flex p-0.5 gap-0.5" role="radiogroup" aria-label={etiqueta}>
      {opciones.map(([id, Icono, texto]) => (
        <button key={id} type="button" role="radio" aria-checked={valor === id} onClick={() => onChange(id)}
          className={`h-8 px-2.5 rounded-[.55rem] text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors ${valor === id ? 'bg-[var(--key)] text-[var(--ink)] shadow-[inset_0_1px_0_var(--hl),0_1px_0_var(--key-edge)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'}`}>
          <Icono size={14} /><span className="hidden min-[420px]:inline">{texto}</span>
        </button>
      ))}
    </div>
  )
}

export default function VistaPreviaModal({ tematicaId, onClose, onProbarEnPanel }) {
  const [id, setId] = useState(tematicaId)
  const [rol, setRol] = useState('proveedor')
  const [disp, setDisp] = useState(() => (window.innerWidth < 900 ? 'celular' : 'pc'))
  const [cargando, setCargando] = useState(true)
  const caja = useRef(null)
  const [escala, setEscala] = useState(1)
  const [w, h] = TAMANOS[disp]

  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', esc)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = prev }
  }, [onClose])
  useEffect(() => {
    const el = caja.current
    if (!el) return
    const medir = () => { const r = el.getBoundingClientRect(); setEscala(Math.min(1, (r.width - 16) / w, (r.height - 16) / h)) }
    medir()
    const ro = new ResizeObserver(medir); ro.observe(el)
    return () => ro.disconnect()
  }, [w, h])
  useEffect(() => setCargando(true), [id, rol, disp])

  const src = `/vista-previa?rol=${rol}&tematica=${encodeURIComponent(id)}`
  return createPortal(
    <div className="fixed inset-0 z-[120] flex flex-col bg-[var(--surface)]" role="dialog" aria-modal="true" aria-label="Vista previa de temática">
      <header className="flex flex-wrap items-center gap-2 px-3 sm:px-5 py-2.5 border-b border-[var(--surface-border)] bg-[var(--surface-raised)]">
        <IconEye size={17} className="text-[var(--a)] flex-shrink-0" />
        <select value={id} onChange={(e) => setId(e.target.value)} className="input !h-9 !py-0 !w-auto !text-[13px] font-semibold" aria-label="Temática">
          {TEMATICAS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
        </select>
        <Segmento etiqueta="Ver como" valor={rol} onChange={setRol} opciones={[['proveedor', IconStore, 'Proveedor'], ['distribuidor', IconUsers, 'Distribuidor']]} />
        <Segmento etiqueta="Dispositivo" valor={disp} onChange={setDisp} opciones={[['celular', IconPhone, 'Celular'], ['pc', IconMonitor, 'PC']]} />
        <span className="ml-auto flex items-center gap-1.5">
          <button onClick={() => onProbarEnPanel(id)} className="btn-secondary btn-sm" title="Ver esta temática en tu propio panel, solo en esta pestaña">En mi panel</button>
          <button onClick={onClose} className="btn-ghost btn-icon" aria-label="Cerrar vista previa"><IconX size={18} /></button>
        </span>
      </header>
      <div ref={caja} className="flex-1 min-h-0 grid place-items-center overflow-hidden p-2 bg-[var(--surface-overlay)]">
        <div className="relative" style={{ width: w * escala, height: h * escala }}>
          <iframe key={src} src={src} title="Vista previa" onLoad={() => setTimeout(() => setCargando(false), 400)}
            className={`absolute left-0 top-0 origin-top-left bg-[var(--surface)] border border-[var(--surface-border-strong)] shadow-[0_20px_60px_var(--shadow)] ${disp === 'celular' ? 'rounded-[2rem]' : 'rounded-xl'}`}
            style={{ width: w, height: h, transform: `scale(${escala})` }} />
          {cargando && <div className="pointer-events-none absolute inset-0 grid place-items-center text-[12.5px] text-[var(--ink-muted)]">Cargando vista previa…</div>}
        </div>
      </div>
      <p className="text-center text-[11.5px] text-[var(--ink-faint)] py-1.5 border-t border-[var(--surface-border)] bg-[var(--surface-raised)]">Datos de ejemplo · puedes navegar por el menú y abrir “Nuevo producto” en Productos · nada se guarda</p>
    </div>,
    document.body
  )
}
