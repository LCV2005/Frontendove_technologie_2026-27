<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <header>
    <nav>
      <RouterLink to="/">Dashboard</RouterLink> |
      <RouterLink to="/subscriptions">Moje predplatné</RouterLink> |
      <RouterLink to="/cards">Moje karty</RouterLink>
    </nav>
  </header>

  <main>
    <RouterView />
  </main>
</template>