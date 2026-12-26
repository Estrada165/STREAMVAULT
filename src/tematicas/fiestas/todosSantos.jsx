import { crearTematica, svg, datoSvg } from '../motor'
import { candle, dove, blossom, glowingStar, crescentMoon } from '../fluent'

// Día de los Muertos (1 y 2 de noviembre: Todos los Santos y Fieles Difuntos): sereno y cálido,
// lavanda y luz de vela. Suben lucecitas, velitas y palomas; cielo con media luna y brillo cálido abajo.
const almita = svg(`<defs><radialGradient id="tm-alm" cx=".5" cy=".4" r=".62"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#E4DCFF"/></radialGradient></defs>
  <ellipse cx="16" cy="6.2" rx="5.8" ry="1.7" fill="none" stroke="#FCD34D" stroke-width="1.4"/>
  <path d="M16 9c5 0 8 3.6 8 8 0 4-2 6-2 9-2-1.4-3-.6-4 .6-1-1.4-2-1.4-3 0-1-1.2-2-2-4-.6 0-3-2-5-2-9 0-4.4 3-8 7-8Z" fill="url(#tm-alm)"/>
  <circle cx="13.4" cy="16" r="1" fill="#6D5BA8"/><circle cx="18.6" cy="16" r="1" fill="#6D5BA8"/>
  <path d="M14.4 19c1 .9 2.2.9 3.2 0" stroke="#6D5BA8" stroke-width=".9" fill="none" stroke-linecap="round"/>`, '0 0 32 32')

const svgs = { vela: candle, paloma: dove, flor: blossom, estrella: glowingStar, almita, luna: crescentMoon }

function Cielo() {
  return (
    <div aria-hidden="true" className="tm-escena">
      <div className="tm-luz-vela"/>
      <img src={datoSvg(crescentMoon)} alt="" className="tm-luna absolute right-[8%] top-[84px] lg:top-[40px] w-[40px] md:w-[60px]"/>
    </div>
  )
}

export const { colores, iconos, textos, zonas, confeti, ilustracion } = crearTematica({
  colores: { 1: '139 92 246', 2: '245 158 11', 3: '252 211 77' },
  svgs,
  iconos: { titulo: 'vela', adorno: 'estrella', sello: 'flor' },
  textos: {
    saludo: 'Hoy encendemos una velita por quienes ya no están. Que su recuerdo nos acompañe con cariño.',
    nota: '<b>Feriado largo:</b> buen momento para ponerse al día con tus series.',
    bot: 'Feriado largo: buen momento para ponerse al día con tus series.',
  },
  banderin: { formas: ['flor', { ilus: candle, tam: 0.95 }, 'flor', { ilus: dove, tam: 0.9 }], colores: ['#C4B5FD', '#FCD34D', '#F9A8D4'], cordel: '#C2A878' },
  accesorio: { svg: candle, lugar: 'esquina' },
  particulas: {
    formas: ['orbe', 'orbe', 'orbe', { ilus: candle }, { ilus: almita }, { ilus: dove }], colores: ['#FCD34D', '#FDE68A', '#C4B5FD'],
    movimiento: 'sube', cantidad: [10, 15, 21], tam: [12, 22], opacidad: 0.7, claro: { colores: ['#D97706', '#F59E0B', '#7C3AED'], opacidad: 0.9 },
  },
  escena: Cielo,
  saludo: {
    svg: candle, fecha: '11-01',
    titulo: (dias) => (dias === -1 ? 'Día de los Fieles Difuntos' : 'Día de Todos los Santos'),
    antes: (n) => `Faltan ${n} días`, dia: 'Recordamos con cariño a quienes ya no están', despues: 'Su recuerdo nos acompaña siempre',
  },
  confeti: ['#C4B5FD', '#FCD34D', '#FFFFFF'],
})
export { svgs }
