<template>
  <q-layout view="hHh LpR fFf">
    <q-header v-if="$q.screen.lt.md" class="topbar">
      <q-toolbar>
        <q-btn flat round dense icon="menu" aria-label="Abrir menú" @click="menu = !menu" />
        <span class="brand-word q-ml-sm">CanchaYa</span>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="menu" show-if-above :width="248" :breakpoint="1024" class="side">
      <div class="side__in">
        <div class="side__marca">
          <svg viewBox="0 0 64 64" width="32" height="32" aria-hidden="true">
            <g fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round">
              <rect x="10" y="13" width="44" height="38" rx="3" /><path d="M32 13v38" /><circle cx="32" cy="32" r="8" />
            </g>
            <circle cx="47" cy="21" r="5.5" fill="#E6F04A" />
          </svg>
          <span class="brand-word">CanchaYa</span>
        </div>

        <nav class="side__nav" aria-label="Principal">
          <router-link v-for="item in items" :key="item.to" :to="item.to" custom
                       v-slot="{ href, navigate, isActive, isExactActive }">
            <a :href="href" class="side__link" :class="{ 'is-activo': item.exacto ? isExactActive : isActive }"
               :aria-current="(item.exacto ? isExactActive : isActive) ? 'page' : undefined"
               @click="ir($event, navigate)">
              <q-icon :name="item.icono" size="22px" />
              <span>{{ item.texto }}</span>
            </a>
          </router-link>
        </nav>

        <div class="side__usuario">
          <div class="side__avatar" aria-hidden="true">{{ iniciales(auth.user?.name) }}</div>
          <div class="side__quien">
            <div class="side__nombre">{{ auth.user?.name }}</div>
            <div class="side__rol">{{ auth.rolTexto }}</div>
          </div>
          <q-btn flat round dense icon="logout" color="white" aria-label="Cerrar sesión" @click="salir">
            <q-tooltip>Cerrar sesión</q-tooltip>
          </q-btn>
        </div>
      </div>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { iniciales } from '@/utils/format'

const $q = useQuasar()
const router = useRouter()
const auth = useAuthStore()
const menu = ref(false)

const items = computed(() => auth.isAdmin
  ? [
      { to: '/', texto: 'Panel', icono: 'space_dashboard', exacto: true },
      { to: '/reservar', texto: 'Disponibilidad', icono: 'grid_view' },
      { to: '/reservas', texto: 'Reservas del día', icono: 'event_note' },
      { to: '/canchas', texto: 'Canchas', icono: 'stadium' },
      { to: '/ocupacion', texto: 'Ocupación', icono: 'insights' }
    ]
  : [
      { to: '/', texto: 'Inicio', icono: 'home', exacto: true },
      { to: '/reservar', texto: 'Reservar', icono: 'event_available' },
      { to: '/mis-reservas', texto: 'Mis reservas', icono: 'confirmation_number' },
      { to: '/canchas', texto: 'Canchas', icono: 'stadium' }
    ])

function ir(evento, navigate) {
  navigate(evento)
  if ($q.screen.lt.md) menu.value = false
}

async function salir() {
  await auth.logout()
  router.push('/login')
}
</script>

<style>
.brand-word { font-family: var(--display); font-size: 28px; font-weight: 700; letter-spacing: 0.01em; line-height: 1; }
.topbar { background: var(--pitch-deep); color: #fff; }

.side { background: var(--pitch-deep) !important; color: #fff; }
.side__in { display: flex; flex-direction: column; height: 100%; padding: 22px 14px 16px; }
.side__marca { display: flex; align-items: center; gap: 10px; padding: 4px 10px 26px; }
.side__nav { display: flex; flex-direction: column; gap: 4px; }
.side__link { display: flex; align-items: center; gap: 14px; padding: 11px 12px; border-radius: 8px; color: rgba(255, 255, 255, 0.78); text-decoration: none; font-weight: 500; position: relative; transition: background 0.15s, color 0.15s; }
.side__link:hover { background: rgba(255, 255, 255, 0.08); color: #fff; }
.side__link.is-activo { background: rgba(255, 255, 255, 0.14); color: #fff; font-weight: 600; }
.side__link.is-activo::before { content: ''; position: absolute; left: -14px; top: 9px; bottom: 9px; width: 4px; border-radius: 0 4px 4px 0; background: #E6F04A; }
.side__link:focus-visible { outline-color: #fff; }
.side__usuario { margin-top: auto; display: flex; align-items: center; gap: 10px; padding: 14px 8px 0; border-top: 1px solid rgba(255, 255, 255, 0.14); }
.side__avatar { width: 36px; height: 36px; border-radius: 50%; background: rgba(255, 255, 255, 0.16); display: grid; place-items: center; font-weight: 700; font-size: 13px; flex: none; }
.side__quien { min-width: 0; flex: 1; line-height: 1.25; }
.side__nombre { font-weight: 600; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.side__rol { font-size: 12.5px; color: rgba(255, 255, 255, 0.65); }
</style>
