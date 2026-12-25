import { crearTematica, svg } from '../motor'
import { jackOLantern, ghost, bat, blackCat } from '../fluent'

// Halloween (1 al 31 de octubre): naranja, morado y noche. Murciélagos que cruzan de vez en cuando.
const sombrero = svg(`<ellipse cx="20" cy="29.5" rx="17.5" ry="3.8" fill="#2B2238"/>
  <path d="M11 28.5C12.5 21 15.5 12 22 5.5c1.5-1.5 4-2.6 6-2.2-2.4 1.6-3.8 3.6-4.2 6.4C23 15 26 22 29.5 28.5Z" fill="#3B2A55"/>
  <path d="M11.4 25.4h17.8l.7 3.2H10.7Z" fill="#EA7828"/>
  <rect x="17.4" y="24.7" width="5.2" height="4.6" rx=".9" fill="none" stroke="#FDE68A" stroke-width="1.3"/>`, '0 0 40 34')
const svgs = { calabaza: jackOLantern, fantasma: ghost, murcielago: bat, gato: blackCat, sombrero }

export const { colores, iconos, textos, zonas, confeti, ilustracion } = crearTematica({
  colores: { 1: '234 120 40', 2: '124 58 237', 3: '245 158 11' },
  svgs,
  iconos: { titulo: 'calabaza', adorno: 'calabaza' },
  textos: { saludo: 'Llegó octubre: calabazas, murciélagos y maratones de terror. Buen mes para las plataformas de películas.' },
  banderin: { formas: [{ ilus: jackOLantern }, 'murcielago', { ilus: ghost, tam: 0.9 }, 'murcielago'], colores: ['#4C1D95', '#6D28D9'], cordel: '#8E7FA0' },
  accesorio: { svg: sombrero },
  particulas: { formas: ['murcielago'], colores: ['#4C1D95', '#3B2A55', '#6D28D9'], movimiento: 'cruza', cantidad: [4, 7, 10], tam: [12, 26], opacidad: 0.8 },
  saludo: {
    svg: jackOLantern, fecha: '10-31', titulo: 'Temporada de Halloween',
    antes: (n) => `Faltan ${n} días para Halloween`, dia: '¡Feliz Halloween y feliz Día de la Canción Criolla!', despues: '¡Gracias por celebrar!',
  },
  confeti: ['#EA7828', '#7C3AED', '#F59E0B'],
})
export { svgs }
