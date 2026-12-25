import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Toggle, useToast } from '@/components/ui'
import { IconPalette, IconImage, IconCalendar } from '@/assets/icons'
import { useTematica, tematica } from './store'
import { ventanaDe, proximaVentana, TEMATICAS, hoyLima, aprobada } from './calendario'
import { guardarInterruptor } from './TematicaRuta'
import { setDeco, useDeco, datoSvg } from './motor'

const fmt = (s) => new Date(`${s}T12:00:00`).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })

function Opcion({ icono: Icono, titulo, texto, activa, onChange }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl px-3 py-2.5 border transition-colors ${activa ? 'border-[var(--surface-border-strong)] bg-[var(--surface-raised)]' : 'border-[var(--surface-border)] bg-[var(--surface-overlay)]'}`}>
      <span className={`w-8 h-8 rounded-lg grid place-items-center flex-shrink-0 ${activa ? 'text-[var(--a)] bg-[var(--a-soft)]' : 'text-[var(--ink-faint)] bg-[var(--surface-raised)]'}`}><Icono size={15}/></span>
      <span className="flex-1 min-w-0 leading-tight">
        <span className="block text-[13px] font-semibold text-[var(--ink)]">{titulo}</span>
        <span className="block text-[11.5px] text-[var(--ink-faint)] mt-0.5">{texto}</span>
      </span>
      <Toggle checked={activa} onChange={onChange}/>
    </div>
  )
}

// Tarjeta de Configuración (proveedor) y Mi perfil (distribuidor):
//   proveedor    → prende/apaga la temática en su panel y en el de sus distribuidores
//   distribuidor → la prende/apaga solo para sí (si su proveedor la dejó prendida)
export default function TarjetaTematica() {
  const toast = useToast()
  const { profile, provider, isProveedor, refreshProfile } = useAuth()
  const modulo = useTematica((s) => s.modulo)
  useTematica((s) => s.ajuste)
  useEffect(() => { tematica.iniciar() }, [])
  const tiendaOn = provider?.tematicas_on !== false
  const valor = isProveedor ? tiendaOn : profile?.tematicas_on !== false
  const [on, setOn] = useState(valor)
  const [guardando, setGuardando] = useState(false)
  useEffect(() => setOn(valor), [valor])
  const fondoOff = useDeco('fondo')
  const barraOff = useDeco('barra')

  const hoy = hoyLima()
  const vigente = tematica.vigente()
  const ventana = vigente && ventanaDe(vigente, hoy)
  const proximas = TEMATICAS.filter((t) => aprobada(t) && t.id !== vigente?.id)
    .map((t) => ({ t, v: proximaVentana(t, hoy) })).sort((a, b) => a.v[0].localeCompare(b.v[0])).slice(0, 3)
  const bloqueada = !isProveedor && !tiendaOn
  const activa = on && !bloqueada
  const colores = modulo?.colores
  const fondo = activa && vigente && colores
    ? { background: `linear-gradient(135deg, rgb(${colores[1]} / .16), rgb(${colores[2]} / .12))`, borderColor: `rgb(${colores[1]} / .35)` }
    : undefined

  async function cambiar(nuevo) {
    setOn(nuevo); setGuardando(true)
    tematica.setPermitida(nuevo && (isProveedor || tiendaOn))
    try {
      await guardarInterruptor({ profile, provider, encendida: nuevo })
      await refreshProfile?.()
      toast.success(nuevo ? 'Temáticas activadas' : 'Temáticas apagadas')
    } catch (e) {
      setOn(!nuevo); tematica.setPermitida(!nuevo && (isProveedor || tiendaOn))
      toast.error(e.message)
    } finally { setGuardando(false) }
  }

  return (
    <section className="card p-5 sm:p-6" data-tour="cfg-tematica">
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-xl inset grid place-items-center text-[var(--a)] flex-shrink-0"><IconPalette size={18}/></span>
        <div className="flex-1 min-w-0">
          <h2 className="font-display font-semibold text-[var(--ink)]">Temáticas festivas</h2>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            {isProveedor
              ? 'Decoración de temporada en tu panel y en el de tus distribuidores. Puedes apagarla cuando quieras; cada distribuidor también puede apagarla para sí.'
              : 'Decoración de temporada en tu panel. Solo cambia lo que ves tú.'}
          </p>
        </div>
      </div>

      {/* Temporada: se pinta con los colores de la fiesta */}
      <div className="mt-4 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-overlay)] p-3.5 flex items-center gap-3 transition-colors" style={fondo}>
        <span className="w-12 h-12 rounded-xl grid place-items-center flex-shrink-0 bg-[var(--surface-raised)] shadow-[0_4px_12px_var(--shadow-soft)]">
          {activa && modulo?.ilustracion ? <img src={datoSvg(modulo.ilustracion)} alt="" className="w-8 h-8"/> : <IconCalendar size={18} className="text-[var(--ink-faint)]"/>}
        </span>
        <div className="flex-1 min-w-0">
          <p className="eyebrow">{bloqueada ? 'Apagada por tu proveedor' : vigente ? 'Temporada actual' : 'Sin temporada ahora'}</p>
          <p className="font-display font-semibold text-[var(--ink)] leading-tight truncate">
            {bloqueada ? 'Tu proveedor las apagó' : vigente ? vigente.nombre : proximas[0] ? `Próxima: ${proximas[0].t.nombre}` : 'Ninguna programada'}
          </p>
          <p className="text-[11.5px] text-[var(--ink-muted)] mt-0.5">
            {bloqueada ? 'Cuando las prenda, las verás aquí.' : vigente && ventana ? `Hasta el ${fmt(ventana[1])}${on ? '' : ' · apagada'}` : proximas[0] ? `Desde el ${fmt(proximas[0].v[0])}` : ''}
          </p>
        </div>
        <div className="flex flex-col items-center gap-1 flex-shrink-0">
          <Toggle checked={activa} onChange={cambiar} disabled={guardando || bloqueada}/>
          <span className="text-[10.5px] font-semibold text-[var(--ink-faint)]">{activa ? 'Prendida' : 'Apagada'}</span>
        </div>
      </div>

      {activa && vigente && (
        <div className="mt-3 grid sm:grid-cols-2 gap-2">
          <Opcion icono={IconImage} titulo="Animación de fondo" texto="Nieve, confeti, pétalos…" activa={!fondoOff} onChange={(v) => setDeco('fondo', !v)}/>
          <Opcion icono={IconPalette} titulo={vigente.id === 'navidad' ? 'Luces de arriba' : 'Banderín de arriba'} texto="También se guarda tocándolo" activa={!barraOff} onChange={(v) => setDeco('barra', !v)}/>
          <p className="sm:col-span-2 text-[11px] text-[var(--ink-faint)] px-1">Estas dos opciones se recuerdan en este dispositivo.</p>
        </div>
      )}

      {!bloqueada && proximas.length > 0 && (
        <div className="mt-4">
          <p className="eyebrow mb-2">Próximas temporadas</p>
          <div className="flex flex-wrap gap-1.5">
            {proximas.map(({ t, v }) => (
              <span key={t.id} className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11.5px] font-semibold text-[var(--ink-muted)] bg-[var(--surface-overlay)] border border-[var(--surface-border)]">
                {t.nombre}<span className="font-mono text-[10.5px] text-[var(--ink-faint)]">{fmt(v[0])}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
