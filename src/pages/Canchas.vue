<template>
  <q-page padding>
    <div class="text-h5 q-mb-md">Canchas registradas</div>

    <q-banner v-if="error" class="bg-negative text-white q-mb-md" rounded>
      {{ error }}
    </q-banner>

    <q-table
      flat
      bordered
      :rows="canchas"
      :columns="columnas"
      row-key="id"
      :loading="cargando"
      no-data-label="No hay canchas registradas"
    />
  </q-page>
</template>

<script>
import { defineComponent, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/utils/api'
import { useAuthStore } from '@/stores/auth'

export default defineComponent({
  name: 'CanchasPage',
  setup() {
    const router = useRouter()
    const auth = useAuthStore()
    const canchas = ref([])
    const cargando = ref(false)
    const error = ref('')

    const columnas = [
      { name: 'id', label: 'ID', field: 'id', align: 'left' },
      { name: 'nombre', label: 'Nombre', field: 'nombre', align: 'left' },
      { name: 'deporte', label: 'Deporte', field: 'deporte', align: 'left' },
      { name: 'precio_hora', label: 'Precio por hora', field: 'precio_hora', align: 'left', format: v => `Bs ${v}` },
      { name: 'estado', label: 'Estado', field: 'estado', align: 'left' }
    ]

    onMounted(async () => {
      cargando.value = true
      try {
        canchas.value = await api('/canchas')
      } catch (e) {
        if (e.status === 401) {
          auth.clear()
          router.push('/login')
        } else {
          error.value = e.message
        }
      } finally {
        cargando.value = false
      }
    })

    return { canchas, columnas, cargando, error }
  }
})
</script>
