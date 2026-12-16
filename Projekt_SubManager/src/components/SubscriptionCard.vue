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
