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

<style scoped>
.stat-widget {
  border: 1px solid #ccc;
  border-radius: 8px;
  padding: 12px 16px;
  display: inline-block;
  margin-right: 12px;
  margin-bottom: 12px;
  background-color: #f9f9f9;
}
.stat-title {
  margin: 0 0 4px 0;
  font-size: 0.9rem;
  color: #555;
}
.stat-value {
  margin: 0;
  font-size: 1.4rem;
}
</style>