import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Toggle, useToast } from '@/components/ui'
import { IconPalette } from '@/assets/icons'
import { useTematica, tematica } from './store'
import { ventanaDe, proximaVentana, TEMATICAS, hoyLima, aprobada } from './calendario'
import { guardarInterruptor } from './TematicaRuta'
import { setDeco, useDeco, datoSvg } from './motor'

const fmt = (s) => new Date(`${s}T12:00:00`).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })

// Tarjeta de Configuración (proveedor) y Mi perfil (distribuidor):
//   proveedor    → prende/apaga la temática en su panel y en la tienda de sus distribuidores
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

  const vigente = tematica.vigente()
  const hoy = hoyLima()
  const proxima = !vigente && TEMATICAS.filter((t) => aprobada(t)).map((t) => ({ t, v: proximaVentana(t, hoy) })).sort((a, b) => a.v[0].localeCompare(b.v[0]))[0]
  const bloqueada = !isProveedor && !tiendaOn
  const ventana = vigente && ventanaDe(vigente, hoy)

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
        <span className="w-10 h-10 rounded-xl inset grid place-items-center text-[var(--a)] flex-shrink-0">
          {modulo?.ilustracion ? <img src={datoSvg(modulo.ilustracion)} alt="" className="w-7 h-7"/> : <IconPalette size={18}/>}
        </span>
        <div className="flex-1 min-w-0">
          <h2 className="font-display font-semibold text-[var(--ink)]">Temáticas festivas</h2>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            {isProveedor
              ? 'Decoración de temporada (Navidad, Año Nuevo, Fiestas Patrias…) en tu panel y en la tienda de tus distribuidores. Cada distribuidor puede apagarla para sí.'
              : 'Decoración de temporada (Navidad, Año Nuevo, Fiestas Patrias…) en tu panel. Solo cambia lo que ves tú.'}
          </p>
        </div>
        <Toggle checked={on && !bloqueada} onChange={cambiar} disabled={guardando || bloqueada}/>
      </div>

      <div className="mt-4 rounded-xl px-3.5 py-2.5 text-[12.5px] bg-[var(--surface-overlay)] border border-[var(--surface-border)] text-[var(--ink-muted)]">
        {bloqueada
          ? 'Tu proveedor apagó las temáticas en su tienda.'
          : vigente
            ? <>Temporada actual: <b className="font-semibold text-[var(--ink)]">{vigente.nombre}</b>{ventana && <> · hasta el {fmt(ventana[1])}</>}{!on && ' (apagada)'}</>
            : proxima ? <>Ahora no hay temporada. La próxima: <b className="font-semibold text-[var(--ink)]">{proxima.t.nombre}</b>, desde el {fmt(proxima.v[0])}.</> : 'Ahora no hay temporada activa.'}
      </div>

      {on && !bloqueada && vigente && (
        <div className="mt-3 grid sm:grid-cols-2 gap-2">
          <div className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 border border-[var(--surface-border)]">
            <span className="text-[12.5px] text-[var(--ink-muted)]">Animación de fondo</span>
            <Toggle checked={!fondoOff} onChange={(v) => setDeco('fondo', !v)}/>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 border border-[var(--surface-border)]">
            <span className="text-[12.5px] text-[var(--ink-muted)]">Banderín de arriba</span>
            <Toggle checked={!barraOff} onChange={(v) => setDeco('barra', !v)}/>
          </div>
          <p className="sm:col-span-2 text-[11px] text-[var(--ink-faint)]">Estos dos se recuerdan en este dispositivo.</p>
        </div>
      )}
    </section>
  )
}
