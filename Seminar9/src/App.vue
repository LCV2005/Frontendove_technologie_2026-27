<script setup>
import { useCounterStore } from './stores/counter'
import { useHistoryStore } from './stores/historyStore'
import { useCartStore } from './stores/CartStore'

const counter = useCounterStore()
const historyStore = useHistoryStore()
const cartStore = useCartStore()

function add() {
  counter.add()
  historyStore.addToHistory('Zvýšenie')
}

function subtract() {
  counter.subtract()
  historyStore.addToHistory('Zníženie')
}

</script>

<template>
  <main>
    <h1>Pinia counter</h1>
    <p>Počítadlo: {{ counter.count }}</p>
    <button @click="add">Pripočítať</button>
    <button @click="subtract" :disabled="counter.count === 0">Odpočítať</button>
    <p>Číslo je {{ counter.parity }}.</p>
    <h2>História zmien</h2>
<ul>
  <li v-for="(entry, index) in historyStore.history" :key="index">
    {{ entry.action }} — nová hodnota: {{ entry.value }}
  </li>
</ul>

    <section class="products">
      <h2>Produkty</h2>
      <div v-for="item in cartStore.products" :key="item.name" class="product">
        <h3>{{ item.name }}</h3>
        <img :src="`/images/${item.image}`" :alt="item.name" />
        <p>Cena: {{ item.price }}</p>
      </div>
    </section>

  </main>
</template>

<style scoped>
main {
  max-width: 32rem;
  margin: 4rem auto;
  text-align: center;
}

button {
  padding: 0.6rem 1rem;
  cursor: pointer;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.products {
  margin-top: 2rem;
}

.product {
  margin: 1.5rem 0;
}

.product img {
  width: 35%;
}
</style>
