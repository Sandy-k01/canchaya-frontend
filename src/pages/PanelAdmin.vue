<template>
  <q-page class="page">
    <PageHeader title="Panel del complejo" :subtitle="`Hoy es ${fechaLarga(hoyISO())}.`">
      <q-btn outline no-caps color="primary" icon="grid_view" label="Ver disponibilidad" to="/reservar" />
      <q-btn unelevated no-caps color="primary" icon="stadium" label="Gestionar canchas" to="/canchas" />
    </PageHeader>

    <div v-if="error" class="notice notice--error q-mb-md" role="alert">{{ error }}</div>

    <p v-if="!cargando" class="titular">
      <template v-if="confirmadas.length">
        Hoy hay <strong>{{ confirmadas.length }}</strong> {{ confirmadas.length === 1 ? 'reserva confirmada' : 'reservas confirmadas' }}
        ({{ horasHoy }} {{ horasHoy === 1 ? 'hora' : 'horas' }}) y <strong>{{ bs(ingresosHoy) }}</strong> por cobrar.
      </template>
      <template v-else>Hoy todavía no hay reservas confirmadas.</template>
    </p>

    <div class="grid">
      <section>
        <div class="seccion-cab">
          <h2 class="panel__title">Reservas de hoy</h2>
          <router-link to="/reservas" class="enlace">Ver todas</router-link>
        </div>
        <div v-if="cargando" class="muted">Cargando…</div>
        <div v-else-if="hoy.length" class="lista">
          <ReservaItem v-for="r in hoy" :key="r.id" :reserva="r" es-admin @cancelar="cancelar" />
        </div>
        <div v-else class="panel empty">
          <q-icon name="event_available" class="empty__icon" />
          <div class="empty__title">Sin reservas hoy</div>
          <p>Cuando un cliente reserve para hoy, aparecerá aquí.</p>
        </div>
      </section>

      <aside>
        <div class="seccion-cab">
          <h2 class="panel__title">Ocupación de la semana</h2>
          <router-link to="/reportes" class="enlace">Reportes</router-link>
        </div>
        <div v-if="semana" class="panel semana">
          <div class="semana__total">
            <span class="semana__num">{{ porcentaje(semana.total.ocupacion) }}</span>
            <span class="muted">{{ semana.total.horas_reservadas }} de {{ semana.total.horas_disponibles }} horas</span>
          </div>
          <ul class="semana__lista">
            <li v-for="c in semana.canchas" :key="c.id" :class="deporteMeta(c.deporte).clase">
              <div class="semana__fila"><span>{{ c.nombre }}</span><span class="faint">{{ porcentaje(c.ocupacion) }}</span></div>
              <div class="mini"><div class="mini__lleno" :style="{ width: Math.min(c.ocupacion, 100) + '%' }"></div></div>
            </li>
          </ul>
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
import { bs, deporteMeta, fechaLarga, hoyISO, porcentaje } from '@/utils/format'

const $q = useQuasar()
const hoy = ref([])
const semana = ref(null)
const cargando = ref(true)
const error = ref('')

const confirmadas = computed(() => hoy.value.filter(r => r.estado === 'confirmada'))
const horasHoy = computed(() => confirmadas.value.reduce((n, r) => n + r.duracion, 0))
const ingresosHoy = computed(() => confirmadas.value.reduce((n, r) => n + r.monto, 0))

async function cargar() {
  try {
    const [r, s] = await Promise.all([api(`/reservas?fecha=${hoyISO()}`), api('/reportes/ocupacion')])
    hoy.value = r
    semana.value = s
  } catch (e) {
    error.value = e.message
  } finally {
    cargando.value = false
  }
}

async function cancelar(reserva) {
  if (await cancelarReserva($q, reserva, true)) cargar()
}

onMounted(cargar)
</script>

<style scoped>
.titular { font-family: var(--display); font-size: clamp(26px, 3vw, 34px); font-weight: 500; line-height: 1.15; margin: 0 0 30px; max-width: 30ch; color: var(--ink-2); }
.titular strong { font-weight: 700; color: var(--pitch-deep); }
.grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 40px; align-items: start; }
.seccion-cab { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 12px; }
.seccion-cab .panel__title { margin: 0; }
.enlace { color: var(--pitch); font-weight: 600; }
.lista { display: grid; gap: 10px; }
.semana { padding: 20px 22px; }
.semana__total { display: flex; align-items: baseline; gap: 12px; margin-bottom: 16px; }
.semana__num { font-family: var(--display); font-size: 48px; font-weight: 700; line-height: 1; color: var(--pitch-deep); }
.semana__lista { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
.semana__fila { display: flex; justify-content: space-between; font-weight: 600; margin-bottom: 5px; }
.mini { height: 8px; background: var(--sp-tint); border-radius: 4px; overflow: hidden; }
.mini__lleno { height: 100%; background: var(--sp); border-radius: 4px; min-width: 2px; }
@media (max-width: 960px) { .grid { grid-template-columns: 1fr; gap: 32px; } }
</style>
