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
