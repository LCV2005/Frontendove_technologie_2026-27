<script setup>
defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },
  title: {
    type: String,
    default: 'Potvrdenie',
  },
})

const emit = defineEmits(['confirm', 'cancel'])
</script>

<template>
  <div v-if="isOpen" class="modal-backdrop">
    <div class="modal-box">
      <h3>{{ title }}</h3>

      <div class="modal-body">
        <slot />
      </div>

      <div class="modal-actions">
        <button type="button" @click="emit('cancel')">Zrušiť</button>
        <button type="button" @click="emit('confirm')">Potvrdiť</button>
      </div>
    </div>
  </div>
</template>
