<script setup>
import { ref } from 'vue'
import { useAppStore } from '../stores/useAppStore'
import CreditCard from '../components/CreditCard.vue'

const store = useAppStore()

const name = ref('')
const type = ref('Visa')
const cardNumber = ref('')
const cvc = ref('')
const expiry = ref('')
const errorMessage = ref('')

// Zistí, či má karta aspoň jedno aktívne predplatné
function hasActiveSubscriptions(cardId) {
  return store.subscriptions.some(
    (sub) => sub.cardId === cardId && Boolean(sub.active)
  )
}

// Zablokuje písanie znakov, ktoré nie sú číslicou (okrem ovládacích klávesov a skratiek Ctrl/Cmd)
function handleNumericKeydown(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return
  }

  const allowedKeys = [
    'Backspace',
    'Delete',
    'Tab',
    'Enter',
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'Home',
    'End',
  ]

  if (allowedKeys.includes(event.key)) {
    return
  }

  if (!/^\d$/.test(event.key)) {
    event.preventDefault()
  }
}

// Povoliť len číslice (max. 16) a pri písaní ich rozdeliť po 4 pre ľahšie čítanie
function handleCardNumberInput(event) {
  const digits = event.target.value.replace(/\D/g, '').slice(0, 16)
  const groups = digits.match(/.{1,4}/g)
  cardNumber.value = groups ? groups.join(' ') : ''
}

// Povoliť len 3 číslice pre CVC kód
function handleCvcInput(event) {
  cvc.value = event.target.value.replace(/\D/g, '').slice(0, 3)
}

// Automaticky vložiť "/" po 2 čísliciach mesiaca (napr. 09 -> 09/ -> 09/28)
function handleExpiryInput(event) {
  const digits = event.target.value.replace(/\D/g, '').slice(0, 4)

  if (digits.length <= 2) {
    expiry.value = digits
  } else {
    expiry.value = `${digits.slice(0, 2)}/${digits.slice(2)}`
  }
}

function handleAddCard() {
  errorMessage.value = ''

  const trimmedName = name.value.trim()
  const cleanDigits = cardNumber.value.replace(/\D/g, '')
  const cleanCvc = cvc.value.replace(/\D/g, '')
  const trimmedExpiry = expiry.value.trim()

  if (!trimmedName) {
    errorMessage.value = 'Zadaj názov karty.'
    return
  }

  // Vyžadujeme aspoň 4 číslice (typicky celé 16-miestne číslo karty)
  if (cleanDigits.length < 4) {
    errorMessage.value = 'Zadaj číslo karty (aspoň 4 číslice).'
    return
  }

  if (!/^\d{3}$/.test(cleanCvc)) {
    errorMessage.value = 'Zadaj 3-miestny CVC kód.'
    return
  }

  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(trimmedExpiry)) {
    errorMessage.value = 'Platnosť zadaj vo formáte MM/RR (napr. 08/28).'
    return
  }

  const lastFour = cleanDigits.slice(-4)

  store.addCard({
    name: trimmedName,
    type: type.value,
    last4: lastFour,
    expiry: trimmedExpiry,
  })

  name.value = ''
  cardNumber.value = ''
  cvc.value = ''
  expiry.value = ''
}

function handleDeleteCard(cardId) {
  if (hasActiveSubscriptions(cardId)) {
    errorMessage.value =
      'Kartu nie je možné zmazať, kým má aktívne predplatné.'
    return
  }

  const result = store.removeCard(cardId)
  if (!result.ok) {
    errorMessage.value = result.message
  } else {
    errorMessage.value = ''
  }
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
          Číslo karty:
          <input
            :value="cardNumber"
            type="text"
            inputmode="numeric"
            maxlength="19"
            placeholder="1234 5678 9012 3456"
            required
            @keydown="handleNumericKeydown"
            @input="handleCardNumberInput"
          />
        </label>
      </div>

      <div>
        <label>
          CVC:
          <input
            :value="cvc"
            type="text"
            inputmode="numeric"
            maxlength="3"
            placeholder="123"
            required
            @keydown="handleNumericKeydown"
            @input="handleCvcInput"
          />
        </label>
      </div>

      <div>
        <label>
          Platnosť (MM/RR):
          <input
            :value="expiry"
            type="text"
            inputmode="numeric"
            maxlength="5"
            placeholder="09/28"
            required
            @keydown="handleNumericKeydown"
            @input="handleExpiryInput"
          />
        </label>
      </div>

      <p v-if="errorMessage" class="error-text">
        {{ errorMessage }}
      </p>

      <button type="submit">Pridať kartu</button>
    </form>

    <h2>Zoznam mojich kariet</h2>

    <p v-if="store.cards.length === 0">
      Zatiaľ nemáš pridanú žiadnu kartu.
    </p>

    <div v-else class="cards-grid">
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
            :disabled="hasActiveSubscriptions(card.id)"
            :title="
              hasActiveSubscriptions(card.id)
                ? 'Najprv zruš alebo zmaž aktívne predplatné na tejto karte'
                : 'Zmazať kartu'
            "
            @click="handleDeleteCard(card.id)"
          >
            Zmazať kartu
          </button>
        </div>
      </div>
    </div>
  </section>
</template>