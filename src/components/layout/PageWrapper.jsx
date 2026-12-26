import { useState, useEffect, useCallback, Suspense } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Sidebar, { BrandMark } from './Sidebar'
import ErrorBoundary from '@/components/ErrorBoundary'
import { AnnouncementPopup } from '@/components/shared/Announcements'
import AssistantLauncher from '@/components/shared/AssistantLauncher'
import { TourHost, RouteTours } from '@/components/shared/Tour'
import TematicaRuta from '@/tematicas/TematicaRuta'
import { InvitacionInstalar, AvisoVersion } from '@/components/shared/InstalarApp'
import Ranura from '@/tematicas/Ranura'
import { PageLoader } from '@/components/ui'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'
import { IconMenu, IconShoppingCart, IconBell, IconSun, IconMoon } from '@/assets/icons'
import { useTheme } from '@/context/ThemeContext'

function TemaEsquina() {
  const { isDark, toggle } = useTheme()
  return (
    <button onClick={toggle} className="tema-esquina btn-secondary btn-icon" aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} title={isDark ? 'Modo claro' : 'Modo oscuro'}>
      {isDark ? <IconSun size={17} /> : <IconMoon size={17} />}
    </button>
  )
}

export default function PageWrapper({ children }) {
  const { profile, provider, isDistribuidor, isProveedor } = useAuth()
  const { count: cartCount } = useCart()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  // Menú contraído en escritorio (se recuerda en este navegador)
  const [collapsed, setCollapsed] = useState(() => { try { return localStorage.getItem('sv-sidebar') === 'mini' } catch { return false } })
  const toggleCollapse = useCallback(() => setCollapsed(c => {
    try { localStorage.setItem('sv-sidebar', c ? 'full' : 'mini') } catch {}
    return !c
  }), [])
  const [ticketCount, setTicketCount] = useState(0)
  const [notifCount, setNotifCount] = useState(0)
  const [pendingCount, setPendingCount] = useState(0)

  // Contadores del menú. Todas las consultas van en paralelo (antes iban una tras otra).
  const fetchCounts = useCallback(async () => {
    if (!profile) return
    const head = { count: 'exact', head: true }
    const esProv = profile.role === 'proveedor' && provider?.id
    const [{ count: n }, tickets, pedidos, porActivar] = await Promise.all([
      supabase.from('notifications').select('*', head).eq('user_id', profile.id).eq('is_read', false),
      esProv ? supabase.from('support_tickets').select('*', head).eq('provider_id', provider.id).eq('status', 'abierto') : { count: 0 },
      esProv ? supabase.from('orders').select('*', head).eq('status', 'pendiente_credenciales') : { count: 0 },
      esProv ? supabase.from('users').select('*', head).eq('provider_id', provider.id).eq('role', 'distribuidor').eq('is_active', false) : { count: 0 },
    ])
    setNotifCount(n || 0)
    if (esProv) {
      const t = tickets.count || 0
      setTicketCount(t)
      // Bandeja de pendientes: pedidos por entregar + distribuidores por activar + tickets abiertos
      setPendingCount((pedidos.count || 0) + (porActivar.count || 0) + t)
    }
  }, [profile?.id, provider?.id])

  // En tiempo real, pero sin tráfico de más: el distribuidor solo escucha sus notificaciones;
  // las ráfagas (una compra crea varias filas) se juntan en una sola consulta, y con la pestaña
  // oculta no se consulta nada hasta volver.
  useEffect(() => {
    if (!profile) return
    fetchCounts()
    let t = null, pendiente = false
    const refrescar = () => {
      if (document.visibilityState !== 'visible') { pendiente = true; return }
      clearTimeout(t); t = setTimeout(fetchCounts, 400)
    }
    const alVolver = () => { if (document.visibilityState === 'visible' && pendiente) { pendiente = false; fetchCounts() } }
    let channel = supabase
      .channel(`realtime-counts-${profile.id}-${Math.random().toString(36).slice(2, 8)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${profile.id}` }, refrescar)
    if (isProveedor) {
      channel = channel
        // Tickets: solo los de su tienda. Pedidos: la tabla no guarda el proveedor, pero Supabase
        // aplica las políticas (RLS) a cada aviso, así que solo le llegan los pedidos de sus productos.
        .on('postgres_changes', { event: '*', schema: 'public', table: 'support_tickets', ...(provider?.id ? { filter: `provider_id=eq.${provider.id}` } : {}) }, refrescar)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, refrescar)
    }
    channel.subscribe()
    document.addEventListener('visibilitychange', alVolver)
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', alVolver); supabase.removeChannel(channel) }
  }, [fetchCounts, isProveedor, provider?.id])

  // Volver arriba al cambiar de página
  useEffect(() => { window.scrollTo({ top: 0 }) }, [location.pathname])

  const closeMenu = useCallback(() => setMenuOpen(false), [])
  // Con el menú del celular abierto se esconde el botón flotante del asistente (tapaba la cuenta)
  useEffect(() => { document.documentElement.classList.toggle('menu-abierto', menuOpen) }, [menuOpen])

  return (
    <div className={`layout-with-sidebar ${collapsed ? 'collapsed' : ''}`}>
      {menuOpen && <div className="scrim lg:hidden" onClick={closeMenu} />}
      <Sidebar open={menuOpen} onClose={closeMenu} badges={{ tickets: ticketCount, cart: cartCount, notifs: notifCount, pending: pendingCount }} collapsed={collapsed} onToggleCollapse={toggleCollapse} onCountsChange={fetchCounts} />
      {isDistribuidor && <AnnouncementPopup />}
      {isDistribuidor && <AssistantLauncher />}
      <TourHost />
      <RouteTours user={profile} />
      <TematicaRuta />
      <InvitacionInstalar />
      <AvisoVersion />
      <Ranura zona="fondo" />
      <Ranura zona="escena" />

      <main className="main-content">
        {/* Barra superior en móvil y tablet */}
        <header className="topbar">
          <button className="btn-secondary btn-icon relative" onClick={() => setMenuOpen(true)} aria-label={notifCount > 0 ? `Abrir menú, ${notifCount} notificaciones sin leer` : 'Abrir menú'} data-tour="menu-btn">
            <IconMenu size={18} />
            {notifCount > 0 && <span className="notif-ping" aria-hidden="true" />}
          </button>
          <div className="min-w-0 flex-1 flex justify-center"><BrandMark compact /></div>
          {isDistribuidor ? (
            <Link to="/carrito" className="btn-secondary btn-icon relative" aria-label={`Carrito, ${cartCount} productos`}>
              <IconShoppingCart size={18} />
              {cartCount > 0 && <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[var(--b)] text-white text-[11px] font-mono grid place-items-center animate-pop">{cartCount}</span>}
            </Link>
          ) : isProveedor ? (
            <Link to="/proveedor/soporte" className="btn-secondary btn-icon relative" aria-label="Soporte">
              <IconBell size={18} />
              {ticketCount > 0 && <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[var(--b)] text-white text-[11px] font-mono grid place-items-center">{ticketCount}</span>}
            </Link>
          ) : <span className="w-[2.625rem]" />}
          <Ranura zona="barra" />
        </header>
        <div className="tm-colgador"><Ranura zona="barra" /></div>

        <div key={location.pathname} className="relative px-4 py-6 sm:px-6 md:px-8 md:py-8 max-w-[1320px] mx-auto animate-fade-in">
          {/* Modo claro/oscuro: en PC va en la esquina superior derecha (en el celular, en el menú) */}
          <TemaEsquina />
          <ErrorBoundary resetKey={location.pathname}>
            <Suspense fallback={<PageLoader />}>
              {children}
            </Suspense>
          </ErrorBoundary>
        </div>
      </main>
    </div>
  )
}
