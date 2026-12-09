<template>
  <q-page class="page">
    <PageHeader title="Mis reservas" subtitle="Cancela hasta 2 horas antes del inicio. Pagas en el local." >
      <q-btn unelevated no-caps color="primary" icon="event_available" label="Nueva reserva" to="/reservar" />
    </PageHeader>

    <div v-if="error" class="notice notice--error q-mb-md" role="alert">{{ error }}</div>

    <q-tabs v-model="tab" dense align="left" active-color="primary" indicator-color="primary" class="tabs">
      <q-tab name="proximas" no-caps :label="`Próximas (${proximas.length})`" />
      <q-tab name="historial" no-caps :label="`Historial (${historial.length})`" />
    </q-tabs>

    <div v-if="cargando" class="muted q-py-lg">Cargando…</div>
    <template v-else>
      <div v-if="visibles.length" class="lista">
        <ReservaItem v-for="r in visibles" :key="r.id" :reserva="r" @cancelar="cancelar" />
      </div>
      <div v-else class="panel empty">
        <q-icon :name="tab === 'proximas' ? 'event_available' : 'history'" class="empty__icon" />
        <div class="empty__title">{{ tab === 'proximas' ? 'No tienes reservas próximas' : 'Aún no hay historial' }}</div>
        <p>{{ tab === 'proximas' ? 'Cuando reserves una cancha, aparecerá aquí.' : 'Tus reservas finalizadas y canceladas aparecerán aquí.' }}</p>
        <q-btn v-if="tab === 'proximas'" unelevated no-caps color="primary" label="Reservar una cancha" to="/reservar" />
      </div>
    </template>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import PageHeader from '@/components/PageHeader.vue'
import ReservaItem from '@/components/ReservaItem.vue'
import { api } from '@/utils/api'
import { cancelarReserva } from '@/utils/reservas'

const $q = useQuasar()
const reservas = ref([])
const tab = ref('proximas')
const cargando = ref(true)
const error = ref('')

const proximas = computed(() => reservas.value
  .filter(r => r.fase === 'proxima')
  .sort((a, b) => (a.fecha + a.hora_inicio).localeCompare(b.fecha + b.hora_inicio)))
const historial = computed(() => reservas.value.filter(r => r.fase !== 'proxima'))
const visibles = computed(() => (tab.value === 'proximas' ? proximas.value : historial.value))

async function cargar() {
  try {
    reservas.value = await api('/reservas')
  } catch (e) {
    error.value = e.message
  } finally {
    cargando.value = false
  }
}

async function cancelar(reserva) {
  if (await cancelarReserva($q, reserva)) cargar()
}

onMounted(cargar)
</script>

<style scoped>
.tabs { margin-bottom: 18px; border-bottom: 1px solid var(--line); }
.lista { display: grid; gap: 10px; }
</style>
