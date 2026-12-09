<template>
  <q-page class="page">
    <PageHeader :title="`Hola, ${auth.nombrePila}`" :subtitle="`Hoy es ${fechaLarga(hoyISO())}.`">
      <q-btn unelevated no-caps color="primary" icon="event_available" label="Reservar una cancha" to="/reservar" />
    </PageHeader>

    <div v-if="error" class="notice notice--error q-mb-md" role="alert">{{ error }}</div>

    <div class="grid">
      <section>
        <h2 class="panel__title">Tu próxima reserva</h2>
        <div v-if="cargando" class="muted q-py-md">Cargando…</div>
        <template v-else-if="proxima">
          <ReservaItem :reserva="proxima" @cancelar="cancelar" />
        </template>
        <div v-else class="panel empty">
          <q-icon name="event_available" class="empty__icon" />
          <div class="empty__title">Todavía no tienes reservas próximas</div>
          <p>Mira los horarios libres y elige el tuyo.</p>
          <q-btn unelevated no-caps color="primary" label="Ver horarios libres" to="/reservar" />
        </div>

        <template v-if="siguientes.length">
          <h2 class="panel__title q-mt-lg">Después</h2>
          <div class="lista">
            <ReservaItem v-for="r in siguientes" :key="r.id" :reserva="r" @cancelar="cancelar" />
          </div>
        </template>

        <p v-if="!cargando && proximas.length" class="muted q-mt-md">
          {{ cupo }}
          <router-link to="/mis-reservas" class="enlace">Ver todas mis reservas</router-link>
        </p>
      </section>

      <aside>
        <h2 class="panel__title">Reservar por deporte</h2>
        <div class="deportes">
          <router-link v-for="d in deportes" :key="d.nombre" :to="{ path: '/reservar', query: { deporte: d.nombre } }"
                       class="dep" :class="d.clase">
            <q-icon :name="d.icon" size="30px" />
            <span class="dep__nombre">{{ d.nombre }}</span>
            <span class="dep__info">{{ d.cantidad }} {{ d.cantidad === 1 ? 'cancha' : 'canchas' }}, desde {{ bs(d.desde) }} la hora</span>
          </router-link>
        </div>
      </aside>
    </div>
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import PageHeader from '@/components/PageHeader.vue'
import ReservaItem from '@/components/ReservaItem.vue'
import { api } from '@/utils/api'
import { cancelarReserva } from '@/utils/reservas'
import { useAuthStore } from '@/stores/auth'
import { DEPORTES, bs, deporteMeta, fechaLarga, hoyISO } from '@/utils/format'

const $q = useQuasar()
const auth = useAuthStore()
const reservas = ref([])
const canchas = ref([])
const cargando = ref(true)
const error = ref('')

const proximas = computed(() => reservas.value
  .filter(r => r.fase === 'proxima')
  .sort((a, b) => (a.fecha + a.hora_inicio).localeCompare(b.fecha + b.hora_inicio)))
const proxima = computed(() => proximas.value[0])
const siguientes = computed(() => proximas.value.slice(1, 3))
const cupo = computed(() => {
  const libres = 3 - proximas.value.length
  return libres > 0
    ? `Puedes tener hasta 3 reservas próximas a la vez; te ${libres === 1 ? 'queda 1' : `quedan ${libres}`}.`
    : 'Tienes 3 reservas próximas, el máximo permitido. Cancela una para reservar otra.'
})

const deportes = computed(() => DEPORTES.map(nombre => {
  const delDeporte = canchas.value.filter(c => c.deporte === nombre && c.estado === 'activa')
  return {
    nombre,
    ...deporteMeta(nombre),
    cantidad: delDeporte.length,
    desde: delDeporte.length ? Math.min(...delDeporte.map(c => c.precio_hora)) : 0
  }
}).filter(d => d.cantidad > 0))

async function cargar() {
  try {
    const [r, c] = await Promise.all([api('/reservas'), api('/canchas')])
    reservas.value = r
    canchas.value = c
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
.grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 40px; align-items: start; }
.lista { display: grid; gap: 10px; }
.enlace { color: var(--pitch); font-weight: 600; margin-left: 6px; }
.deportes { display: grid; gap: 12px; margin-top: 10px; }
.dep { display: grid; grid-template-columns: auto 1fr; column-gap: 14px; align-items: center; padding: 16px 18px; border-radius: 12px; background: var(--sp-tint); color: var(--ink); text-decoration: none; border: 1px solid transparent; transition: border-color 0.15s, transform 0.15s; }
.dep:hover { border-color: var(--sp); transform: translateX(3px); }
.dep .q-icon { grid-row: span 2; color: var(--sp); }
.dep__nombre { font-family: var(--display); font-size: 28px; font-weight: 700; line-height: 1; }
.dep__info { font-size: 13.5px; color: var(--ink-2); }
@media (max-width: 960px) { .grid { grid-template-columns: 1fr; gap: 32px; } }
</style>
