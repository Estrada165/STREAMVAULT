import { crearTematica } from '../motor'
import { sparklingHeart, loveLetter, twoHearts, heartWithRibbon } from '../fluent'

// San Valentín (1 al 14 de febrero): rosa y lila. Corazones que suben despacio.
const svgs = { corazon: sparklingHeart, carta: loveLetter, dos: twoHearts, lazo: heartWithRibbon }

export const { colores, iconos, textos, zonas, confeti, ilustracion } = crearTematica({
  colores: { 1: '236 72 153', 2: '139 92 246', 3: '251 113 133' },
  svgs,
  iconos: { titulo: 'corazon', adorno: 'dos' },
  textos: {
    saludo: 'Llegó el mes del amor: buen momento para ofrecer cuentas en pareja y combos para regalar.',
    nota: '<b>Mes del amor:</b> una cuenta compartida es el regalo ideal para tu pareja.',
    bot: 'Mes del amor: pregúntame por cuentas para regalar en pareja.',
  },
  banderin: { formas: [{ ilus: sparklingHeart }, 'corazon', { ilus: loveLetter, tam: 0.9 }, 'corazon'], colores: ['#A78BFA', '#F472B6'], cordel: '#E7A1C4' },
  accesorio: { svg: sparklingHeart, lugar: 'esquina' },
  particulas: { formas: ['corazon', 'corazon', { ilus: twoHearts }], colores: ['#F472B6', '#EC4899', '#F9A8D4', '#C4B5FD'], movimiento: 'sube', cantidad: [10, 16, 22], tam: [8, 14], opacidad: 0.6 },
  saludo: {
    svg: heartWithRibbon, fecha: '02-14', titulo: 'Mes del amor',
    antes: (n) => `Faltan ${n} días para San Valentín`, dia: '¡Feliz San Valentín!', despues: 'Gracias por tanto cariño',
  },
  confeti: ['#EC4899', '#F472B6', '#8B5CF6', '#C4B5FD'],
})
export { svgs }
