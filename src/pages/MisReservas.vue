<template>
  <q-page class="page">
    <PageHeader title="Mis reservas" subtitle="Busca por fecha, tipo de cancha o cancha. Cancelas hasta 2 horas antes del inicio, indicando el motivo.">
      <q-btn outline no-caps color="primary" icon="picture_as_pdf" label="Exportar PDF" :disable="!reservas.length" :loading="exportando" @click="exportar" />
      <q-btn unelevated no-caps color="primary" icon="event_available" label="Nueva reserva" to="/reservar" />
    </PageHeader>

    <FiltrosReservas v-model="filtros" :canchas="canchas" @buscar="cargar" permite-todas :por-defecto="{ estado: 'todas' }" />

    <div v-if="error" class="notice notice--error q-mb-md" role="alert">{{ error }}</div>

    <q-tabs v-model="tab" dense align="left" active-color="primary" indicator-color="primary" class="tabs">
      <q-tab name="proximas" no-caps :label="`Próximas (${proximas.length})`" />
      <q-tab name="historial" no-caps :label="`Historial (${historial.length})`" />
    </q-tabs>

    <div v-if="cargando" class="muted q-py-lg">Buscando…</div>
    <template v-else>
      <div v-if="visibles.length" class="lista">
        <ReservaItem v-for="r in visibles" :key="r.id" :reserva="r" @cancelar="cancelar" />
      </div>
      <div v-else class="panel empty">
        <q-icon :name="tab === 'proximas' ? 'event_available' : 'history'" class="empty__icon" />
        <div class="empty__title">{{ hayFiltros ? 'No hay reservas con esos filtros' : (tab === 'proximas' ? 'No tienes reservas próximas' : 'Aún no hay historial') }}</div>
        <p>{{ hayFiltros ? 'Prueba con otras fechas o quita algún filtro.' : (tab === 'proximas' ? 'Cuando reserves una cancha, aparecerá aquí.' : 'Tus reservas finalizadas y canceladas aparecerán aquí.') }}</p>
        <q-btn v-if="!hayFiltros && tab === 'proximas'" unelevated no-caps color="primary" label="Reservar una cancha" to="/reservar" />
      </div>
    </template>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import FiltrosReservas from '@/components/FiltrosReservas.vue'
import PageHeader from '@/components/PageHeader.vue'
import ReservaItem from '@/components/ReservaItem.vue'
import { api } from '@/utils/api'
import { exportarPdf } from '@/utils/pdf'
import { cancelarReserva, consulta } from '@/utils/reservas'
import { useAuthStore } from '@/stores/auth'
import { bs, fechaDMY } from '@/utils/format'

const $q = useQuasar()
const auth = useAuthStore()
const reservas = ref([])
const canchas = ref([])
const filtros = ref({ desde: '', hasta: '', deporte: null, cancha_id: null, estado: 'todas' })
const tab = ref('proximas')
const cargando = ref(true)
const exportando = ref(false)
const error = ref('')

const hayFiltros = computed(() => !!(filtros.value.desde || filtros.value.hasta || filtros.value.deporte || filtros.value.cancha_id || filtros.value.estado !== 'todas'))
const proximas = computed(() => reservas.value
  .filter(r => r.fase === 'proxima')
  .sort((a, b) => (a.fecha + a.hora_inicio).localeCompare(b.fecha + b.hora_inicio)))
const historial = computed(() => reservas.value.filter(r => r.fase !== 'proxima'))
const visibles = computed(() => (tab.value === 'proximas' ? proximas.value : historial.value))

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    reservas.value = await api(`/reservas${consulta(filtros.value)}`)
  } catch (e) {
    error.value = e.message
  } finally {
    cargando.value = false
  }
}

async function cancelar(reserva) {
  if (await cancelarReserva($q, reserva)) cargar()
}

async function exportar() {
  exportando.value = true
  try {
    const f = filtros.value
    const confirmadas = reservas.value.filter(r => r.estado === 'confirmada')
    const nombreCancha = canchas.value.find(c => c.id === f.cancha_id)?.nombre
    await exportarPdf({
      titulo: 'Mis reservas',
      usuario: auth.user?.name,
      filtros: [
        ['Cliente', auth.user?.name],
        ['Período', f.desde || f.hasta ? `${f.desde ? fechaDMY(f.desde) : 'inicio'} al ${f.hasta ? fechaDMY(f.hasta) : 'hoy'}` : 'Todas las fechas'],
        ['Tipo de cancha', f.deporte || 'Todos'],
        ['Cancha', nombreCancha || 'Todas']
      ],
      resumen: [
        ['Reservas confirmadas', confirmadas.length],
        ['Horas reservadas', confirmadas.reduce((n, r) => n + r.duracion, 0)],
        ['Total', bs(confirmadas.reduce((n, r) => n + r.monto, 0))]
      ],
      columnas: ['Fecha', 'Hora', 'Cancha', 'Monto', 'Estado', 'Motivo de cancelación'],
      columnasDerecha: [3],
      filas: [...reservas.value].sort((a, b) => (a.fecha + a.hora_inicio).localeCompare(b.fecha + b.hora_inicio)).map(r => [
        fechaDMY(r.fecha), `${r.hora_inicio} a ${r.hora_fin}`, r.cancha.nombre, bs(r.monto),
        { proxima: 'Próxima', finalizada: 'Finalizada', cancelada: 'Cancelada' }[r.fase],
        r.fase === 'cancelada' ? `${r.cancelada_por_rol === 'administrador' ? 'Administrador' : 'Cliente'}: ${r.motivo_cancelacion || ''}` : ''
      ]),
      archivo: 'canchaya_mis_reservas.pdf'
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
.tabs { margin-bottom: 18px; border-bottom: 1px solid var(--line); }
.lista { display: grid; gap: 10px; }
</style>
