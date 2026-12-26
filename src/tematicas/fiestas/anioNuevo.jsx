import { crearTematica, svg } from '../motor'
import { fireworks, sparkler, clinkingGlasses, partyPopper, glowingStar } from '../fluent'

// Año Nuevo (1 al 6 de enero): dorado y noche. Confeti que cae y, cada tanto, un fuego artificial suave.
const gorro = svg(`<path d="M10 31 L20 3.6 L30 31Z" fill="#7C3AED"/>
  <path d="M17.3 11.6h5.4l1.6 4.6h-8.6ZM13.6 21.6h12.8l1.6 4.6H12Z" fill="#E8B04B"/>
  <circle cx="18" cy="19" r=".9" fill="#fff" opacity=".8"/><circle cx="22.6" cy="8.6" r=".7" fill="#fff" opacity=".8"/>
  <path d="M15 31l-5.6 0M25 31h5.6" stroke="#E8B04B" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="20" cy="3.6" r="3" fill="#FDE68A"/><circle cx="19" cy="2.7" r=".9" fill="#fff" opacity=".7"/>`, '0 0 40 34')

const svgs = { fuegos: fireworks, bengala: sparkler, brindis: clinkingGlasses, cotillon: partyPopper, estrella: glowingStar, gorro }
const COLORES = ['#E8B04B', '#A78BFA', '#F472B6', '#7DD3E0', '#FFFFFF']

export const { colores, iconos, textos, zonas, confeti, ilustracion } = crearTematica({
  colores: { 1: '232 176 75', 2: '124 58 237', 3: '244 114 182' },
  svgs,
  iconos: { titulo: 'fuegos', adorno: 'estrella' },
  textos: {
    saludo: '¡Feliz año nuevo! Que este año llegue con más clientes, más ventas y cero cuentas caídas.',
    nota: '<b>¡Feliz año nuevo!</b> Empieza el año con tus plataformas favoritas.',
    bot: '¡Feliz año nuevo! Empecemos el año resolviendo tus dudas.',
  },
  banderin: { formas: [{ ilus: glowingStar }, 'confeti', { ilus: partyPopper, tam: 0.9 }, 'confeti'], colores: ['#E8B04B', '#A78BFA', '#F472B6'], cordel: '#B9A57A' },
  accesorio: { svg: gorro, ajuste: { ancho: 92, x: -46, giro: -14 } },
  particulas: { formas: ['confeti', 'confeti', 'estrella'], colores: COLORES, movimiento: 'fuegos', cantidad: [12, 20, 28], tam: [5, 10], opacidad: 0.7, estallidos: ['#E8B04B', '#F472B6', '#A78BFA', '#7DD3E0'],
    claro: { colores: ['#D4A03C', '#8B5CF6', '#EC4899', '#0EA5E9'], opacidad: 0.6 } },
  saludo: {
    svg: clinkingGlasses, fecha: '01-01', titulo: (dias, anio) => `¡Feliz ${anio}!`,
    antes: (n) => `Faltan ${n} días`, dia: '¡Feliz año nuevo!', despues: 'Que sea un gran año de ventas',
  },
  confeti: ['#E8B04B', '#A78BFA', '#F472B6', '#7DD3E0'],
})
export { svgs }
