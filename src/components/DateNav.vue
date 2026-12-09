<template>
  <div class="dn">
    <q-btn flat round dense icon="chevron_left" aria-label="Día anterior" @click="mover(-1)" />
    <q-btn flat no-caps class="dn__fecha" :label="etiqueta" icon-right="expand_more">
      <q-popup-proxy v-model="abierto" cover transition-show="scale" transition-hide="scale">
        <q-date :model-value="modelValue" mask="YYYY-MM-DD" first-day-of-week="1" minimal
                @update:model-value="elegir" />
      </q-popup-proxy>
    </q-btn>
    <q-btn flat round dense icon="chevron_right" aria-label="Día siguiente" @click="mover(1)" />
    <q-btn v-if="modelValue !== hoy" outline dense no-caps label="Hoy" class="q-ml-sm" @click="$emit('update:modelValue', hoy)" />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { fechaLarga, hoyISO, sumarDias } from '@/utils/format'

const props = defineProps({ modelValue: { type: String, required: true } })
const emit = defineEmits(['update:modelValue'])

const abierto = ref(false)
const hoy = computed(() => hoyISO())
const etiqueta = computed(() => {
  const t = fechaLarga(props.modelValue)
  return props.modelValue === hoy.value ? `Hoy, ${t}` : t.charAt(0).toUpperCase() + t.slice(1)
})

function mover(dias) {
  emit('update:modelValue', sumarDias(props.modelValue, dias))
}
function elegir(valor) {
  if (valor) emit('update:modelValue', valor)
  abierto.value = false
}
</script>

<style scoped>
.dn { display: flex; align-items: center; gap: 2px; }
.dn__fecha { font-family: var(--display); font-size: 24px; font-weight: 600; color: var(--pitch-deep); }
</style>
