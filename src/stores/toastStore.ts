import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface ToastItem {
  id: number
  title: string
  message?: string
  type: 'success' | 'error' | 'info' | 'warning'
}

export const useToastStore = defineStore('toast', () => {
  const toasts = ref<ToastItem[]>([])
  let nextId = 1

  function push(title: string, type: ToastItem['type'] = 'info', message?: string, durationMs = 3400): void {
    const id = nextId++
    toasts.value.push({ id, title, message, type })
    setTimeout(() => {
      dismiss(id)
    }, durationMs)
  }

  function dismiss(id: number): void {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  return { toasts, push, dismiss }
})
