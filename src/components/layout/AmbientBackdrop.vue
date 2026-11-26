<template>
  <div class="ambient-backdrop" :class="{ 'is-calm': calm, 'is-light': isLight }" aria-hidden="true">
    <div class="aurora-orb orb-1"></div>
    <div class="aurora-orb orb-2"></div>
    <div class="aurora-orb orb-3"></div>
    <div class="crown-glow"></div>
    <canvas v-if="showCanvas" ref="canvasRef" class="particle-canvas"></canvas>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { usePlatformStore } from '@/stores/platformStore'

const props = withDefaults(
  defineProps<{
    calm?: boolean
  }>(),
  {
    calm: false
  }
)

const store = usePlatformStore()
const canvasRef = ref<HTMLCanvasElement | null>(null)

const isLight = computed(() => store.settings.theme === 'light')
const showCanvas = computed(
  () => !props.calm && store.settings.ambientMotion && !store.settings.reduceMotion && !store.osReducedMotion
)

let rafId = 0
let resizeHandler: (() => void) | null = null

function startParticles(): void {
  stopParticles()
  const canvas = canvasRef.value
  if (!canvas || !showCanvas.value) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  let w = (canvas.width = window.innerWidth)
  let h = (canvas.height = window.innerHeight)

  resizeHandler = () => {
    if (!canvas) return
    w = canvas.width = window.innerWidth
    h = canvas.height = window.innerHeight
  }
  window.addEventListener('resize', resizeHandler, { passive: true })

  const count = w < 768 ? 18 : 34
  const particles = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.28,
    vy: (Math.random() - 0.5) * 0.24,
    r: Math.random() * 1.6 + 0.6,
    alpha: Math.random() * 0.36 + 0.12
  }))

  const render = () => {
    if (!showCanvas.value) return
    ctx.clearRect(0, 0, w, h)
    const dotColor = isLight.value ? '86, 139, 255' : '150, 212, 255'

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]
      p.x += p.vx
      p.y += p.vy
      if (p.x < 0) p.x = w
      if (p.x > w) p.x = 0
      if (p.y < 0) p.y = h
      if (p.y > h) p.y = 0

      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(${dotColor}, ${p.alpha})`
      ctx.fill()
    }
    rafId = requestAnimationFrame(render)
  }

  rafId = requestAnimationFrame(render)
}

function stopParticles(): void {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler)
    resizeHandler = null
  }
}

onMounted(() => {
  if (showCanvas.value) startParticles()
})

watch(showCanvas, (active) => {
  if (active) {
    requestAnimationFrame(() => startParticles())
  } else {
    stopParticles()
  }
})

onUnmounted(stopParticles)
</script>

<style scoped>
.ambient-backdrop {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
  transition: opacity 400ms ease;
}

.aurora-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(110px);
  opacity: 0.24;
  will-change: transform;
  animation: auroraFloat 18s ease-in-out infinite;
}

.is-light .aurora-orb {
  opacity: 0.14;
}

.is-calm .aurora-orb {
  opacity: 0.08;
  animation-play-state: paused;
}

.orb-1 {
  width: 520px;
  height: 520px;
  top: -160px;
  right: -120px;
  background: radial-gradient(circle, var(--accent-primary), transparent 70%);
}

.orb-2 {
  width: 460px;
  height: 460px;
  bottom: -160px;
  left: -100px;
  background: radial-gradient(circle, var(--purple), transparent 72%);
  animation-delay: -6s;
}

.orb-3 {
  width: 340px;
  height: 340px;
  top: 42%;
  left: 36%;
  background: radial-gradient(circle, var(--cyan), transparent 75%);
  opacity: 0.12;
  animation-delay: -11s;
}

.crown-glow {
  position: absolute;
  top: -220px;
  left: 50%;
  transform: translateX(-50%);
  width: min(860px, 95vw);
  height: 360px;
  background: radial-gradient(ellipse at center, var(--accent-glow), transparent 70%);
  opacity: 0.65;
}

.is-calm .crown-glow {
  opacity: 0.22;
}

.particle-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
</style>
