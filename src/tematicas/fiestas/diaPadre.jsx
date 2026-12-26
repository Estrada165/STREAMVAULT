import { crearTematica, svg } from '../motor'
import { enesimo } from '../calendario'
import { necktie, glowingStar, star, trophy } from '../fluent'

// Día del Padre (1 de junio al 3.er domingo): azul marino y dorado. Corbatas y estrellitas.
const sombrero = svg(`<ellipse cx="20" cy="28.4" rx="17.5" ry="4.2" fill="#1E3A8A"/>
  <path d="M9.5 27.4c0-8.6 2.4-15.6 10.5-15.6s10.5 7 10.5 15.6Z" fill="#2B4C9E"/>
  <path d="M15 12.6c1.6 1.6 3.4 2 5 0 1.6 2 3.4 1.6 5 0" stroke="#1E3A8A" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  <path d="M9.9 22.6h20.2l.4 3.6H9.5Z" fill="#E8B04B"/>`, '0 0 40 34')
const svgs = { corbata: necktie, estrella: glowingStar, estrellita: star, trofeo: trophy, sombrero }

export const { colores, iconos, textos, zonas, confeti, ilustracion } = crearTematica({
  colores: { 1: '37 99 235', 2: '30 58 138', 3: '232 176 75' },
  svgs,
  iconos: { titulo: 'corbata', adorno: 'estrellita' },
  textos: {
    saludo: 'Este mes celebramos a los papás. Deportes, películas y series: buenas ideas para regalar.',
    nota: '<b>Para papá:</b> deportes, películas y series para su día.',
    bot: 'Mes de papá: deportes, películas y series, pregúntame.',
  },
  banderin: { formas: [{ ilus: necktie }, 'bandera', { ilus: trophy, tam: 0.85 }, 'bandera'], colores: ['#1E3A8A', '#E8B04B', '#60A5FA'], cordel: '#7A8DB8' },
  accesorio: { svg: sombrero, ajuste: { ancho: 86, y: 88, giro: -8 } },
  particulas: { formas: ['estrella'], colores: ['#E8B04B', '#93C5FD', '#60A5FA'], movimiento: 'cae', cantidad: [10, 16, 22], tam: [6, 11], opacidad: 0.6,
    claro: { colores: ['#D4A03C', '#2563EB', '#1E3A8A'], opacidad: 0.5 } },
  saludo: {
    svg: trophy, fecha: (y) => enesimo(y, 6, 0, 3).slice(5), titulo: 'Mes de papá',
    antes: (n) => `Faltan ${n} días para el Día del Padre`, dia: '¡Feliz Día del Padre!', despues: 'Un abrazo a todos los papás',
  },
  confeti: ['#2563EB', '#E8B04B', '#93C5FD'],
})
export { svgs }
