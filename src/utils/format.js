// Fechas, dinero y deportes: utilidades compartidas por las pantallas

const DIAS_LARGOS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const DIAS_CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

export const DEPORTES = ['Fútbol', 'Básquet', 'Tenis']

const META = {
  'Fútbol': { icon: 'sports_soccer', clase: 'sp-futbol' },
  'Básquet': { icon: 'sports_basketball', clase: 'sp-basquet' },
  'Tenis': { icon: 'sports_tennis', clase: 'sp-tenis' }
}
export function deporteMeta(deporte) {
  return META[deporte] || { icon: 'sports', clase: 'sp-otro' }
}

const pad = n => String(n).padStart(2, '0')
export { pad }

export function aISO(fecha) {
  return `${fecha.getFullYear()}-${pad(fecha.getMonth() + 1)}-${pad(fecha.getDate())}`
}
export function deISO(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const hoyISO = () => aISO(new Date())

export function sumarDias(iso, dias) {
  const f = deISO(iso)
  f.setDate(f.getDate() + dias)
  return aISO(f)
}

// Lunes=1 ... Domingo=7
export function diaIso(iso) {
  const d = deISO(iso).getDay()
  return d === 0 ? 7 : d
}

export function diaSemana(iso) {
  return DIAS_LARGOS[diaIso(iso) - 1]
}
export function diaCorto(iso) {
  return DIAS_CORTOS[diaIso(iso) - 1]
}
export function mesCorto(iso) {
  return MESES_CORTOS[deISO(iso).getMonth()]
}
export function diaNumero(iso) {
  return deISO(iso).getDate()
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
// "jueves 10 de diciembre"
export function fechaLarga(iso) {
  const f = deISO(iso)
  return `${diaSemana(iso).toLowerCase()} ${f.getDate()} de ${MESES[f.getMonth()]}`
}
// "10 dic"
export function fechaCorta(iso) {
  return `${diaNumero(iso)} ${mesCorto(iso)}`
}

export function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

// "03/12/2026"
export function fechaDMY(iso) {
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}
export function primerDiaMes(iso) {
  return `${iso.slice(0, 8)}01`
}
export function ultimoDiaMes(iso) {
  const [y, m] = iso.split('-').map(Number)
  return aISO(new Date(y, m, 0))
}

export const AMBIENTES = { aire_libre: 'Al aire libre', cubierta: 'Cubierta (salón)' }
export const ambienteTexto = a => AMBIENTES[a] || AMBIENTES.aire_libre

export function bs(monto) {
  const n = Number(monto)
  return `Bs ${Number.isInteger(n) ? n : n.toFixed(2)}`
}

export function porcentaje(valor) {
  return `${Number(valor).toLocaleString('es-BO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`
}

export function sumarHora(hora, horas) {
  return `${pad(Number(hora.slice(0, 2)) + horas)}:00`
}

export function iniciales(nombre = '') {
  return nombre.split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('')
}

// Agrupa los días con el mismo horario: [{ dias: 'Lun a Vie', horas: '14:00 a 23:00' }, ...]
export function resumenHorario(horarios = []) {
  const porDia = new Map(horarios.map(h => [h.dia_semana, `${h.hora_apertura} a ${h.hora_cierre}`]))
  const tramos = []
  for (let dia = 1; dia <= 7; dia++) {
    const horas = porDia.get(dia) || null
    const ultimo = tramos[tramos.length - 1]
    if (ultimo && ultimo.horas === horas) ultimo.fin = dia
    else tramos.push({ ini: dia, fin: dia, horas })
  }
  return tramos.map(t => {
    const n = t.fin - t.ini + 1
    const dias = n === 1 ? DIAS_CORTOS[t.ini - 1]
      : n === 2 ? `${DIAS_CORTOS[t.ini - 1]} y ${DIAS_CORTOS[t.fin - 1]}`
        : `${DIAS_CORTOS[t.ini - 1]} a ${DIAS_CORTOS[t.fin - 1]}`
    return { dias, horas: t.horas || 'Cerrada' }
  })
}

export { DIAS_LARGOS, DIAS_CORTOS }
