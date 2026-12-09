<template>
  <q-page class="page">
    <PageHeader title="Ocupación" subtitle="Horas reservadas frente a las horas que cada cancha estuvo disponible según su horario.">
      <q-btn-toggle v-model="preset" unelevated no-caps toggle-color="primary" color="white" text-color="grey-9" class="toggle"
                    :options="PRESETS" @update:model-value="aplicar" />
    </PageHeader>

    <div class="rango">
      <q-input v-model="desde" outlined dense type="date" label="Desde" class="rango__campo" :max="hasta" />
      <q-input v-model="hasta" outlined dense type="date" label="Hasta" class="rango__campo" :min="desde" />
    </div>

    <div v-if="error" class="notice notice--error q-mb-md" role="alert">{{ error }}</div>
    <div v-if="cargando && !datos" class="muted q-py-lg">Calculando…</div>

    <template v-if="datos">
      <section class="total panel">
        <div>
          <div class="total__num">{{ porcentaje(datos.total.ocupacion) }}</div>
          <div class="total__txt">ocupación del complejo</div>
        </div>
        <div>
          <div class="total__num">{{ datos.total.horas_reservadas }} <small>de {{ datos.total.horas_disponibles }}</small></div>
          <div class="total__txt">horas reservadas</div>
        </div>
        <div>
          <div class="total__num">{{ bs(datos.total.ingresos) }}</div>
          <div class="total__txt">ingresos por reservas</div>
        </div>
      </section>

      <section class="panel q-mt-lg">
        <table class="oc">
          <caption class="sr-only">Ocupación por cancha del {{ fechaCorta(datos.desde) }} al {{ fechaCorta(datos.hasta) }}</caption>
          <thead>
            <tr><th scope="col">Cancha</th><th scope="col" class="oc__barra-th">Ocupación</th><th scope="col" class="num">Horas</th><th scope="col" class="num">Ingresos</th></tr>
          </thead>
          <tbody>
            <tr v-for="c in datos.canchas" :key="c.id" :class="deporteMeta(c.deporte).clase">
              <th scope="row" class="oc__cancha"><q-icon :name="deporteMeta(c.deporte).icon" size="20px" />{{ c.nombre }}</th>
              <td>
                <div class="barra-fila">
                  <div class="barra" role="img" :aria-label="`${porcentaje(c.ocupacion)} de ocupación`">
                    <div class="barra__lleno" :style="{ width: Math.min(c.ocupacion, 100) + '%' }"></div>
                  </div>
                  <span class="barra__txt">{{ porcentaje(c.ocupacion) }}</span>
                </div>
              </td>
              <td class="num">{{ c.horas_reservadas }} de {{ c.horas_disponibles }}</td>
              <td class="num">{{ bs(c.ingresos) }}</td>
            </tr>
          </tbody>
        </table>
      </section>
      <p class="muted q-mt-md nota">Solo cuentan las reservas confirmadas de canchas activas. Las canceladas no se incluyen.</p>
    </template>
  </q-page>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import { api } from '@/utils/api'
import { bs, deporteMeta, fechaCorta, hoyISO, porcentaje, sumarDias, diaIso } from '@/utils/format'

const PRESETS = [
  { label: 'Esta semana', value: 'semana' },
  { label: 'Semana pasada', value: 'pasada' },
  { label: 'Últimos 30 días', value: 'mes' }
]

const preset = ref('semana')
const desde = ref('')
const hasta = ref('')
const datos = ref(null)
const cargando = ref(false)
const error = ref('')

function aplicar(valor) {
  const hoy = hoyISO()
  const lunes = sumarDias(hoy, -(diaIso(hoy) - 1))
  if (valor === 'semana') [desde.value, hasta.value] = [lunes, sumarDias(lunes, 6)]
  else if (valor === 'pasada') [desde.value, hasta.value] = [sumarDias(lunes, -7), sumarDias(lunes, -1)]
  else [desde.value, hasta.value] = [sumarDias(hoy, -29), hoy]
}

let ultima = 0
async function cargar() {
  if (!desde.value || !hasta.value || desde.value > hasta.value) return
  const mia = ++ultima
  cargando.value = true
  error.value = ''
  try {
    const r = await api(`/reportes/ocupacion?desde=${desde.value}&hasta=${hasta.value}`)
    if (mia === ultima) datos.value = r
  } catch (e) {
    if (mia === ultima) error.value = e.message
  } finally {
    if (mia === ultima) cargando.value = false
  }
}

watch([desde, hasta], cargar)
onMounted(() => aplicar('semana'))
</script>

<style scoped>
.toggle { border: 1px solid var(--line); border-radius: 8px; }
.rango { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 22px; }
.rango__campo { width: 190px; background: var(--surface); }
.total { display: grid; grid-template-columns: repeat(3, 1fr); }
.total > div { padding: 22px 26px; }
.total > div + div { border-left: 1px solid var(--line); }
.total__num { font-family: var(--display); font-size: 52px; font-weight: 700; line-height: 1; color: var(--pitch-deep); }
.total__num small { font-size: 24px; font-weight: 500; color: var(--ink-3); }
.total__txt { margin-top: 6px; color: var(--ink-2); }
@media (max-width: 760px) { .total { grid-template-columns: 1fr; } .total > div + div { border-left: 0; border-top: 1px solid var(--line); } }

.oc { width: 100%; border-collapse: collapse; }
.oc th, .oc td { padding: 14px 18px; text-align: left; border-bottom: 1px solid var(--line-soft); font-weight: 500; }
.oc thead th { font-size: 13px; color: var(--ink-3); font-weight: 600; }
.oc tbody tr:last-child > * { border-bottom: 0; }
.oc__cancha { font-family: var(--display); font-size: 22px; font-weight: 600; white-space: nowrap; }
.oc__cancha .q-icon { color: var(--sp); margin-right: 10px; vertical-align: -3px; }
.oc__barra-th { width: 42%; }
.num { text-align: right !important; font-variant-numeric: tabular-nums; white-space: nowrap; }
.barra-fila { display: flex; align-items: center; gap: 14px; }
.barra { flex: 1; position: relative; height: 14px; background: var(--sp-tint); border-radius: 7px; overflow: hidden; }
.barra__lleno { height: 100%; background: var(--sp); border-radius: 7px; min-width: 3px; }
.barra__txt { width: 58px; text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; }
.nota { font-size: 13.5px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
</style>
