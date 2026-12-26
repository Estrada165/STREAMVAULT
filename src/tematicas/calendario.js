// ── Calendario de temáticas festivas (adaptado de Borahae Perú) ──
// Cada temática tiene su ventana de fechas en hora de Perú. Si dos coinciden, gana la que
// aparece primero en esta lista. Las fechas móviles (Día de la Madre, Black Friday…) se calculan cada año.
//   defecto: true → entra sola en sus fechas mientras el admin no diga otra cosa en Panel → Temáticas.
//   Las demás entran solas cuando el admin las aprueba ("Automática"), después de probarlas.

const d = (y, m, dia) => `${y}-${String(m).padStart(2, '0')}-${String(dia).padStart(2, '0')}`

// N-ésimo día de la semana de un mes (0 = domingo … 4 = jueves)
export function enesimo(y, m, diaSemana, n) {
  const primero = new Date(Date.UTC(y, m - 1, 1)).getUTCDay()
  return d(y, m, 1 + ((7 + diaSemana - primero) % 7) + (n - 1) * 7)
}
const domingo = (y, m, n) => enesimo(y, m, 0, n)
const sumar = (s, dias) => new Date(Date.parse(`${s}T12:00:00Z`) + dias * 864e5).toISOString().slice(0, 10)

export const TEMATICAS = [
  { id: 'anio-nuevo', nombre: 'Año Nuevo', defecto: true,
    ventana: (y) => [d(y, 1, 1), d(y, 1, 6)],
    idea: 'Confeti dorado, fuegos artificiales suaves de vez en cuando y gorro de fiesta en el logo.' },
  { id: 'san-valentin', nombre: 'San Valentín',
    ventana: (y) => [d(y, 2, 1), d(y, 2, 14)],
    idea: 'Corazones que suben despacio, cartas de amor en el banderín y tonos rosa.' },
  { id: 'dia-madre', nombre: 'Día de la Madre',
    ventana: (y) => [d(y, 5, 1), domingo(y, 5, 2)],
    idea: 'Rosas y tulipanes en el banderín, pétalos que caen y una rosa en el logo.' },
  { id: 'dia-padre', nombre: 'Día del Padre',
    ventana: (y) => [d(y, 6, 1), domingo(y, 6, 3)],
    idea: 'Corbatas y estrellas en el banderín y estrellitas que caen despacio; azul y dorado.' },
  { id: 'fiestas-patrias', nombre: 'Fiestas Patrias',
    ventana: (y) => [d(y, 7, 1), d(y, 7, 29)],
    idea: 'Banderines rojo y blanco, escarapela en el logo y cantutas que caen.' },
  { id: 'primavera', nombre: 'Primavera',
    ventana: (y) => [d(y, 9, 1), d(y, 9, 23)],
    idea: 'Girasoles en el banderín, mariposas que cruzan aleteando y una mariquita en el logo.' },
  { id: 'halloween', nombre: 'Halloween',
    ventana: (y) => [d(y, 10, 1), d(y, 10, 31)],
    idea: 'Calabazas, murciélagos que cruzan, telarañas con arañitas que suben y bajan, luna llena y sombrero de bruja en el logo.' },
  { id: 'todos-santos', nombre: 'Día de los Muertos',
    ventana: (y) => [d(y, 11, 1), d(y, 11, 2)],
    idea: 'Todos los Santos y Difuntos: velitas y flores que suben despacio, una luna tenue y un mensaje para recordar con cariño.' },
  // Black Friday: la semana del viernes después del 4.º jueves de noviembre, hasta el Cyber Monday
  { id: 'black-friday', nombre: 'Black Friday',
    ventana: (y) => { const viernes = sumar(enesimo(y, 11, 4, 4), 1); return [sumar(viernes, -4), sumar(viernes, 3)] },
    idea: 'Negro y dorado, destellos que caen y etiquetas de oferta en el banderín. Ideal para promociones.' },
  { id: 'navidad', nombre: 'Navidad', defecto: true,
    ventana: (y) => [d(y, 12, 1), d(y, 12, 31)],
    idea: 'Luces que titilan (se apagan al tocarlas), gorrito en el logo, nieve de fondo y un sello navideño en los productos.' },
]

// Fecha de hoy en Perú como "AAAA-MM-DD"
export function hoyLima(ahora = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' }).format(ahora)
}

// Fechas que el admin cambió desde el panel: { navidad: { desde: '11-15', hasta: '12-31' } }
let FECHAS = {}
export function setFechas(f) { FECHAS = f && typeof f === 'object' ? f : {} }
// Aprobadas por el admin: { halloween: true, navidad: false }. Lo que no está usa `defecto`.
let APROBADAS = {}
export function setAprobadas(a) { APROBADAS = a && typeof a === 'object' ? a : {} }
export const aprobada = (t) => (t.id in APROBADAS ? !!APROBADAS[t.id] : !!t.defecto)
export const fechasPropias = (id) => FECHAS[id] || null

const MMDD = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/
function rango(t, anio) {
  const f = FECHAS[t.id]
  if (f && MMDD.test(f.desde) && MMDD.test(f.hasta)) return [`${anio}-${f.desde}`, `${f.hasta < f.desde ? anio + 1 : anio}-${f.hasta}`]
  return t.ventana(anio)
}

// Ventana vigente de una temática (mira este año y los vecinos, por las que cruzan de año)
export function ventanaDe(t, hoy = hoyLima()) {
  const y = Number(hoy.slice(0, 4))
  for (const anio of [y - 1, y, y + 1]) {
    const [ini, fin] = rango(t, anio)
    if (hoy >= ini && hoy <= fin) return [ini, fin]
  }
  return null
}

// La temática que toca hoy (solo las aprobadas)
export function tematicaDeHoy(hoy = hoyLima()) {
  return TEMATICAS.find((t) => aprobada(t) && ventanaDe(t, hoy)) || null
}

// Próxima ventana de cada temática (para el panel)
export function proximaVentana(t, hoy = hoyLima()) {
  const y = Number(hoy.slice(0, 4))
  for (const anio of [y - 1, y, y + 1]) {
    const [ini, fin] = rango(t, anio)
    if (fin >= hoy) return [ini, fin]
  }
  return rango(t, y + 1)
}

export const porId = (id) => TEMATICAS.find((t) => t.id === id) || null
