<script setup>
defineProps({
  active: {
    type: Boolean,
    default: true,
  },
})
</script>

<template>
  <span class="badge" :class="active ? 'badge-active' : 'badge-inactive'">
    {{ active ? 'Aktívne' : 'Zrušené' }}
  </span>
</template>

<style scoped>
.badge {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: bold;
}
.badge-active {
  background-color: #d4edda;
  color: #155724;
}
.badge-inactive {
  background-color: #f8d7da;
  color: #721c24;
}
</style>