import { crearTematica, svg, FORMAS } from '../motor'

// Fiestas Patrias (1 al 29 de julio): rojo y blanco. Banderines, escarapela en el logo y cantutas.
const svgs = {
  escarapela: svg(`<path d="M8 15 5 23l3.4-1L10 25l2-8ZM16 15l3 8-3.4-1L14 25l-2-8Z" fill="#D92027"/>
    <circle cx="12" cy="10" r="8" fill="#D92027"/><circle cx="12" cy="10" r="5.6" fill="#FFFFFF"/><circle cx="12" cy="10" r="3.2" fill="#D92027"/>
    <circle cx="12" cy="10" r="8" fill="none" stroke="#fff" stroke-opacity=".5" stroke-dasharray="1 1.6" stroke-width="1.2"/>`),
  bandera: svg(`<rect x="2.5" y="5" width="19" height="13" rx="1.6" fill="#FFFFFF" stroke="#E5E7EB" stroke-width=".8"/>
    <path d="M2.5 6.6A1.6 1.6 0 0 1 4.1 5H8.8v13H4.1a1.6 1.6 0 0 1-1.6-1.6ZM15.2 5h4.7a1.6 1.6 0 0 1 1.6 1.6v9.8a1.6 1.6 0 0 1-1.6 1.6h-4.7Z" fill="#D92027"/>`),
  cantuta: svg(`<path d="M12 22v-8" stroke="#4C9A5B" stroke-width="1.6" stroke-linecap="round"/><path transform="translate(12 9) scale(1.9)" d="${FORMAS.cantuta.d}" fill="#D92027"/>`),
}

export const { colores, iconos, textos, zonas, confeti, ilustracion } = crearTematica({
  colores: { 1: '217 32 39', 2: '160 20 30', 3: '217 32 39' },
  svgs,
  iconos: { titulo: 'bandera', adorno: 'escarapela' },
  textos: {
    saludo: '¡Felices Fiestas Patrias! Banderitas, escarapela y cantutas en tu panel. ¡Viva el Perú!',
    nota: '<b>¡Felices Fiestas Patrias!</b> Disfruta el feriado largo con tus plataformas.',
    bot: '¡Felices Fiestas Patrias! Aprovecha el feriado largo, pregúntame lo que quieras.',
  },
  banderin: { formas: ['bandera'], colores: ['#D92027', '#FFFFFF'], cordel: '#B4535A', borde: '#E5B5B8' },
  accesorio: { svg: svgs.escarapela, lugar: 'esquina' },
  particulas: { formas: [{ ilus: svgs.bandera }, { ilus: svgs.escarapela }, { ilus: svgs.cantuta }, 'confeti'], colores: ['#D92027', '#F87171', '#FFFFFF'], movimiento: 'cae', cantidad: [9, 14, 20], tam: [15, 23], opacidad: 0.7,
    claro: { colores: ['#D92027', '#F87171', '#B91C1C'], opacidad: 0.65 } },
  saludo: {
    svg: svgs.escarapela, fecha: '07-28', titulo: '¡Felices Fiestas Patrias!',
    antes: (n) => `Faltan ${n} días para el 28 de julio`, dia: '¡Viva el Perú!', despues: '¡Viva el Perú!',
  },
  confeti: ['#D92027', '#F87171', '#FFFFFF'],
})
export { svgs }
