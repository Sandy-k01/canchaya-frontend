<template>
  <q-dialog :model-value="modelValue" persistent @update:model-value="v => $emit('update:modelValue', v)">
    <q-card v-if="datos" class="rd" :class="meta.clase">
      <div class="rd__cabecera">
        <q-icon :name="meta.icon" size="26px" />
        <div>
          <div class="rd__cancha">{{ datos.cancha.nombre }}</div>
          <div class="rd__fecha">{{ capitalizar(fechaLarga(datos.fecha)) }}</div>
        </div>
      </div>

      <q-card-section class="q-gutter-y-md">
        <q-select v-if="esAdmin" v-model="cliente" outlined dense use-input hide-selected fill-input input-debounce="250"
                  label="Cliente que reserva" :options="clientes" option-value="id" option-label="etiqueta"
                  :loading="buscando" :rules="[]" @filter="buscarClientes">
          <template #no-option>
            <q-item><q-item-section class="text-grey">Escribe un nombre o correo para buscar</q-item-section></q-item>
          </template>
          <template #option="{ itemProps, opt }">
            <q-item v-bind="itemProps">
              <q-item-section>
                <q-item-label>{{ opt.name }}</q-item-label>
                <q-item-label caption>{{ opt.email }}</q-item-label>
              </q-item-section>
            </q-item>
          </template>
        </q-select>

        <div>
          <div class="rd__label">Duración</div>
          <q-btn-toggle v-model="duracion" unelevated no-caps spread toggle-color="primary" color="white" text-color="grey-9"
                        class="rd__toggle"
                        :options="[
                          { label: '1 hora', value: 1 },
                          { label: '2 horas', value: 2, disable: !datos.puede2h }
                        ]" />
          <div v-if="!datos.puede2h" class="rd__nota">La hora siguiente no está disponible, por eso solo se puede reservar 1 hora.</div>
        </div>

        <dl class="rd__resumen">
          <div><dt>Horario</dt><dd>{{ datos.hora }} a {{ fin }}</dd></div>
          <div><dt>Precio por hora</dt><dd>{{ bs(datos.cancha.precio_hora) }}</dd></div>
          <div class="rd__total"><dt>Total a pagar en el local</dt><dd>{{ bs(total) }}</dd></div>
        </dl>

        <div v-if="error" class="notice notice--error" role="alert">{{ error }}</div>
      </q-card-section>

      <q-card-actions align="right" class="q-px-md q-pb-md">
        <q-btn flat no-caps label="Volver" color="grey-8" :disable="cargando" @click="$emit('update:modelValue', false)" />
        <q-btn unelevated no-caps color="primary" label="Confirmar reserva" :loading="cargando" @click="confirmar" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { api } from '@/utils/api'
import { bs, capitalizar, deporteMeta, fechaLarga, sumarHora } from '@/utils/format'

const props = defineProps({
  modelValue: Boolean,
  // { cancha, fecha, hora, puede2h }
  datos: { type: Object, default: null },
  // El administrador reserva a nombre de un cliente
  esAdmin: Boolean
})
const emit = defineEmits(['update:modelValue', 'reservado'])

const $q = useQuasar()
const duracion = ref(1)
const cargando = ref(false)
const error = ref('')
const cliente = ref(null)
const clientes = ref([])
const buscando = ref(false)

watch(() => props.modelValue, abierto => {
  if (abierto) {
    duracion.value = 1
    error.value = ''
    cliente.value = null
    clientes.value = []
  }
})

watch(cliente, () => { error.value = '' })

const meta = computed(() => deporteMeta(props.datos?.cancha.deporte))
const fin = computed(() => (props.datos ? sumarHora(props.datos.hora, duracion.value) : ''))
const total = computed(() => (props.datos ? props.datos.cancha.precio_hora * duracion.value : 0))

function buscarClientes(texto, update) {
  buscando.value = true
  api(`/clientes?buscar=${encodeURIComponent(texto)}`)
    .then(lista => update(() => { clientes.value = lista.map(c => ({ ...c, etiqueta: c.name })) }))
    .catch(e => update(() => { error.value = e.message }))
    .finally(() => { buscando.value = false })
}

async function confirmar() {
  error.value = ''
  if (props.esAdmin && !cliente.value) {
    error.value = 'Elige el cliente que hace la reserva.'
    return
  }
  cargando.value = true
  try {
    const body = {
      cancha_id: props.datos.cancha.id,
      fecha: props.datos.fecha,
      hora_inicio: props.datos.hora,
      duracion: duracion.value
    }
    if (props.esAdmin) body.user_id = cliente.value.id
    await api('/reservas', { method: 'POST', body })
    $q.notify({
      type: 'positive',
      message: `Reserva confirmada${props.esAdmin ? ` para ${cliente.value.name}` : ''}: ${props.datos.cancha.nombre}, ${fechaLarga(props.datos.fecha)} de ${props.datos.hora} a ${fin.value}.`
    })
    emit('update:modelValue', false)
    emit('reservado')
  } catch (e) {
    error.value = e.message
    if (e.status === 422) emit('reservado') // el tablero se actualiza por si el horario cambió
  } finally {
    cargando.value = false
  }
}
</script>

<style scoped>
.rd { width: 440px; max-width: 94vw; border-radius: 14px; overflow: hidden; }
.rd__cabecera { display: flex; align-items: center; gap: 14px; padding: 20px 22px; background: var(--sp); color: #fff; }
.rd__cancha { font-family: var(--display); font-size: 30px; font-weight: 700; line-height: 1; }
.rd__fecha { opacity: 0.92; margin-top: 4px; }
.rd__label { font-size: 13px; font-weight: 600; color: var(--ink-2); margin-bottom: 6px; }
.rd__toggle { border: 1px solid var(--line); border-radius: 8px; }
.rd__nota { font-size: 12.5px; color: var(--ink-3); margin-top: 6px; }
.rd__resumen { margin: 0; border: 1px solid var(--line); border-radius: 10px; }
.rd__resumen > div { display: flex; justify-content: space-between; padding: 10px 14px; }
.rd__resumen > div + div { border-top: 1px solid var(--line-soft); }
.rd__resumen dt { color: var(--ink-2); }
.rd__resumen dd { margin: 0; font-weight: 600; }
.rd__total { background: var(--pitch-tint); }
.rd__total dd { font-family: var(--display); font-size: 26px; line-height: 1.1; color: var(--pitch-deep); }
</style>
