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

<style scoped>
.credit-card {
  width: 280px;
  border-radius: 12px;
  padding: 16px;
  color: #ffffff;
  display: inline-block;
  margin-right: 12px;
  margin-bottom: 12px;
}

.card-visa {
  background-color: #1a3b8b;
}

.card-mc {
  background-color: #7c2d12;
}

.card-top {
  display: flex;
  justify-content: space-between;
  font-weight: bold;
  margin-bottom: 24px;
}

.card-number {
  font-size: 1.2rem;
  letter-spacing: 2px;
  margin-bottom: 20px;
}

.card-bottom {
  font-size: 0.85rem;
  opacity: 0.9;
}
</style>