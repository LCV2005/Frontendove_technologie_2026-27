<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAppStore } from '../stores/useAppStore'
import SubscriptionCard from '../components/SubscriptionCard.vue'
import CustomModal from '../components/CustomModal.vue'

const store = useAppStore()

// Zoznam služieb načítaný z externého súboru public/services.json
const presetServices = ref([])
const isLoadingServices = ref(true)
const servicesError = ref('')

// Premenné formulára
const selectedServiceName = ref('custom')
const customName = ref('')
const price = ref('')
const cardId = ref(store.cards[0]?.id ?? 1)
const cancelUrl = ref('')

// Stav pre modálne okno po návrate zo stránky zrušenia
const isCancelModalOpen = ref(false)
const pendingSubscription = ref(null)

// Karty, ktoré majú aspoň jedno priradené predplatné (každá bude mať vlastný stĺpec)
const cardsWithSubscriptions = computed(() => {
  return store.cards.filter((card) =>
    store.subscriptions.some((sub) => sub.cardId === card.id)
  )
})

// Vráti všetky predplatné priradené ku konkrétnej karte
function getSubscriptionsForCard(targetCardId) {
  return store.subscriptions.filter((sub) => sub.cardId === targetCardId)
}

// Aplikuje predvolené údaje (cena a URL) pri zmene vybranej služby v <select>
function handleServiceChange() {
  if (selectedServiceName.value === 'custom') {
    customName.value = ''
    cancelUrl.value = ''
    price.value = ''
    return
  }

  const matched = presetServices.value.find(
    (item) => item.name === selectedServiceName.value
  )

  if (matched) {
    cancelUrl.value = matched.cancelUrl ?? ''
    price.value = matched.defaultPrice ?? ''
  }
}

// Načítanie dát z public/services.json pri pripojení komponentu do DOM-u
onMounted(async () => {
  try {
    const response = await fetch('./services.json')
    if (!response.ok) {
      throw new Error(`HTTP chyba: ${response.status}`)
    }

    const data = await response.json()
    presetServices.value = Array.isArray(data) ? data : []

    if (presetServices.value.length > 0) {
      selectedServiceName.value = presetServices.value[0].name
      cancelUrl.value = presetServices.value[0].cancelUrl ?? ''
      price.value = presetServices.value[0].defaultPrice ?? ''
    }
  } catch (err) {
    servicesError.value =
      'Nepodarilo sa načítať zoznam služieb zo súboru services.json.'
    console.error(err)
  } finally {
    isLoadingServices.value = false
  }
})

// Pomocná funkcia, ktorá podľa cardId nájde názov karty
function getCardLabel(id) {
  const foundCard = store.cards.find((c) => c.id === id)
  return foundCard
    ? `${foundCard.name} (•••• ${foundCard.last4})`
    : 'Neznáma karta'
}

// Odoslanie formulára – pridá nové predplatné do Pinia store
function handleAddSubscription() {
  const finalName =
    selectedServiceName.value === 'custom'
      ? customName.value.trim()
      : selectedServiceName.value

  if (!finalName || Number(price.value) <= 0) {
    return
  }

  store.addSubscription({
    name: finalName,
    price: Number(price.value),
    cardId: Number(cardId.value),
    cancelUrl: cancelUrl.value.trim(),
  })

  price.value = ''
}

// Kliknutie na "Zrušiť predplatné" v komponente SubscriptionCard
function handleOpenCancelFlow(sub) {
  pendingSubscription.value = sub

  if (sub.cancelUrl) {
    window.open(sub.cancelUrl, '_blank', 'noopener,noreferrer')
  }

  isCancelModalOpen.value = true
}

// Potvrdenie v modálnom okne – označí službu ako zrušenú (active = false)
function confirmSubscriptionCanceled() {
  if (pendingSubscription.value) {
    pendingSubscription.value.active = false
  }
  closeCancelModal()
}

// Zatvorenie modálneho okna bez zmeny stavu
function closeCancelModal() {
  isCancelModalOpen.value = false
  pendingSubscription.value = null
}
</script>

<template>
  <section>
    <h1>Moje predplatné</h1>

    <form class="sub-form" @submit.prevent="handleAddSubscription">
      <h2>Pridať nové predplatné</h2>

      <p v-if="isLoadingServices" class="info-text">
        Načítavam zoznam služieb...
      </p>
      <p v-if="servicesError" class="error-text">
        {{ servicesError }}
      </p>

      <div>
        <label>
          Vyber službu:
          <select
            v-model="selectedServiceName"
            :disabled="isLoadingServices"
            @change="handleServiceChange"
          >
            <option
              v-for="service in presetServices"
              :key="service.name"
              :value="service.name"
            >
              {{ service.name }}
            </option>
            <option value="custom">Iná služba (vlastný názov)</option>
          </select>
        </label>
      </div>

      <div v-if="selectedServiceName === 'custom'">
        <label>
          Vlastný názov služby:
          <input
            v-model="customName"
            type="text"
            placeholder="napr. Fitko / Cloud"
            required
          />
        </label>
      </div>

      <div>
        <label>
          Tvoja mesačná suma (€):
          <input
            v-model="price"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Zadaj sumu, napr. 9.99"
            required
          />
        </label>
      </div>

      <div>
        <label>
          Platobná karta:
          <select v-model="cardId">
            <option v-for="card in store.cards" :key="card.id" :value="card.id">
              {{ card.name }} (•••• {{ card.last4 }})
            </option>
          </select>
        </label>
      </div>

      <div>
        <label>
          Odkaz na zrušenie (URL):
          <input
            v-model="cancelUrl"
            type="url"
            placeholder="https://..."
          />
        </label>
      </div>

      <button type="submit">Pridať predplatné</button>
    </form>

    <h2>Zoznam služieb</h2>

    <p v-if="store.subscriptions.length === 0">
      Zatiaľ nemáš žiadne predplatné.
    </p>

    <div v-else class="subscriptions-columns">
      <div
        v-for="card in cardsWithSubscriptions"
        :key="card.id"
        class="card-column"
      >
        <h3 class="card-column-title">
          {{ card.name }} (•••• {{ card.last4 }})
        </h3>

        <div class="card-column-list">
          <SubscriptionCard
            v-for="sub in getSubscriptionsForCard(card.id)"
            :key="sub.id"
            v-model:active="sub.active"
            :subscription="sub"
            :card-name="getCardLabel(sub.cardId)"
            @cancel-click="handleOpenCancelFlow"
            @delete-click="store.removeSubscription"
          />
        </div>
      </div>
    </div>

    <CustomModal
      :is-open="isCancelModalOpen"
      title="Potvrdenie zrušenia predplatného"
      @confirm="confirmSubscriptionCanceled"
      @cancel="closeCancelModal"
    >
      <p>
        Otvorila sa stránka na zrušenie služby
        <strong>{{ pendingSubscription?.name }}</strong>.
      </p>
      <p>Podarilo sa ti predplatné zrušiť a chceš ho označiť ako zrušené?</p>
    </CustomModal>
  </section>
</template>