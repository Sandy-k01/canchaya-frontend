<template>
  <q-page class="page">
    <PageHeader title="Reservas" subtitle="Busca por fecha, tipo de cancha, cancha o cliente. Cada cancelación lleva un motivo.">
      <q-btn outline no-caps color="primary" icon="picture_as_pdf" label="Exportar PDF" :disable="!reservas.length" :loading="exportando" @click="exportar" />
      <q-btn unelevated no-caps color="primary" icon="event_available" label="Reservar para un cliente" to="/reservar" />
    </PageHeader>

    <FiltrosReservas v-model="filtros" :canchas="canchas" conCliente permite-todas :por-defecto="{ desde: hoy, hasta: hoy, estado: 'todas' }" @buscar="cargar" />

    <div v-if="error" class="notice notice--error q-mb-md" role="alert">{{ error }}</div>

    <p class="resumen">
      <strong>{{ confirmadas.length }}</strong> {{ confirmadas.length === 1 ? 'reserva confirmada' : 'reservas confirmadas' }},
      <strong>{{ horas }}</strong> {{ horas === 1 ? 'hora' : 'horas' }},
      <strong>{{ bs(ingresos) }}</strong> por cobrar<template v-if="canceladas"> y <strong>{{ canceladas }}</strong> {{ canceladas === 1 ? 'cancelada' : 'canceladas' }}</template>.
    </p>

    <TablaReservas :reservas="reservas" :cargando="cargando" con-acciones @cancelar="cancelar" />
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import FiltrosReservas from '@/components/FiltrosReservas.vue'
import PageHeader from '@/components/PageHeader.vue'
import TablaReservas from '@/components/TablaReservas.vue'
import { api } from '@/utils/api'
import { exportarPdf } from '@/utils/pdf'
import { cancelarReserva, consulta } from '@/utils/reservas'
import { useAuthStore } from '@/stores/auth'
import { bs, fechaDMY, hoyISO } from '@/utils/format'

const $q = useQuasar()
const auth = useAuthStore()
const hoy = hoyISO()
const filtros = ref({ desde: hoy, hasta: hoy, deporte: null, cancha_id: null, cliente: '', estado: 'todas' })
const reservas = ref([])
const canchas = ref([])
const cargando = ref(true)
const exportando = ref(false)
const error = ref('')

const confirmadas = computed(() => reservas.value.filter(r => r.estado === 'confirmada'))
const canceladas = computed(() => reservas.value.filter(r => r.estado === 'cancelada').length)
const horas = computed(() => confirmadas.value.reduce((n, r) => n + r.duracion, 0))
const ingresos = computed(() => confirmadas.value.reduce((n, r) => n + r.monto, 0))

let ultima = 0
async function cargar() {
  const mia = ++ultima
  cargando.value = true
  error.value = ''
  try {
    const r = await api(`/reservas${consulta(filtros.value)}`)
    if (mia === ultima) reservas.value = r
  } catch (e) {
    if (mia === ultima) { error.value = e.message; reservas.value = [] }
  } finally {
    if (mia === ultima) cargando.value = false
  }
}

async function cancelar(reserva) {
  if (await cancelarReserva($q, reserva, true)) cargar()
}

async function exportar() {
  exportando.value = true
  try {
    const f = filtros.value
    await exportarPdf({
      titulo: 'Reservas',
      usuario: auth.user?.name,
      filtros: [
        ['Período', f.desde || f.hasta ? `${f.desde ? fechaDMY(f.desde) : 'inicio'} al ${f.hasta ? fechaDMY(f.hasta) : 'hoy'}` : 'Todas las fechas'],
        ['Tipo de cancha', f.deporte || 'Todos'],
        ['Cancha', canchas.value.find(c => c.id === f.cancha_id)?.nombre || 'Todas'],
        ['Cliente', f.cliente || 'Todos'],
        ['Estado', { todas: 'Todas', confirmada: 'Confirmadas', cancelada: 'Canceladas' }[f.estado] || 'Todas']
      ],
      resumen: [['Confirmadas', confirmadas.value.length], ['Horas reservadas', horas.value], ['Ingresos', bs(ingresos.value)], ['Canceladas', canceladas.value]],
      columnas: ['Fecha', 'Hora', 'Cancha', 'Cliente', 'Monto', 'Estado', 'Motivo de cancelación'],
      columnasDerecha: [4],
      filas: reservas.value.map(r => [
        fechaDMY(r.fecha), `${r.hora_inicio} a ${r.hora_fin}`, r.cancha.nombre, r.cliente?.name || '', bs(r.monto),
        { proxima: 'Próxima', finalizada: 'Finalizada', cancelada: 'Cancelada' }[r.fase],
        r.fase === 'cancelada' ? `${r.cancelada_por_rol === 'administrador' ? 'Administrador' : 'Cliente'}: ${r.motivo_cancelacion || ''}` : ''
      ]),
      pie: ['', '', '', 'Total confirmadas', bs(ingresos.value), '', ''],
      archivo: `canchaya_reservas_${f.desde || 'inicio'}_${f.hasta || 'hoy'}.pdf`
    })
  } catch (e) {
    $q.notify({ type: 'negative', message: 'No se pudo generar el PDF.' })
  } finally {
    exportando.value = false
  }
}

onMounted(async () => {
  cargar()
  try { canchas.value = await api('/canchas') } catch { /* el buscador funciona sin la lista de canchas */ }
})
</script>

<style scoped>
.resumen { margin: 0 0 14px; font-size: 16px; color: var(--ink-2); }
.resumen strong { font-family: var(--display); font-size: 24px; font-weight: 700; color: var(--ink); }
</style>
