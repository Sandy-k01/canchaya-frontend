import { api } from '@/utils/api'
import { fechaLarga } from '@/utils/format'

// Pide confirmación y cancela una reserva. Devuelve true si se canceló.
// El cliente confirma; el administrador además indica el motivo (queda registrado).
export function cancelarReserva($q, reserva, esAdmin = false) {
  const detalle = `${reserva.cancha.nombre}, ${fechaLarga(reserva.fecha)} de ${reserva.hora_inicio} a ${reserva.hora_fin}`

  return new Promise(resolve => {
    const opciones = {
      title: 'Cancelar reserva',
      message: esAdmin
        ? `${detalle}. Indica el motivo; el cliente lo verá en su historial.`
        : `${detalle}. El horario quedará libre para otros clientes.`,
      persistent: true,
      cancel: { label: 'Volver', flat: true, color: 'grey-8' },
      ok: { label: 'Cancelar reserva', color: 'negative', unelevated: true }
    }
    if (esAdmin) {
      opciones.prompt = {
        model: '',
        type: 'text',
        outlined: true,
        label: 'Motivo de la cancelación',
        isValid: v => v.trim().length >= 3
      }
    }

    $q.dialog(opciones)
      .onOk(async valor => {
        try {
          await api(`/reservas/${reserva.id}/cancelar`, {
            method: 'POST',
            body: esAdmin ? { motivo: String(valor).trim() } : {}
          })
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
