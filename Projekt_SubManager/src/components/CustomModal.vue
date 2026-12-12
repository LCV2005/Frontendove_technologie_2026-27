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

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-box {
  background-color: #ffffff;
  color: #111111;
  padding: 20px;
  border-radius: 10px;
  min-width: 300px;
  max-width: 450px;
}

.modal-body {
  margin: 12px 0 20px 0;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>