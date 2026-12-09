<template>
  <PanelAdmin v-if="auth.isAdmin" />
  <InicioCliente v-else />
</template>

<script setup>
import PanelAdmin from '@/pages/PanelAdmin.vue'
import InicioCliente from '@/pages/InicioCliente.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>
