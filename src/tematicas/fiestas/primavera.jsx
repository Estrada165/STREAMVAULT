import { crearTematica } from '../motor'
import { sunflower, butterfly, ladyBeetle, tulip } from '../fluent'

// Primavera (1 al 23 de septiembre): girasoles, mariposas que cruzan aleteando y una mariquita en el logo.
const svgs = { girasol: sunflower, mariposa: butterfly, mariquita: ladyBeetle, tulipan: tulip }

export const { colores, iconos, textos, zonas, confeti, ilustracion } = crearTematica({
  colores: { 1: '74 170 92', 2: '234 179 8', 3: '56 189 248' },
  svgs,
  iconos: { titulo: 'girasol', adorno: 'mariquita' },
  textos: {
    saludo: 'Llegó la primavera: girasoles, mariposas y mucho sol en tu panel.',
    nota: '<b>¡Feliz primavera!</b> Nuevas series para la nueva estación.',
    bot: '¡Feliz primavera! ¿Qué serie empezamos esta temporada?',
  },
  banderin: { formas: [{ ilus: sunflower }, 'hoja', { ilus: butterfly, tam: 0.9 }, 'hoja'], colores: ['#4CAF5C', '#86C491', '#22A06B'], cordel: '#7FB685' },
  accesorio: { svg: ladyBeetle, lugar: 'esquina' },
  particulas: { formas: [{ ilus: butterfly }], colores: ['#000'], movimiento: 'revolotea', cantidad: [3, 5, 7], tam: [16, 24], opacidad: 0.85 },
  saludo: {
    svg: sunflower, fecha: '09-23', titulo: 'Feliz primavera',
    antes: (n) => `Faltan ${n} días para el Día de la Primavera`, dia: '¡Feliz Día de la Primavera!', despues: 'Que florezcan las ventas',
  },
  confeti: ['#EAB308', '#4AAA5C', '#38BDF8'],
})
export { svgs }
