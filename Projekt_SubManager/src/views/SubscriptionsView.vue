<script setup>
import { useAppStore } from '../stores/useAppStore'

const store = useAppStore()
</script>

<template>
  <section>
    <h1>Moje predplatné</h1>

    <ul>
      <li v-for="sub in store.subscriptions" :key="sub.id">
        {{ sub.name }} – {{ sub.price }} €
      </li>
    </ul>
  </section>
</template>