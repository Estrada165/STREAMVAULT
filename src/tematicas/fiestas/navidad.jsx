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

const acebo = svg(`<path d="M12 12C9.6 8.4 5.6 8 3 9.6c1.2.6 1.4 1.8.8 2.8 1.4-.2 2.4.6 2.6 1.8 1-1 2.4-1 3.4-.2C9.6 12.6 10.8 12 12 12Z" fill="#2E8B57"/>
  <path d="M12 12c2.4-3.6 6.4-4 9-2.4-1.2.6-1.4 1.8-.8 2.8-1.4-.2-2.4.6-2.6 1.8-1-1-2.4-1-3.4-.2.2-1.4-1-2-2.2-2Z" fill="#3BA36B"/>
  <circle cx="10.4" cy="13.6" r="2.1" fill="#D63A4A"/><circle cx="13.8" cy="13.8" r="2.1" fill="#E04C5C"/><circle cx="12.1" cy="16.4" r="2.1" fill="#C92F40"/>
  <circle cx="9.8" cy="13" r=".6" fill="#fff" opacity=".7"/><circle cx="13.2" cy="13.2" r=".6" fill="#fff" opacity=".7"/>`)
const svgs = { arbol: christmasTree, estrella: glowingStar, brillo: sparkles, esfera, gorro, acebo }

export const { colores, iconos, textos, zonas, confeti, ilustracion } = crearTematica({
  colores: { 1: '214 58 74', 2: '46 139 87', 3: '232 176 75' },
  svgs,
  iconos: { titulo: 'arbol', adorno: 'esfera', sello: 'acebo' },
  textos: {
    saludo: 'Llegó diciembre: luces que titilan, gorrito y nieve en tu panel. Toca las luces para apagarlas. Si prefieres sin adornos, lo apagas aquí mismo o en tu configuración.',
    nota: '<b>¡Felices fiestas!</b> Una cuenta de streaming es un regalo perfecto para Navidad.',
    bot: '¡Jo, jo, jo! Esta Navidad también te ayudo con precios, stock y recargas.',
  },
  luces: { colores: ['#E5384B', '#F5C542', '#2FA866', '#FFF4D6'], cordel: '#4E5F55' },
  accesorio: { svg: gorro, ajuste: { x: -56, giro: -12 } },
  particulas: { formas: ['orbe', 'copo', 'copo', 'orbe'], colores: ['#FFFFFF', '#F1F5FB', '#DCE7F3'], movimiento: 'cae', cantidad: [32, 50, 68], tam: [6, 17], opacidad: 0.95,
    claro: { colores: ['#8AAED6', '#A5C2E3', '#7FA6D4'], opacidad: 0.8 } },
  saludo: {
    svg: christmasTree, fecha: '12-25', titulo: 'Felices fiestas',
    antes: (n) => `Faltan ${n} días para Navidad`, dia: '¡Feliz Navidad!', despues: 'Que cierres el año con muchas ventas',
  },
  confeti: ['#D63A4A', '#2E8B57', '#E8B04B', '#FFFFFF'],
})
export { svgs }
