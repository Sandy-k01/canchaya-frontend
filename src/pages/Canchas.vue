<template>
  <q-page class="page">
    <PageHeader title="Canchas" :subtitle="auth.isAdmin ? 'Administra las canchas, sus precios, estados y horarios.' : 'Conoce las canchas del complejo, sus precios y horarios de atención.'">
      <q-btn v-if="auth.isAdmin" unelevated no-caps color="primary" icon="add" label="Nueva cancha" @click="editar(null)" />
    </PageHeader>

    <q-btn-toggle v-model="deporte" unelevated no-caps toggle-color="primary" color="white" text-color="grey-9" class="toggle"
                  :options="[{ label: 'Todas', value: 'Todas' }, ...DEPORTES.map(d => ({ label: d, value: d }))]" />

    <div v-if="error" class="notice notice--error q-mt-md" role="alert">{{ error }}</div>
    <div v-if="cargando" class="muted q-py-lg">Cargando canchas…</div>

    <div v-else-if="visibles.length" class="rejilla">
      <article v-for="c in visibles" :key="c.id" class="cancha" :class="[deporteMeta(c.deporte).clase, { 'cancha--off': c.estado !== 'activa' }]">
        <div class="cancha__foto">
          <img v-if="c.imagen" :src="c.imagen" :alt="`Vista de ${c.nombre}`" loading="lazy">
          <div v-else class="cancha__sinfoto"><q-icon :name="deporteMeta(c.deporte).icon" size="52px" /></div>
          <span class="cancha__ambiente"><q-icon :name="c.ambiente === 'cubierta' ? 'roofing' : 'wb_sunny'" size="16px" />{{ ambienteTexto(c.ambiente) }}</span>
          <EstadoChip v-if="c.estado !== 'activa'" :estado="c.estado" class="cancha__estado" />
        </div>

        <div class="cancha__cuerpo">
          <header class="cancha__cab">
            <div class="cancha__ico"><q-icon :name="deporteMeta(c.deporte).icon" size="24px" /></div>
            <div class="cancha__tit">
              <h2 class="cancha__nombre">{{ c.nombre }}</h2>
              <div class="cancha__sup">{{ c.superficie || c.deporte }}<template v-if="c.capacidad">, hasta {{ c.capacidad }} jugadores</template></div>
            </div>
          </header>

          <div class="cancha__precio"><span class="cancha__monto">{{ bs(c.precio_hora) }}</span> por hora</div>

          <dl class="cancha__horario">
            <div v-for="t in resumenHorario(c.horarios)" :key="t.dias" :class="{ 'is-cerrada': t.horas === 'Cerrada' }">
              <dt>{{ t.dias }}</dt><dd>{{ t.horas }}</dd>
            </div>
          </dl>

          <footer class="cancha__pie">
            <q-btn flat dense no-caps color="grey-8" label="Ver detalle" @click="ver(c)" />
            <q-btn v-if="auth.isAdmin" unelevated dense no-caps color="primary" icon="edit" label="Editar" @click="editar(c)" />
            <q-btn v-else-if="c.estado === 'activa'" unelevated dense no-caps color="primary" label="Ver horarios libres"
                   :to="{ path: '/reservar', query: { deporte: c.deporte } }" />
          </footer>
        </div>
      </article>
    </div>

    <div v-else class="panel empty q-mt-md">
      <q-icon name="stadium" class="empty__icon" />
      <div class="empty__title">No hay canchas para mostrar</div>
    </div>

    <CanchaDetalleDialog v-model="verDialogo" :cancha="detalle" :es-admin="auth.isAdmin" @reservar="irAReservar" />
    <CanchaFormDialog v-model="formDialogo" :cancha="enEdicion" @guardado="cargar" />
  </q-page>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import PageHeader from '@/components/PageHeader.vue'
import EstadoChip from '@/components/EstadoChip.vue'
import CanchaDetalleDialog from '@/components/CanchaDetalleDialog.vue'
import CanchaFormDialog from '@/components/CanchaFormDialog.vue'
import { api } from '@/utils/api'
import { useAuthStore } from '@/stores/auth'
import { DEPORTES, ambienteTexto, bs, deporteMeta, resumenHorario } from '@/utils/format'

const router = useRouter()
const auth = useAuthStore()
const canchas = ref([])
const deporte = ref('Todas')
const cargando = ref(true)
const error = ref('')
const verDialogo = ref(false)
const detalle = ref(null)
const formDialogo = ref(false)
const enEdicion = ref(null)

const visibles = computed(() => canchas.value.filter(c => deporte.value === 'Todas' || c.deporte === deporte.value))

async function cargar() {
  try {
    canchas.value = await api('/canchas')
    error.value = ''
  } catch (e) {
    error.value = e.message
  } finally {
    cargando.value = false
  }
}

function ver(c) {
  detalle.value = c
  verDialogo.value = true
}
function editar(c) {
  enEdicion.value = c
  formDialogo.value = true
}
function irAReservar(c) {
  verDialogo.value = false
  router.push({ path: '/reservar', query: { deporte: c.deporte } })
}

onMounted(cargar)
</script>

<style scoped>
.toggle { border: 1px solid var(--line); border-radius: 8px; margin-bottom: 8px; }
.rejilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 20px; margin-top: 18px; }
.cancha { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; }
.cancha--off { background: #FAFBF9; }
.cancha--off .cancha__foto img { filter: grayscale(0.8); }
.cancha__foto { position: relative; height: 178px; background: var(--sp-tint); border-bottom: 4px solid var(--sp); }
.cancha__foto img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cancha__sinfoto { height: 100%; display: grid; place-items: center; color: var(--sp); }
.cancha__ambiente { position: absolute; left: 12px; top: 12px; display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px 3px 8px; border-radius: 999px; background: rgba(7, 42, 34, 0.82); color: #fff; font-size: 12.5px; font-weight: 600; }
.cancha__estado { position: absolute; right: 12px; top: 12px; background: #fff; }
.cancha__cuerpo { padding: 16px 20px 14px; display: flex; flex-direction: column; gap: 12px; flex: 1; }
.cancha__cab { display: flex; align-items: flex-start; gap: 12px; }
.cancha__ico { width: 42px; height: 42px; border-radius: 10px; background: var(--sp-tint); color: var(--sp); display: grid; place-items: center; flex: none; }
.cancha__tit { flex: 1; min-width: 0; }
.cancha__nombre { font-size: 30px; font-weight: 700; }
.cancha__sup { font-size: 13.5px; color: var(--ink-2); }
.cancha__precio { color: var(--ink-2); }
.cancha__monto { font-family: var(--display); font-size: 32px; font-weight: 700; color: var(--ink); margin-right: 2px; }
.cancha__horario { margin: 0; font-size: 14px; border-top: 1px solid var(--line-soft); padding-top: 8px; }
.cancha__horario > div { display: flex; justify-content: space-between; padding: 2px 0; }
.cancha__horario dt { color: var(--ink-2); }
.cancha__horario dd { margin: 0; font-variant-numeric: tabular-nums; font-weight: 500; }
.cancha__horario .is-cerrada { color: var(--ink-3); }
.cancha__pie { display: flex; justify-content: space-between; align-items: center; margin-top: auto; padding-top: 4px; }
</style>
