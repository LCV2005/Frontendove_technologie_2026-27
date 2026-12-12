<script setup>
import { ref } from 'vue'
import { useAppStore } from '../stores/useAppStore'
import CreditCard from '../components/CreditCard.vue'

const store = useAppStore()

// Premenné pre formulár novej karty (viažeme cez v-model)
const name = ref('')
const type = ref('Visa')
const last4 = ref('')
const expiry = ref('')
const errorMessage = ref('')

// Pomocná funkcia, ktorá zistí, či má karta priradené nejaké predplatné
function hasAssignedSubscriptions(cardId) {
  return store.subscriptions.some((sub) => sub.cardId === cardId)
}

// Odoslanie formulára – pridá novú kartu do Pinia store
function handleAddCard() {
  errorMessage.value = ''

  const cleanLast4 = last4.value.replace(/\D/g, '').slice(0, 4)
  const cleanName = name.value.trim()
  const cleanExpiry = expiry.value.trim()

  if (!cleanName) {
    errorMessage.value = 'Zadaj názov karty.'
    return
  }

  if (cleanLast4.length !== 4) {
    errorMessage.value = 'Zadaj presne 4 posledné číslice karty.'
    return
  }

  if (!cleanExpiry) {
    errorMessage.value = 'Zadaj platnosť karty (napr. 10/29).'
    return
  }

  store.addCard({
    name: cleanName,
    type: type.value,
    last4: cleanLast4,
    expiry: cleanExpiry,
  })

  // Vyčistenie formulára po pridaní
  name.value = ''
  type.value = 'Visa'
  last4.value = ''
  expiry.value = ''
}

// Bezpečné zmazanie karty, ak na nej nie sú naviazané predplatné
function handleRemoveCard(cardId) {
  if (hasAssignedSubscriptions(cardId)) {
    errorMessage.value =
      'Túto kartu nie je možné zmazať, pretože má priradené predplatné.'
    return
  }

  errorMessage.value = ''
  store.removeCard(cardId)
}
</script>

<template>
  <section>
    <h1>Moje karty</h1>

    <form class="card-form" @submit.prevent="handleAddCard">
      <h2>Pridať novú kartu</h2>

      <div>
        <label>
          Názov karty:
          <input
            v-model="name"
            type="text"
            placeholder="napr. Revolut / Firemná"
            required
          />
        </label>
      </div>

      <div>
        <label>
          Typ karty:
          <select v-model="type">
            <option value="Visa">Visa</option>
            <option value="Mastercard">Mastercard</option>
          </select>
        </label>
      </div>

      <div>
        <label>
          Posledné 4 číslice:
          <input
            v-model="last4"
            type="text"
            inputmode="numeric"
            maxlength="4"
            placeholder="1234"
            required
          />
        </label>
      </div>

      <div>
        <label>
          Platnosť (MM/RR):
          <input
            v-model="expiry"
            type="text"
            maxlength="5"
            placeholder="10/29"
            required
          />
        </label>
      </div>

      <p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>

      <button type="submit">Pridať kartu</button>
    </form>

    <h2>Zoznam mojich kariet</h2>

    <div class="cards-grid">
      <div
        v-for="card in store.cards"
        :key="card.id"
        class="card-item-wrapper"
      >
        <CreditCard
          :name="card.name"
          :type="card.type"
          :last4="card.last4"
          :expiry="card.expiry"
        />

        <div class="card-meta">
          <span class="card-cost">
            Mesačne na karte:
            <strong>{{ store.getCostByCard(card.id).toFixed(2) }} €</strong>
          </span>

          <button
            type="button"
            class="delete-card-btn"
            :disabled="hasAssignedSubscriptions(card.id)"
            @click="handleRemoveCard(card.id)"
          >
            Zmazať kartu
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.card-form {
  border: 1px solid #d0d0d0;
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 20px;
  max-width: 420px;
  background-color: #fafafa;
}

.card-form div {
  margin-bottom: 10px;
}

.card-form label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.9rem;
}

.card-form input,
.card-form select {
  padding: 6px 8px;
}

.error-text {
  color: #b91c1c;
  font-size: 0.9rem;
  margin: 6px 0 10px 0;
}

.cards-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: flex-start;
}

.card-item-wrapper {
  display: flex;
  flex-direction: column;
}

.card-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  width: 280px;
}

.card-cost {
  white-space: nowrap;
  font-size: 0.92rem;
}

.delete-card-btn {
  white-space: nowrap;
  flex-shrink: 0;
}
</style>