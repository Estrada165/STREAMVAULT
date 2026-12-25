import { useEffect, useState } from 'react'
import { useTematica } from './store'
import { useDeco } from './motor'

// Lugar de la página donde la temática pone su decoración ("barra", "logo", "fondo", "lateral").
// Sin temática no dibuja nada. Las decoraciones no reciben toques (salvo el cordel del banderín).
export default function Ranura({ zona, ...props }) {
  const modulo = useTematica((s) => s.modulo)
  const [reducido, setReducido] = useState(() => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const f = () => setReducido(mq.matches)
    mq?.addEventListener?.('change', f)
    return () => mq?.removeEventListener?.('change', f)
  }, [])
  const fondoGuardado = useDeco('fondo')
  const Comp = modulo?.zonas?.[zona]
  if (!Comp || (zona === 'fondo' && fondoGuardado)) return null
  return <Comp animado={!reducido} {...props}/>
}
