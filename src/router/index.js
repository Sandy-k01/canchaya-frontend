import { defineRouter } from '#q-app'
import { createRouter, createMemoryHistory, createWebHistory, createWebHashHistory } from 'vue-router'
import routes from './routes.js'

/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

export default defineRouter(function (/* { store, ssrContext } */) {
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : (import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history' ? createWebHistory : createWebHashHistory)

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,

    // Leave this as is and make changes in quasar.conf.js instead!
    // quasar.conf.js -> build -> vueRouterMode
    // quasar.conf.js -> build -> publicPath
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE)
  })

  // Protección de rutas: sin sesión solo se ven el inicio de sesión y el registro;
  // las pantallas del administrador (y las del cliente) se limitan según el rol (RN-17)
  Router.beforeEach((to) => {
    const publicas = ['/login', '/registro']
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    if (!token && !publicas.includes(to.path)) return '/login'
    if (token && publicas.includes(to.path)) return '/'
    if (to.meta.admin && user?.rol !== 'admin') return '/'
    if (to.meta.cliente && user?.rol === 'admin') return '/'
  })

  return Router
})
