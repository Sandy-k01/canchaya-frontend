<template>
  <q-layout>
    <q-page-container>
      <q-page class="flex bg-image flex-center">
        <q-card :style="$q.screen.lt.sm ? { width: '90%' } : { width: '380px' }">
          <q-card-section>
            <div class="text-center q-pt-md">
              <q-avatar size="90px" color="primary" text-color="white" icon="sports_soccer" class="shadow-10"/>
              <div class="text-h5 q-mt-md text-weight-bold">CanchaYa</div>
              <div class="text-grey-7">Inicia sesión para continuar</div>
            </div>
          </q-card-section>

          <q-card-section>
            <q-form class="q-gutter-md" @submit.prevent="iniciarSesion">
              <q-banner v-if="error" class="bg-negative text-white" rounded>
                {{ error }}
              </q-banner>

              <q-input
                filled
                v-model="email"
                type="email"
                label="Correo electrónico"
                autocomplete="username"
                :rules="[v => !!v || 'El correo es obligatorio']"
                lazy-rules
              />

              <q-input
                filled
                v-model="password"
                :type="verClave ? 'text' : 'password'"
                label="Contraseña"
                autocomplete="current-password"
                :rules="[v => !!v || 'La contraseña es obligatoria']"
                lazy-rules
              >
                <template #append>
                  <q-icon
                    :name="verClave ? 'visibility_off' : 'visibility'"
                    class="cursor-pointer"
                    @click="verClave = !verClave"
                  />
                </template>
              </q-input>

              <q-btn
                label="Ingresar"
                type="submit"
                color="primary"
                class="full-width"
                :loading="cargando"
              />
            </q-form>
          </q-card-section>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script>
import { defineComponent, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

export default defineComponent({
  name: 'LoginPage',
  setup() {
    const router = useRouter()
    const auth = useAuthStore()
    const email = ref('')
    const password = ref('')
    const verClave = ref(false)
    const cargando = ref(false)
    const error = ref('')

    async function iniciarSesion() {
      error.value = ''
      cargando.value = true
      try {
        await auth.login(email.value, password.value)
        router.push('/')
      } catch (e) {
        error.value = e.message
      } finally {
        cargando.value = false
      }
    }

    return { email, password, verClave, cargando, error, iniciarSesion }
  }
})
</script>

<style>
.bg-image {
  background-image: linear-gradient(135deg, #14532d 0%, #a3e635 100%);
}
</style>
