<template>
  <div class="madar-logo" :class="[`size-${size}`, { animated }]">
    <div class="logo-emblem" aria-hidden="true">
      <svg viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient :id="gradBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#1A2236" />
            <stop offset="100%" stop-color="#0B0E17" />
          </linearGradient>
          <linearGradient :id="gradSpark" x1="15" y1="15" x2="49" y2="49" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#568BFF" />
            <stop offset="50%" stop-color="#62D9E8" />
            <stop offset="100%" stop-color="#9A78FF" />
          </linearGradient>
          <linearGradient :id="gradRing" x1="10" y1="22" x2="54" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#568BFF" stop-opacity="0.85" />
            <stop offset="55%" stop-color="#62D9E8" stop-opacity="0.95" />
            <stop offset="100%" stop-color="#EAC45C" stop-opacity="0.7" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" :fill="`url(#${gradBg})`" />
        <rect x="1" y="1" width="62" height="62" rx="15" stroke="rgba(255,255,255,0.14)" stroke-width="1.5" />
        <ellipse
          class="orbit-ring"
          cx="32"
          cy="32"
          rx="22"
          ry="9.5"
          transform="rotate(-26 32 32)"
          :stroke="`url(#${gradRing})`"
          stroke-width="2"
          stroke-linecap="round"
        />
        <path
          class="core-spark"
          d="M32 14C33.6 24.1 39.9 30.4 50 32C39.9 33.6 33.6 39.9 32 50C30.4 39.9 24.1 33.6 14 32C24.1 30.4 30.4 24.1 32 14Z"
          :fill="`url(#${gradSpark})`"
        />
        <circle class="orbit-node" cx="49" cy="18" r="2.8" fill="#EAC45C" />
      </svg>
    </div>
    <div v-if="showText" class="logo-text">
      <span class="logo-ar">مَدار كود</span>
      <span class="logo-en">MADAR CODE</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useId } from 'vue'

withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg'
    showText?: boolean
    animated?: boolean
  }>(),
  {
    size: 'md',
    showText: true,
    animated: false
  }
)

const uid = useId()
const gradBg = `madar-bg-${uid}`
const gradSpark = `madar-spark-${uid}`
const gradRing = `madar-ring-${uid}`
</script>

<style scoped>
.madar-logo {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  user-select: none;
}

.logo-emblem {
  display: grid;
  place-items: center;
  border-radius: 14px;
  box-shadow: 0 8px 24px rgba(86, 139, 255, 0.22);
}

.size-sm .logo-emblem {
  width: 34px;
  height: 34px;
}

.size-md .logo-emblem {
  width: 40px;
  height: 40px;
}

.size-lg .logo-emblem {
  width: 68px;
  height: 68px;
}

.logo-emblem svg {
  width: 100%;
  height: 100%;
  display: block;
}

.logo-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.logo-ar {
  font-weight: 700;
  font-size: 1.05rem;
  color: var(--text-primary);
}

.size-lg .logo-ar {
  font-size: 1.5rem;
}

.logo-en {
  font-size: 0.66rem;
  letter-spacing: 0.14em;
  color: var(--cyan);
  font-weight: 600;
}

.animated .core-spark {
  transform-origin: center;
  animation: sparkBreath 3.6s ease-in-out infinite;
}

.animated .orbit-node {
  animation: nodePulse 2.4s ease-in-out infinite;
}

@keyframes sparkBreath {
  0%, 100% {
    transform: scale(1);
    opacity: 0.96;
  }
  50% {
    transform: scale(1.06);
    opacity: 1;
  }
}

@keyframes nodePulse {
  0%, 100% {
    opacity: 0.7;
    transform: scale(0.92);
  }
  50% {
    opacity: 1;
    transform: scale(1.15);
  }
}
</style>
