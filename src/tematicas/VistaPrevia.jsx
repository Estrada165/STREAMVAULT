import { useContext, useEffect, useMemo, useState } from 'react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AuthContext, AuthProvider } from '@/context/AuthContext'
import { CartProvider } from '@/context/CartContext'
import PageWrapper from '@/components/layout/PageWrapper'
import ProductCard from '@/components/shared/ProductCard'
import { PageHeader, StatCard, Tabs, Modal, EmptyState, Spinner } from '@/components/ui'
import { IconPackage, IconWallet, IconUsers, IconTrendingUp, IconPlus, IconBell, IconShoppingCart, IconClock } from '@/assets/icons'
import { setVista } from './store'
import NotaTematica from './Nota'

// ═══════════════════════════════════════════════════════════════
// Vista previa de temáticas (solo admin): /vista-previa?rol=proveedor&tematica=navidad
// Se abre dentro de un iframe desde Panel → Temáticas. Muestra el panel de un proveedor o de un
// distribuidor con datos de ejemplo, sin cerrar sesión y sin tocar datos reales: el menú navega
// entre pantallas de ejemplo (MemoryRouter) y nada se guarda.
// ═══════════════════════════════════════════════════════════════
window.__svVista = true   // sin guías automáticas dentro de la vista previa

const PRODUCTOS = [
  ['Netflix', 'Netflix · 1 perfil', 3.5, 'netflix.png', 8], ['Disney+', 'Disney+ · Cuenta completa', 6, 'disney.png', 3],
  ['Max', 'Max · 1 perfil', 3, 'hbo.png', 12], ['Prime Video', 'Prime Video · 1 perfil', 2.5, 'prime.png', 0],
  ['Spotify', 'Spotify · Premium 1 mes', 2.8, 'spotify.png', 5], ['YouTube', 'YouTube Premium', 3.2, 'youtube.png', 7],
].map(([plat, name, price, logo, stock], i) => ({
  id: `demo-${i}`, name, price_usd: price, duration_days: 30, delivery_type: 'perfil', delivery_mode: 'stock', is_active: true,
  platforms: { name: plat, logo_filename: logo }, is_renewable: i % 2 === 0, code_bot: { enabled: i === 0 }, _stock: stock,
}))

function Demo({ titulo, acento, subtitulo, children }) {
  return <div><PageHeader title={titulo} accent={acento} subtitle={subtitulo} />{children}</div>
}

function ModalEjemplo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="btn-primary" onClick={() => setOpen(true)}><IconPlus size={16} />Nuevo producto</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Nuevo producto" subtitle="Así se ven los formularios con la temática."
        footer={<><button className="btn-secondary" onClick={() => setOpen(false)}>Cancelar</button><button className="btn-primary" onClick={() => setOpen(false)}>Guardar</button></>}>
        <div className="space-y-4">
          {['Nombre', 'Plataforma', 'Precio (USD)', 'Duración (días)', 'Descripción', 'Instrucciones', 'Garantía'].map((l) => (
            <label key={l} className="block"><span className="label">{l}</span><input className="input" placeholder={l} /></label>
          ))}
        </div>
      </Modal>
    </>
  )
}

function Lista({ filas = 5 }) {
  return (
    <div className="card divide-y divide-[var(--surface-border)]" data-tour="lista">
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="flex items-center gap-3 p-4">
          <span className="w-10 h-10 rounded-xl inset grid place-items-center text-[var(--ink-faint)]"><IconPackage size={16} /></span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[var(--ink)] truncate">{PRODUCTOS[i % PRODUCTOS.length].name}</p>
            <p className="text-xs text-[var(--ink-muted)]">cliente{i + 1}@correo.com · hace {i + 1} h</p>
          </div>
          <span className={`badge ${i % 3 === 0 ? 'badge-violet' : 'badge-green'}`}>{i % 3 === 0 ? 'Pendiente' : 'Entregado'}</span>
        </div>
      ))}
    </div>
  )
}

function Productos({ tienda }) {
  return (
    <div className="grid gap-4 grid-cols-1 min-[520px]:grid-cols-2 xl:grid-cols-3">
      {PRODUCTOS.map((p) => <ProductCard key={p.id} product={p} stockCount={p._stock} exchangeRate={3.75} onBuy={tienda ? () => {} : undefined} />)}
    </div>
  )
}

function Inicio({ rol }) {
  const [tab, setTab] = useState('hoy')
  return (
    <Demo titulo={rol === 'proveedor' ? 'Hola,' : 'Mis'} acento={rol === 'proveedor' ? 'Proveedor' : 'pedidos'} subtitulo="Pantalla de ejemplo con datos ficticios.">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-5">
        <StatCard label="Ventas hoy" value="S/ 245" icon={IconTrendingUp} color="green" sub="+12% vs ayer" highlight />
        <StatCard label="Pedidos" value="18" icon={IconPackage} color="violet" />
        <StatCard label={rol === 'proveedor' ? 'Distribuidores' : 'Saldo'} value={rol === 'proveedor' ? '24' : '$25.00'} icon={rol === 'proveedor' ? IconUsers : IconWallet} color="yellow" />
        <StatCard label="Por vencer" value="3" icon={IconClock} color="red" />
      </div>
      <Tabs className="mb-4" active={tab} onChange={setTab} tabs={[{ id: 'hoy', label: 'Hoy' }, { id: 'semana', label: 'Semana' }, { id: 'mes', label: 'Mes' }]} />
      <Lista />
    </Demo>
  )
}

function Pantalla({ rol }) {
  const { pathname } = useLocation()
  if (rol === 'proveedor') {
    if (pathname === '/proveedor') return <Inicio rol={rol} />
    if (pathname.startsWith('/proveedor/productos')) return <Demo titulo="Mis" acento="productos" subtitulo="Abre el formulario para ver los modales."><div className="mb-4"><ModalEjemplo /></div><Productos /></Demo>
    if (pathname.startsWith('/proveedor/avisos')) return <Demo titulo="Avisos"><EmptyState icon={IconBell} title="Sin avisos" description="Así se ve una pantalla vacía." /></Demo>
    return <Demo titulo={nombreDe(pathname)} subtitulo="Pantalla de ejemplo."><Lista /></Demo>
  }
  if (pathname === '/tienda') return <Demo titulo="Tienda" acento="de ejemplo" subtitulo="Así ven tus distribuidores los productos."><Productos tienda /></Demo>
  if (pathname === '/dashboard') return <Inicio rol={rol} />
  if (pathname === '/carrito') return (
    <Demo titulo="Carrito">
      <div className="grid lg:grid-cols-[1fr_360px] gap-5">
        <Lista filas={3} />
        <aside className="card p-5 space-y-4" data-tour="cart-summary">
          <h2 className="font-display font-semibold text-lg">Resumen</h2>
          <NotaTematica />
          <div className="flex justify-between font-mono text-[var(--ink)]"><span>Total</span><span>$9.30</span></div>
          <button className="btn-primary w-full justify-center"><IconShoppingCart size={16} />Comprar</button>
        </aside>
      </div>
    </Demo>
  )
  return <Demo titulo={nombreDe(pathname)} subtitulo="Pantalla de ejemplo."><Lista /></Demo>
}
const nombreDe = (p) => { const s = p.split('/').filter(Boolean).pop() || 'Inicio'; return s[0].toUpperCase() + s.slice(1) }

function Vista() {
  const real = useContext(AuthContext)
  const params = new URLSearchParams(window.location.search)
  const rol = params.get('rol') === 'distribuidor' ? 'distribuidor' : 'proveedor'
  const id = params.get('tematica')
  useEffect(() => { setVista(id || 'ninguna') }, [id])

  const falso = useMemo(() => {
    const provider = { id: 'vista-prov', user_id: 'vista-prov-user', slug: 'ejemplo', display_name: 'Tienda de ejemplo', logo_url: '', is_active: true, expires_at: new Date(Date.now() + 90 * 864e5).toISOString(), tematicas_on: true, assistant: { enabled: true, name: 'Lu' } }
    const profile = { id: `vista-${rol}`, email: `${rol}@ejemplo.pe`, full_name: rol === 'proveedor' ? 'Proveedor' : 'Distribuidor', role: rol, provider_id: 'vista-prov', is_active: true, tematicas_on: true }
    return { ...real, profile, provider, isAdmin: false, isProveedor: rol === 'proveedor', isDistribuidor: rol === 'distribuidor', isActive: true, isProviderActive: true, refreshProfile: async () => {} }
  }, [real, rol])

  if (real.loading) return <div className="min-h-screen grid place-items-center"><Spinner size={24} /></div>
  if (real.profile?.role !== 'admin') return <div className="min-h-screen grid place-items-center text-sm text-[var(--ink-muted)]">Solo el administrador puede ver la vista previa.</div>

  return (
    <AuthContext.Provider value={falso}>
      <CartProvider>
        <MemoryRouter initialEntries={[rol === 'proveedor' ? '/proveedor' : '/tienda']}>
          <PageWrapper>
            <Routes><Route path="*" element={<Pantalla rol={rol} />} /></Routes>
          </PageWrapper>
        </MemoryRouter>
      </CartProvider>
    </AuthContext.Provider>
  )
}

export default function VistaPreviaApp() {
  return <AuthProvider><Vista /></AuthProvider>
}
