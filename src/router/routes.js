const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', name: 'inicio', component: () => import('@/pages/Inicio.vue') },
      { path: 'reservar', name: 'reservar', component: () => import('@/pages/Reservar.vue') },
      { path: 'mis-reservas', name: 'mis-reservas', component: () => import('@/pages/MisReservas.vue'), meta: { cliente: true } },
      { path: 'canchas', name: 'canchas', component: () => import('@/pages/Canchas.vue') },
      { path: 'reservas', name: 'reservas', component: () => import('@/pages/ReservasAdmin.vue'), meta: { admin: true } },
      { path: 'reportes', name: 'reportes', component: () => import('@/pages/Reportes.vue'), meta: { admin: true } },
      { path: 'ocupacion', redirect: '/reportes' }
    ]
  },
  { path: '/login', name: 'login', component: () => import('@/pages/Login.vue') },
  { path: '/registro', name: 'registro', component: () => import('@/pages/Registro.vue') },
  { path: '/:catchAll(.*)*', component: () => import('@/pages/Error404.vue') }
]

export default routes
