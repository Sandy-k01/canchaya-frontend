<template>
  <q-table flat class="tabla panel" :rows="reservas" :columns="columnas" row-key="id" :loading="cargando"
           :pagination="{ rowsPerPage: 15 }" :rows-per-page-options="[10, 15, 30, 0]" no-data-label="No hay reservas con esos filtros"
           loading-label="Buscando..." rows-per-page-label="Filas por página">
    <template #body-cell-estado="p">
      <q-td :props="p">
        <EstadoChip :estado="p.row.fase" />
        <div v-if="p.row.fase === 'cancelada'" class="tabla__motivo">
          <strong>Cancelada por el {{ p.row.cancelada_por_rol === 'administrador' ? 'administrador' : 'cliente' }}:</strong>
          {{ p.row.motivo_cancelacion }}
        </div>
      </q-td>
    </template>
    <template #body-cell-acciones="p">
      <q-td :props="p" class="text-right">
        <q-btn v-if="p.row.cancelable" flat dense no-caps color="negative" label="Cancelar" @click="$emit('cancelar', p.row)" />
      </q-td>
    </template>
  </q-table>
</template>

<script setup>
import { computed } from 'vue'
import EstadoChip from '@/components/EstadoChip.vue'
import { bs, fechaDMY } from '@/utils/format'

const props = defineProps({ reservas: { type: Array, default: () => [] }, cargando: Boolean, conAcciones: Boolean })
defineEmits(['cancelar'])

const columnas = computed(() => [
  { name: 'fecha', label: 'Fecha', field: 'fecha', align: 'left', sortable: true, format: fechaDMY },
  { name: 'hora', label: 'Hora', field: r => `${r.hora_inicio} a ${r.hora_fin}`, align: 'left', sortable: true },
  { name: 'cancha', label: 'Cancha', field: r => r.cancha.nombre, align: 'left', sortable: true },
  { name: 'cliente', label: 'Cliente', field: r => r.cliente?.name || '', align: 'left', sortable: true },
  { name: 'monto', label: 'Monto', field: 'monto', align: 'right', sortable: true, format: bs },
  { name: 'estado', label: 'Estado', field: 'fase', align: 'left' },
  ...(props.conAcciones ? [{ name: 'acciones', label: '', field: 'id', align: 'right' }] : [])
])
</script>

<style scoped>
.tabla { overflow: hidden; }
.tabla :deep(th) { font-weight: 700; color: var(--ink-2); font-size: 13px; }
.tabla :deep(td) { font-size: 14px; }
.tabla__motivo { margin-top: 4px; font-size: 12.5px; color: var(--ink-2); white-space: normal; max-width: 340px; line-height: 1.35; }
</style>
