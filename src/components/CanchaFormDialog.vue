<template>
  <q-dialog :model-value="modelValue" persistent @update:model-value="v => $emit('update:modelValue', v)">
    <q-card class="cf">
      <q-card-section class="cf__cabecera">
        <h2 class="cf__titulo">{{ cancha ? 'Editar cancha' : 'Nueva cancha' }}</h2>
      </q-card-section>

      <q-card-section class="cf__cuerpo">
        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-6">
            <q-input v-model="form.nombre" outlined dense label="Nombre" :rules="[v => !!v || 'Escribe el nombre']" lazy-rules />
          </div>
          <div class="col-12 col-sm-6">
            <q-select v-model="form.deporte" outlined dense label="Deporte" :options="DEPORTES" />
          </div>
          <div class="col-12 col-sm-6">
            <q-input v-model="form.superficie" outlined dense label="Superficie" placeholder="Césped sintético" />
          </div>
          <div class="col-6 col-sm-3">
            <q-input v-model.number="form.capacidad" outlined dense type="number" min="1" label="Jugadores" />
          </div>
          <div class="col-6 col-sm-3">
            <q-input v-model.number="form.precio_hora" outlined dense type="number" min="1" prefix="Bs" label="Precio por hora"
                     :rules="[v => v > 0 || 'Mayor que 0']" lazy-rules />
          </div>
          <div class="col-12 col-sm-6">
            <q-select v-model="form.estado" outlined dense emit-value map-options label="Estado" :options="ESTADOS" />
          </div>
          <div class="col-12 col-sm-6">
            <q-select v-model="form.ambiente" outlined dense emit-value map-options label="Ambiente" :options="AMBIENTES_OPC" />
          </div>
          <div class="col-12">
            <q-input v-model="form.descripcion" outlined dense type="textarea" autogrow maxlength="500" label="Descripción"
                     placeholder="Cancha de césped sintético, al aire libre." />
          </div>
          <div class="col-12">
            <q-input v-model="form.imagen" outlined dense label="Imagen de la cancha" placeholder="/canchas/futbol-1.svg"
                     hint="Ruta de una imagen del sitio (carpeta public/canchas) o una dirección web que empiece con https://">
              <template v-if="form.imagen" #append>
                <img :src="form.imagen" alt="Vista previa de la imagen" class="cf__previa">
              </template>
            </q-input>
          </div>
        </div>

        <h3 class="cf__sub">Horario semanal</h3>
        <p class="cf__ayuda">Los días sin horario, la cancha permanece cerrada. Las horas deben ser exactas.</p>
        <div v-for="d in dias" :key="d.dia" class="cf__dia">
          <q-toggle v-model="d.abierto" :label="DIAS_LARGOS[d.dia - 1]" class="cf__toggle" />
          <template v-if="d.abierto">
            <q-select v-model="d.apertura" outlined dense options-dense :options="HORAS" label="Abre" class="cf__hora" />
            <q-select v-model="d.cierre" outlined dense options-dense :options="HORAS" label="Cierra" class="cf__hora" />
          </template>
          <span v-else class="faint">Cerrada</span>
        </div>

        <div v-if="error" class="notice notice--error q-mt-md" role="alert">{{ error }}</div>
      </q-card-section>

      <q-card-actions align="right" class="q-pa-md">
        <q-btn flat no-caps color="grey-8" label="Cancelar" :disable="cargando" @click="$emit('update:modelValue', false)" />
        <q-btn unelevated no-caps color="primary" label="Guardar cancha" :loading="cargando" @click="guardar" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { api } from '@/utils/api'
import { DEPORTES, DIAS_LARGOS, pad } from '@/utils/format'

const props = defineProps({ modelValue: Boolean, cancha: { type: Object, default: null } })
const emit = defineEmits(['update:modelValue', 'guardado'])

const $q = useQuasar()
const ESTADOS = [
  { label: 'Activa', value: 'activa' },
  { label: 'En mantenimiento', value: 'mantenimiento' },
  { label: 'Inactiva', value: 'inactiva' }
]
const HORAS = Array.from({ length: 18 }, (_, i) => `${pad(6 + i)}:00`) // 06:00 a 23:00

const AMBIENTES_OPC = [
  { label: 'Al aire libre', value: 'aire_libre' },
  { label: 'Cubierta (salón)', value: 'cubierta' }
]
const vacio = { nombre: '', deporte: 'Fútbol', superficie: '', capacidad: null, precio_hora: null, estado: 'activa', ambiente: 'aire_libre', descripcion: '', imagen: '' }
const form = reactive({ ...vacio })
const dias = ref([])
const cargando = ref(false)
const error = ref('')

watch(() => props.modelValue, abierto => {
  if (!abierto) return
  error.value = ''
  const c = props.cancha
  Object.assign(form, c
    ? { nombre: c.nombre, deporte: c.deporte, superficie: c.superficie || '', capacidad: c.capacidad, precio_hora: c.precio_hora, estado: c.estado, ambiente: c.ambiente || 'aire_libre', descripcion: c.descripcion || '', imagen: c.imagen || '' }
    : { ...vacio })

  const mapa = new Map((c?.horarios || []).map(h => [h.dia_semana, h]))
  dias.value = Array.from({ length: 7 }, (_, i) => {
    const h = mapa.get(i + 1)
    return {
      dia: i + 1,
      abierto: c ? !!h : true,
      apertura: h?.hora_apertura || '14:00',
      cierre: h?.hora_cierre || '22:00'
    }
  })
})

async function guardar() {
  error.value = ''
  if (!form.nombre.trim()) return (error.value = 'Escribe el nombre de la cancha.')
  if (!(form.precio_hora > 0)) return (error.value = 'El precio por hora debe ser mayor que 0.')
  const mal = dias.value.find(d => d.abierto && d.apertura >= d.cierre)
  if (mal) return (error.value = `${DIAS_LARGOS[mal.dia - 1]}: el cierre debe ser posterior a la apertura.`)

  cargando.value = true
  try {
    const datos = {
      nombre: form.nombre.trim(),
      deporte: form.deporte,
      superficie: form.superficie?.trim() || null,
      capacidad: form.capacidad || null,
      precio_hora: form.precio_hora,
      estado: form.estado,
      ambiente: form.ambiente,
      descripcion: form.descripcion?.trim() || null,
      imagen: form.imagen?.trim() || null
    }
    const guardada = props.cancha
      ? await api(`/canchas/${props.cancha.id}`, { method: 'PUT', body: datos })
      : await api('/canchas', { method: 'POST', body: datos })

    await api(`/canchas/${guardada.id}/horarios`, {
      method: 'PUT',
      body: {
        horarios: dias.value.filter(d => d.abierto).map(d => ({
          dia_semana: d.dia, hora_apertura: d.apertura, hora_cierre: d.cierre
        }))
      }
    })

    $q.notify({ type: 'positive', message: props.cancha ? 'Cancha actualizada.' : 'Cancha registrada.' })
    emit('update:modelValue', false)
    emit('guardado')
  } catch (e) {
    error.value = e.message
    emit('guardado')
  } finally {
    cargando.value = false
  }
}
</script>

<style scoped>
.cf { width: 620px; max-width: 96vw; border-radius: 14px; }
.cf__cabecera { padding-bottom: 0; }
.cf__titulo { font-size: 32px; font-weight: 700; color: var(--pitch-deep); }
.cf__cuerpo { max-height: 70vh; overflow: auto; }
.cf__sub { font-size: 22px; margin: 22px 0 2px; }
.cf__ayuda { margin: 0 0 10px; font-size: 13px; color: var(--ink-3); }
.cf__dia { display: flex; align-items: center; gap: 12px; padding: 4px 0; border-bottom: 1px solid var(--line-soft); min-height: 52px; }
.cf__toggle { width: 150px; flex: none; }
.cf__hora { width: 120px; }
.cf__previa { width: 44px; height: 26px; object-fit: cover; border-radius: 4px; border: 1px solid var(--line); }
</style>
