import { crearTematica, svg, datoSvg } from '../motor'
import { jackOLantern, ghost, bat, blackCat, spiderWeb, fullMoon } from '../fluent'

// Escena de fondo: telarañas en las esquinas con arañitas que suben y bajan, y luna llena tenue.
// En celular solo la telaraña de arriba (para no recargar).
const Arana = ({ animado, hilo = 48, className = '', retraso = '0s' }) => (
  <span className={`absolute flex flex-col items-center ${animado ? 'tm-arana' : ''} ${className}`} style={{ animationDelay: retraso }}>
    <span className="block w-px bg-[#8E7FA0]/70" style={{ height: hilo }}/>
    <svg viewBox="0 0 20 16" className="w-4 h-3.5 -mt-0.5"><g stroke="#2B2238" strokeWidth="1.2" strokeLinecap="round" fill="none"><path d="M6 8 1 4M6 9 1 9M6 10l-4 4M14 8l5-4M14 9h5M14 10l4 4"/></g><ellipse cx="10" cy="9" rx="4.4" ry="4" fill="#2B2238"/><circle cx="8.4" cy="8" r=".9" fill="#FDE68A"/><circle cx="11.6" cy="8" r=".9" fill="#FDE68A"/></svg>
  </span>
)
function Telaranas({ animado }) {
  const web = datoSvg(spiderWeb)
  return (
    <div aria-hidden="true" className="tm-escena">
      <img src={datoSvg(fullMoon)} alt="" className="tm-luna absolute hidden lg:block right-[24%] bottom-[12%] w-[58px]"/>
      <div className="absolute right-0 top-[58px] lg:top-0 w-[70px] h-[100px] md:w-[130px] md:h-[190px] opacity-45 dark:opacity-60">
        <img src={web} alt="" className="absolute right-0 top-0 w-full h-auto" style={{ transform: 'translate(22%, -18%) scaleX(-1) rotate(8deg)' }}/>
        <Arana animado={animado} className="right-[34%] top-[36%]" hilo={36}/>
      </div>
      <div className="absolute hidden md:block lg:hidden left-0 bottom-0 w-[130px] h-[130px] opacity-40 dark:opacity-55">
        <img src={web} alt="" className="absolute left-0 bottom-0 w-full h-auto" style={{ transform: 'translate(-24%, 26%) rotate(180deg)' }}/>
      </div>
      <div className="absolute hidden lg:block right-[30%] top-0 w-[60px] h-[150px] opacity-50 dark:opacity-65">
        <img src={web} alt="" className="absolute left-0 top-0 w-full h-auto" style={{ transform: 'translateY(-42%) rotate(-12deg)' }}/>
        <Arana animado={animado} hilo={72} className="left-[45%] top-[22%]" retraso="-3s"/>
      </div>
    </div>
  )
}

// Halloween (1 al 31 de octubre): naranja, morado y noche. Murciélagos que cruzan de vez en cuando.
const sombrero = svg(`<ellipse cx="20" cy="29.5" rx="17.5" ry="3.8" fill="#2B2238"/>
  <path d="M11 28.5C12.5 21 15.5 12 22 5.5c1.5-1.5 4-2.6 6-2.2-2.4 1.6-3.8 3.6-4.2 6.4C23 15 26 22 29.5 28.5Z" fill="#3B2A55"/>
  <path d="M11.4 25.4h17.8l.7 3.2H10.7Z" fill="#EA7828"/>
  <rect x="17.4" y="24.7" width="5.2" height="4.6" rx=".9" fill="none" stroke="#FDE68A" stroke-width="1.3"/>`, '0 0 40 34')
const svgs = { calabaza: jackOLantern, fantasma: ghost, murcielago: bat, gato: blackCat, telarana: spiderWeb, sombrero }

export const { colores, iconos, textos, zonas, confeti, ilustracion } = crearTematica({
  colores: { 1: '234 120 40', 2: '124 58 237', 3: '245 158 11' },
  svgs,
  iconos: { titulo: 'calabaza', adorno: 'calabaza', sello: 'fantasma' },
  escena: Telaranas,
  textos: {
    saludo: 'Llegó octubre: calabazas, murciélagos y maratones de terror. Buen mes para las plataformas de películas.',
    nota: '<b>Temporada de terror:</b> maratones de miedo toda la noche.',
    bot: 'Temporada de terror: te recomiendo plataformas para maratones de miedo.',
  },
  banderin: { formas: [{ ilus: jackOLantern }, 'murcielago', { ilus: ghost, tam: 0.9 }, 'murcielago'], colores: ['#4C1D95', '#6D28D9'], cordel: '#8E7FA0' },
  accesorio: { svg: sombrero, ajuste: { ancho: 92, y: 88, x: -54, giro: -8 } },
  particulas: { formas: ['murcielago'], colores: ['#4C1D95', '#3B2A55', '#6D28D9'], movimiento: 'cruza', cantidad: [4, 7, 10], tam: [12, 26], opacidad: 0.8 },
  saludo: {
    svg: jackOLantern, fecha: '10-31', titulo: 'Temporada de Halloween',
    antes: (n) => `Faltan ${n} días para Halloween`, dia: '¡Feliz Halloween y feliz Día de la Canción Criolla!', despues: '¡Gracias por celebrar!',
  },
  confeti: ['#EA7828', '#7C3AED', '#F59E0B'],
})
export { svgs }
