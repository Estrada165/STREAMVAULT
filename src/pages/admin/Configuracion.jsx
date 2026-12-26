import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { PageHeader, Spinner, useToast } from '@/components/ui'
import { IconDollar } from '@/assets/icons'

// Configuración global (admin). Los tutoriales en video se quitaron: las guías interactivas
// de cada pantalla (botón «Guía») los reemplazan. La tabla `tutorials` queda en la base sin uso.
export default function AdminConfiguracion() {
  const toast = useToast()
  const [rate, setRate] = useState('3.50')
  const [rateLoading, setRateLoading] = useState(true)
  const [rateSaving, setRateSaving] = useState(false)

  useEffect(() => {
    supabase.from('settings').select('value').eq('key', 'exchange_rate').single()
      .then(({ data }) => { if (data) setRate(data.value); setRateLoading(false) })
  }, [])

  async function saveRate() {
    setRateSaving(true)
    await supabase.from('settings').update({ value: rate }).eq('key', 'exchange_rate')
    setRateSaving(false)
    toast.success(`Tipo de cambio: 1 USD = S/ ${rate}`)
  }

  const rateNum = parseFloat(rate) || 0

  return (
    <div>
      <PageHeader title="Configuración" subtitle="Ajustes globales de la plataforma" />

      <div className="max-w-md">
        {/* Tipo de cambio */}
        <section className="card card-sig p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-10 h-10 rounded-xl inset grid place-items-center text-[var(--ink-muted)]"><IconDollar size={18} /></span>
            <div>
              <h2 className="font-display font-semibold text-[var(--ink)]">Tipo de cambio</h2>
              <p className="text-xs text-[var(--ink-muted)]">Convierte dólares a soles en toda la app</p>
            </div>
          </div>
          {rateLoading ? <div className="sk h-12" /> : (
            <div className="space-y-4">
              <label className="inset flex items-center gap-2 px-4 py-3 focus-within:border-[var(--a)]">
                <span className="font-mono text-sm text-[var(--ink-faint)] whitespace-nowrap">1 USD =</span>
                <span className="font-mono text-lg text-[var(--ink-faint)]">S/</span>
                <input type="number" step="0.01" min="1" className="flex-1 min-w-0 bg-transparent outline-none font-mono text-2xl text-[var(--ink)]" value={rate} onChange={e => setRate(e.target.value)} aria-label="Soles por dólar" />
              </label>
              {rateNum > 0 && (
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[1, 5, 10].map(v => (
                    <div key={v} className="rounded-xl py-2 bg-[var(--surface-side)] border border-[var(--surface-border)]">
                      <p className="text-[11px] text-[var(--ink-faint)]">${v}</p>
                      <p className="font-mono text-sm text-[var(--ink)]">S/ {(v * rateNum).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              )}
              <button onClick={saveRate} disabled={rateSaving} className="btn-primary w-full">{rateSaving ? <Spinner size={16} /> : 'Guardar tipo de cambio'}</button>
            </div>
          )}
        </section>

      </div>
    </div>
  )
}
