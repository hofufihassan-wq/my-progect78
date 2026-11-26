import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface AssistantContext {
  area: 'dashboard' | 'lesson' | 'simulator' | 'labs' | 'dictionary' | 'projects' | 'debug' | 'thinking' | 'roadmap' | 'settings'
  title: string
  lessonId?: string
  latestError?: string
  hints?: string[]
  prerequisiteLessonId?: string
}

export const useAssistantStore = defineStore('assistant', () => {
  const isOpen = ref(false)
  const commandPaletteOpen = ref(false)
  const quickDictionaryOpen = ref(false)
  const quickDictionaryTermId = ref<string | null>(null)
  const context = ref<AssistantContext>({
    area: 'dashboard',
    title: 'لوحة التحكم'
  })

  function openAssistant(ctx?: Partial<AssistantContext>): void {
    if (ctx) context.value = { ...context.value, ...ctx }
    isOpen.value = true
  }

  function updateContext(ctx: Partial<AssistantContext>): void {
    context.value = { ...context.value, ...ctx }
  }

  function closeAssistant(): void {
    isOpen.value = false
  }

  function openQuickTerm(termId: string | null = null): void {
    quickDictionaryTermId.value = termId
    quickDictionaryOpen.value = true
  }

  function closeQuickDictionary(): void {
    quickDictionaryOpen.value = false
  }

  function toggleCommandPalette(force?: boolean): void {
    commandPaletteOpen.value = force !== undefined ? force : !commandPaletteOpen.value
  }

  return {
    isOpen,
    commandPaletteOpen,
    quickDictionaryOpen,
    quickDictionaryTermId,
    context,
    openAssistant,
    updateContext,
    closeAssistant,
    openQuickTerm,
    closeQuickDictionary,
    toggleCommandPalette
  }
})
