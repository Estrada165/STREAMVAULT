import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { PageHeader, Toggle, Spinner, Alert, useToast } from '@/components/ui'
import { IconCalendar, IconEdit, IconRefreshCw, IconEye, IconCheck, IconX, IconClock, IconPower, IconZap } from '@/assets/icons'
import { TEMATICAS, proximaVentana, ventanaDe, hoyLima, fechasPropias, aprobada } from '@/tematicas/calendario'
import { useTematica, tematica, deLaDireccion, setPrueba } from '@/tematicas/store'
import { guardarInterruptor } from '@/tematicas/TematicaRuta'
import VistaPreviaModal from '@/tematicas/VistaPreviaModal'
import { christmasTree, clinkingGlasses, sparklingHeart, bouquet, necktie, sunflower, jackOLantern, sparkles, candle } from '@/tematicas/fluent'

// Panel → Temáticas (solo admin): qué fiesta se ve, calendario, aprobar, cambiar fechas, probar y forzar.
const fmt = (s) => new Date(`${s}T12:00:00`).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })
const dias = (a, b) => Math.round((Date.parse(`${b}T12:00:00`) - Date.parse(`${a}T12:00:00`)) / 864e5)
const dato = (s) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`
const bandera = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="7" width="26" height="18" rx="3" fill="#fff" stroke="#E5E7EB"/><path d="M6 7h6.6v18H6a3 3 0 0 1-3-3V10a3 3 0 0 1 3-3ZM19.4 7H26a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6.6Z" fill="#D92027"/></svg>`
const META = {
  navidad: { ilus: christmasTree, de: '#D63A4A', a: '#2E8B57' },
  'anio-nuevo': { ilus: clinkingGlasses, de: '#E8B04B', a: '#7C3AED' },
  'san-valentin': { ilus: sparklingHeart, de: '#EC4899', a: '#8B5CF6' },
  'dia-madre': { ilus: bouquet, de: '#E84868', a: '#D4A03C' },
  'dia-padre': { ilus: necktie, de: '#2563EB', a: '#E8B04B' },
  'fiestas-patrias': { ilus: bandera, de: '#D92027', a: '#F4F4F5' },
  primavera: { ilus: sunflower, de: '#4AAA5C', a: '#EAB308' },
  halloween: { ilus: jackOLantern, de: '#EA7828', a: '#7C3AED' },
  'todos-santos': { ilus: candle, de: '#8B5CF6', a: '#F59E0B' },
  'black-friday': { ilus: sparkles, de: '#18181B', a: '#E8B04B' },
}

export default function AdminTematicas() {
  const toast = useToast()
  const { profile, provider, refreshProfile } = useAuth()
  const ajuste = useTematica((s) => s.ajuste)
  const sinTabla = useTematica((s) => s.sinTabla)
  useTematica((s) => s.cargada)   // repinta al cambiar la fiesta cargada
  const [guardando, setGuardando] = useState(false)
  const [editando, setEditando] = useState(null)   // { id, desde: 'AAAA-MM-DD', hasta: 'AAAA-MM-DD' }
  const [prueba, setPruebaLocal] = useState(deLaDireccion)
  const [propia, setPropia] = useState(profile?.tematicas_on !== false)
  const [vista, setVistaAbierta] = useState(null)   // id de la fiesta en vista previa
  useEffect(() => { tematica.iniciar() }, [])
  const hoy = hoyLima()
  const vigente = tematica.vigente()

  async function guardar(valor) {
    setGuardando(true)
    const { data, error } = await supabase.rpc('sv_admin_set_tematica', { p_valor: valor })
    setGuardando(false)
    if (error) { toast.error(/sv_admin_set_tematica|function|schema cache/i.test(error.message) ? 'Falta ejecutar el SQL 013 en Supabase' : error.message); return false }
    tematica.guardado(data || valor)
    return true
  }
  const base = () => ({ modo: ajuste.modo || 'auto', id: ajuste.id, fechas: ajuste.fechas || {}, aprobadas: ajuste.aprobadas || {} })
  async function cambiarModo(valor) {
    if (await guardar({ ...base(), ...valor }))
      toast.success(valor.modo === 'auto' ? 'Temática automática según la fecha' : valor.modo === 'apagada' ? 'Temáticas apagadas para todos' : 'Temática forzada para todos')
  }
  async function aprobar(t) {
    const aprobadas = { ...(ajuste.aprobadas || {}), [t.id]: !aprobada(t) }
    if (await guardar({ ...base(), aprobadas })) toast.success(aprobadas[t.id] ? `${t.nombre}: entrará sola en sus fechas` : `${t.nombre}: ya no entra sola`)
  }
  function editarFechas(t) { const [ini, fin] = proximaVentana(t, hoy); setEditando({ id: t.id, desde: ini, hasta: fin }) }
  async function guardarFechas(id, valor) {
    const fechas = { ...(ajuste.fechas || {}) }
    if (valor) fechas[id] = valor; else delete fechas[id]
    if (await guardar({ ...base(), fechas })) { toast.success(valor ? 'Fechas guardadas' : 'Fechas de siempre'); setEditando(null) }
  }
  function probar(id) {
    const nuevo = prueba === id ? null : id
    setPrueba(nuevo); setPruebaLocal(nuevo)
    if (nuevo) toast.success('Probando en tu panel, solo en esta pestaña. Recorre las pantallas para verla.')
  }
  async function cambiarPropia(on) {
    setPropia(on); tematica.setPermitida(on)
    try { await guardarInterruptor({ profile, provider, encendida: on }); refreshProfile?.() }
    catch (e) { toast.error(e.message); setPropia(!on); tematica.setPermitida(!on) }
  }

  // Orden: primero la que está en fecha, luego por la más próxima
  const lista = TEMATICAS.map((t) => ({ t, v: proximaVentana(t, hoy), ahora: !!ventanaDe(t, hoy) }))
    .sort((a, b) => (b.ahora - a.ahora) || a.v[0].localeCompare(b.v[0]))

  const MODOS = [
    ['auto', IconClock, 'Automática', 'Cada fiesta aprobada entra y sale sola en sus fechas.', { modo: 'auto' }],
    ['forzada', IconZap, 'Forzar', 'Todos ven la fiesta forzada, sin importar la fecha.', { modo: 'forzada', id: ajuste.id || vigente?.id || 'navidad' }],
    ['apagada', IconPower, 'Apagadas', 'Nadie ve temáticas.', { modo: 'apagada' }],
  ]
  const vm = vigente && META[vigente.id]

  return (
    <div>
      <PageHeader title="Temáticas" accent="festivas" subtitle="Decoración por temporada para proveedores y distribuidores. Cada proveedor y cada distribuidor puede apagarla en su configuración." />

      {sinTabla && <div className="mb-4"><Alert type="warning">No se pudo leer el ajuste. Ejecuta el SQL 013 en Supabase para guardar los cambios.</Alert></div>}

      <section className="card p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4 mb-4" data-tour="tm-modo">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="w-12 h-12 rounded-2xl inset grid place-items-center flex-shrink-0">
            {vm ? <img src={dato(vm.ilus)} alt="" className="w-8 h-8"/> : <IconPower size={20} className="text-[var(--ink-faint)]"/>}
          </span>
          <div className="min-w-0">
            <p className="eyebrow">{prueba ? 'Probando en esta pestaña' : 'Ahora se ve'}</p>
            <p className="font-display text-xl text-[var(--ink)] leading-tight truncate">{vigente ? vigente.nombre : 'Ninguna temática'}</p>
          </div>
        </div>
        <div className="md:w-[380px] flex-shrink-0">
          <div className="inset grid grid-cols-3 gap-1 p-1" role="radiogroup" aria-label="Modo">
            {MODOS.map(([id, Icono, nombre, , valor]) => {
              const on = (ajuste.modo || 'auto') === id
              return (
                <button key={id} type="button" role="radio" aria-checked={on} onClick={() => !on && cambiarModo(valor)} disabled={guardando}
                  className={`h-9 rounded-[.6rem] text-[.8125rem] font-semibold inline-flex items-center justify-center gap-1.5 border transition-all ${on ? 'bg-[var(--key)] text-[var(--ink)] border-[var(--surface-border-strong)] shadow-[inset_0_1px_0_var(--hl),0_2px_0_var(--key-edge)]' : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'}`}>
                  <Icono size={14}/>{nombre}
                </button>
              )
            })}
          </div>
          <p className="text-[11.5px] text-[var(--ink-faint)] mt-1.5 px-1">{MODOS.find((m) => m[0] === (ajuste.modo || 'auto'))?.[3]}</p>
        </div>
      </section>

      <section className="card p-4 sm:p-5 mb-5 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[var(--ink)]">Verla en mi panel</p>
          <p className="text-[12px] text-[var(--ink-faint)]">Solo para ti. No cambia lo que ven proveedores y distribuidores.</p>
        </div>
        <Toggle checked={propia} onChange={cambiarPropia}/>
      </section>

      <div className="grid md:grid-cols-2 gap-3.5">
        {lista.map(({ t, v: [ini, fin], ahora }) => {
          const m = META[t.id] || {}
          const forzada = ajuste.modo === 'forzada' && ajuste.id === t.id
          const faltan = dias(hoy, ini)
          const ok = aprobada(t)
          return (
            <article key={t.id} className="card !p-0 overflow-hidden" style={{ background: 'var(--surface-raised)', borderColor: ahora ? 'var(--a-line)' : undefined }}>
              <span aria-hidden className="block h-1" style={{ background: `linear-gradient(90deg, ${m.de}, ${m.a})` }}/>
              <div className="p-4 flex gap-3">
                <span className="w-12 h-12 rounded-2xl flex-shrink-0 grid place-items-center" style={{ background: `linear-gradient(135deg, ${m.de}22, ${m.a}22)` }}>
                  {m.ilus && <img src={dato(m.ilus)} alt="" className="w-8 h-8"/>}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display font-semibold text-[1.02rem] text-[var(--ink)] leading-tight">{t.nombre}</p>
                    {ahora
                      ? <span className="badge badge-green flex-shrink-0">En fecha</span>
                      : <span className="badge flex-shrink-0 font-mono">en {faltan} {faltan === 1 ? 'día' : 'días'}</span>}
                  </div>
                  {editando?.id === t.id ? (
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      <label className="text-[11px] font-semibold text-[var(--ink-faint)]">Desde<input type="date" value={editando.desde} onChange={(e) => setEditando({ ...editando, desde: e.target.value })} className="input !h-9 !py-0 !px-2 !text-[12.5px] mt-1"/></label>
                      <label className="text-[11px] font-semibold text-[var(--ink-faint)]">Hasta<input type="date" value={editando.hasta} onChange={(e) => setEditando({ ...editando, hasta: e.target.value })} className="input !h-9 !py-0 !px-2 !text-[12.5px] mt-1"/></label>
                      <button onClick={() => guardarFechas(t.id, { desde: editando.desde.slice(5), hasta: editando.hasta.slice(5) })} disabled={guardando || !editando.desde || !editando.hasta} className="btn-primary btn-sm justify-center">{guardando ? <Spinner size={14}/> : <><IconCheck size={14}/>Guardar</>}</button>
                      <button onClick={() => setEditando(null)} className="btn-secondary btn-sm justify-center"><IconX size={14}/>Cancelar</button>
                    </div>
                  ) : (
                    <p className="mt-1 text-[12.5px] text-[var(--ink-muted)] flex items-center gap-1.5 flex-wrap">
                      <IconCalendar size={13} className="text-[var(--ink-faint)] flex-shrink-0"/>
                      <span className="font-mono text-[12px]">{fmt(ini)} 00:00 → {fmt(fin)} 23:59</span>
                      <button onClick={() => editarFechas(t)} aria-label={`Cambiar fechas de ${t.nombre}`} title="Cambiar fechas" className="w-7 h-7 rounded-full inline-grid place-items-center text-[var(--a)] hover:bg-[var(--a-soft)]"><IconEdit size={13}/></button>
                      {fechasPropias(t.id) && <button onClick={() => guardarFechas(t.id, null)} aria-label="Volver a las fechas de siempre" title="Volver a las fechas de siempre" className="w-7 h-7 rounded-full inline-grid place-items-center text-[var(--ink-faint)] hover:bg-[var(--surface-overlay)]"><IconRefreshCw size={13}/></button>}
                    </p>
                  )}
                  <p className="text-[12px] text-[var(--ink-faint)] mt-1.5 leading-snug">{t.idea}</p>
                </div>
              </div>
              <div className="px-4 pb-4 flex items-center gap-2">
                <span className="inline-flex items-center gap-2 mr-auto text-[12px] font-semibold text-[var(--ink-muted)]" title="Si está activa, entra sola en sus fechas">
                  <Toggle checked={ok} onChange={() => aprobar(t)} disabled={guardando}/><span className="hidden min-[400px]:inline">{ok ? 'Automática' : 'Sin aprobar'}</span>
                </span>
                {prueba === t.id
                  ? <button onClick={() => probar(t.id)} className="btn-sm btn-accent" title="Dejar de probar en mi panel"><IconX size={14}/>Probando</button>
                  : <button onClick={() => setVistaAbierta(t.id)} className="btn-sm btn-secondary" title="Ver como proveedor o distribuidor, en celular o PC"><IconEye size={14}/>Probar</button>}
                <button onClick={() => cambiarModo({ modo: 'forzada', id: t.id })} disabled={guardando || forzada} className={`btn-sm ${forzada ? 'btn-primary' : 'btn-secondary'}`}>
                  <IconZap size={14}/>{forzada ? 'Forzada' : 'Forzar'}
                </button>
              </div>
            </article>
          )
        })}
      </div>
      {vista && <VistaPreviaModal tematicaId={vista} onClose={() => setVistaAbierta(null)} onProbarEnPanel={(id) => { setVistaAbierta(null); if (prueba !== id) probar(id) }} />}
      <p className="text-[11.5px] text-[var(--ink-faint)] mt-4 px-1">Horas de Perú. <b className="font-semibold">Probar</b>: vista previa como proveedor o distribuidor (celular o PC), sin cerrar sesión. <b className="font-semibold">Automática</b>: entra sola en sus fechas. <b className="font-semibold">Forzar</b>: la ven todos ahora.</p>
    </div>
  )
}
