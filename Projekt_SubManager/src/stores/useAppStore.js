import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  // 1. STATE: reaktívne dáta
  const cards = ref([
    {
      id: 1,
      name: 'Osobná karta',
      type: 'Visa',
      last4: '4821',
      expiry: '08/28',
    },
  ])

  const subscriptions = ref([
    {
      id: 1,
      name: 'Netflix',
      price: 11.99,
      cardId: 1,
      cancelUrl: 'https://www.netflix.com/cancelplan',
      active: true,
    },
  ])

  // 2. GETTERS / VÝPOČTY: reaktívne odvodené hodnoty
  const totalMonthlyCost = computed(() => {
    return subscriptions.value
      .filter((sub) => sub.active)
      .reduce((sum, sub) => sum + Number(sub.price), 0)
  })

  function getCostByCard(cardId) {
    return subscriptions.value
      .filter((sub) => sub.active && sub.cardId === cardId)
      .reduce((sum, sub) => sum + Number(sub.price), 0)
  }

  // Vráti zoznam aktívnych predplatných pre konkrétnu kartu
  function getSubscriptionsByCard(cardId) {
    return subscriptions.value.filter(
      (sub) => sub.active && sub.cardId === cardId
    )
  }

  // Vypočíta mesačný súčet pre konkrétnu kartu
  function getCostByCard(cardId) {
    return getSubscriptionsByCard(cardId).reduce(
      (sum, sub) => sum + Number(sub.price),
      0
    )
  }

  // 3. ACTIONS: funkcie na zmenu dát
  function addSubscription(newSub) {
    subscriptions.value.push({
      id: Date.now(),
      active: true,
      ...newSub,
    })
  }

  function removeSubscription(id) {
    subscriptions.value = subscriptions.value.filter((sub) => sub.id !== id)
  }

  function addCard(newCard) {
    cards.value.push({
      id: Date.now(),
      ...newCard,
    })
  }

  function removeCard(id) {
    cards.value = cards.value.filter((card) => card.id !== id)
  }

  return {
    cards,
    subscriptions,
    totalMonthlyCost,
    getCostByCard,
    addSubscription,
    removeSubscription,
    addCard,
    removeCard,
    getSubscriptionsByCard,
  }
})