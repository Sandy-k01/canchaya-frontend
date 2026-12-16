<template>
  <q-page class="page">
    <PageHeader title="Reportes" subtitle="Elige un rango de fechas y filtra por tipo de cancha, cancha o cliente. Luego expórtalo a PDF.">
      <q-btn unelevated no-caps color="primary" icon="picture_as_pdf" label="Exportar PDF" :disable="sinDatos" :loading="exportando" @click="exportar" />
    </PageHeader>

    <FiltrosReservas v-model="filtros" :canchas="canchas" :con-cliente="tab === 'reservas'" :con-estado="tab === 'reservas'"
                     :por-defecto="{ desde: lunes, hasta: sumarDias(lunes, 6), estado: 'todas' }" @buscar="cargar" />

    <q-tabs v-model="tab" dense align="left" active-color="primary" indicator-color="primary" class="tabs" @update:model-value="cargar">
      <q-tab name="reservas" no-caps label="Reservas por rango" />
      <q-tab name="ocupacion" no-caps label="Ocupación por cancha" />
    </q-tabs>

    <div v-if="error" class="notice notice--error q-mb-md" role="alert">{{ error }}</div>
    <div v-if="cargando && sinDatos" class="muted q-py-lg">Calculando…</div>

    <!-- Reservas por rango -->
    <template v-if="tab === 'reservas'">
      <section class="total panel">
        <div><div class="total__num">{{ confirmadas.length }}</div><div class="total__txt">reservas confirmadas</div></div>
        <div><div class="total__num">{{ horas }}</div><div class="total__txt">horas reservadas</div></div>
        <div><div class="total__num">{{ bs(ingresos) }}</div><div class="total__txt">ingresos por reservas</div></div>
        <div><div class="total__num">{{ canceladas }}</div><div class="total__txt">canceladas</div></div>
      </section>
      <div class="q-mt-lg"><TablaReservas :reservas="reservas" :cargando="cargando" /></div>
    </template>

    <!-- Ocupación por cancha -->
    <template v-else-if="datos">
      <section class="total total--3 panel">
        <div><div class="total__num">{{ porcentaje(datos.total.ocupacion) }}</div><div class="total__txt">ocupación</div></div>
        <div><div class="total__num">{{ datos.total.horas_reservadas }} <small>de {{ datos.total.horas_disponibles }}</small></div><div class="total__txt">horas reservadas</div></div>
        <div><div class="total__num">{{ bs(datos.total.ingresos) }}</div><div class="total__txt">ingresos por reservas</div></div>
      </section>

      <section class="panel q-mt-lg">
        <table class="oc">
          <caption class="sr-only">Ocupación por cancha</caption>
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
import { computed, onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import FiltrosReservas from '@/components/FiltrosReservas.vue'
import PageHeader from '@/components/PageHeader.vue'
import TablaReservas from '@/components/TablaReservas.vue'
import { api } from '@/utils/api'
import { exportarPdf } from '@/utils/pdf'
import { consulta } from '@/utils/reservas'
import { useAuthStore } from '@/stores/auth'
import { bs, deporteMeta, diaIso, fechaDMY, hoyISO, porcentaje, sumarDias } from '@/utils/format'

const $q = useQuasar()
const auth = useAuthStore()
const hoy = hoyISO()
const lunes = sumarDias(hoy, -(diaIso(hoy) - 1))

const tab = ref('reservas')
const filtros = ref({ desde: lunes, hasta: sumarDias(lunes, 6), deporte: null, cancha_id: null, cliente: '', estado: 'todas' })
const canchas = ref([])
const reservas = ref([])
const datos = ref(null)
const cargando = ref(false)
const exportando = ref(false)
const error = ref('')

const confirmadas = computed(() => reservas.value.filter(r => r.estado === 'confirmada'))
const canceladas = computed(() => reservas.value.filter(r => r.estado === 'cancelada').length)
const horas = computed(() => confirmadas.value.reduce((n, r) => n + r.duracion, 0))
const ingresos = computed(() => confirmadas.value.reduce((n, r) => n + r.monto, 0))
const sinDatos = computed(() => (tab.value === 'reservas' ? !reservas.value.length : !datos.value?.canchas?.length))

let ultima = 0
async function cargar() {
  const f = filtros.value
  if (!f.desde || !f.hasta) { error.value = 'Elige la fecha inicial y la final del reporte.'; return }
  if (f.desde > f.hasta) { error.value = 'La fecha final debe ser igual o posterior a la inicial.'; return }
  const mia = ++ultima
  cargando.value = true
  error.value = ''
  try {
    if (tab.value === 'reservas') {
      const r = await api(`/reservas${consulta(f)}`)
      if (mia === ultima) reservas.value = r
    } else {
      const r = await api(`/reportes/ocupacion${consulta({ desde: f.desde, hasta: f.hasta, deporte: f.deporte, cancha_id: f.cancha_id })}`)
      if (mia === ultima) datos.value = r
    }
  } catch (e) {
    if (mia === ultima) error.value = e.message
  } finally {
    if (mia === ultima) cargando.value = false
  }
}

async function exportar() {
  exportando.value = true
  try {
    const f = filtros.value
    const comunes = [
      ['Período', `${fechaDMY(f.desde)} al ${fechaDMY(f.hasta)}`],
      ['Tipo de cancha', f.deporte || 'Todos'],
      ['Cancha', canchas.value.find(c => c.id === f.cancha_id)?.nombre || 'Todas']
    ]
    if (tab.value === 'reservas') {
      await exportarPdf({
        titulo: 'Reporte de reservas',
        usuario: auth.user?.name,
        filtros: [...comunes, ['Cliente', f.cliente || 'Todos'], ['Estado', { todas: 'Todas', confirmada: 'Confirmadas', cancelada: 'Canceladas' }[f.estado] || 'Todas']],
        resumen: [['Confirmadas', confirmadas.value.length], ['Horas reservadas', horas.value], ['Ingresos', bs(ingresos.value)], ['Canceladas', canceladas.value]],
        columnas: ['Fecha', 'Hora', 'Cancha', 'Cliente', 'Monto', 'Estado', 'Motivo de cancelación'],
        columnasDerecha: [4],
        filas: reservas.value.map(r => [
          fechaDMY(r.fecha), `${r.hora_inicio} a ${r.hora_fin}`, r.cancha.nombre, r.cliente?.name || '', bs(r.monto),
          { proxima: 'Próxima', finalizada: 'Finalizada', cancelada: 'Cancelada' }[r.fase],
          r.fase === 'cancelada' ? `${r.cancelada_por_rol === 'administrador' ? 'Administrador' : 'Cliente'}: ${r.motivo_cancelacion || ''}` : ''
        ]),
        pie: ['', '', '', 'Total confirmadas', bs(ingresos.value), '', ''],
        archivo: `canchaya_reporte_reservas_${f.desde}_${f.hasta}.pdf`
      })
    } else {
      const d = datos.value
      await exportarPdf({
        titulo: 'Reporte de ocupación',
        usuario: auth.user?.name,
        filtros: comunes,
        resumen: [['Ocupación', porcentaje(d.total.ocupacion)], ['Horas reservadas', `${d.total.horas_reservadas} de ${d.total.horas_disponibles}`], ['Ingresos', bs(d.total.ingresos)]],
        columnas: ['Cancha', 'Tipo', 'Horas disponibles', 'Horas reservadas', 'Ocupación', 'Ingresos'],
        columnasDerecha: [2, 3, 4, 5],
        filas: d.canchas.map(c => [c.nombre, c.deporte, c.horas_disponibles, c.horas_reservadas, porcentaje(c.ocupacion), bs(c.ingresos)]),
        pie: ['Total', '', d.total.horas_disponibles, d.total.horas_reservadas, porcentaje(d.total.ocupacion), bs(d.total.ingresos)],
        archivo: `canchaya_reporte_ocupacion_${f.desde}_${f.hasta}.pdf`
      })
    }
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
.total { display: grid; grid-template-columns: repeat(4, 1fr); }
.total--3 { grid-template-columns: repeat(3, 1fr); }
.total > div { padding: 20px 24px; }
.total > div + div { border-left: 1px solid var(--line); }
.total__num { font-family: var(--display); font-size: 46px; font-weight: 700; line-height: 1; color: var(--pitch-deep); }
.total__num small { font-size: 22px; font-weight: 500; color: var(--ink-3); }
.total__txt { margin-top: 6px; color: var(--ink-2); }
@media (max-width: 760px) { .total, .total--3 { grid-template-columns: 1fr 1fr; } .total > div:nth-child(odd) { border-left: 0; } }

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
