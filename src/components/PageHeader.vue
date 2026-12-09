<template>
  <header class="ph">
    <div class="ph__text">
      <h1 class="ph__title">{{ title }}</h1>
      <p v-if="subtitle" class="ph__sub">{{ subtitle }}</p>
    </div>
    <div class="ph__actions"><slot /></div>
  </header>
</template>

<script setup>
defineProps({ title: { type: String, required: true }, subtitle: { type: String, default: '' } })
</script>

<style scoped>
.ph { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 28px; }
.ph__title { font-size: clamp(34px, 4.4vw, 46px); font-weight: 700; color: var(--pitch-deep); }
.ph__sub { margin: 6px 0 0; color: var(--ink-2); max-width: 60ch; }
.ph__actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
</style>
