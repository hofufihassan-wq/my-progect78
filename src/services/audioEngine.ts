/* ============================================================
   Madar Code — Web Audio Synthesizer Engine
   Comet-inspired warm harmonic welcome chime + subtle UI SFX
   ============================================================ */

class AudioEngineService {
  private ctx: AudioContext | null = null
  private welcomePlayedThisSession = false

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx()
      } catch {
        return null
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined)
    }
    return this.ctx
  }

  hasPlayedWelcome(): boolean {
    return this.welcomePlayedThisSession
  }

  /**
   * Soft ambient welcome chime inspired by modern futuristic OS / browser startup chords.
   * Synthesizes a warm Fmaj9 crystalline shimmer with gentle lowpass sweep.
   */
  async playWelcomeChime(volume = 0.45, force = false): Promise<boolean> {
    if (this.welcomePlayedThisSession && !force) return false
    const ctx = this.ensureContext()
    if (!ctx) return false
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume()
      } catch {
        return false
      }
    }
    if (ctx.state !== 'running') return false

    this.welcomePlayedThisSession = true
    const now = ctx.currentTime
    const masterGain = ctx.createGain()
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(1600, now)
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.65)
    filter.frequency.exponentialRampToValueAtTime(900, now + 2.5)

    const gainLevel = Math.max(0.02, Math.min(0.22, volume * 0.22))
    masterGain.gain.setValueAtTime(0.0001, now)
    masterGain.gain.linearRampToValueAtTime(gainLevel, now + 0.14)
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.65)

    filter.connect(masterGain)
    masterGain.connect(ctx.destination)

    // Warm airy harmonic chord notes (C4, G4, B4, D5, E5, A5)
    const notes: { freq: number; delay: number; type: OscillatorType; weight: number }[] = [
      { freq: 261.63, delay: 0.0, type: 'sine', weight: 0.9 },
      { freq: 392.0, delay: 0.09, type: 'triangle', weight: 0.45 },
      { freq: 493.88, delay: 0.18, type: 'sine', weight: 0.7 },
      { freq: 587.33, delay: 0.28, type: 'sine', weight: 0.55 },
      { freq: 659.25, delay: 0.38, type: 'triangle', weight: 0.38 },
      { freq: 880.0, delay: 0.5, type: 'sine', weight: 0.25 }
    ]

    for (const note of notes) {
      const osc = ctx.createOscillator()
      const noteGain = ctx.createGain()
      osc.type = note.type
      osc.frequency.setValueAtTime(note.freq, now + note.delay)
      // subtle silky shimmer detune
      osc.detune.setValueAtTime((Math.random() - 0.5) * 6, now + note.delay)

      noteGain.gain.setValueAtTime(0.0001, now + note.delay)
      noteGain.gain.linearRampToValueAtTime(note.weight, now + note.delay + 0.08)
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.55)

      osc.connect(noteGain)
      noteGain.connect(filter)
      osc.start(now + note.delay)
      osc.stop(now + 2.7)
    }

    return true
  }

  playSuccess(volume = 0.45): void {
    const ctx = this.ensureContext()
    if (!ctx || ctx.state !== 'running') return
    const now = ctx.currentTime
    const level = Math.max(0.02, Math.min(0.18, volume * 0.18))
    const freqs = [523.25, 659.25, 783.99]

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + idx * 0.065)
      gain.gain.setValueAtTime(0.0001, now + idx * 0.065)
      gain.gain.linearRampToValueAtTime(level, now + idx * 0.065 + 0.025)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.32)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + idx * 0.065)
      osc.stop(now + idx * 0.065 + 0.36)
    })
  }

  playError(volume = 0.45): void {
    const ctx = this.ensureContext()
    if (!ctx || ctx.state !== 'running') return
    const now = ctx.currentTime
    const level = Math.max(0.02, Math.min(0.15, volume * 0.14))

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(220, now)
    osc.frequency.exponentialRampToValueAtTime(145, now + 0.22)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(level, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.26)
  }

  playClick(volume = 0.45): void {
    const ctx = this.ensureContext()
    if (!ctx || ctx.state !== 'running') return
    const now = ctx.currentTime
    const level = Math.max(0.01, Math.min(0.08, volume * 0.08))
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(760, now)
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.045)
    gain.gain.setValueAtTime(level, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.055)
  }

  playAchievement(volume = 0.45): void {
    const ctx = this.ensureContext()
    if (!ctx || ctx.state !== 'running') return
    const now = ctx.currentTime
    const level = Math.max(0.03, Math.min(0.2, volume * 0.2))
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + i * 0.08)
      gain.gain.setValueAtTime(0.0001, now + i * 0.08)
      gain.gain.linearRampToValueAtTime(level, now + i * 0.08 + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.55)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.08)
      osc.stop(now + i * 0.08 + 0.6)
    })
  }
}

export const audioEngine = new AudioEngineService()
