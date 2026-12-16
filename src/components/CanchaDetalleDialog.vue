<template>
  <q-dialog :model-value="modelValue" @update:model-value="v => $emit('update:modelValue', v)">
    <q-card v-if="cancha" class="cd" :class="meta.clase">
      <div class="cd__foto">
        <img v-if="cancha.imagen" :src="cancha.imagen" :alt="`Vista de ${cancha.nombre}`">
        <div class="cd__velo"></div>
        <div class="cd__cabecera">
          <q-icon :name="meta.icon" size="30px" />
          <div class="cd__nombre">{{ cancha.nombre }}</div>
          <EstadoChip v-if="cancha.estado !== 'activa'" :estado="cancha.estado" class="cd__estado" />
        </div>
      </div>

      <q-card-section>
        <p v-if="cancha.descripcion" class="cd__desc">{{ cancha.descripcion }}</p>
        <dl class="cd__datos">
          <div><dt>Deporte</dt><dd>{{ cancha.deporte }}</dd></div>
          <div><dt>Ambiente</dt><dd>{{ ambienteTexto(cancha.ambiente) }}</dd></div>
          <div><dt>Superficie</dt><dd>{{ cancha.superficie || 'Sin dato' }}</dd></div>
          <div><dt>Jugadores</dt><dd>{{ cancha.capacidad ? `Hasta ${cancha.capacidad}` : 'Sin dato' }}</dd></div>
          <div><dt>Precio por hora</dt><dd>{{ bs(cancha.precio_hora) }}</dd></div>
        </dl>

        <h3 class="cd__sub">Horario semanal</h3>
        <table class="cd__horario">
          <tbody>
            <tr v-for="d in semana" :key="d.dia" :class="{ 'is-cerrada': !d.horas }">
              <th scope="row">{{ DIAS_LARGOS[d.dia - 1] }}</th>
              <td>{{ d.horas || 'Cerrada' }}</td>
            </tr>
          </tbody>
        </table>
      </q-card-section>

      <q-card-actions align="right" class="q-px-md q-pb-md">
        <q-btn flat no-caps color="grey-8" label="Cerrar" v-close-popup />
        <q-btn v-if="cancha.estado === 'activa'" unelevated no-caps color="primary" :label="esAdmin ? 'Ver disponibilidad' : 'Ver horarios libres'"
               @click="$emit('reservar', cancha)" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed } from 'vue'
import EstadoChip from '@/components/EstadoChip.vue'
import { DIAS_LARGOS, ambienteTexto, bs, deporteMeta } from '@/utils/format'

const props = defineProps({ modelValue: Boolean, cancha: { type: Object, default: null }, esAdmin: Boolean })
defineEmits(['update:modelValue', 'reservar'])

const meta = computed(() => deporteMeta(props.cancha?.deporte))
const semana = computed(() => {
  const mapa = new Map((props.cancha?.horarios || []).map(h => [h.dia_semana, `${h.hora_apertura} a ${h.hora_cierre}`]))
  return Array.from({ length: 7 }, (_, i) => ({ dia: i + 1, horas: mapa.get(i + 1) || null }))
})
</script>

<style scoped>
.cd { width: 480px; max-width: 94vw; border-radius: 14px; overflow: hidden; }
.cd__foto { position: relative; height: 190px; background: var(--sp); }
.cd__foto img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cd__velo { position: absolute; inset: 0; background: linear-gradient(to top, rgba(7, 42, 34, 0.85), rgba(7, 42, 34, 0) 70%); }
.cd__cabecera { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: center; gap: 12px; padding: 14px 20px; color: #fff; }
.cd__nombre { font-family: var(--display); font-size: 36px; font-weight: 700; line-height: 1; flex: 1; }
.cd__estado { background: #fff; }
.cd__desc { margin: 0 0 14px; color: var(--ink-2); }
.cd__datos { margin: 0 0 20px; display: grid; grid-template-columns: 1fr 1fr; gap: 14px 20px; }
.cd__datos dt { font-size: 12.5px; color: var(--ink-3); }
.cd__datos dd { margin: 0; font-weight: 600; }
.cd__sub { font-size: 22px; margin-bottom: 8px; }
.cd__horario { width: 100%; border-collapse: collapse; }
.cd__horario th, .cd__horario td { text-align: left; padding: 7px 0; border-bottom: 1px solid var(--line-soft); font-weight: 500; }
.cd__horario td { text-align: right; font-variant-numeric: tabular-nums; }
.cd__horario .is-cerrada { color: var(--ink-3); }
</style>
