<template>
  <AuthShell>
    <h1 class="t">Crear cuenta</h1>
    <p class="muted s">Regístrate como cliente para reservar canchas.</p>

    <q-form class="form" @submit.prevent="registrar">
      <div v-if="error" class="notice notice--error" role="alert">{{ error }}</div>

      <q-input v-model="form.name" outlined label="Nombre completo" autocomplete="name" :rules="[v => !!v || 'Escribe tu nombre']" lazy-rules />
      <q-input v-model="form.email" outlined type="email" label="Correo electrónico" autocomplete="username" :rules="[v => !!v || 'Escribe tu correo']" lazy-rules />
      <q-input v-model="form.telefono" outlined label="Teléfono (opcional)" autocomplete="tel" />
      <q-input v-model="form.password" outlined type="password" label="Contraseña" autocomplete="new-password" hint="Mínimo 8 caracteres"
               :rules="[v => (v && v.length >= 8) || 'Usa 8 caracteres o más']" lazy-rules />
      <q-input v-model="form.password_confirmation" outlined type="password" label="Repite la contraseña" autocomplete="new-password"
               :rules="[v => v === form.password || 'Las contraseñas no coinciden']" lazy-rules />

      <q-btn type="submit" unelevated no-caps color="primary" size="lg" class="full-width" label="Crear cuenta" :loading="cargando" />
    </q-form>

    <p class="alt">¿Ya tienes cuenta? <router-link to="/login">Inicia sesión</router-link></p>
  </AuthShell>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import AuthShell from '@/components/AuthShell.vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()
const form = reactive({ name: '', email: '', telefono: '', password: '', password_confirmation: '' })
const cargando = ref(false)
const error = ref('')

async function registrar() {
  error.value = ''
  cargando.value = true
  try {
    await auth.registrar({ ...form, telefono: form.telefono || null })
    router.push('/')
  } catch (e) {
    error.value = e.message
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
