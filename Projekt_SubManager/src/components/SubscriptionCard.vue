<script setup>
import StatusBadge from './StatusBadge.vue'

defineProps({
  subscription: {
    type: Object,
    required: true,
  },
  cardName: {
    type: String,
    default: 'Neznáma karta',
  },
})

const emit = defineEmits(['cancel-click', 'delete-click'])

// Pomocou defineModel (Vue 3.4+) vieme priamo prepojiť stav aktívnosti cez v-model
const isActive = defineModel('active', { type: Boolean, default: true })
</script>

<template>
  <article class="sub-card">
    <div class="sub-header">
      <h3>{{ subscription.name }}</h3>
      <StatusBadge :active="isActive" />
    </div>

    <p class="sub-price">
      <strong>{{ Number(subscription.price).toFixed(2) }} €</strong> / mesiac
    </p>

    <p class="sub-card-info">Karta: {{ cardName }}</p>

    <label class="sub-toggle">
      <input v-model="isActive" type="checkbox" />
      <span>Aktívne predplatné</span>
    </label>

    <div class="sub-actions">
      <button
        v-if="subscription.cancelUrl"
        type="button"
        @click="emit('cancel-click', subscription)"
      >
        Zrušiť predplatné
      </button>

      <button type="button" @click="emit('delete-click', subscription.id)">
        Zmazať
      </button>
    </div>
  </article>
</template>

<style scoped>
.sub-card {
  border: 1px solid #d0d0d0;
  border-radius: 10px;
  padding: 14px;
  margin-bottom: 12px;
  max-width: 360px;
  background-color: #ffffff;
}

.sub-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.sub-header h3 {
  margin: 0;
}

.sub-price {
  margin: 8px 0;
  font-size: 1.1rem;
}

.sub-card-info {
  margin: 4px 0 10px 0;
  color: #555;
  font-size: 0.9rem;
}

.sub-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 12px;
  cursor: pointer;
}

.sub-actions {
  display: flex;
  gap: 8px;
}
</style>