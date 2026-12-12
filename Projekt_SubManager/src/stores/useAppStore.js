import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_CARDS_KEY = 'submanager_cards_v1'
const STORAGE_SUBS_KEY = 'submanager_subscriptions_v1'

const defaultCards = [
  {
    id: 1,
    name: 'Osobná karta',
    type: 'Visa',
    last4: '4821',
    expiry: '08/28',
  },
]

const defaultSubscriptions = [
  {
    id: 1,
    name: 'Netflix',
    price: 11.99,
    cardId: 1,
    cancelUrl: 'https://www.netflix.com/cancelplan',
    active: true,
  },
]

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : fallback
  } catch (err) {
    console.error('Chyba pri čítaní z localStorage:', err)
    return fallback
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.error('Chyba pri ukladaní do localStorage:', err)
  }
}

export const useAppStore = defineStore('app', () => {
  const cards = ref(loadFromStorage(STORAGE_CARDS_KEY, defaultCards))
  const subscriptions = ref(
    loadFromStorage(STORAGE_SUBS_KEY, defaultSubscriptions)
  )

  watch(
    cards,
    (newCards) => {
      saveToStorage(STORAGE_CARDS_KEY, newCards)
    },
    { deep: true }
  )

  watch(
    subscriptions,
    (newSubs) => {
      saveToStorage(STORAGE_SUBS_KEY, newSubs)
    },
    { deep: true }
  )

  const totalMonthlyCost = computed(() => {
    return subscriptions.value
      .filter((sub) => sub.active)
      .reduce((sum, sub) => sum + Number(sub.price || 0), 0)
  })

  function getSubscriptionsByCard(cardId) {
    return subscriptions.value.filter((sub) => sub.cardId === cardId)
  }

  function getCostByCard(cardId) {
    return subscriptions.value
      .filter((sub) => sub.cardId === cardId && sub.active)
      .reduce((sum, sub) => sum + Number(sub.price || 0), 0)
  }

  function addCard(cardData) {
    const nextId =
      cards.value.length > 0
        ? Math.max(...cards.value.map((c) => c.id)) + 1
        : 1

    cards.value.push({
      id: nextId,
      ...cardData,
    })
    saveToStorage(STORAGE_CARDS_KEY, cards.value)
  }

  function removeCard(cardId) {
    const hasActive = subscriptions.value.some(
      (sub) => sub.cardId === cardId && sub.active
    )
    if (hasActive) {
      return {
        ok: false,
        message: 'Kartu nie je možné zmazať, kým má aktívne predplatné.',
      }
    }

    subscriptions.value = subscriptions.value.filter(
      (sub) => sub.cardId !== cardId
    )
    cards.value = cards.value.filter((card) => card.id !== cardId)
    saveToStorage(STORAGE_SUBS_KEY, subscriptions.value)
    saveToStorage(STORAGE_CARDS_KEY, cards.value)
    return { ok: true }
  }

  function addSubscription(subData) {
    const nextId =
      subscriptions.value.length > 0
        ? Math.max(...subscriptions.value.map((s) => s.id)) + 1
        : 1

    subscriptions.value.push({
      id: nextId,
      active: true,
      ...subData,
    })
    saveToStorage(STORAGE_SUBS_KEY, subscriptions.value)
  }

  function removeSubscription(subId) {
    subscriptions.value = subscriptions.value.filter((sub) => sub.id !== subId)
    saveToStorage(STORAGE_SUBS_KEY, subscriptions.value)
  }

  return {
    cards,
    subscriptions,
    totalMonthlyCost,
    getSubscriptionsByCard,
    getCostByCard,
    addCard,
    removeCard,
    addSubscription,
    removeSubscription,
  }
})