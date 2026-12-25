import { useEffect, useRef, useState } from 'react'
import { hoyLima } from './calendario'

// ═══════════════════════════════════════════════════════════════
// Motor común de temáticas (adaptado de Borahae Perú, sin dependencias extra)
// ═══════════════════════════════════════════════════════════════
// Cada fiesta (fiestas/*.jsx) solo describe lo suyo y llama a crearTematica():
//   colores, íconos (SVG), textos, banderín, accesorio del logo, partículas de fondo y
//   tarjeta de saludo del menú. Ver docs/tematicas.md.

export const datoSvg = (s) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`
export const svg = (cuerpo, vb = '0 0 24 24') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${cuerpo}</svg>`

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

// ── Formas (path SVG centrado en 0,0, ~10 de ancho) para el banderín y las partículas ──
export const FORMAS = {
  corazon:   { d: 'M0 3.6C-.5 3.1-4.2 .9-4.2-1.5a2.1 2.1 0 0 1 4.2-.8 2.1 2.1 0 0 1 4.2.8C4.2.9.5 3.1 0 3.6Z' },
  estrella:  { d: 'M0-4.6l1.35 2.75 3.03.44-2.19 2.14.52 3.02L0 2.33l-2.71 1.42.52-3.02-2.19-2.14 3.03-.44Z' },
  flor:      { d: 'M0-4.4a1.9 1.9 0 1 1 0 3.2 1.9 1.9 0 1 1 0-3.2ZM4.2-1.4a1.9 1.9 0 1 1-3 1 1.9 1.9 0 1 1 3-1ZM2.6 3.6a1.9 1.9 0 1 1-1.9-2.6 1.9 1.9 0 1 1 1.9 2.6ZM-2.6 3.6a1.9 1.9 0 1 1 .1-3.2 1.9 1.9 0 1 1-.1 3.2ZM-4.2-1.4a1.9 1.9 0 1 1 3-.9 1.9 1.9 0 1 1-3 .9Z', centro: '#FFE08A' },
  petalo:    { d: 'M0-4C2.4-2.6 2.6 1.6 0 4-2.6 1.6-2.4-2.6 0-4Z' },
  hoja:      { d: 'M-3.6 3.4C-4 -1 -1 -4 3.8 -3.8 4 1 1 4 -3.6 3.4Z' },
  confeti:   { d: 'M-1.2-2.6h2.4v5.2h-2.4Z' },
  murcielago:{ d: 'M0-1.2c.5-.9 1.2-.9 1.5 0 .9-1 2.6-1.3 4.1-.5-1 .4-1.5 1.2-1.4 2.2-.8-.5-1.6-.3-2 .4C1.6.5.8.6 0 1.4-.8.6-1.6.5-2.2.9c-.4-.7-1.2-.9-2-.4.1-1-.4-1.8-1.4-2.2 1.5-.8 3.2-.5 4.1.5.3-.9 1-.9 1.5 0Z' },
  globo:     { d: 'M0-4.8C2.6-4.8 3.8-2.6 3.8-.6 3.8 1.8 1.8 3.6 0 3.8-1.8 3.6-3.8 1.8-3.8-.6-3.8-2.6-2.6-4.8 0-4.8ZM-.7 3.7h1.4l.5 1.1h-2.4Z', brillo: true },
  bandera:   { d: 'M-4.4-4.4H4.4L0 4.6Z' },
  chispa:    { d: 'M0-4.6C.4-1.2 1.2-.4 4.6 0 1.2.4.4 1.2 0 4.6-.4 1.2-1.2.4-4.6 0-1.2-.4-.4-1.2 0-4.6Z' },
  cantuta:   { d: 'M0 4.4C-1.6 2.4-3 0-2.6-2.6-2.2-4.2-.8-4.6 0-3.4.8-4.6 2.2-4.2 2.6-2.6 3 0 1.6 2.4 0 4.4Z' },
  esfera:    { d: 'M0-3.6A3.9 3.9 0 1 1 0 4.2 3.9 3.9 0 1 1 0-3.6ZM-1-5h2v1.6h-2Z', brillo: true },
  copo:      { d: 'M-.45-4.6h.9v9.2h-.9ZM-4-2.7l.45-.78L4 2.7l-.45.78ZM4-2.7l-.45-.78L-4 2.7l.45.78Z' },
  etiqueta:  { d: 'M-3.6-4h4.4l3.2 3.4V4h-7.6ZM-1.6-2.4a.9.9 0 1 0 .01 0Z' },
}

function FormaSvg({ forma, color, escala = 1, borde }) {
  const f = FORMAS[forma]
  if (!f) return null
  return (
    <g transform={`scale(${escala})`}>
      <path d={f.d} fill={color} stroke={borde || 'none'} strokeWidth={borde ? 0.5 : 0} fillRule="evenodd"/>
      {f.centro && <circle r="1.2" fill={f.centro}/>}
      {f.brillo && <ellipse cx="-1.3" cy="-1.6" rx=".8" ry="1.2" fill="#fff" opacity=".55"/>}
    </g>
  )
}

// ── Banderín: cordel bajo la barra con figuras que cuelgan y se mecen apenas ──
// Una pieza puede ser una forma de FORMAS ('corazon') o una ilustración ({ ilus: '<svg…>' }).
// Tocar el cordel lo guarda (o lo vuelve a sacar) en este dispositivo.
function crearBanderin({ formas, colores, cordel = '#9A9AA6', tam = 1, borde }) {
  return function Banderin({ animado }) {
    const caja = useRef(null)
    const [ancho, setAncho] = useState(0)
    const recogido = useDeco('barra')
    const [pista, setPista] = useState(false)
    useEffect(() => {
      try { if (localStorage.getItem('sv-deco-pista')) return } catch { return }
      const a = setTimeout(() => setPista(true), 3000)
      const b = setTimeout(() => cerrarPista(), 11000)
      return () => { clearTimeout(a); clearTimeout(b) }
    }, [])
    const cerrarPista = () => { setPista(false); try { localStorage.setItem('sv-deco-pista', '1') } catch { /* nada */ } }
    const alternar = () => { cerrarPista(); setDeco('barra', !recogido); navigator.vibrate?.(8) }
    useEffect(() => {
      const el = caja.current
      if (!el) return
      const ro = new ResizeObserver(([e]) => setAncho(Math.round(e.contentRect.width)))
      ro.observe(el)
      return () => ro.disconnect()
    }, [])
    const movil = ancho < 640
    const tramo = movil ? 90 : 124
    const n = Math.max(1, Math.round(ancho / tramo))
    const L = ancho / n
    const caida = movil ? 5 : 6.5, y0 = 2
    const porTramo = movil ? 3 : 4
    let camino = `M0,${y0}`
    const items = []
    for (let i = 0; i < n; i++) {
      const x0 = i * L, x1 = x0 + L, cx = x0 + L / 2, cy = y0 + caida * 2
      camino += ` Q${cx.toFixed(1)},${cy} ${x1.toFixed(1)},${y0}`
      for (let j = 0; j < porTramo; j++) {
        const t = (j + 0.5) / porTramo
        const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1
        const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y0
        const k = items.length
        items.push({ x, y, k, forma: formas[k % formas.length], color: colores[k % colores.length] })
      }
    }
    const esc = (movil ? 0.85 : 1) * tam
    return (
      <div ref={caja} aria-hidden="true" className={`tm-banderin ${recogido ? 'recogido' : ''} ${animado ? '' : 'tm-quieto'}`}>
        {ancho > 0 && (
          <svg width={ancho} height={caida * 2 + 18} className="absolute left-0 top-0 overflow-visible">
            <path d={camino} fill="none" stroke={cordel} strokeOpacity={recogido ? '.3' : '.6'} strokeWidth="1"/>
            <g className="tm-banderin-piezas">
              {items.map((it) => {
                const ilus = typeof it.forma === 'object' && it.forma.ilus
                const bandera = it.forma === 'bandera'
                const t = 13 * esc * (it.forma.tam || 1)
                return (
                  <g key={it.k} transform={`translate(${it.x.toFixed(1)} ${it.y.toFixed(1)})`}>
                    <g className="tm-mece" style={{ '--dur': `${3 + (it.k % 4) * 0.6}s`, '--retraso': `${(it.k * 0.37) % 2.4}s` }}>
                      {!bandera && <line x1="0" y1="0" x2="0" y2={4 * esc} stroke={cordel} strokeOpacity=".5" strokeWidth=".8"/>}
                      {ilus
                        ? <image href={datoSvg(ilus)} x={-t / 2} y={3.4 * esc} width={t} height={t}/>
                        : <g transform={`translate(0 ${bandera ? 4.4 * esc : 8.6 * esc})`}><FormaSvg forma={it.forma} color={it.color} escala={esc} borde={borde}/></g>}
                    </g>
                  </g>
                )
              })}
            </g>
            {/* Zona para tocar: todo el cordel (más ancho de lo que se ve) */}
            <path d={camino} fill="none" stroke="transparent" strokeWidth="16" onClick={alternar} style={{ pointerEvents: 'stroke', cursor: 'pointer' }}>
              <title>{recogido ? 'Sacar el banderín' : 'Guardar el banderín'}</title>
            </path>
          </svg>
        )}
        {pista && ancho > 0 && (
          <button onClick={alternar} tabIndex={-1} className="tm-pista" style={{ left: Math.max(12, Math.min(ancho - 230, ancho * (movil ? 0.5 : 0.36) - 100)) }}>
            <span className="w-2 h-2 rounded-full" style={{ background: 'rgb(var(--tm-1))' }}/>
            Toca el banderín para {recogido ? 'sacarlo' : 'guardarlo'}
          </button>
        )}
      </div>
    )
  }
}

// ── Accesorio sobre el logo (gorrito, escarapela, rosa…) ──
// Todo en % del logo (sirve igual para el de 36 px del menú que para uno más grande).
//   lugar: 'arriba' (sombreros: el ala se apoya en el borde de arriba) · 'esquina' (prendedor)
//   ajuste: { ancho: % del logo, x: corrimiento en % de su ancho, y: % del logo, giro: grados }
function crearAccesorio({ svg: svgTexto, lugar = 'arriba', ajuste = {} }) {
  const clase = lugar === 'esquina' ? 'tm-acc-esquina' : 'tm-acc-logo'
  const estilo = {}
  if (ajuste.ancho != null) estilo['--acc-w'] = `${ajuste.ancho}%`
  if (ajuste.x != null) estilo['--acc-x'] = `${ajuste.x}%`
  if (ajuste.y != null) estilo['--acc-y'] = `${ajuste.y}%`
  if (ajuste.giro != null) estilo['--acc-rot'] = `${ajuste.giro}deg`
  if (ajuste.proporcion != null) estilo['--acc-ar'] = ajuste.proporcion
  return function Accesorio({ animado }) {
    return <span aria-hidden="true" className={`tm-acc ${clase} ${animado ? 'tm-acc-mece' : ''}`} style={estilo} dangerouslySetInnerHTML={{ __html: svgTexto }}/>
  }
}

// ── Guirnalda de luces (Navidad): focos que titilan; al tocar el cable se apagan o se prenden ──
const CLAVE_LUCES = 'sv-luces'
function crearLuces({ colores, cordel = '#5E6B62', vidrio = '#C9D1CC' }) {
  return function Luces({ animado }) {
    const caja = useRef(null)
    const [ancho, setAncho] = useState(0)
    const recogido = useDeco('barra')
    const [apagada, setApagada] = useState(() => { try { return localStorage.getItem(CLAVE_LUCES) === 'off' } catch { return false } })
    const [pista, setPista] = useState(false)
    useEffect(() => {
      const el = caja.current
      if (!el) return
      const ro = new ResizeObserver(([e]) => setAncho(Math.round(e.contentRect.width)))
      ro.observe(el)
      const f = (e) => setApagada(e.detail)
      window.addEventListener('sv-luces', f)
      let a, b
      try { if (!localStorage.getItem('sv-deco-pista')) { a = setTimeout(() => setPista(true), 3000); b = setTimeout(() => cerrarPista(), 11000) } } catch { /* nada */ }
      return () => { ro.disconnect(); window.removeEventListener('sv-luces', f); clearTimeout(a); clearTimeout(b) }
    }, [])
    const cerrarPista = () => { setPista(false); try { localStorage.setItem('sv-deco-pista', '1') } catch { /* nada */ } }
    const alternar = () => {
      cerrarPista()
      const nueva = !apagada
      try { localStorage.setItem(CLAVE_LUCES, nueva ? 'off' : 'on') } catch { /* nada */ }
      window.dispatchEvent(new CustomEvent('sv-luces', { detail: nueva }))
      navigator.vibrate?.(8)
    }
    const movil = ancho < 640
    const tramo = movil ? 84 : 116
    const n = Math.max(1, Math.round(ancho / tramo))
    const L = ancho / n
    const caida = movil ? 5 : 6.5, y0 = 2
    const porTramo = movil ? 4 : 5
    let camino = `M0,${y0}`
    const focos = []
    for (let i = 0; i < n; i++) {
      const x0 = i * L, x1 = x0 + L, cx = x0 + L / 2, cy = y0 + caida * 2
      camino += ` Q${cx.toFixed(1)},${cy} ${x1.toFixed(1)},${y0}`
      for (let j = 0; j < porTramo; j++) {
        const t = (j + 0.5) / porTramo
        const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1
        const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y0
        const dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y0 - cy)
        const k = focos.length
        focos.push({ x, y, ang: Math.atan2(dy, L) * 57.3, c: k % colores.length, k })
      }
    }
    return (
      <div ref={caja} aria-hidden="true" className={`tm-banderin tm-luces ${apagada ? 'apagada' : ''} ${recogido ? 'recogido' : ''} ${animado ? '' : 'tm-quieto'}`}>
        {ancho > 0 && (
          <svg width={ancho} height={caida * 2 + 14} className="absolute left-0 top-0 overflow-visible">
            <defs>
              {colores.map((c, i) => (
                <radialGradient key={i} id={`tm-halo-${i}`}><stop offset="0" stopColor={c} stopOpacity=".9"/><stop offset="1" stopColor={c} stopOpacity="0"/></radialGradient>
              ))}
            </defs>
            <path d={camino} fill="none" stroke={cordel} strokeOpacity={recogido ? '.3' : '.75'} strokeWidth="1.2"/>
            <g className="tm-banderin-piezas">
              {focos.map((f) => (
                <g key={f.k} transform={`translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) rotate(${f.ang.toFixed(1)})`}
                  style={{ '--d': `${f.k * 22}ms`, '--dur': `${2.4 + (f.k % 5) * 0.5}s`, '--retraso': `${(f.k * 0.41) % 3}s` }}>
                  <circle className="tm-halo" cx="0" cy="5.4" r="8" fill={`url(#tm-halo-${f.c})`}/>
                  <rect x="-1.3" y="-.4" width="2.6" height="2.5" rx=".6" fill={cordel}/>
                  <ellipse className="tm-foco" cx="0" cy="5.2" rx="2.3" ry="3.3" style={{ '--c': colores[f.c], '--vidrio': vidrio }}/>
                  <ellipse cx="-.7" cy="4.2" rx=".55" ry="1.1" fill="#fff" opacity=".55"/>
                </g>
              ))}
            </g>
            <path d={camino} fill="none" stroke="transparent" strokeWidth="16" onClick={alternar} style={{ pointerEvents: 'stroke', cursor: 'pointer' }}>
              <title>{apagada ? 'Prender las luces' : 'Apagar las luces'}</title>
            </path>
          </svg>
        )}
        {pista && ancho > 0 && (
          <button onClick={alternar} tabIndex={-1} className="tm-pista" style={{ left: Math.max(12, Math.min(ancho - 230, ancho * (movil ? 0.5 : 0.36) - 100)) }}>
            <span className="w-2 h-2 rounded-full" style={{ background: colores[0] }}/>
            Toca las luces para {apagada ? 'prenderlas' : 'apagarlas'}
          </button>
        )}
      </div>
    )
  }
}

// ── Partículas de fondo (detrás del contenido): caen, suben o cruzan despacio ──
// movimiento: 'cae' · 'sube' · 'cruza' · 'revolotea' · 'fuegos' (confeti y, cada tanto, un fuego artificial)
// Las formas pueden ser de FORMAS, 'orbe' (lucecita con halo) o { ilus: '<svg…>' }.
export function crearParticulas({ formas, colores, movimiento = 'cae', cantidad = [16, 24, 32], tam = [6, 12], opacidad = 0.7, estallidos = [], claro = null }) {
  return function Particulas({ animado }) {
    const lienzo = useRef(null)
    useEffect(() => {
      if (!animado) return
      const cv = lienzo.current
      const ctx = cv.getContext('2d')
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      let w = 0, h = 0, raf = 0, ultimo = performance.now(), ps = []
      const sprites = {}
      const sprite = (forma, color) => {
        if (typeof forma === 'object') {
          if (!forma._img) { forma._img = new Image(); forma._img.src = datoSvg(forma.ilus) }
          return forma._img.complete && forma._img.naturalWidth ? forma._img : null
        }
        const k = forma + color
        if (sprites[k]) return sprites[k]
        const c = document.createElement('canvas'), s = 32
        c.width = c.height = s * dpr
        const x = c.getContext('2d')
        if (forma === 'orbe') {
          const g = x.createRadialGradient(s * dpr / 2, s * dpr / 2, 0, s * dpr / 2, s * dpr / 2, s * dpr / 2)
          g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.18, color); g.addColorStop(0.5, color + '55'); g.addColorStop(1, color + '00')
          x.fillStyle = g; x.fillRect(0, 0, s * dpr, s * dpr)
          return (sprites[k] = c)
        }
        x.scale(dpr * 3, dpr * 3); x.translate(s / 6, s / 6)
        const f = FORMAS[forma]
        x.fillStyle = color; x.fill(new Path2D(f.d), 'evenodd')
        if (f.centro) { x.fillStyle = f.centro; x.beginPath(); x.arc(0, 0, 1.2, 0, 6.283); x.fill() }
        return (sprites[k] = c)
      }
      const crear = (inicio) => {
        const t = tam[0] + Math.random() * (tam[1] - tam[0])
        const forma = formas[Math.floor(Math.random() * formas.length)]
        const p = { forma, ci: Math.floor(Math.random() * 64), t, a: 0.5 + Math.random() * 0.5,
          giro: Math.random() * 6.28, vg: (Math.random() - 0.5) * 1.2, fase: Math.random() * 6.28, osc: 6 + Math.random() * 16 }
        if (movimiento === 'sube') Object.assign(p, { x: Math.random() * w, y: inicio ? Math.random() * h : h + 20, v: -(10 + Math.random() * 16) })
        else if (movimiento === 'cruza' || movimiento === 'revolotea') Object.assign(p, { x: inicio ? Math.random() * w : -30, y: 80 + Math.random() * (h * 0.6), v: 22 + Math.random() * 26, vg: 0 })
        else Object.assign(p, { x: Math.random() * w, y: inicio ? Math.random() * h : -20, v: 12 + Math.random() * 18 })
        return p
      }
      const medir = () => {
        w = window.innerWidth; h = window.innerHeight
        cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        const n = w < 640 ? cantidad[0] : w < 1200 ? cantidad[1] : cantidad[2]
        ps = Array.from({ length: n }, () => crear(true))
      }
      let chispas = [], proximo = 2.5
      const estallar = () => {
        const cx = w * (0.15 + Math.random() * 0.7), cy = h * (0.12 + Math.random() * 0.25)
        const lista = estallidos.length ? estallidos : colores
        const color = lista[Math.floor(Math.random() * lista.length)]
        const n = w < 640 ? 22 : 34
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 6.283 + Math.random() * 0.2, v = 60 + Math.random() * 70
          chispas.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, color })
        }
      }
      const dibujar = (ahora) => {
        const dt = Math.min(0.05, (ahora - ultimo) / 1000); ultimo = ahora
        ctx.clearRect(0, 0, w, h)
        // En modo claro algunas fiestas usan tonos más fuertes (si no, se pierden sobre el fondo claro)
        const pal = claro && !document.documentElement.classList.contains('dark') ? { colores: claro.colores || colores, opacidad: claro.opacidad ?? opacidad } : { colores, opacidad }
        for (const p of ps) {
          p.fase += dt; p.giro += p.vg * dt
          let x = p.x, y = p.y, ancho = 1
          if (movimiento === 'cruza' || movimiento === 'revolotea') {
            p.x += p.v * dt; x = p.x; y = p.y + Math.sin(p.fase * (movimiento === 'revolotea' ? 1.6 : 3)) * (movimiento === 'revolotea' ? 18 : 6)
            if (movimiento === 'revolotea') ancho = 0.3 + 0.7 * Math.abs(Math.cos(p.fase * 9))
            if (p.x > w + 40) Object.assign(p, crear(false))
          } else { p.y += p.v * dt; y = p.y; x = p.x + Math.sin(p.fase) * p.osc; if (p.y > h + 30 || p.y < -40) Object.assign(p, crear(false)) }
          const img = sprite(p.forma, pal.colores[p.ci % pal.colores.length])
          if (!img) continue
          ctx.globalAlpha = Math.min(1, p.a * pal.opacidad)
          ctx.save(); ctx.translate(x, y); ctx.rotate(movimiento === 'cruza' || movimiento === 'revolotea' ? 0 : p.giro)
          if (ancho !== 1) ctx.scale(ancho, 1)
          ctx.drawImage(img, -p.t / 2, -p.t / 2, p.t, p.t); ctx.restore()
        }
        if (movimiento === 'fuegos') {
          proximo -= dt
          if (proximo <= 0) { estallar(); proximo = 5 + Math.random() * 5 }
          chispas = chispas.filter((c) => (c.vida -= dt / 1.5) > 0)
          for (const c of chispas) {
            c.vy += 40 * dt; c.vx *= 0.985; c.vy *= 0.985; c.x += c.vx * dt; c.y += c.vy * dt
            ctx.globalAlpha = Math.max(0, c.vida) * 0.8 * pal.opacidad; ctx.fillStyle = c.color
            ctx.beginPath(); ctx.arc(c.x, c.y, 1.6, 0, 6.283); ctx.fill()
          }
        }
        ctx.globalAlpha = 1
        raf = requestAnimationFrame(dibujar)
      }
      const visibilidad = () => { cancelAnimationFrame(raf); if (document.visibilityState === 'visible') { ultimo = performance.now(); raf = requestAnimationFrame(dibujar) } }
      medir(); raf = requestAnimationFrame(dibujar)
      window.addEventListener('resize', medir); document.addEventListener('visibilitychange', visibilidad)
      return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', medir); document.removeEventListener('visibilitychange', visibilidad) }
    }, [animado])
    if (!animado) return null
    return <canvas ref={lienzo} aria-hidden="true" className="tm-fondo"/>
  }
}

// ── Tarjetita del menú lateral: ilustración + saludo + cuenta regresiva al día clave ──
function crearSaludo({ svg: ilus, titulo, fecha, antes, dia, despues }) {
  return function Saludo() {
    const hoy = hoyLima()
    const [y, m, d] = hoy.split('-').map(Number)
    const hasta = (anio) => {
      const [fm, fd] = (typeof fecha === 'function' ? fecha(anio) : fecha).split('-').map(Number)
      return Math.round((Date.UTC(anio, fm - 1, fd) - Date.UTC(y, m - 1, d)) / 864e5)
    }
    let anio = y, dias = hasta(y)
    if (dias < -10) { anio = y + 1; dias = hasta(anio) }
    const sub = dias > 0 ? antes(dias) : dias === 0 ? dia : despues
    return (
      <div className="tm-lateral">
        <span aria-hidden="true" className="tm-lateral-ilus" dangerouslySetInnerHTML={{ __html: ilus }}/>
        <span className="min-w-0 leading-tight">
          <span className="block font-display text-[13px] font-semibold text-[var(--ink)]">{typeof titulo === 'function' ? titulo(dias, anio) : titulo}</span>
          <span className="block text-[11.5px] text-[var(--ink-muted)] mt-0.5">{sub}</span>
        </span>
      </div>
    )
  }
}

// ── Arma el módulo de una fiesta ──
export function crearTematica(c) {
  const zonas = {}
  if (c.luces) zonas.barra = crearLuces(c.luces)
  else if (c.banderin) zonas.barra = crearBanderin(c.banderin)
  if (c.accesorio) zonas.logo = crearAccesorio(c.accesorio)
  if (c.escena) zonas.escena = c.escena
  if (c.particulas) zonas.fondo = crearParticulas(c.particulas)
  if (c.saludo) zonas.lateral = crearSaludo(c.saludo)
  return {
    colores: c.colores,
    iconos: c.iconos,
    svgs: c.svgs,
    textos: c.textos || {},
    confeti: c.confeti || [],
    ilustracion: c.saludo?.svg || null,
    zonas,
  }
}
