<template>
  <div class="toast-stack" aria-live="polite" aria-atomic="true">
    <TransitionGroup name="toast-slide">
      <div
        v-for="item in toastStore.toasts"
        :key="item.id"
        class="toast-card glass-panel"
        :class="`type-${item.type}`"
        role="status"
      >
        <div class="toast-icon">
          <CheckCircle2 v-if="item.type === 'success'" :size="18" />
          <AlertCircle v-else-if="item.type === 'error'" :size="18" />
          <AlertTriangle v-else-if="item.type === 'warning'" :size="18" />
          <Info v-else :size="18" />
        </div>
        <div class="toast-body">
          <div class="toast-title">{{ item.title }}</div>
          <div v-if="item.message" class="toast-msg">{{ item.message }}</div>
        </div>
        <button class="toast-close" aria-label="إغلاق التنبيه" @click="toastStore.dismiss(item.id)">
          <X :size="14" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-vue-next'
import { useToastStore } from '@/stores/toastStore'

const toastStore = useToastStore()
</script>

<style scoped>
.toast-stack {
  position: fixed;
  bottom: 20px;
  left: 20px;
  z-index: 90;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: min(360px, calc(100vw - 32px));
  pointer-events: none;
}

@media (max-width: 767px) {
  .toast-stack {
    bottom: 84px;
    left: 16px;
  }
}

.toast-card {
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 14px;
  box-shadow: var(--shadow-lg);
  background: rgba(11, 15, 28, 0.96);
  backdrop-filter: blur(20px);
}

:global(html[data-theme='light']) .toast-card {
  background: rgba(255, 255, 255, 0.97);
}

.toast-icon {
  margin-top: 2px;
  flex-shrink: 0;
}

.type-success {
  border-color: rgba(61, 220, 151, 0.38);
}
.type-success .toast-icon {
  color: var(--success);
}

.type-error {
  border-color: rgba(255, 100, 124, 0.4);
}
.type-error .toast-icon {
  color: var(--error);
}

.type-warning {
  border-color: rgba(234, 196, 92, 0.4);
}
.type-warning .toast-icon {
  color: var(--gold);
}

.type-info .toast-icon {
  color: var(--cyan);
}

.toast-body {
  flex: 1;
  min-width: 0;
}

.toast-title {
  font-size: 0.9rem;
  font-weight: 600;
}

.toast-msg {
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin-top: 2px;
}

.toast-close {
  background: transparent;
  border: none;
  color: var(--text-muted);
  padding: 4px;
  border-radius: 6px;
}

.toast-close:hover {
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.08);
}
</style>
