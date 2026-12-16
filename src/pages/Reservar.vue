<template>
  <q-page class="page">
    <PageHeader :title="auth.isAdmin ? 'Disponibilidad' : 'Reservar cancha'"
                :subtitle="auth.isAdmin
                  ? 'Toca una hora libre para reservar a nombre de un cliente. Pasa el cursor sobre una reserva para ver quién la hizo.'
                  : 'Elige un horario libre. Cada columna es una hora de inicio y puedes reservar 1 o 2 horas.'" />

    <!-- Selector de día -->
    <div class="dias" role="group" aria-label="Elegir día">
      <button v-for="(d, i) in dias" :key="d" class="dia" :class="{ 'is-sel': d === fecha }" :aria-pressed="d === fecha"
              @click="fecha = d">
        <span class="dia__dow">{{ i === 0 ? 'Hoy' : diaCorto(d) }}</span>
        <span class="dia__num">{{ diaNumero(d) }}</span>
      </button>
      <q-btn flat dense round icon="calendar_month" aria-label="Elegir otra fecha" class="dia__cal">
        <q-popup-proxy cover>
          <q-date :model-value="fecha" mask="YYYY-MM-DD" first-day-of-week="1" minimal :options="d => d >= hoy.replace(/-/g, '/')"
                  @update:model-value="v => v && (fecha = v)" />
        </q-popup-proxy>
      </q-btn>
    </div>

    <section class="panel buscador" aria-label="Buscador de disponibilidad">
      <q-input v-model="fecha" outlined dense type="date" label="Fecha" stack-label :min="auth.isAdmin ? undefined : hoy" />
      <q-select v-model="deporte" outlined dense emit-value map-options label="Tipo de cancha" :options="opcionesTipo" />
      <q-select v-model="canchaId" outlined dense emit-value map-options label="Cancha" :options="opcionesCancha" />
      <q-input v-if="auth.isAdmin" v-model="cliente" outlined dense clearable label="Cliente que reservó" stack-label>
        <template #prepend><q-icon name="search" /></template>
      </q-input>
      <q-btn flat dense no-caps color="grey-8" icon="restart_alt" label="Limpiar" @click="limpiar" />
    </section>

    <div class="leyenda" aria-hidden="true">
      <span><i class="sw sw--libre"></i>Libre</span>
      <span><i class="sw sw--ocupada"></i>Ocupada</span>
      <span v-if="!auth.isAdmin"><i class="sw sw--mia"></i>Tu reserva</span>
      <span><i class="sw sw--cerrada"></i>Sin servicio</span>
    </div>

    <div v-if="error" class="notice notice--error q-mb-md" role="alert">{{ error }}</div>

    <div class="panel tablero" :aria-busy="cargando">
      <div v-if="cargando && !filasVisibles.length" class="muted q-pa-lg">Cargando disponibilidad…</div>
      <div v-else-if="!filasVisibles.length" class="empty">
        <q-icon name="event_busy" class="empty__icon" />
        <div class="empty__title">No hay canchas para mostrar</div>
        <p>Prueba con otros filtros.</p>
      </div>

      <div v-else class="tablero__scroll">
        <table class="tb">
          <caption class="sr-only">Disponibilidad de canchas del {{ fechaLarga(fecha) }}</caption>
          <thead>
            <tr>
              <th class="tb__cancha tb__cancha--cab" scope="col">{{ capitalizar(fechaLarga(fecha)) }}</th>
              <th v-for="h in horas" :key="h" scope="col" class="tb__hora">{{ pad(h) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="f in filasVisibles" :key="f.cancha.id" :class="f.meta.clase">
              <th scope="row" class="tb__cancha">
                <q-icon :name="f.meta.icon" size="22px" class="tb__icono" />
                <span class="tb__txt">
                  <span class="tb__nombre">{{ f.cancha.nombre }}</span>
                  <span class="tb__precio">{{ bs(f.cancha.precio_hora) }} la hora</span>
                </span>
              </th>

              <td v-if="!f.abierta" :colspan="horas.length" class="tb__cerrada">Cerrada este día</td>
              <template v-else>
                <td v-for="h in horas" :key="h" class="tb__celda">
                  <template v-for="b in [f.porHora[h]]" :key="h">
                    <span v-if="!b" class="cel cel--fuera" aria-hidden="true"></span>
                    <button v-else-if="b.estado === 'libre'" class="cel cel--libre"
                            :aria-label="`${f.cancha.nombre}, ${pad(h)}:00, libre. Reservar`" @click="abrir(f, h)">
                      <q-icon name="add" size="20px" />
                    </button>
                    <span v-else-if="b.estado === 'ocupada'" class="cel" :class="[b.mia ? 'cel--mia' : 'cel--ocupada', claseCliente(b)]"
                          :title="b.mia ? 'Tu reserva' : (b.cliente || 'Ocupada')" :aria-label="b.mia ? 'Tu reserva' : 'Ocupada'">
                      <q-icon v-if="b.mia" name="check" size="20px" />
                      <template v-else-if="b.cliente">{{ iniciales(b.cliente) }}</template>
                    </span>
                    <span v-else-if="b.estado === 'pasada'" class="cel cel--pasada" aria-label="Ya pasó"></span>
                    <span v-else class="cel cel--mant" title="Cancha fuera de servicio" aria-label="Fuera de servicio"></span>
                  </template>
                </td>
              </template>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="filasVisibles.length" class="tablero__pie muted">
        {{ libres === 0 ? 'No quedan horarios libres con estos filtros.' : `${libres} ${libres === 1 ? 'horario libre' : 'horarios libres'} con estos filtros.` }}
        <template v-if="textoCliente"> {{ horasCliente }} {{ horasCliente === 1 ? 'hora reservada' : 'horas reservadas' }} por «{{ cliente }}» este día.</template>
      </div>
    </div>

    <ReservaDialog v-model="dialogo" :datos="seleccion" :es-admin="auth.isAdmin" @reservado="cargar" />
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import PageHeader from '@/components/PageHeader.vue'
import ReservaDialog from '@/components/ReservaDialog.vue'
import { api } from '@/utils/api'
import { useAuthStore } from '@/stores/auth'
import { DEPORTES, bs, capitalizar, deporteMeta, diaCorto, diaNumero, fechaLarga, hoyISO, iniciales, pad, sumarDias } from '@/utils/format'

const route = useRoute()
const auth = useAuthStore()

const hoy = hoyISO()
const fecha = ref(hoy)
const deporte = ref(DEPORTES.includes(route.query.deporte) ? route.query.deporte : null)
const canchaId = ref(null)
const cliente = ref('')
const canchas = ref([])
const datos = ref(null)
const cargando = ref(false)
const error = ref('')
const dialogo = ref(false)
const seleccion = ref(null)

const opcionesTipo = [{ label: 'Todos', value: null }, ...DEPORTES.map(d => ({ label: d, value: d }))]
const opcionesCancha = computed(() => [
  { label: 'Todas', value: null },
  ...canchas.value.filter(c => !deporte.value || c.deporte === deporte.value).map(c => ({ label: c.nombre, value: c.id }))
])
const textoCliente = computed(() => (cliente.value || '').trim().toLowerCase())
const coincide = b => !!textoCliente.value && !!b.cliente && b.cliente.toLowerCase().includes(textoCliente.value)
const claseCliente = b => (textoCliente.value && auth.isAdmin ? (coincide(b) ? 'cel--coincide' : 'cel--atenuada') : '')

const dias = computed(() => Array.from({ length: 14 }, (_, i) => sumarDias(hoy, i)))

const filas = computed(() => (datos.value?.canchas || []).map(c => ({
  ...c,
  meta: deporteMeta(c.cancha.deporte),
  porHora: Object.fromEntries(c.bloques.map(b => [Number(b.hora.slice(0, 2)), b]))
})))

// Columnas: desde la primera apertura hasta el último cierre de las canchas abiertas
// Filtros del buscador que se aplican en pantalla: cancha y cliente
const filasVisibles = computed(() => filas.value.filter(f =>
  (!canchaId.value || f.cancha.id === canchaId.value) &&
  (!textoCliente.value || f.bloques.some(coincide))
))

const horas = computed(() => {
  const abiertas = filasVisibles.value.filter(f => f.abierta)
  if (!abiertas.length) return []
  const ini = Math.min(...abiertas.map(f => Number(f.apertura.slice(0, 2))))
  const fin = Math.max(...abiertas.map(f => Number(f.cierre.slice(0, 2))))
  return Array.from({ length: fin - ini }, (_, i) => ini + i)
})

const horasCliente = computed(() => filasVisibles.value.reduce((n, f) => n + f.bloques.filter(coincide).length, 0))
const libres = computed(() => filasVisibles.value.reduce((n, f) => n + f.bloques.filter(b => b.estado === 'libre').length, 0))

let ultima = 0
async function cargar() {
  const mia = ++ultima
  cargando.value = true
  error.value = ''
  try {
    const q = `?fecha=${fecha.value}` + (deporte.value ? `&deporte=${encodeURIComponent(deporte.value)}` : '')
    const r = await api(`/disponibilidad${q}`)
    if (mia === ultima) datos.value = r
  } catch (e) {
    if (mia === ultima) error.value = e.message
  } finally {
    if (mia === ultima) cargando.value = false
  }
}

function abrir(fila, h) {
  const siguiente = fila.porHora[h + 1]
  seleccion.value = {
    cancha: fila.cancha,
    fecha: fecha.value,
    hora: `${pad(h)}:00`,
    puede2h: !!siguiente && siguiente.estado === 'libre'
  }
  dialogo.value = true
}

function limpiar() {
  fecha.value = hoy
  deporte.value = null
  canchaId.value = null
  cliente.value = ''
}

watch([fecha, deporte], () => { if (fecha.value) cargar() })
watch(deporte, () => { if (canchaId.value && !opcionesCancha.value.some(o => o.value === canchaId.value)) canchaId.value = null })
onMounted(async () => {
  cargar()
  try { canchas.value = await api('/canchas') } catch { /* el buscador funciona igual sin la lista */ }
})
</script>

<style scoped>
.dias { display: flex; gap: 8px; overflow-x: auto; padding: 2px 2px 10px; align-items: center; }
.dia { flex: none; width: 58px; padding: 8px 0 7px; border: 1px solid var(--line); background: var(--surface); border-radius: 10px; cursor: pointer; display: flex; flex-direction: column; align-items: center; line-height: 1; font-family: var(--body); color: var(--ink); transition: background 0.15s, border-color 0.15s; }
.dia:hover { border-color: var(--pitch); }
.dia__dow { font-size: 12.5px; font-weight: 600; color: var(--ink-2); }
.dia__num { font-family: var(--display); font-size: 28px; font-weight: 700; margin-top: 4px; }
.dia.is-sel { background: var(--pitch-deep); border-color: var(--pitch-deep); color: #fff; }
.dia.is-sel .dia__dow { color: rgba(255, 255, 255, 0.8); }
.dia__cal { flex: none; color: var(--ink-2); }

.buscador { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; align-items: center; padding: 14px 16px; margin: 10px 0 12px; }
.leyenda { display: flex; gap: 18px; flex-wrap: wrap; justify-content: flex-end; font-size: 13px; color: var(--ink-2); margin-bottom: 12px; }
.leyenda span { display: inline-flex; align-items: center; gap: 7px; }
.sw { flex: none; width: 16px; height: 16px; border-radius: 4px; display: inline-block; }
.sw--libre { background: var(--pitch-tint); border: 1.5px solid #8CC7AA; }
.sw--ocupada { background: repeating-linear-gradient(135deg, #CBD2CD 0 3px, #E6EAE7 3px 6px); }
.sw--mia { background: var(--pitch); }
.sw--cerrada { background: #F1F3F1; border: 1px dashed #C6CEC8; }

.tablero { overflow: hidden; }
.tablero__scroll { overflow-x: auto; }
.tablero__pie { padding: 12px 18px; border-top: 1px solid var(--line-soft); font-size: 13.5px; }
.tb { border-collapse: separate; border-spacing: 0; min-width: 100%; }
.tb th, .tb td { padding: 0; }
.tb__cancha { position: sticky; left: 0; z-index: 2; background: var(--surface); text-align: left; padding: 10px 16px; min-width: 190px; border-right: 1px solid var(--line); border-bottom: 1px solid var(--line-soft); display: table-cell; }
.tb__cancha > * { vertical-align: middle; }
.tb__cancha--cab { font-weight: 500; font-size: 13px; color: var(--ink-3); border-bottom: 1px solid var(--line); }
.tb__icono { color: var(--sp); margin-right: 10px; }
.tb__txt { display: inline-flex; flex-direction: column; line-height: 1.15; vertical-align: middle; }
.tb__nombre { font-family: var(--display); font-size: 22px; font-weight: 600; color: var(--ink); }
.tb__precio { font-size: 12.5px; color: var(--ink-3); }
.tb__hora { font-family: var(--display); font-size: 17px; font-weight: 600; color: var(--ink-2); text-align: center; padding: 10px 0 8px; min-width: 52px; border-bottom: 1px solid var(--line); }
.tb__celda { padding: 5px 3px; border-bottom: 1px solid var(--line-soft); text-align: center; }
.tb tbody tr:last-child .tb__celda, .tb tbody tr:last-child .tb__cancha { border-bottom: 0; }
.tb__cerrada { text-align: center; color: var(--ink-3); font-size: 14px; background: repeating-linear-gradient(135deg, #F4F6F4 0 6px, #FAFBFA 6px 12px); border-bottom: 1px solid var(--line-soft); }

.cel { display: flex; align-items: center; justify-content: center; width: 100%; height: 46px; border-radius: 7px; font-size: 12px; font-weight: 700; border: 0; padding: 0; font-family: var(--body); }
.cel--libre { background: var(--sp-tint); border: 1.5px solid color-mix(in srgb, var(--sp) 45%, white); color: transparent; cursor: pointer; transition: background 0.12s, color 0.12s; }
button.cel--libre:hover, button.cel--libre:focus-visible { background: var(--sp); color: #fff; border-color: var(--sp); }
.cel--solo { cursor: default; }
.cel--ocupada { background: repeating-linear-gradient(135deg, #C9D0CB 0 3px, #E4E9E5 3px 6px); color: var(--ink-2); cursor: default; }
.cel--mia { background: var(--pitch); color: #fff; }
.cel--pasada { background: #F3F5F3; }
.cel--fuera { background: transparent; border: 1px dashed #E2E7E3; }
.cel--coincide { outline: 3px solid var(--pitch); outline-offset: -1px; background: #fff; color: var(--pitch-deep); }
.cel--atenuada { opacity: 0.3; }
.cel--mant { background: repeating-linear-gradient(135deg, #F1DFB4 0 3px, #FAF0D4 3px 6px); }
@media (max-width: 640px) {
  .tb__cancha { min-width: 128px; padding: 8px 10px; }
  .tb__icono { display: none; }
  .tb__nombre { font-size: 20px; }
  .leyenda { gap: 12px; }
}
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
</style>
