import { useSyncExternalStore } from 'react'
import { supabase } from '@/lib/supabase'
import { tematicaDeHoy, porId, setFechas, setAprobadas } from './calendario'
import './base.css'

// ── Qué temática se ve ──
// 1) El admin la deja en automático (según la fecha), fuerza una o las apaga todas
//    (settings.key = 'tematica', SQL 013). También aprueba fiestas y cambia fechas.
// 2) Para probar: ?tematica=navidad en la dirección (o ?tematica=ninguna), solo en esta pestaña.
// 3) El proveedor la apaga para su panel y su tienda (providers.tematicas_on) y cada persona
//    la apaga para sí misma (users.tematicas_on). Ver PermisoTematica en TematicaRuta.jsx.
export const MODULOS = {
  navidad: () => import('./fiestas/navidad.jsx'),
  'anio-nuevo': () => import('./fiestas/anioNuevo.jsx'),
  'san-valentin': () => import('./fiestas/sanValentin.jsx'),
  'dia-madre': () => import('./fiestas/diaMadre.jsx'),
  'dia-padre': () => import('./fiestas/diaPadre.jsx'),
  'fiestas-patrias': () => import('./fiestas/fiestasPatrias.jsx'),
  primavera: () => import('./fiestas/primavera.jsx'),
  halloween: () => import('./fiestas/halloween.jsx'),
  'todos-santos': () => import('./fiestas/todosSantos.jsx'),
  'black-friday': () => import('./fiestas/blackFriday.jsx'),
}

const CLAVE_PRUEBA = 'sv-tematica-prueba'
// Vista previa del admin (/vista-previa): fiesta fija solo en esa ventana, sin guardar nada
let VISTA = null
export function setVista(id) { VISTA = id || null; tematica.aplicar() }
export function deLaDireccion() {
  if (VISTA) return VISTA
  try {
    const p = new URLSearchParams(window.location.search).get('tematica')
    if (p) sessionStorage.setItem(CLAVE_PRUEBA, p)
    return sessionStorage.getItem(CLAVE_PRUEBA)
  } catch { return null }
}
export function setPrueba(id) {
  try { id ? sessionStorage.setItem(CLAVE_PRUEBA, id) : sessionStorage.removeItem(CLAVE_PRUEBA) } catch { /* nada */ }
  const url = new URL(window.location.href)
  if (url.searchParams.has('tematica')) { url.searchParams.delete('tematica'); window.history.replaceState(null, '', url) }
  tematica.aplicar()
}

const datoSvg = (s) => `url("data:image/svg+xml,${encodeURIComponent(String(s).replace(/\s+/g, ' '))}")`
const VARIABLES = ['--tm-1', '--tm-2', '--tm-3', '--tm-titulo', '--tm-adorno', '--tm-sello']

// ── Store mínimo (sin dependencias) ──
let estado = {
  ajuste: { modo: 'auto' },   // { modo: 'auto' | 'forzada' | 'apagada', id?, fechas?, aprobadas? }
  permitida: true,            // false si el proveedor o la persona la apagaron
  modulo: null,               // la fiesta cargada: { colores, iconos, svgs, textos, zonas }
  cargada: null,              // id de la fiesta cargada
  iniciada: false,
  sinTabla: false,            // falta ejecutar el SQL 013
}
let ultimoTurno = 0
const oyentes = new Set()
function set(parcial) { estado = { ...estado, ...parcial }; oyentes.forEach((f) => f()) }
const get = () => estado

export function useTematica(selector = (s) => s) {
  return useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f) }, () => selector(estado))
}

export function leerAjuste(valor) {
  if (!valor) return null
  try { const v = typeof valor === 'string' ? JSON.parse(valor) : valor; return v && typeof v === 'object' ? v : null } catch { return null }
}

export const tematica = {
  get,
  // La fiesta que corresponde según el admin (antes de los interruptores de proveedor y persona)
  vigente() {
    const prueba = deLaDireccion()
    if (prueba === 'ninguna') return null
    if (prueba && MODULOS[prueba]) return porId(prueba)
    const { ajuste } = get()
    if (ajuste.modo === 'apagada') return null
    if (ajuste.modo === 'forzada' && MODULOS[ajuste.id]) return porId(ajuste.id)
    return tematicaDeHoy()
  },
  enPrueba() { const p = deLaDireccion(); return !!p && (p === 'ninguna' || !!MODULOS[p]) },

  async iniciar() {
    if (get().iniciada) return
    set({ iniciada: true })
    tematica.aplicar()   // primero con la fecha, luego con el ajuste del admin
    const { data, error } = await supabase.from('settings').select('value').eq('key', 'tematica').maybeSingle()
    const v = leerAjuste(data?.value)
    if (v) tematica.guardado(v)
    else { if (error) set({ sinTabla: true }); tematica.aplicar() }
    // A la medianoche de Perú se vuelve a mirar el calendario (la app puede quedar abierta días)
    const programar = () => {
      const ahora = Date.now(), dia = 864e5
      const medianoche = Math.floor((ahora - 5 * 36e5) / dia) * dia + dia + 5 * 36e5
      setTimeout(() => { tematica.aplicar(); programar() }, Math.min(medianoche - ahora + 1500, 2 ** 31 - 1))
    }
    programar()
  },

  // Cuando el admin guarda (o al leer de la base)
  guardado(valor) {
    setFechas(valor.fechas); setAprobadas(valor.aprobadas)
    set({ ajuste: valor })
    tematica.aplicar()
  },

  setPermitida(permitida) {
    if (get().permitida === permitida) return
    set({ permitida })
    tematica.aplicar()
  },

  // Carga (solo) el módulo de la fiesta que se ve y marca <html>
  async aplicar() {
    const turno = ++ultimoTurno
    const t = tematica.vigente()
    // En modo prueba se ve aunque el proveedor o la persona la tengan apagada
    const id = t && MODULOS[t.id] && (get().permitida || tematica.enPrueba()) ? t.id : null
    if (!id) { set({ modulo: null, cargada: null }); return tematica.pintar() }
    if (get().cargada !== id) {
      let modulo = null
      try { modulo = await MODULOS[id]() } catch { /* sin conexión: sin temática */ }
      // Mientras se descargaba pudo cambiar algo (p. ej. llegó el interruptor apagado): manda lo último
      if (turno !== ultimoTurno) return
      set(modulo ? { modulo, cargada: id } : { modulo: null, cargada: null })
    }
    tematica.pintar()
  },

  // Pone la clase, el atributo y las variables CSS de la fiesta (o las quita)
  pintar() {
    const html = document.documentElement
    const { modulo, cargada } = get()
    html.classList.forEach((c) => { if (c.startsWith('tema-')) html.classList.remove(c) })
    if (!modulo || !cargada) {
      delete html.dataset.tematica
      VARIABLES.forEach((v) => html.style.removeProperty(v))
      return
    }
    html.classList.add(`tema-${cargada}`)
    html.dataset.tematica = cargada
    const { colores = {}, iconos = {}, svgs = {} } = modulo
    Object.entries(colores).forEach(([k, v]) => html.style.setProperty(`--tm-${k}`, v))
    const poner = (v, nombre) => (nombre && svgs[nombre] ? html.style.setProperty(v, datoSvg(svgs[nombre])) : html.style.removeProperty(v))
    poner('--tm-titulo', iconos.titulo)
    poner('--tm-adorno', iconos.adorno)
    poner('--tm-sello', iconos.sello || iconos.adorno)
  },
}
