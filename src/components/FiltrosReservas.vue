<template>
  <section class="panel filtros" aria-label="Buscador de reservas">
    <div class="filtros__grid">
      <q-input v-if="conFechas" v-model="f.desde" outlined dense type="date" label="Desde" stack-label :max="f.hasta || undefined" />
      <q-input v-if="conFechas" v-model="f.hasta" outlined dense type="date" label="Hasta" stack-label :min="f.desde || undefined" />
      <q-select v-model="f.deporte" outlined dense emit-value map-options label="Tipo de cancha" :options="opcionesTipo" />
      <q-select v-model="f.cancha_id" outlined dense emit-value map-options label="Cancha" :options="opcionesCancha" />
      <q-input v-if="conCliente" v-model="f.cliente" outlined dense clearable label="Cliente (nombre o correo)" stack-label>
        <template #prepend><q-icon name="search" /></template>
      </q-input>
      <q-select v-if="conEstado" v-model="f.estado" outlined dense emit-value map-options label="Estado" :options="opcionesEstado" />
    </div>
    <div class="filtros__pie">
      <div v-if="conFechas" class="filtros__rapidos" role="group" aria-label="Rangos rápidos">
        <q-btn flat dense no-caps color="primary" label="Hoy" @click="rango(hoy, hoy)" />
        <q-btn flat dense no-caps color="primary" label="Esta semana" @click="rango(lunes, sumarDias(lunes, 6))" />
        <q-btn flat dense no-caps color="primary" label="Este mes" @click="rango(primerDiaMes(hoy), ultimoDiaMes(hoy))" />
        <q-btn flat dense no-caps color="primary" label="Todas las fechas" @click="rango('', '')" v-if="permiteTodas" />
      </div>
      <q-btn flat dense no-caps color="grey-8" icon="restart_alt" label="Limpiar filtros" @click="limpiar" />
    </div>
  </section>
</template>

<script setup>
import { computed, reactive, watch } from 'vue'
import { DEPORTES, diaIso, hoyISO, primerDiaMes, sumarDias, ultimoDiaMes } from '@/utils/format'

const props = defineProps({
  modelValue: { type: Object, required: true },
  canchas: { type: Array, default: () => [] },
  conFechas: { type: Boolean, default: true },
  conCliente: Boolean,
  conEstado: { type: Boolean, default: true },
  permiteTodas: Boolean,
  porDefecto: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['update:modelValue', 'buscar'])

const f = reactive({ ...props.modelValue })
const hoy = hoyISO()
const lunes = sumarDias(hoy, -(diaIso(hoy) - 1))

const opcionesTipo = [{ label: 'Todos', value: null }, ...DEPORTES.map(d => ({ label: d, value: d }))]
const opcionesCancha = computed(() => [
  { label: 'Todas', value: null },
  ...props.canchas.filter(c => !f.deporte || c.deporte === f.deporte).map(c => ({ label: c.nombre, value: c.id }))
])
const opcionesEstado = [
  { label: 'Todas', value: 'todas' },
  { label: 'Confirmadas', value: 'confirmada' },
  { label: 'Canceladas', value: 'cancelada' }
]

let temporizador
watch(f, () => {
  if (f.cancha_id && !opcionesCancha.value.some(o => o.value === f.cancha_id)) f.cancha_id = null
  emit('update:modelValue', { ...f })
  clearTimeout(temporizador)
  temporizador = setTimeout(() => emit('buscar'), 350)
}, { deep: true })

watch(() => props.modelValue, v => {
  if (JSON.stringify(v) !== JSON.stringify({ ...f })) Object.assign(f, v)
})

function rango(desde, hasta) {
  f.desde = desde
  f.hasta = hasta
}
function limpiar() {
  Object.assign(f, { desde: '', hasta: '', deporte: null, cancha_id: null, cliente: '', estado: 'todas', ...props.porDefecto })
}
</script>

<style scoped>
.filtros { padding: 16px 18px 8px; margin-bottom: 18px; }
.filtros__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; }
.filtros__pie { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.filtros__rapidos { display: flex; flex-wrap: wrap; gap: 2px; }
</style>
