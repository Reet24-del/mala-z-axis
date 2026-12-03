let context: AudioContext | null = null
let muted = false
let started = false
let musicPlaying = false
let musicTimer = 0
let nextNote = 0
let bedStep = 0
let bpm = 88
let comboPitch = 0
let rush = false

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!context) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    context = new Ctor()
  }
  return context
}

export async function unlockAudio(): Promise<void> {
  const ctx = ac()
  if (!ctx) return
  if (ctx.state === 'suspended') await ctx.resume()
  started = true
}

export function setMuted(value: boolean): void {
  muted = value
  if (value) stopMusic()
}

export function isMuted(): boolean {
  return muted
}

function envGain(ctx: AudioContext, duration: number, peak = 0.12): GainNode {
  const gain = ctx.createGain()
  const now = ctx.currentTime
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  return gain
}

function tone(freq: number, duration: number, type: OscillatorType, peak: number, detune = 0): void {
  if (!started || muted) return
  const ctx = ac()
  if (!ctx) return
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.value = freq
  osc.detune.value = detune
  const gain = envGain(ctx, duration, peak)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + duration + 0.02)
}

function noise(duration: number, peak: number, highpass = 800): void {
  if (!started || muted) return
  const ctx = ac()
  if (!ctx) return
  const length = Math.floor(ctx.sampleRate * duration)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1
  const src = ctx.createBufferSource()
  src.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = highpass
  const gain = envGain(ctx, duration, peak)
  src.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  src.start()
}

function scheduleMusic(): void {
  if (!musicPlaying || muted) return
  const ctx = ac()
  if (!ctx) return
  const beat = 60 / Math.max(60, bpm)
  while (nextNote < ctx.currentTime + 0.18) {
    const when = Math.max(ctx.currentTime, nextNote)
    const step = bedStep % 8
    if (step % 2 === 0) {
      scheduledTone(ctx, 86, 0.09, 'sine', rush ? 0.03 : 0.022, when)
    }
    if (step === 1 || step === 5) {
      scheduledTone(ctx, 740 + comboPitch, 0.035, 'triangle', 0.012, when)
    }
    if (step === 0 || step === 4) {
      const scale = [262, 294, 330, 392, 440]
      const freq = scale[(bedStep + (rush ? 2 : 0)) % scale.length] * (rush ? 1.01 : 1)
      scheduledTone(ctx, freq, 0.14, 'sine', 0.016, when)
    }
    nextNote += beat / 2
    bedStep += 1
  }
}

function scheduledTone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  type: OscillatorType,
  peak: number,
  when: number,
): void {
  const osc = ctx.createOscillator()
  osc.type = type
  osc.frequency.value = freq
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, when)
  gain.gain.exponentialRampToValueAtTime(peak, when + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(when)
  osc.stop(when + duration + 0.02)
}

function musicTick(): void {
  scheduleMusic()
  if (musicPlaying && !muted) musicTimer = window.setTimeout(musicTick, 40)
}

export function setMusicParams(orderIndex: number, combo: number, festivalRush: boolean): void {
  bpm = 84 + Math.min(58, orderIndex * 2.15) + (festivalRush ? 14 : 0) + Math.min(8, combo * 0.25)
  comboPitch = Math.min(220, combo * 14)
  rush = festivalRush
}

export function startMusic(): void {
  if (typeof window === 'undefined' || muted || !started) return
  const ctx = ac()
  if (!ctx) return
  if (musicPlaying) return
  musicPlaying = true
  bedStep = 0
  nextNote = ctx.currentTime + 0.05
  musicTick()
}

export function stopMusic(): void {
  musicPlaying = false
  if (musicTimer) {
    window.clearTimeout(musicTimer)
    musicTimer = 0
  }
}

export const sfx = {
  place(combo: number) {
    const bump = Math.min(16, combo)
    tone(420 + bump * 32, 0.16, 'triangle', 0.07)
    tone(840 + bump * 32, 0.1, 'sine', 0.04)
    noise(0.08, 0.03, 1200)
  },
  perfect(combo: number) {
    sfx.place(combo)
    tone(988 + Math.min(8, combo) * 12, 0.14, 'sine', 0.045)
  },
  golden(combo: number) {
    sfx.place(combo)
    tone(784, 0.2, 'sine', 0.06)
    tone(988, 0.26, 'triangle', 0.045)
  },
  snip() {
    noise(0.07, 0.05, 1800)
    tone(620, 0.08, 'square', 0.03)
    tone(310, 0.12, 'triangle', 0.03)
  },
  wrong() {
    tone(180, 0.22, 'sawtooth', 0.05)
    tone(140, 0.28, 'sine', 0.04, -20)
  },
  complete(perfect: boolean) {
    tone(perfect ? 523 : 392, 0.18, 'sine', 0.07)
    tone(perfect ? 659 : 494, 0.22, 'triangle', 0.05)
    tone(perfect ? 784 : 587, 0.3, 'sine', 0.04)
  },
  rush() {
    ;[392, 523, 659, 784].forEach((freq, i) => {
      window.setTimeout(() => tone(freq, 0.16, 'triangle', 0.05), i * 70)
    })
  },
  fail() {
    tone(220, 0.2, 'triangle', 0.05)
    tone(164, 0.35, 'sine', 0.06)
  },
  win() {
    ;[392, 494, 587, 784].forEach((freq, i) => {
      window.setTimeout(() => tone(freq, 0.28, 'sine', 0.06), i * 90)
    })
  },
  newBest() {
    ;[523, 659, 784, 1046].forEach((freq, i) => {
      window.setTimeout(() => tone(freq, 0.24, 'sine', 0.06), i * 80)
    })
  },
  start() {
    tone(330, 0.2, 'triangle', 0.05)
    tone(495, 0.28, 'sine', 0.04)
  },
  click() {
    tone(600, 0.06, 'triangle', 0.03)
    noise(0.04, 0.02, 2000)
  },
  bee() {
    tone(520, 0.05, 'square', 0.025)
    tone(640, 0.08, 'square', 0.02, 30)
    noise(0.09, 0.03, 2400)
  },
  shoo() {
    noise(0.08, 0.04, 1600)
    tone(700, 0.08, 'sine', 0.03)
  },
  wind() {
    noise(0.28, 0.04, 600)
    tone(180, 0.3, 'sine', 0.03)
  },
  knot() {
    tone(210, 0.1, 'triangle', 0.04)
    tone(280, 0.14, 'sine', 0.03)
  },
  untie() {
    tone(392, 0.12, 'triangle', 0.04)
    tone(523, 0.16, 'sine', 0.035)
  },
  impatient() {
    tone(494, 0.08, 'square', 0.03)
    tone(392, 0.12, 'square', 0.025)
  },
  blessing() {
    ;[523, 659, 784].forEach((freq, i) => {
      window.setTimeout(() => tone(freq, 0.22, 'sine', 0.05), i * 80)
    })
  },
  nazar() {
    tone(146, 0.35, 'sine', 0.05)
    tone(110, 0.45, 'triangle', 0.04)
  },
}
