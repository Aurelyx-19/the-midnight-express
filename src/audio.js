/**
 * Real-time score, foley and train bed. All voices start after a user gesture.
 * Ambient motion uses the audio clock so the two wheel strikes stay in time
 * through frame drops. There are no samples to load or network dependencies.
 */
export const audio = (() => {
  const pitches = [60, 62, 64, 67, 69, 72, 74]
  // Rolling stock, wind, air, wheel spacing, clock level, score, register.
  const rooms = [
    [.78, .45, .41, 1.41, 0,   .95, 0],  // exterior
    [.44, .20, .12, 1.46, 0,   .72, 0],  // ticket
    [.62, .14, .12, 1.48, 0,   .74, 1],  // reading lamps
    [.46, .55, .24, 1.52, 0,   .78, 2],  // glass vault
    [.45, .33, .53, 1.51, 0,   .77, 3],  // conservatory
    [.43, .13, .09, 1.50, 0,   .45, 1],  // leave space for the instrument
    [.51, .14, .09, 1.54, .63, .54, 0],  // workshop
    [.34, .24, .08, 1.85, .19, .56, 1],  // last carriage
    [0,   .56, .42, 0,    0,   .83, 3],  // platform
    [0,   .28, .21, 0,    0,   .92, 3],  // letter
  ]
  // Four broken voicings per scene, a different inversion each time round.
  const harmony = [
    [[45,52,59,60,64], [41,48,57,60,67], [48,55,59,64,67], [43,50,57,62,67]],
    [[41,48,57,60,64], [40,47,55,62,67], [38,45,53,60,64], [43,50,57,60,62]],
    [[38,45,53,60,64], [43,50,57,62,65], [40,47,55,62,67], [45,52,59,60,67]],
    [[48,55,59,64,67], [43,50,57,62,67], [41,48,55,60,64], [48,52,57,62,67]],
  ]
  const hz = n => 440 * 2 ** ((n - 69) / 12)
  const rand = (min, max) => min + Math.random() * (max - min)
  const level = v => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0))
  let context, master, fx, music, score, ambience, noise, roomTone, keyboard
  let sceneIndex = -2, paused = false, options = { master:.75, music:.6, effects:.7, muted:false }
  let nextWheel, nextClock, nextPhrase, nextDetail, clockStep = 0, phrase = 0
  const here = () => rooms[sceneIndex + 2]
  const quiet = () => paused || !!globalThis.document?.hidden

  function gain(out, value = 1) {
    const node = context.createGain()
    node.gain.value = value
    node.connect(out)
    return node
  }

  function pan(out, position) {
    if (!position || !context.createStereoPanner) return out
    const node = context.createStereoPanner()
    node.pan.value = position
    node.connect(out)
    return node
  }

  function fade(node, value, rate = .06) {
    const now = context.currentTime
    node.gain.cancelScheduledValues(now)
    node.gain.setTargetAtTime(value, now, rate)
  }

  // Mild room reflections. Sustain comes from the note envelopes, not feedback.
  function reverb(out) {
    const ir = context.createBuffer(2, Math.floor(context.sampleRate * 1.35), context.sampleRate)
    for (let side = 0; side < 2; side++) {
      const samples = ir.getChannelData(side)
      let prev = 0
      for (let i = Math.floor(.023 * context.sampleRate); i < samples.length; i++) {
        prev = .65 * prev + .35 * rand(-1, 1)
        samples[i] = prev * (1 - i / samples.length) ** 3.2
      }
    }
    const reverbNode = context.createConvolver()
    reverbNode.buffer = ir
    reverbNode.connect(gain(out, .25))
    return reverbNode
  }

  function envelope(out, t, peak, attack, duration) {
    const node = gain(out, 0)
    node.gain.setValueAtTime(0, t)
    node.gain.linearRampToValueAtTime(peak, t + attack)
    node.gain.exponentialRampToValueAtTime(.00001, t + duration)
    node.gain.linearRampToValueAtTime(0, t + duration + .01)
    return node
  }

  function tone(out, t, frequency, volume, duration, attack = .004, end = frequency, type = 'sine') {
    const osc = context.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(frequency, t)
    if (end !== frequency) osc.frequency.exponentialRampToValueAtTime(end, t + duration)
    osc.connect(envelope(out, t, volume, attack, duration))
    osc.start(t)
    osc.stop(t + duration + .015)
  }

  function noiseSource(out, frequency, resonance) {
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = frequency
    filter.Q.value = resonance
    filter.connect(out)
    const source = context.createBufferSource()
    source.buffer = noise
    source.loop = true
    source.connect(filter)
    return {source, filter}
  }

  function rustle(out, t, f, volume, duration, attack = .003, end = f, resonance = .8) {
    const {source, filter} = noiseSource(envelope(out, t, volume, attack, duration), f, resonance)
    filter.frequency.setValueAtTime(f, t)
    filter.frequency.exponentialRampToValueAtTime(end, t + duration)
    source.start(t, Math.random() * noise.duration)
    source.stop(t + duration + .015)
  }

  function windLayer(out, f, resonance, volume, drift, speed, position) {
    const depth = gain(pan(out, position), volume)
    const {source, filter} = noiseSource(depth, f, resonance)
    const mod = context.createOscillator()
    mod.frequency.value = speed
    mod.connect(gain(filter.frequency, drift))
    mod.connect(gain(depth.gain, volume * .23))
    mod.start()
    source.start(0, rand(0, noise.duration))
  }

  function bell(out, t, midi, volume, length = 2.4) {
    const f = hz(midi)
    tone(out, t, f, volume, length, .009, f * .999)
    tone(out, t, f * 2.003, .24 * volume, length * .64)
    tone(out, t, f * 3.986, .115 * volume, length * .37)
    tone(out, t, f * 5.42, .06 * volume, .115)
    rustle(out, t, 2100, volume * .32, .079)
  }

  function chord(t) {
    const [,,,,, amount, register] = here()
    const notes = harmony[register][phrase % 4]
    const soft = amount * (sceneIndex === 7 ? 1.08 : 1)
    notes.slice(0, 4).forEach((n, i) => {
      const f = hz(n)
      const voice = pan(score, [-.22,.19,.34,-.36][i])
      const start = t + i * .21
      tone(voice, start, f, soft * [.036,.021,.015,.014][i], 12, 2.15)
      tone(voice, start, f * 1.0028, soft * .007, 11.3, 2.7)
      tone(voice, start, f * 2.0009, soft * .005, 8.9, 1.7)
    })
    if (sceneIndex !== 3 && sceneIndex !== 5) {
      const plan = [[3,2,4], [2,4], [4,3,1], [3], [2,4,3], [3,4], [4,1], []][phrase % 8]
      plan.forEach((index, i) => {
        const delay = [.68, 1.91, 3.82][i]
        bell(pan(score, rand(-.27, .27)), t + delay, notes[index] + (register === 2 ? 12 : 0),
          soft * [.037,.024,.028][i], 3.8)
      })
    }
    phrase++
  }

  function wheels(out, t, strength) {
    const carriage = pan(out, rand(-.24, .24))
    for (const offset of [0, .158, .65, .784]) {
      const a = strength * (offset > .5 ? .46 : 1) * (offset === 0 ? 1 : .74)
      tone(carriage, t + offset, 103, a * .066, .26, .006, 48)
      rustle(carriage, t + offset, 390, a * .23, .25, .005, 152)
      rustle(carriage, t + offset, 1575, a * .046, .13, .004, 754)
    }
  }

  function tick(out, t, strength) {
    const up = ++clockStep % 2
    rustle(out, t, up ? 2480 : 1710, strength * .09, .058)
    tone(out, t, up ? 964 : 784, strength * .034, .09)
    tone(out, t + .006, 332, strength * .032, .08)
  }

  function drops(out, time, strength, count) {
    for (let i = 0; i < count; i++) {
      const t = time + i * .13 + rand(0, .065)
      const f = rand(540, 1120)
      const voice = pan(out, rand(-.43,.43))
      tone(voice, t, f, strength * .039, .17, .008, f * 1.65)
      rustle(voice, t, 1630, strength * .044, .21)
    }
  }

  function detail(t) {
    const loc = pan(ambience, rand(-.64,.64))
    if (sceneIndex >= 6) {
      // A few answering calls beyond the platform.
      const f = rand(1530, 2110)
      tone(loc, t, f * .8, .013, .28, .069, f * 1.23)
      tone(loc, t + .23, f * 1.14, .011, .34, .047, f * .77)
      if (Math.random() > .45) tone(loc, t + .58, f, .008, .21, .036, f * 1.29)
    } else if (sceneIndex === 2) {
      drops(loc, t, .42, 2)
    } else if (sceneIndex === 4) {
      for (let i = 0; i < 4; i++) tick(loc, t + .075 * i, .17)
    } else {
      rustle(loc, t, 280, .061, 5.7, 1.5, 950, 1.75)
      if (sceneIndex === -2 || sceneIndex === 1) {
        tone(loc, t + 1.25, 371, .006, 4.1, .55, 355)
        tone(loc, t + 1.35, 277, .008, 4.5, .49, 265)
      }
    }
  }

  function schedule() {
    if (context.state !== 'running' || quiet() || options.muted || options.master === 0) return
    const t = context.currentTime, horizon = t + .2
    const [rolling,,, interval, clock] = here()
    // Never catch up missed beats in a burst after a tab is restored.
    if (interval && nextWheel < horizon) {
      const start = Math.max(t, nextWheel)
      wheels(ambience, start, rolling * rand(.82, 1.05))
      nextWheel = start + interval + rand(-.03, .03)
    }
    if (clock && nextClock < horizon) {
      const start = Math.max(t, nextClock)
      tick(ambience, start, clock)
      nextClock = start + 1
    }
    if (nextDetail < horizon) {
      const start = Math.max(t, nextDetail)
      detail(start)
      nextDetail = start + rand(6, 15)
    }
    if (nextPhrase < horizon) {
      const start = Math.max(t, nextPhrase)
      chord(start)
      nextPhrase = start + 7.64
    }
  }

  function roomChange() {
    const t = context.currentTime
    // A new pair of buses prevents queued notes from following the player
    // into the next carriage. Existing tails decay over the crossfade.
    if (score) fade(score, 0, .34)
    if (ambience) fade(ambience, 0, .28)
    score = gain(music, 0)
    ambience = gain(fx, 0)
    fade(score, 1, .42)
    fade(ambience, 1, .22)
    roomTone.forEach((bus, i) => fade(bus, here()[i], sceneIndex === 6 ? 1.1 : .58))
    nextWheel = t + .27
    nextClock = t + .36
    nextPhrase = t + .12
    nextDetail = t + rand(1.4, 3.6)
  }

  function levels() {
    if (!context) return
    fade(master, options.muted || quiet() ? 0 : options.master, .032)
    fade(music, options.music)
    fade(fx, options.effects)
  }

  function setup() {
    const limit = context.createDynamicsCompressor()
    limit.threshold.value = -15
    limit.knee.value = 9
    limit.ratio.value = 3.6
    limit.attack.value = .005
    limit.release.value = .25
    limit.connect(context.destination)
    master = gain(limit, 0)
    fx = gain(master)
    music = gain(master)
    const reflections = reverb(master)
    music.connect(reflections)
    fx.connect(gain(reflections, .51))
    noise = context.createBuffer(1, Math.floor(context.sampleRate * 4.73), context.sampleRate)
    const samples = noise.getChannelData(0)
    for (let n = 0; n < samples.length; n++) samples[n] = rand(-1, 1)
    roomTone = [gain(fx, 0), gain(fx, 0), gain(fx, 0)]
    windLayer(roomTone[0], 97, .85, .63, 15, .131, -.07)
    windLayer(roomTone[0], 325, 1.55, .126, 38, .205, .23)
    windLayer(roomTone[1], 451, 1.65, .176, 162, .071, -.35)
    windLayer(roomTone[1], 713, 2.18, .107, 230, .101, .41)
    windLayer(roomTone[2], 2170, .64, .057, 385, .079, -.19)
    levels()
    roomChange()
    globalThis.document?.addEventListener('visibilitychange', levels)
    setInterval(schedule, 95)
  }

  function unlock() {
    if (!context) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!AC) return
      try {
        context = new AC()
        setup()
      } catch {
        context?.close?.().catch(() => {})
        context = undefined
        return
      }
    }
    if (context.state !== 'running') context.resume().catch(() => {})
  }

  function notes(sequence) {
    if (!context || !Array.isArray(sequence) || !sequence.length || quiet()) return
    const t = context.currentTime + .007
    // Pressing a live key cancels a preview. Single keys still ring together.
    if (keyboard) fade(keyboard, 0, .025)
    const voice = gain(fx)
    keyboard = sequence.length > 1 ? voice : null
    sequence.forEach((n, i) => {
      if (Number.isInteger(n) && n >= 0 && n < pitches.length) {
        bell(voice, t + .42 * i, pitches[n], .156, 2.45)
      }
    })
    fade(score, .22, .06)
    score.gain.setTargetAtTime(1, t + .42 * sequence.length + .44, .46)
  }

  function play(name) {
    if (!context || quiet() || options.muted) return
    const t = context.currentTime + .004
    switch (name) {
      case 'page':
        rustle(fx, t, 900, .16, .34, .07, 4110)
        rustle(fx, t + .115, 3600, .087, .39, .055, 720)
        rustle(fx, t + .235, 540, .16, .18)
        break
      case 'door':
        rustle(fx, t, 268, .42, .72, .04, 130)
        tone(fx, t + .07, 167, .049, .62, .15, 117, 'triangle')
        rustle(fx, t + .39, 510, .27, .22)
        tone(fx, t + .39, 125, .125, .45, .006, 48)
        break
      case 'gear':
        for (let i = 0; i < 4; i++) tick(fx, t + i * .047, .72 - i * .085)
        tone(fx, t, 170, .065, .27, .014, 87, 'triangle')
        break
      case 'water':
        rustle(fx, t, 820, .18, 2.3, .18, 3300)
        drops(fx, t, .97, 8)
        break
      case 'key':
      case 'brass':
        tick(fx, t, .8)
        tone(fx, t + .069, 292, .075, .49, .003, 288)
        tone(fx, t + .069, 821, .025, .37)
        tone(fx, t + .069, 1779, .012, .26)
        rustle(fx, t + .068, 890, .15, .14)
        break
      case 'tick': tick(fx, t, 1); break
      case 'train':
        wheels(fx, t, .91)
        rustle(fx, t, 980, .185, 3.7, .42, 365)
        for (const f of [277, 370, 466]) tone(fx, t + .28, f, .024, 3.2, .36, f * .946)
        break
      case 'solve':
        ;[55,62,64,69,74].forEach((n, i) => bell(fx, t + [0,.13,.29,.58,.99][i], n, .081, 3.3))
        break
      case 'wrong':
        tone(fx, t, 196, .066, .4, .013, 176, 'triangle')
        tone(fx, t + .16, 147, .059, .51, .017, 139)
        break
      case 'chime':
        bell(fx, t, 76, .067)
        bell(fx, t + .16, 81, .053)
        break
      default:
        tone(fx, t, 442, .051, .085, .002, 244)
        rustle(fx, t, 1790, .059, .071)
    }
  }

  return {
    unlock, notes, play,
    scene(index) {
      if (!Number.isInteger(index) || !rooms[index + 2] || index === sceneIndex) return
      sceneIndex = index
      if (!context) return
      if (keyboard) fade(keyboard, 0, .05)
      roomChange()
    },
    settings(values) {
      for (const key of ['master', 'music', 'effects']) {
        if (key in values) options[key] = level(values[key])
      }
      if ('muted' in values) options.muted = !!values.muted
      levels()
    },
    pause(value) {
      paused = !!value
      levels()
    },
  }
})()
