<template>
  <div class="root">
    <Screen scroll with-nav>
      <ScreenHeader title="History" subtitle="Your recent MoMo activity" />
      <TransactionRow v-for="tx in transactions" :key="tx.id" :tx="tx" />
      <p v-if="!transactions.length" class="empty">No transactions yet.</p>
    </Screen>
    <BottomNav active="history" />
  </div>
</template>

<script setup lang="ts">
const { transactions, loadTransactions } = useSession()
onMounted(() => {
  void loadTransactions()
})
</script>

<style scoped>
.root {
  position: relative;
  min-height: 100%;
  height: 100%;
}

.empty {
  color: var(--ink-faint);
  font-size: 13px;
}
</style>
