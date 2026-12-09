<template>
  <q-page class="page">
    <PageHeader title="Reservas del día" subtitle="Consulta y cancela las reservas de cualquier cliente. Toda cancelación lleva un motivo.">
      <DateNav v-model="fecha" />
    </PageHeader>

    <div v-if="error" class="notice notice--error q-mb-md" role="alert">{{ error }}</div>

    <p v-if="!cargando && reservas.length" class="resumen">
      <strong>{{ confirmadas.length }}</strong> {{ confirmadas.length === 1 ? 'reserva confirmada' : 'reservas confirmadas' }},
      <strong>{{ horas }}</strong> {{ horas === 1 ? 'hora reservada' : 'horas reservadas' }} y
      <strong>{{ bs(ingresos) }}</strong> por cobrar.
    </p>

    <div v-if="cargando" class="muted q-py-lg">Cargando reservas…</div>
    <div v-else-if="reservas.length" class="lista">
      <ReservaItem v-for="r in reservas" :key="r.id" :reserva="r" es-admin @cancelar="cancelar" />
    </div>
    <div v-else class="panel empty">
      <q-icon name="event_available" class="empty__icon" />
      <div class="empty__title">No hay reservas este día</div>
      <p>Elige otra fecha o revisa la disponibilidad.</p>
      <q-btn unelevated no-caps color="primary" label="Ver disponibilidad" to="/reservar" />
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import DateNav from '@/components/DateNav.vue'
import PageHeader from '@/components/PageHeader.vue'
import ReservaItem from '@/components/ReservaItem.vue'
import { api } from '@/utils/api'
import { cancelarReserva } from '@/utils/reservas'
import { bs, hoyISO } from '@/utils/format'

const $q = useQuasar()
const fecha = ref(hoyISO())
const reservas = ref([])
const cargando = ref(true)
const error = ref('')

const confirmadas = computed(() => reservas.value.filter(r => r.estado === 'confirmada'))
const horas = computed(() => confirmadas.value.reduce((n, r) => n + r.duracion, 0))
const ingresos = computed(() => confirmadas.value.reduce((n, r) => n + r.monto, 0))

let ultima = 0
async function cargar() {
  const mia = ++ultima
  cargando.value = true
  error.value = ''
  try {
    const r = await api(`/reservas?fecha=${fecha.value}`)
    if (mia === ultima) reservas.value = r
  } catch (e) {
    if (mia === ultima) error.value = e.message
  } finally {
    if (mia === ultima) cargando.value = false
  }
}

async function cancelar(reserva) {
  if (await cancelarReserva($q, reserva, true)) cargar()
}

watch(fecha, cargar)
onMounted(cargar)
</script>

<style scoped>
.lista { display: grid; gap: 10px; }
.resumen { margin: 0 0 16px; font-size: 16px; color: var(--ink-2); }
.resumen strong { font-family: var(--display); font-size: 24px; font-weight: 700; color: var(--ink); }
</style>
