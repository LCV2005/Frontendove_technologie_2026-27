import {ref} from 'vue'
import {defineStore} from 'pinia'
import {useCounterStore} from './counter'

export const useHistoryStore = defineStore('history', () => {
  const counter = useCounterStore()
  const history = ref([])

function addToHistory(action) {
  history.value.push({ action, value: counter.count })
}

return {history,addToHistory}
})