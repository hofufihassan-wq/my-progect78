<template>
  <OnboardingFlow v-if="!store.profile.onboardingCompleted" />

  <AppShell v-else>
    <RouterView v-slot="{ Component, route }">
      <Transition name="page-orbit" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </AppShell>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { RouterView } from 'vue-router'
import AppShell from '@/components/layout/AppShell.vue'
import OnboardingFlow from '@/components/onboarding/OnboardingFlow.vue'
import { usePlatformStore } from '@/stores/platformStore'
import { useAssistantStore } from '@/stores/assistantStore'
import { audioEngine } from '@/services/audioEngine'

const store = usePlatformStore()
const assistant = useAssistantStore()

function onGlobalKeydown(e: KeyboardEvent): void {
  // Never intercept IME composition keys
  if (e.isComposing || e.keyCode === 229) return

  // Ctrl+K or Cmd+K -> Command Palette
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    assistant.toggleCommandPalette()
    return
  }

  // Ctrl+Shift+D -> Quick Dictionary
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
    e.preventDefault()
    assistant.openQuickTerm()
    return
  }

  // Escape closes active overlays
  if (e.key === 'Escape') {
    if (assistant.commandPaletteOpen) assistant.toggleCommandPalette(false)
    else if (assistant.quickDictionaryOpen) assistant.closeQuickDictionary()
    else if (assistant.isOpen) assistant.closeAssistant()
  }
}

function playEntryChimeOnFirstGesture(): void {
  if (store.settings.welcomeChime && !audioEngine.hasPlayedWelcome()) {
    audioEngine.playWelcomeChime(store.settings.soundVolume)
  }
  window.removeEventListener('pointerdown', playEntryChimeOnFirstGesture)
  window.removeEventListener('keydown', playEntryChimeOnFirstGesture)
}

onMounted(() => {
  store.initMediaMotionWatcher()
  window.addEventListener('keydown', onGlobalKeydown)
  window.addEventListener('pointerdown', playEntryChimeOnFirstGesture, { passive: true })
  window.addEventListener('keydown', playEntryChimeOnFirstGesture, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('keydown', onGlobalKeydown)
  window.removeEventListener('pointerdown', playEntryChimeOnFirstGesture)
  window.removeEventListener('keydown', playEntryChimeOnFirstGesture)
})
</script>
