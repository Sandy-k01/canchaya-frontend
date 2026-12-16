<template>
  <article class="ri" :class="[meta.clase, { 'ri--apagada': reserva.fase !== 'proxima' }]">
    <div class="ri__fecha" aria-hidden="true">
      <span class="ri__dow">{{ diaCorto(reserva.fecha) }}</span>
      <span class="ri__dia">{{ diaNumero(reserva.fecha) }}</span>
      <span class="ri__mes">{{ mesCorto(reserva.fecha) }}</span>
    </div>

    <div class="ri__main">
      <div class="ri__cancha">
        <q-icon :name="meta.icon" size="20px" class="ri__icono" />
        <span>{{ reserva.cancha.nombre }}</span>
      </div>
      <div class="ri__hora">
        <span class="sr-only">{{ fechaLarga(reserva.fecha) }}, </span>{{ reserva.hora_inicio }} a {{ reserva.hora_fin }}
        <span class="faint">({{ reserva.duracion }} {{ reserva.duracion === 1 ? 'hora' : 'horas' }})</span>
      </div>
      <div v-if="reserva.cliente" class="ri__nota">{{ reserva.cliente.name }}</div>
      <div v-if="reserva.fase === 'cancelada'" class="ri__nota">
        Cancelada por el {{ reserva.cancelada_por_rol === 'administrador' ? 'administrador' : 'cliente' }}<template v-if="reserva.motivo_cancelacion">. Motivo: {{ reserva.motivo_cancelacion }}</template>
      </div>
    </div>

    <div class="ri__lado">
      <span class="ri__monto">{{ bs(reserva.monto) }}</span>
      <EstadoChip :estado="reserva.fase" />
      <q-btn v-if="reserva.cancelable" flat dense no-caps color="negative" label="Cancelar" @click="$emit('cancelar', reserva)" />
      <span v-else-if="reserva.fase === 'proxima' && !esAdmin" class="ri__aviso">Ya no se puede cancelar</span>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import EstadoChip from '@/components/EstadoChip.vue'
import { bs, deporteMeta, diaCorto, diaNumero, fechaLarga, mesCorto } from '@/utils/format'

const props = defineProps({ reserva: { type: Object, required: true }, esAdmin: Boolean })
defineEmits(['cancelar'])
const meta = computed(() => deporteMeta(props.reserva.cancha.deporte))
</script>

<style scoped>
.ri { display: grid; grid-template-columns: 64px 1fr auto; gap: 18px; align-items: center; padding: 16px 18px; background: var(--surface); border: 1px solid var(--line); border-left: 5px solid var(--sp); border-radius: 10px; }
.ri--apagada { border-left-color: var(--line); background: #FAFBF9; }
.ri--apagada .ri__fecha { background: #EEF1EE; color: var(--ink-3); }
.ri__fecha { display: flex; flex-direction: column; align-items: center; justify-content: center; background: var(--sp-tint); color: var(--sp); border-radius: 8px; padding: 6px 0; line-height: 1; }
.ri__dow, .ri__mes { font-size: 12px; font-weight: 600; }
.ri__dia { font-family: var(--display); font-size: 34px; font-weight: 700; margin: 2px 0; }
.ri__cancha { display: flex; align-items: center; gap: 8px; font-family: var(--display); font-size: 24px; font-weight: 600; color: var(--ink); }
.ri__icono { color: var(--sp); }
.ri__hora { font-size: 15px; color: var(--ink-2); }
.ri__nota { font-size: 13.5px; color: var(--ink-3); margin-top: 2px; }
.ri__lado { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; justify-content: flex-end; }
.ri__monto { font-family: var(--display); font-size: 24px; font-weight: 600; }
.ri__aviso { font-size: 12.5px; color: var(--ink-3); max-width: 120px; line-height: 1.3; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@media (max-width: 640px) {
  .ri { grid-template-columns: 56px 1fr; }
  .ri__lado { grid-column: 1 / -1; justify-content: space-between; }
}
</style>
