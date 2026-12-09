<template>
  <span class="chip" :class="info.clase">{{ info.texto }}</span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ estado: { type: String, required: true } })

const MAPA = {
  confirmada: { texto: 'Confirmada', clase: 'chip--ok' },
  proxima: { texto: 'Próxima', clase: 'chip--ok' },
  finalizada: { texto: 'Finalizada', clase: 'chip--done' },
  cancelada: { texto: 'Cancelada', clase: 'chip--off' },
  activa: { texto: 'Activa', clase: 'chip--ok' },
  mantenimiento: { texto: 'En mantenimiento', clase: 'chip--warn' },
  inactiva: { texto: 'Inactiva', clase: 'chip--off' }
}
const info = computed(() => MAPA[props.estado] || { texto: props.estado, clase: 'chip--done' })
</script>
