import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  const parity = computed(() => count.value % 2 === 0 ? 'even' : 'odd')

  function add() {
    count.value += 1
  }

  function subtract() {
    if (count.value > 0) {
      count.value -= 1
    }
  }

  return { count, parity, add, subtract }
})
