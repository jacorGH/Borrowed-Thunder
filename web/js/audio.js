// Effects only in this playtest. A missing audio device is harmless.
let audio,
  noise,
  gain,
  muted = false
let buzz = true,
  level = 0.64
const specs = {
  bell: [1080, 815, 0.93, 0.19, 'sine', 0.025],
  bond: [305, 1210, 0.63, 0.21, 'sine', 0.04],
  refill: [350, 690, 0.45, 0.21, 'sine', 0.05],
  stone: [176, 45, 0.51, 0.28, 'triangle', 0.19],
  river: [151, 58, 0.78, 0.15, 'sine', 0.26],
  wind: [360, 1050, 0.42, 0.09, 'sine', 0.2],
  burst: [149, 38, 1.12, 0.26, 'triangle', 0.25],
  warning: [740, 420, 0.41, 0.17, 'triangle', 0.04],
  crash: [115, 45, 0.34, 0.25, 'triangle', 0.16],
  brace: [298, 118, 0.31, 0.18, 'triangle', 0.18],
  flank: [248, 434, 0.27, 0.18, 'sine', 0.08],
  wagon: [244, 526, 0.64, 0.19, 'sine', 0.03],
  pick: [480, 290, 0.105, 0.235, 'sine'],
  order: [208, 235, 0.46, 0.23, 'sawtooth'],
  plant: [125, 58, 0.14, 0.23, 'sine', 0.09],
  hit: [200, 85, 0.125, 0.15, 'triangle', 0.095],
  ouch: [145, 53, 0.21, 0.24, 'triangle', 0.14],
  shoot: [690, 290, 0.16, 0.029, 'sine', 0.099],
  flood: [108, 46, 1.7, 0.15, 'sine', 0.17],
  sweep: [133, 68, 0.35, 0.12, 'sine', 0.17],
  swing: [540, 127, 0.155, 0.12, 'triangle', 0.083],
  win: [166, 332, 0.49, 0.23, 'triangle', 0.03],
  road: [170, 88, 0.31, 0.21, 'triangle', 0.05],
  step: [80, 48, 0.082, 0.16, 'sine', 0.08],
}
const last = {}
export function configureSound(p) {
  level = p.fx / 100
  buzz = p.buzz
  if (gain) gain.gain.value = level
}
export function unlock() {
  try {
    if (!audio) {
      const Context = window.AudioContext || window.webkitAudioContext
      audio = new Context()
      gain = audio.createGain()
      gain.gain.value = level
      const limiter = audio.createDynamicsCompressor()
      limiter.threshold.value = -11
      gain.connect(limiter)
      limiter.connect(audio.destination)
      noise = audio.createBuffer(
        1,
        2 * audio.sampleRate,
        audio.sampleRate
      )
      const samples = noise.getChannelData(0)
      for (let i = 0; i < samples.length; i++)
        samples[i] = Math.random() * 2 - 1
    }
    if (!muted && audio.state !== 'running' && audio.resume)
      audio.resume().catch(() => {})
  } catch {}
}
export function quiet(on) {
  muted = on
  try {
    if (audio && on) audio.suspend().catch(() => {})
    if (audio && !on) unlock()
  } catch {}
}
function envelope(node, vol, d, t) {
  const amp = audio.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime(vol, t + Math.min(0.05, d * 0.13))
  amp.gain.exponentialRampToValueAtTime(0.0001, t + d)
  node.connect(amp)
  amp.connect(gain)
}
export function cue(name) {
  if (muted) return
  try {
    if (
      buzz &&
      navigator.vibrate &&
      [
        'flood',
        'burst',
        'bond',
        'order',
        'ouch',
        'win',
        'hit',
        'bell',
      ].includes(name)
    ) {
      navigator.vibrate(name === 'flood' ? 35 : 15)
    }
    if (!audio || !gain || !specs[name] || !level) return
    const t = audio.currentTime
    if (t - (last[name] ?? -1) < (name === 'hit' ? 0.085 : 0.04)) return
    last[name] = t
    const [a, b, d, vol, type, air] = specs[name]
    const osc = audio.createOscillator()
    osc.type = type
    const vary = ['shoot', 'step', 'hit', 'sweep'].includes(name)
      ? 0.78 + Math.random() * 0.38
      : 1
    osc.frequency.setValueAtTime(a * vary, t)
    osc.frequency.exponentialRampToValueAtTime(b, t + d * 0.76)
    if (name === 'order') {
      const horn = audio.createBiquadFilter()
      horn.type = 'lowpass'
      horn.frequency.value = 900
      osc.connect(horn)
      envelope(horn, vol, d, t)
    } else envelope(osc, vol, d, t)
    osc.start(t)
    osc.stop(t + d)
    if (['flood', 'river', 'burst', 'wind'].includes(name)) {
      const wash = audio.createBufferSource()
      wash.buffer = noise
      wash.loop = true
      const low = audio.createBiquadFilter()
      const length =
        name === 'flood'
          ? 5.7
          : name === 'wind'
            ? 1.15
            : name === 'river'
              ? 1.65
              : 2.25
      low.frequency.setValueAtTime(370, t)
      low.frequency.linearRampToValueAtTime(
        name === 'wind' ? 3250 : 1950,
        t + length * 0.15
      )
      low.frequency.linearRampToValueAtTime(390, t + length * 0.87)
      wash.connect(low)
      envelope(low, name === 'flood' ? 0.155 : 0.135, length, t + 0.06)
      wash.start(t)
      wash.stop(t + length + 0.15)
    }
    if (air) {
      const src = audio.createBufferSource()
      src.buffer = noise
      const filter = audio.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(name === 'flood' ? 3100 : 5100, t)
      filter.frequency.exponentialRampToValueAtTime(620, t + d)
      src.connect(filter)
      envelope(filter, air, d, t)
      src.start(t)
      src.stop(t + d)
    }
  } catch {}
}
