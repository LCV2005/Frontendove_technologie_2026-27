<script setup>
import { useAppStore } from '../stores/useAppStore'
import StatWidget from '../components/StatWidget.vue'

const store = useAppStore()
</script>

<template>
  <section>
    <h1>Dashboard</h1>

    <div>
      <StatWidget
        title="Celkové mesačné náklady"
        :value="`${store.totalMonthlyCost.toFixed(2)} €`"
      />
      <StatWidget
        title="Počet služieb"
        :value="store.subscriptions.length"
      />
      <StatWidget
        title="Počet kariet"
        :value="store.cards.length"
      />
    </div>

    <h2>Výdavky podľa kariet</h2>
    <ul>
      <li v-for="card in store.cards" :key="card.id" class="card-summary-item">
        {{ card.name }} (•••• {{ card.last4 }}):
        <strong>{{ store.getCostByCard(card.id).toFixed(2) }} € / mesiac</strong>

        <ul v-if="store.getSubscriptionsByCard(card.id).length > 0">
          <li
            v-for="sub in store.getSubscriptionsByCard(card.id)"
            :key="sub.id"
          >
            {{ sub.name }} – {{ Number(sub.price).toFixed(2) }} €
          </li>
        </ul>
        <ul v-else>
          <li class="empty-note">Žiadne aktívne predplatné na tejto karte</li>
        </ul>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.card-summary-item {
  margin-bottom: 10px;
}

.empty-note {
  color: #666;
  font-style: italic;
}
</style>