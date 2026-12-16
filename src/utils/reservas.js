import { api } from '@/utils/api'
import { fechaLarga } from '@/utils/format'

// Pide el motivo y cancela una reserva. Devuelve true si se canceló.
// El motivo es obligatorio para el cliente y para el administrador (queda registrado y se muestra al otro).
export function cancelarReserva($q, reserva, esAdmin = false) {
  const detalle = `${reserva.cancha.nombre}, ${fechaLarga(reserva.fecha)} de ${reserva.hora_inicio} a ${reserva.hora_fin}`

  return new Promise(resolve => {
    $q.dialog({
      title: 'Cancelar reserva',
      message: esAdmin
        ? `${detalle}. Indica por qué cancelas; el cliente verá el motivo en su historial.`
        : `${detalle}. Cuéntanos por qué cancelas; el horario quedará libre para otros clientes.`,
      persistent: true,
      prompt: {
        model: '',
        type: 'textarea',
        outlined: true,
        autogrow: true,
        label: 'Motivo de la cancelación',
        hint: 'Mínimo 3 caracteres',
        isValid: v => v.trim().length >= 3
      },
      cancel: { label: 'Volver', flat: true, color: 'grey-8' },
      ok: { label: 'Cancelar reserva', color: 'negative', unelevated: true }
    })
      .onOk(async valor => {
        try {
          await api(`/reservas/${reserva.id}/cancelar`, { method: 'POST', body: { motivo: String(valor).trim() } })
          $q.notify({ type: 'positive', message: 'Reserva cancelada.' })
          resolve(true)
        } catch (e) {
          $q.notify({ type: 'negative', message: e.message })
          resolve(false)
        }
      })
      .onCancel(() => resolve(false))
      .onDismiss(() => resolve(false))
  })
}

// Arma el texto de consulta (?a=1&b=2) ignorando los filtros vacíos.
export function consulta(filtros) {
  const p = new URLSearchParams()
  Object.entries(filtros).forEach(([k, v]) => {
    if (v !== null && v !== undefined && String(v).trim() !== '') p.append(k, String(v).trim())
  })
  const t = p.toString()
  return t ? `?${t}` : ''
}
