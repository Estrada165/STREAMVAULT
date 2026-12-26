import { crearTematica } from '../motor'
import { enesimo } from '../calendario'
import { bouquet, rose, tulip, heartWithRibbon } from '../fluent'

// Día de la Madre (1 de mayo al 2.º domingo): rosas, tulipanes y pétalos que caen.
const svgs = { ramo: bouquet, rosa: rose, tulipan: tulip, corazon: heartWithRibbon }

export const { colores, iconos, textos, zonas, confeti, ilustracion } = crearTematica({
  colores: { 1: '232 72 104', 2: '212 160 60', 3: '134 179 140' },
  svgs,
  iconos: { titulo: 'ramo', adorno: 'rosa' },
  textos: {
    saludo: 'Este mes celebramos a las mamás. Una cuenta de streaming también es un buen regalo.',
    nota: '<b>Para mamá:</b> sus series y novelas favoritas, todo el mes.',
    bot: 'Mes de mamá: te ayudo a encontrar el regalo ideal.',
  },
  banderin: { formas: [{ ilus: rose }, 'hoja', { ilus: tulip }, 'hoja'], colores: ['#6B9E6F', '#86B38C'], cordel: '#C9A77A' },
  accesorio: { svg: rose, lugar: 'esquina' },
  particulas: { formas: ['petalo'], colores: ['#F43F5E', '#FB7185', '#FDA4AF', '#FECDD3', '#E8B04B'], movimiento: 'cae', cantidad: [12, 20, 28], tam: [7, 12], opacidad: 0.6 },
  saludo: {
    svg: bouquet, fecha: (y) => enesimo(y, 5, 0, 2).slice(5), titulo: 'Mes de mamá',
    antes: (n) => `Faltan ${n} días para el Día de la Madre`, dia: '¡Feliz Día de la Madre!', despues: 'Un abrazo a todas las mamás',
  },
  confeti: ['#F43F5E', '#E8B04B', '#FDA4AF', '#86B38C'],
})
export { svgs }
