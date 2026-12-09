<template>
  <div class="nf">
    <div class="nf__num">404</div>
    <h1 class="nf__t">Esta página no existe</h1>
    <p class="muted">Revisa la dirección o vuelve al inicio.</p>
    <q-btn unelevated no-caps color="primary" label="Ir al inicio" to="/" />
  </div>
</template>

<style scoped>
.nf { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 6px; padding: 24px; }
.nf__num { font-family: var(--display); font-size: 120px; font-weight: 700; color: var(--pitch); line-height: 1; }
.nf__t { font-size: 36px; margin-bottom: 8px; }
</style>
