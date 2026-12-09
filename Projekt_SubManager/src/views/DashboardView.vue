<script setup>
import { useAppStore } from '../stores/useAppStore'

const store = useAppStore()
</script>

<template>
  <section>
    <h1>Dashboard</h1>

    <p>
      <strong>Celkové mesačné náklady:</strong>
      {{ store.totalMonthlyCost.toFixed(2) }} €
    </p>

    <h2>Výdavky podľa kariet</h2>
    <ul>
      <li v-for="card in store.cards" :key="card.id">
        {{ card.name }} (•••• {{ card.last4 }}):
        <strong>{{ store.getCostByCard(card.id).toFixed(2) }} € / mesiac</strong>
      </li>
    </ul>
  </section>
</template>