import { crearTematica, svg } from '../motor'
import { enesimo } from '../calendario'
import { sparkles, glowingStar, trophy } from '../fluent'

// Black Friday (semana del viernes después del 4.º jueves de noviembre, hasta el Cyber Monday):
// negro y dorado, destellos que caen y etiquetas de oferta en el banderín.
const etiqueta = svg(`<path d="M3.5 4.5h9.2l7.8 7.8-8.2 8.2-7.8-7.8V4.5Z" fill="#111114" stroke="#E8B04B" stroke-width="1.4" stroke-linejoin="round"/>
  <circle cx="7.6" cy="8.6" r="1.5" fill="#E8B04B"/><path d="M10.4 15.6l4.2-4.2" stroke="#E8B04B" stroke-width="1.4" stroke-linecap="round"/>`)
const svgs = { brillo: sparkles, estrella: glowingStar, trofeo: trophy, etiqueta }
const viernes = (y) => { const j = enesimo(y, 11, 4, 4); return `11-${String(Number(j.slice(8)) + 1).padStart(2, '0')}` }

export const { colores, iconos, textos, zonas, confeti, ilustracion } = crearTematica({
  colores: { 1: '232 176 75', 2: '24 24 27', 3: '250 204 21' },
  svgs,
  iconos: { titulo: 'etiqueta', adorno: 'brillo' },
  textos: {
    saludo: 'Llegó la semana del Black Friday: buen momento para lanzar ofertas y combos.',
    nota: '<b>Semana Black Friday:</b> revisa las ofertas antes de que se acaben.',
    bot: 'Semana Black Friday: pregúntame por precios y stock antes de que se acabe.',
  },
  banderin: { formas: [{ ilus: etiqueta }, 'chispa', { ilus: glowingStar, tam: 0.85 }, 'chispa'], colores: ['#E8B04B', '#FACC15'], cordel: '#8A7A55' },
  accesorio: { svg: etiqueta, lugar: 'esquina' },
  particulas: { formas: ['chispa', 'orbe'], colores: ['#E8B04B', '#FACC15', '#FDE68A'], movimiento: 'cae', cantidad: [10, 16, 22], tam: [5, 10], opacidad: 0.7,
    claro: { colores: ['#B98226', '#D4A03C', '#A16207'], opacidad: 0.6 } },
  saludo: {
    svg: etiqueta, fecha: viernes, titulo: 'Semana Black Friday',
    antes: (n) => `Faltan ${n} días para el Black Friday`, dia: '¡Hoy es Black Friday!', despues: 'Aprovecha hasta el Cyber Monday',
  },
  confeti: ['#E8B04B', '#FACC15', '#FFFFFF', '#18181B'],
})
export { svgs }
