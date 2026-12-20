import { getRideSnapshot, ride } from '../rideStore'
import { createMix, crossedHorn, PAIR_GAP, soundMix } from './mix'

/**
 * The ride's sound (PROMPT.md §10), generated with the Web Audio API: no audio files. Every layer is simple and quiet,
 * and each can be switched off here. None of it has been listened to by a person yet: give it a human listen before
 * launch and turn off any layer that sounds cheap (silence is better than a bad horn).
 *
 * The graph is built once. A low-rate loop (every 100 ms) reads the ride store and sets gains with short ramps; the
 * only nodes made after that are the one-shot sources for clicks, chirps and the horn, which Web Audio requires.
 */
export const SOUND_LAYERS = {
  rumble: true,
  clicks: true,
  wind: true,
  rain: true,
  crickets: true,
  tunnelReverb: true,
  horn: true,
} as const

const MASTER = 0.25
const TICK_MS = 100
/** Peak levels of each layer before the master gain. */
const LEVEL = { rumbleNoise: 0.5, rumbleTone: 0.22, clicks: 0.35, wind: 0.16, rain: 0.12, crickets: 0.05, horn: 0.2 }

export type SoundEngine = { start(): void; stop(): void }

/** Deterministic pseudo-random numbers, so the generated buffers are the same on every visit. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

function noiseBuffer(ctx: AudioContext, seconds: number, seed: number, brown = false): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  const r = rng(seed)
  let last = 0
  for (let i = 0; i < len; i++) {
    const w = r() * 2 - 1
    if (brown) {
      last = (last + 0.02 * w) / 1.02
      d[i] = last * 3.5
    } else d[i] = w
  }
  // Fade the loop seam.
  const fade = Math.min(len >> 1, Math.floor(ctx.sampleRate * 0.02))
  for (let i = 0; i < fade; i++) {
    const k = i / fade
    d[i]! *= k
    d[len - 1 - i]! *= k
  }
  return buf
}

/** A 25 ms decaying noise burst: one wheel over one joint. */
function clickBuffer(ctx: AudioContext): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * 0.025)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  const r = rng(7)
  for (let i = 0; i < len; i++) d[i] = (r() * 2 - 1) * Math.exp((-i / len) * 6)
  return buf
}

/** Three short 4.6 kHz chirps in a group: one cricket call. */
function chirpBuffer(ctx: AudioContext): AudioBuffer {
  const sr = ctx.sampleRate
  const len = Math.floor(sr * 0.32)
  const buf = ctx.createBuffer(1, len, sr)
  const d = buf.getChannelData(0)
  for (let c = 0; c < 3; c++) {
    const start = Math.floor(sr * c * 0.1)
    const n = Math.floor(sr * 0.045)
    for (let i = 0; i < n && start + i < len; i++) {
      const env = Math.sin((Math.PI * i) / n)
      d[start + i] = Math.sin((2 * Math.PI * 4600 * i) / sr) * env * env
    }
  }
  return buf
}

/** A 1.6 s stereo impulse response of decaying noise: a muffled stone tube. */
function tunnelImpulse(ctx: AudioContext): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * 1.6)
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    const r = rng(11 + ch)
    for (let i = 0; i < len; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / len, 3)
  }
  return buf
}

function loop(ctx: AudioContext, buf: AudioBuffer, offset: number): AudioBufferSourceNode {
  const src = ctx.createBufferSource()
  src.buffer = buf
  src.loop = true
  src.start(0, offset)
  return src
}

function filter(ctx: AudioContext, type: BiquadFilterType, freq: number, q = 0.707): BiquadFilterNode {
  const f = ctx.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  return f
}

function gain(ctx: AudioContext, value = 0): GainNode {
  const g = ctx.createGain()
  g.gain.value = value
  return g
}

export function createSoundEngine(ctx: AudioContext): SoundEngine {
  const master = gain(ctx, 0)
  master.connect(ctx.destination)

  // Everything goes through a lowpass "tunnel" filter (wide open outside) and a reverb send.
  const bus = gain(ctx, 1)
  const muffle = filter(ctx, 'lowpass', 18000)
  bus.connect(muffle).connect(master)
  const reverbSend = gain(ctx, 0)
  const reverb = ctx.createConvolver()
  reverb.buffer = tunnelImpulse(ctx)
  bus.connect(reverbSend).connect(reverb).connect(master)

  const white = noiseBuffer(ctx, 4, 1)
  const brown = noiseBuffer(ctx, 4, 2, true)

  // Rumble: brown noise through a low lowpass, plus a soft low sine.
  const rumbleGain = gain(ctx)
  const rumbleSrc = loop(ctx, brown, 0)
  rumbleSrc.connect(filter(ctx, 'lowpass', 140)).connect(rumbleGain).connect(bus)
  const tone = ctx.createOscillator()
  tone.type = 'sine'
  tone.frequency.value = 46
  const toneGain = gain(ctx)
  tone.connect(toneGain).connect(bus)
  tone.start()

  // Wheel clicks: one shared band-pass for every burst.
  const clickBuf = clickBuffer(ctx)
  const clickBus = gain(ctx, LEVEL.clicks)
  clickBus.connect(bus)
  const clickFilter = filter(ctx, 'bandpass', 1800, 1.4)
  clickFilter.connect(clickBus)
  // The second wheel of each pair is a little softer.
  const clickSoft = gain(ctx, 0.7)
  clickSoft.connect(clickFilter)

  // Wind: band-passed white noise.
  const windGain = gain(ctx)
  loop(ctx, white, 0).connect(filter(ctx, 'bandpass', 650, 0.6)).connect(windGain).connect(bus)

  // Rain: high-passed white noise, softened at the top.
  const rainGain = gain(ctx)
  loop(ctx, white, 1.7).connect(filter(ctx, 'highpass', 2200)).connect(filter(ctx, 'lowpass', 7500)).connect(rainGain).connect(bus)

  // Crickets: one shared gain for every call.
  const chirpBuf = chirpBuffer(ctx)
  const cricketBus = gain(ctx)
  cricketBus.connect(bus)

  const mix = createMix()
  let timer = 0
  let running = false
  let prevU = ride.trainU
  let clickPhase = 0
  let cricketWait = 1
  let windDrift = 0.5
  let hornPlayed = false
  const rand = rng(99)

  const set = (p: AudioParam, v: number) => p.setTargetAtTime(v, ctx.currentTime, 0.12)

  function click(at: number, soft: boolean) {
    const s = ctx.createBufferSource()
    s.buffer = clickBuf
    s.playbackRate.value = 0.9 + rand() * 0.2
    s.connect(soft ? clickSoft : clickFilter)
    s.start(at)
  }

  function chirp(at: number) {
    const s = ctx.createBufferSource()
    s.buffer = chirpBuf
    s.playbackRate.value = 0.97 + rand() * 0.06
    s.connect(cricketBus)
    s.start(at)
  }

  /** One soft horn: two slightly detuned triangle tones through a lowpass, slow in and out. */
  function horn() {
    const t = ctx.currentTime + 0.05
    const g = gain(ctx, 0)
    const lp = filter(ctx, 'lowpass', 900)
    g.connect(lp).connect(bus)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(LEVEL.horn, t + 0.35)
    g.gain.setValueAtTime(LEVEL.horn, t + 1.2)
    g.gain.linearRampToValueAtTime(0, t + 2)
    for (const f of [233, 234.6]) {
      const o = ctx.createOscillator()
      o.type = 'triangle'
      o.frequency.value = f
      o.connect(g)
      o.start(t)
      o.stop(t + 2.1)
    }
  }

  function tick() {
    const dt = TICK_MS / 1000
    const u = ride.trainU
    const night = getRideSnapshot().fallback ? getRideSnapshot().night : ride.nightMix
    soundMix(u, ride.speed, night, mix)

    set(rumbleGain.gain, SOUND_LAYERS.rumble ? mix.rumble * LEVEL.rumbleNoise : 0)
    set(toneGain.gain, SOUND_LAYERS.rumble ? mix.rumble * LEVEL.rumbleTone : 0)

    // Wind drifts slowly so it breathes instead of hissing flat.
    windDrift += (rand() - 0.5) * 0.08
    windDrift = Math.min(1, Math.max(0.3, windDrift))
    set(windGain.gain, SOUND_LAYERS.wind ? mix.wind * windDrift * LEVEL.wind : 0)
    set(rainGain.gain, SOUND_LAYERS.rain && !getRideSnapshot().calm ? mix.rain * LEVEL.rain : 0)
    set(cricketBus.gain, SOUND_LAYERS.crickets ? mix.crickets * LEVEL.crickets : 0)

    const tun = SOUND_LAYERS.tunnelReverb ? mix.tunnel : 0
    set(muffle.frequency, 18000 - 17000 * tun)
    set(reverbSend.gain, 0.45 * tun)

    // Clicks: pairs per rail joint, at a rate proportional to the real speed.
    const jps = mix.clicksPerSecond / 2
    if (SOUND_LAYERS.clicks && jps > 0) {
      clickPhase += jps * dt
      let k = 0
      while (clickPhase >= 1 && k < 4) {
        clickPhase -= 1
        const at = ctx.currentTime + 0.02 + k * 0.25
        click(at, false)
        click(at + PAIR_GAP, true)
        k++
      }
    } else clickPhase = 0

    // Crickets: a call every second or two at full weight, none without it.
    if (SOUND_LAYERS.crickets && mix.crickets > 0.05) {
      cricketWait -= dt * mix.crickets
      if (cricketWait <= 0) {
        cricketWait = 0.8 + rand() * 1.6
        const at = ctx.currentTime + 0.02
        chirp(at)
        if (rand() < 0.4) chirp(at + 0.45)
      }
    }

    if (SOUND_LAYERS.horn && !hornPlayed && ride.speed > 0 && crossedHorn(prevU, u)) {
      hornPlayed = true
      horn()
    }
    prevU = u
  }

  const onVisibility = () => {
    if (!running) return
    if (document.hidden) void ctx.suspend()
    else void ctx.resume()
  }
  document.addEventListener('visibilitychange', onVisibility)

  return {
    start() {
      if (running) return
      running = true
      prevU = ride.trainU
      void ctx.resume()
      master.gain.setTargetAtTime(MASTER, ctx.currentTime, 0.4)
      tick()
      timer = window.setInterval(tick, TICK_MS)
    },
    stop() {
      if (!running) return
      running = false
      window.clearInterval(timer)
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.1)
      window.setTimeout(() => {
        if (!running) void ctx.suspend()
      }, 400)
    },
  }
}
