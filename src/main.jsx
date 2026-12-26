import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { CartProvider } from '@/context/CartContext'
import AppRouter from '@/router/AppRouter'
import { ToastProvider } from '@/components/ui/feedback'
import ErrorBoundary from '@/components/ErrorBoundary'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@/styles/globals.css'
import { iniciarPWA } from '@/lib/pwa'

// Vista previa de temáticas del admin (va dentro de un iframe, con su propio enrutador de ejemplo)
const VistaPreviaApp = React.lazy(() => import('@/tematicas/VistaPrevia'))
const esVista = window.location.pathname.startsWith('/vista-previa')
if (!esVista) iniciarPWA()

ReactDOM.createRoot(document.getElementById('root')).render(esVista ? (
  <React.StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <React.Suspense fallback={null}><VistaPreviaApp /></React.Suspense>
      </ToastProvider>
    </ThemeProvider>
  </React.StrictMode>
) : (
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <ToastProvider>
              <ErrorBoundary>
                <AppRouter />
              </ErrorBoundary>
            </ToastProvider>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
))
