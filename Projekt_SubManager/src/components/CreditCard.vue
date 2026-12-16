<script setup>
defineProps({
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    default: 'Visa',
  },
  last4: {
    type: String,
    required: true,
  },
  expiry: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <div class="credit-card" :class="type.toLowerCase() === 'mastercard' ? 'card-mc' : 'card-visa'">
    <div class="card-top">
      <span class="card-name">{{ name }}</span>
      <span class="card-type">{{ type }}</span>
    </div>

    <div class="card-number">•••• •••• •••• {{ last4 }}</div>

    <div class="card-bottom">
      <span>Platnosť: {{ expiry }}</span>
    </div>
  </div>
</template>
