import { crearTematica, svg } from '../motor'
import { christmasTree, glowingStar, sparkles } from '../fluent'

// Navidad (1 al 31 de diciembre): rojo, verde y dorado. Guirnalda de esferas y estrellas,
// gorrito en el logo y nieve suave de fondo.
const gorro = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 34">
  <path d="M5 25C9 12 19 4 31 5.5 29 12 29.5 18 33.5 25Z" fill="#D63A4A"/>
  <path d="M19 9c4-2.5 8-3.6 12-3.5-1.6 4-2 8-1.4 12C27 13.4 23.6 10.4 19 9Z" fill="#A82535" opacity=".6"/>
  <rect x="2" y="23" width="34" height="8.5" rx="4.25" fill="#FFFDF8"/>
  <rect x="2" y="27.5" width="34" height="4" rx="2" fill="#E9EEF5"/>
  <circle cx="32" cy="6" r="4.6" fill="#FFFDF8"/></svg>`
const esfera = svg(`<circle cx="12" cy="13.5" r="7.5" fill="#D63A4A"/><rect x="10" y="4.2" width="4" height="2.6" rx=".6" fill="#E8B04B"/>
  <path d="M5.2 12.4c2.4 1.6 11.2 1.6 13.6 0" stroke="#FFFDF8" stroke-opacity=".7" stroke-width="1.2" fill="none"/>
  <ellipse cx="9.4" cy="10.6" rx="1.6" ry="2.2" fill="#fff" opacity=".45"/>`)

const svgs = { arbol: christmasTree, estrella: glowingStar, brillo: sparkles, esfera, gorro }

export const { colores, iconos, textos, zonas, confeti, ilustracion } = crearTematica({
  colores: { 1: '214 58 74', 2: '46 139 87', 3: '232 176 75' },
  svgs,
  iconos: { titulo: 'arbol', adorno: 'esfera' },
  textos: { saludo: 'Llegó diciembre: guirnalda, gorrito y nieve suave en tu panel. Si prefieres sin adornos, lo apagas aquí mismo o en tu configuración.' },
  banderin: { formas: ['esfera', { ilus: glowingStar, tam: 0.85 }, 'esfera', 'hoja'], colores: ['#D63A4A', '#2E8B57', '#E8B04B', '#D63A4A'], cordel: '#8C9A8F' },
  accesorio: { svg: gorro },
  particulas: { formas: ['orbe', 'copo'], colores: ['#FFFFFF', '#E9EEF5', '#DCE7F3'], movimiento: 'cae', cantidad: [16, 26, 36], tam: [4, 10], opacidad: 0.75,
    claro: { colores: ['#9DB8D6', '#B9CDE3', '#8FB3D9'], opacidad: 0.6 } },
  saludo: {
    svg: christmasTree, fecha: '12-25', titulo: 'Felices fiestas',
    antes: (n) => `Faltan ${n} días para Navidad`, dia: '¡Feliz Navidad!', despues: 'Que cierres el año con muchas ventas',
  },
  confeti: ['#D63A4A', '#2E8B57', '#E8B04B', '#FFFFFF'],
})
export { svgs }
