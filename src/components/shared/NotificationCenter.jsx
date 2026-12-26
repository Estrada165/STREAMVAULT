import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { Modal, EmptyState, SkeletonList } from '@/components/ui'
import { timeAgo } from '@/utils'
import { IconBell, IconDatabase, IconPackage, IconWallet, IconHeadphones, IconInfo, IconCheck, IconTrash, IconX } from '@/assets/icons'
import { useToast } from '@/components/ui'

const TYPE = {
  stock: { icon: IconDatabase, tone: 'text-[var(--status-red)] bg-[var(--status-red-bg)] border-[var(--status-red-border)]' },
  pedido: { icon: IconPackage, tone: 'text-[var(--b)] bg-[var(--b-soft)] border-[var(--b-line)]' },
  recarga: { icon: IconWallet, tone: 'text-[var(--a)] bg-[var(--a-soft)] border-[var(--a-line)]' },
  ticket: { icon: IconHeadphones, tone: 'text-[var(--status-yellow)] bg-[var(--status-yellow-bg)] border-[var(--status-yellow-border)]' },
}
const DEFAULT = { icon: IconInfo, tone: 'text-[var(--ink-muted)] bg-[var(--surface-overlay)] border-[var(--surface-border)]' }

/** A dónde lleva cada notificación al tocarla */
function targetOf(n, role) {
  if (role === 'proveedor') {
    if (n.type === 'stock') return ['/proveedor/stock', { productId: n.ref_id }]
    if (n.type === 'pedido') return ['/proveedor/pendientes']
    if (/ticket|soporte/i.test(n.title)) return ['/proveedor/soporte']
  }
  if (role === 'distribuidor') {
    if (/recarga|saldo/i.test(n.title + n.message)) return ['/saldo']
    if (/credencial|pedido/i.test(n.title + n.message)) return ['/dashboard']
    if (/ticket|soporte/i.test(n.title)) return ['/soporte']
  }
  return null
}

// Agrupa por día: Hoy, Ayer, Esta semana, Antes
function grupoDe(fecha) {
  const d = new Date(fecha), hoy = new Date()
  const dias = Math.floor((new Date(hoy.toDateString()) - new Date(d.toDateString())) / 864e5)
  return dias <= 0 ? 'Hoy' : dias === 1 ? 'Ayer' : dias < 7 ? 'Esta semana' : 'Antes'
}

export default function NotificationCenter({ open, onClose, onChange }) {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [list, setList] = useState(null)
  const [filtro, setFiltro] = useState('todas')
  const [saliendo, setSaliendo] = useState(() => new Set())

  useEffect(() => {
    if (!open || !profile) return
    setList(null); setFiltro('todas')
    supabase.from('notifications').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(60)
      .then(({ data }) => setList(data || []))
  }, [open, profile])

  async function markAll() {
    setList(l => l.map(n => ({ ...n, is_read: true })))
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', profile.id).eq('is_read', false)
    onChange?.()
  }

  async function openItem(n) {
    if (!n.is_read) {
      setList(l => l.map(x => x.id === n.id ? { ...x, is_read: true } : x))
      await supabase.from('notifications').update({ is_read: true }).eq('id', n.id)
      onChange?.()
    }
    const t = targetOf(n, profile.role)
    if (t) { onClose(); navigate(t[0], t[1] ? { state: t[1] } : undefined) }
  }

  // Borrar una (con una salida suave) o todas las leídas
  async function borrar(ids) {
    const antes = list
    setSaliendo(new Set(ids))
    await new Promise(r => setTimeout(r, 220))
    setList(l => l.filter(n => !ids.includes(n.id))); setSaliendo(new Set())
    const { error } = await supabase.from('notifications').delete().in('id', ids)
    if (error) { setList(antes); toast.error('No se pudo borrar. Falta ejecutar el SQL 013 en Supabase.'); return }
    onChange?.()
  }

  const unread = list?.filter(n => !n.is_read).length || 0
  const leidas = list?.filter(n => n.is_read).map(n => n.id) || []
  const visibles = (list || []).filter(n => filtro === 'todas' || !n.is_read)
  const grupos = []
  for (const n of visibles) {
    const g = grupoDe(n.created_at)
    if (grupos[grupos.length - 1]?.g !== g) grupos.push({ g, items: [] })
    grupos[grupos.length - 1].items.push(n)
  }

  return (
    <Modal open={open} onClose={onClose} title="Notificaciones" subtitle={unread ? `${unread} sin leer` : 'Estás al día'} maxWidth="max-w-md">
      {list?.length > 0 && (
        <div className="flex items-center gap-2 mb-3 -mt-1">
          <div className="inset flex p-0.5 gap-0.5" role="tablist" aria-label="Filtrar">
            {[['todas', 'Todas', list.length], ['sin-leer', 'Sin leer', unread]].map(([id, label, n]) => (
              <button key={id} role="tab" aria-selected={filtro === id} onClick={() => setFiltro(id)}
                className={`h-8 px-3 rounded-[.55rem] text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition-colors ${filtro === id ? 'bg-[var(--key)] text-[var(--ink)] shadow-[inset_0_1px_0_var(--hl),0_1px_0_var(--key-edge)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'}`}>
                {label}<span className="font-mono text-[10.5px] text-[var(--ink-faint)]">{n}</span>
              </button>
            ))}
          </div>
          <span className="ml-auto flex items-center gap-1">
            {unread > 0 && <button onClick={markAll} className="btn-ghost btn-sm !px-2.5" title="Marcar todo como leído"><IconCheck size={14} /><span className="hidden min-[400px]:inline">Leídas</span></button>}
            {leidas.length > 0 && <button onClick={() => borrar(leidas)} className="btn-ghost btn-sm !px-2.5 hover:!text-[var(--status-red)]" title="Borrar las leídas"><IconTrash size={14} /><span className="hidden min-[400px]:inline">Limpiar</span></button>}
          </span>
        </div>
      )}
      {!list ? <SkeletonList rows={4} /> : visibles.length === 0 ? (
        <EmptyState icon={IconBell} title={list.length ? 'Nada sin leer' : 'Sin notificaciones'} description={list.length ? 'Ya revisaste todo.' : 'Aquí te avisamos de stock bajo, pedidos por entregar, recargas y respuestas de soporte.'} />
      ) : (
        <div className="space-y-4">
          {grupos.map(({ g, items }) => (
            <section key={g}>
              <p className="eyebrow mb-1.5 px-1">{g}</p>
              <ul className="space-y-1.5">
                {items.map(n => {
                  const t = TYPE[n.type] || DEFAULT
                  return (
                    <li key={n.id} className={`notif-item group ${saliendo.has(n.id) ? 'saliendo' : ''} ${n.is_read ? '' : 'sin-leer'}`}>
                      <button onClick={() => openItem(n)} className="flex-1 min-w-0 flex items-start gap-3 px-3 py-2.5 text-left">
                        <span className={`w-9 h-9 rounded-xl border grid place-items-center flex-shrink-0 ${t.tone}`}><t.icon size={15} /></span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className={`text-[13.5px] truncate ${n.is_read ? 'font-medium text-[var(--ink-muted)]' : 'font-semibold text-[var(--ink)]'}`}>{n.title}</span>
                            {!n.is_read && <span className="notif-dot flex-shrink-0" />}
                          </span>
                          <span className="block text-[12.5px] text-[var(--ink-muted)] leading-snug mt-0.5 line-clamp-2">{n.message}</span>
                          <span className="block text-[11px] text-[var(--ink-faint)] mt-1">{timeAgo(n.created_at)}</span>
                        </span>
                      </button>
                      <button onClick={() => borrar([n.id])} className="notif-x" aria-label="Borrar notificación" title="Borrar"><IconX size={14} /></button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Modal>
  )
}
