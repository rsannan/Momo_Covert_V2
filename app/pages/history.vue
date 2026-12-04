<template>
  <div class="root">
    <Screen scroll with-nav>
      <ScreenHeader title="History" subtitle="Your recent MoMo activity" />
      <div v-if="!transactionsLoaded" class="loading">
        <AppSpinner size="sm" color="var(--ink-soft)" />
      </div>
      <template v-else>
        <TransactionRow v-for="tx in transactions" :key="tx.id" :tx="tx" />
        <p v-if="!transactions.length" class="empty">No transactions yet.</p>
      </template>
    </Screen>
    <BottomNav active="history" />
  </div>
</template>

<script setup lang="ts">
const { transactions, transactionsLoaded, loadTransactions } = useSession()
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

.loading {
  display: flex;
  justify-content: center;
  padding: 24px 0;
}

.empty {
  color: var(--ink-faint);
  font-size: 13px;
}
</style>
