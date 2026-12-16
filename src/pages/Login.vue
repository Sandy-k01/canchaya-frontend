<template>
  <AuthShell>
    <h1 class="t">Iniciar sesión</h1>
    <p class="muted s">Ingresa con tu correo y contraseña.</p>

    <q-form class="form" @submit.prevent="iniciarSesion">
      <div v-if="error" class="notice notice--error" role="alert">{{ error }}</div>

      <q-input v-model="email" outlined type="email" label="Correo electrónico" autocomplete="username"
               :rules="[v => !!v || 'Escribe tu correo']" lazy-rules />
      <q-input v-model="password" outlined :type="verClave ? 'text' : 'password'" label="Contraseña"
               autocomplete="current-password" :rules="[v => !!v || 'Escribe tu contraseña']" lazy-rules>
        <template #append>
          <q-icon :name="verClave ? 'visibility_off' : 'visibility'" class="cursor-pointer"
                  :aria-label="verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'" @click="verClave = !verClave" />
        </template>
      </q-input>

      <q-btn type="submit" unelevated no-caps color="primary" size="lg" class="full-width" label="Ingresar" :loading="cargando" />
    </q-form>

    <p class="alt">¿Aún no tienes cuenta? <router-link to="/registro">Crea una</router-link></p>

  </AuthShell>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AuthShell from '@/components/AuthShell.vue'
import { useAuthStore } from '@/stores/auth'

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
    error.value = e.status === 429 ? 'Demasiados intentos. Espera un minuto e inténtalo de nuevo.' : e.message
  } finally {
    cargando.value = false
  }
}
</script>

<style scoped>
.t { font-size: 44px; font-weight: 700; color: var(--pitch-deep); }
.s { margin: 6px 0 26px; }
.alt { margin: 22px 0 0; text-align: center; color: var(--ink-2); }
.alt a { color: var(--pitch); font-weight: 600; }
.form { display: grid; gap: 4px; }
.form .notice { margin-bottom: 8px; }
</style>
