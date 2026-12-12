<script setup>
import { ref, watch } from 'vue'
import { useAppStore } from '../stores/useAppStore'
import SubscriptionCard from '../components/SubscriptionCard.vue'
import CustomModal from '../components/CustomModal.vue'

const store = useAppStore()

// Predpripravený zoznam 10 populárnych služieb (s odkazom na zrušenie a orientačnou cenou)
const presetServices = [
  {
    name: 'Netflix',
    defaultPrice: 11.99,
    cancelUrl: 'https://www.netflix.com/cancelplan',
  },
  {
    name: 'Spotify',
    defaultPrice: 6.49,
    cancelUrl: 'https://www.spotify.com/account/',
  },
  {
    name: 'YouTube Premium',
    defaultPrice: 7.19,
    cancelUrl: 'https://www.youtube.com/paid_memberships',
  },
  {
    name: 'Disney+',
    defaultPrice: 9.99,
    cancelUrl: 'https://www.disneyplus.com/account',
  },
  {
    name: 'HBO Max',
    defaultPrice: 7.99,
    cancelUrl: 'https://auth.max.com/subscription',
  },
  {
    name: 'Apple Music',
    defaultPrice: 6.49,
    cancelUrl: 'https://music.apple.com/account',
  },
  {
    name: 'iCloud+',
    defaultPrice: 0.99,
    cancelUrl: 'https://www.icloud.com/',
  },
  {
    name: 'ChatGPT Plus',
    defaultPrice: 23.0,
    cancelUrl: 'https://chatgpt.com/#settings/Subscription',
  },
  {
    name: 'Xbox Game Pass',
    defaultPrice: 14.99,
    cancelUrl: 'https://account.microsoft.com/services',
  },
  {
    name: 'Amazon Prime Video',
    defaultPrice: 4.99,
    cancelUrl: 'https://www.primevideo.com/settings/your-account',
  },
]

// Vybraná služba zo zoznamu (alebo 'custom' pre vlastný názov)
const selectedServiceName = ref(presetServices[0].name)
const customName = ref('')
const price = ref(presetServices[0].defaultPrice)
const cardId = ref(store.cards[0]?.id ?? 1)
const cancelUrl = ref(presetServices[0].cancelUrl)

// Sledujeme zmenu vybranej služby a automaticky nastavíme URL (a orientačnú cenu)
watch(selectedServiceName, (newVal) => {
  if (newVal === 'custom') {
    customName.value = ''
    cancelUrl.value = ''
    price.value = ''
    return
  }

  const matched = presetServices.find((item) => item.name === newVal)
  if (matched) {
    cancelUrl.value = matched.cancelUrl
    price.value = matched.defaultPrice
  }
})

// Stav pre modálne okno po návrate zo stránky zrušenia
const isCancelModalOpen = ref(false)
const pendingSubscription = ref(null)

// Pomocná funkcia, ktorá podľa cardId nájde názov karty
function getCardLabel(id) {
  const foundCard = store.cards.find((c) => c.id === id)
  return foundCard ? `${foundCard.name} (•••• ${foundCard.last4})` : 'Neznáma karta'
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

  // Po pridaní necháme vybranú službu, ale cenu si môže používateľ kedykoľvek prepísať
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

      <div>
        <label>
          Vyber službu:
          <select v-model="selectedServiceName">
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

    <div v-else>
      <SubscriptionCard
        v-for="sub in store.subscriptions"
        :key="sub.id"
        v-model:active="sub.active"
        :subscription="sub"
        :card-name="getCardLabel(sub.cardId)"
        @cancel-click="handleOpenCancelFlow"
        @delete-click="store.removeSubscription"
      />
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

<style scoped>
.sub-form {
  border: 1px solid #d0d0d0;
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 20px;
  max-width: 420px;
  background-color: #fafafa;
}

.sub-form div {
  margin-bottom: 10px;
}

.sub-form label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.9rem;
}

.sub-form input,
.sub-form select {
  padding: 6px 8px;
}
</style>