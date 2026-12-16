<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
  value: {
    type: [String, Number],
    required: true,
  },
})
</script>

<template>
  <div class="stat-widget">
    <p class="stat-title">{{ title }}</p>
    <h3 class="stat-value">{{ value }}</h3>
  </div>
</template>
