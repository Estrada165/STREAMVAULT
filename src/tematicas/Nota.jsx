import { useTematica } from './store'
import { datoSvg } from './motor'

// Notita de temporada (carrito, inicio de sesión…). Sin fiesta no muestra nada.
export default function NotaTematica({ className = '' }) {
  const modulo = useTematica((s) => s.modulo)
  const nota = modulo?.textos?.nota
  if (!nota) return null
  return (
    <div className={`tm-nota ${className}`}>
      {modulo.ilustracion && <img src={datoSvg(modulo.ilustracion)} alt=""/>}
      <span dangerouslySetInnerHTML={{ __html: nota }}/>
    </div>
  )
}
