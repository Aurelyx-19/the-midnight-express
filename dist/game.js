"use strict";
const modules=Object.create(null);
modules["src/assets.js"]=(()=>{
// Hosted and folder builds use sibling files. The single-file gift supplies
// equivalent blob URLs at startup for a completely offline journey.
function asset(path){
  return globalThis.__railwayArt?.[path] || path;
}

return {asset};})();
modules["personalise.js"]=(()=>{
/* THE MIDNIGHT EXPRESS • Personalise this file only. Save it as UTF-8.
   Keep the quotes. Write a line break inside a string as \n.
   To rebuild both the folder and the standalone gift, run node build.mjs --gift.
   [RECIPIENT NAME] and [SENDER NAME] inside messages follow the two names below. */
const gift = {
  recipient: "Anika",
  sender: "Aneek",
  birthdayDate: "21st July",   // Optional day and month, as you want them printed. No date check.
  birthdayAge: "19",    // Optional. Only appears once the envelope is opened.
  title: "THE MIDNIGHT EXPRESS",
  subtitle: "Some journeys are meant for just one person.",
  introduction: "At 11:59 PM, a train drew in. There was one ticket, and it bore your name.",
  ticket: {
    line: "Meridian Night Railway", number: "Nº 1159",
    departure: "11:59 PM", destination: "Undisclosed",
    travelClass: "First Class", carriage: "01",
    journey: "A New Chapter", validity: "One Special Night",
    reverse: "Of all the people in this world, this train was waiting for you."
  },
  openingNote: "Time has a curious way of carrying us forward, even when we forget how far we've come.",
  // Keep three short scraps in reading order. The cut edges provide the puzzle clues.
  fragments: [
    "Every extraordinary story begins with an ordinary day.",
    "Growing up doesn't mean leaving every version of yourself behind.",
    "And somewhere along the way, your story became part of mine."
  ],
  hiddenMessages: [
    "Somebody has drawn a tiny train in the margin. Each page takes it one window farther.",
    "A small paper flower, folded from an old timetable. It fits in a buttonhole."
  ],
  // These optional inscriptions live on the five keepsakes, in carriage order.
  // The mechanism clues are kept separately and remain intact if you edit these.
  keepsakeMessages: [
    "The first page has your name on it.",
    "There are still so many places waiting to be discovered by you.",
    "No two flowers open at quite the same hour.",
    "Some of the most beautiful moments are the ones we barely notice.",
    "If only time could slow down for the moments worth keeping."
  ],
  // An optional personal reference for the quiet discovery in each carriage.
  references: ["", "", "", "", "", ""],
  // Optional. Add pictures to assets first. Example [{ file: "assets/portrait.jpg", caption: "..." }]
  photos: [],
  station: {
    sign: "", // Optional override. Otherwise shows birthdayDate or the fallback below.
    fallback: "A NEW CHAPTER",
    line: "Another beautiful chapter begins."
  },
  greeting: "Happy Birthday, [RECIPIENT NAME].",
  finalLetter: [
    "Dear [RECIPIENT NAME],",
    "I wanted to give you something a little different this year.",
    "Something you could explore, get curious about, occasionally get frustrated with, and hopefully smile at somewhere along the way.",
    "So I made you a little world.",
    "A train, six carriages, a handful of puzzles, and a destination that was always meant for you.",
    "There are so many things I wish for you. Places I hope you get to see, dreams I hope you get to fulfil, and ordinary little moments that I hope make you unexpectedly happy.",
    "I hope you never lose the parts of yourself that make you who you are. And I hope that, as you grow, you discover even more reasons to love the person you're becoming.",
    "There are still so many conversations I want to have with you, things I want to learn about you, and memories I hope we get to make together.",
    "I'm really glad you were born.",
    "And I'm really glad that somewhere along the way, I got to meet you.",
    "Happy Birthday, my love."
  ],
  signature: "With love,\n[SENDER NAME]",
  souvenir: {
    heading: "", // Defaults to the game title.
    edition: "Birthday Special Edition", destination: "A New Chapter",
    status: "Completed", issuedBy: "", // Empty uses sender.
    message: "May every station ahead bring you something worth remembering."
  }
};

// Name substitution is applied once, before a scene or document is rendered.
const personalise = text => text.replace(/\[(RECIPIENT|SENDER) NAME\]/g, (_,role) =>
  role === 'RECIPIENT' ? gift.recipient : gift.sender);
for (const key of ['introduction','openingNote','greeting','signature']) gift[key]=personalise(gift[key]);
for (const key of ['fragments','hiddenMessages','keepsakeMessages','references','finalLetter']) gift[key]=gift[key].map(personalise);
gift.ticket.reverse=personalise(gift.ticket.reverse);
gift.souvenir.message=personalise(gift.souvenir.message);

return {gift};})();
modules["src/audio.js"]=(()=>{
/**
 * Real-time score, foley and train bed. All voices start after a user gesture.
 * Ambient motion uses the audio clock so the two wheel strikes stay in time
 * through frame drops. There are no samples to load or network dependencies.
 */
const audio = (() => {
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

return {audio};})();
modules["src/mechanisms.js"]=(()=>{
const mechanisms = (() => {
// The three machines are pure functions of the saved state. All hit areas are
// native buttons over the drawings, using the same 680 × 390 coordinate space.
const series = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('')
const at = (x, y, content) => `<g transform="translate(${x} ${y})">${content}</g>`
const brass = 'url(#mx-brass)', antique = 'url(#mx-antique)'
const inscribe = (x,y,text,size=13,color='#f5deb0',spacing=1) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}" letter-spacing="${spacing}">${text}</text>`
function hit(move, label, x, y, w, h=w, pressed, cls='') {
  return `<button type="button" class="mx-hit ${cls}" data-move="${move}" aria-label="${label}" title="${label}"
    ${pressed === undefined ? '' : `aria-pressed="${pressed}"`}
    style="left:${100*(x-w/2)/680}%;top:${100*(y-h/2)/390}%;width:${100*w/680}%;height:${100*h/390}%"></button>`
}
function frame(name, drawing, controls) {
  const screw = `<circle r="5.2" fill="#051615"/><circle r="3.9" fill="${brass}"/><path d="M-2 2 L2 -2" stroke="#674425" stroke-width="1.35"/>`
  return `<div class="mx-machine" role="group" aria-label="${name}">
  <svg viewBox="0 0 680 390" width="680" height="390" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="mx-brass" x1="0" y1="0" x2="0.45" y2="1">
        <stop stop-color="#ac7747"/><stop offset=".23" stop-color="#ffebb3"/><stop offset=".5" stop-color="#daa866"/><stop offset=".77" stop-color="#92612e"/><stop offset="1" stop-color="#f3c87c"/>
      </linearGradient>
      <linearGradient id="mx-antique" x1="0" y1="1" x2="0.8" y2="0">
        <stop stop-color="#341d14"/><stop offset=".26" stop-color="#6d4326"/><stop offset=".43" stop-color="#b47c46"/><stop offset=".74" stop-color="#80512f"/><stop offset="1" stop-color="#402415"/>
      </linearGradient>
      <linearGradient id="mx-ivory" x2="0" y2="1">
        <stop stop-color="#917851"/><stop offset=".21" stop-color="#d4bd8c"/><stop offset=".48" stop-color="#f7eac4"/><stop offset=".98" stop-color="#f1deb0"/><stop offset="1" stop-color="#ad8759"/>
      </linearGradient>
      <radialGradient id="mx-face" cx=".45" cy=".38" r=".7">
        <stop stop-color="#285052"/><stop offset=".6" stop-color="#173839"/><stop offset="1" stop-color="#091c1b"/>
      </radialGradient>
      <pattern id="mx-hatch" width="7" height="7" patternUnits="userSpaceOnUse">
        <path d="m0 0 7 7M7 0 0 7" stroke="#c9b88d" opacity=".06" fill="none" stroke-width=".65"/>
      </pattern>
    </defs>
    <rect width="680" height="390" rx="17" fill="url(#mx-face)"/>
    <rect width="680" height="390" rx="17" fill="url(#mx-hatch)"/>
    <rect x="2" y="2" width="676" height="386" rx="16" fill="none" stroke="${brass}" stroke-width="2.6"/>
    <rect x="8" y="8" width="664" height="374" rx="11" fill="none" stroke="#ae8a57" opacity=".66"/>
    ${at(18,18,screw)+at(662,18,screw)+at(18,372,screw)+at(662,372,screw)}
    ${drawing}
  </svg>${controls}</div>`
}

// Garden. Each channel is a four-bit mask, clockwise from north. Trace only
// reciprocated joints and report every open end on the pressurised network.
const targetChannels = [6,12,6,10,10, 9,7,9,6,12, 6,9,6,13,3, 3,10,9,3,10]
const turns = [1,0,3,1,0, 0,1,2,1,2, 0,1,2,3,3, 1,1,0,2,1]
const rotate = m => ((m << 1) & 15) | (m >> 3)
const spin = (m,n) => n ? spin(rotate(m),n-1) : m
const initialChannels = targetChannels.map((m,i) => spin(m,4-turns[i]))
const exits = [4,14,19], cardinals = ['north','east','south','west']
const open = mask => [0,1,2,3].filter(d => mask & (1<<d))
function trace(tiles) {
  const q = [], wet = new Map(), fed = [], leaks = new Map()
  if (tiles[5] & 8) { q.push(5); wet.set(5,3) }
  for (const i of q) {
    for (const d of open(tiles[i])) {
      if (i===5 && d===3) continue
      if (exits.includes(i) && d===1) { fed.push(i); continue }
      const j = i + [-5,1,5,-1][d], opposite=(d+2)%4
      if ((d===1 && i%5===4) || (d===3 && i%5===0) || !(tiles[j] & (1<<opposite))) {
        leaks.set(i,[...(leaks.get(i)||[]),d])
      } else if (!wet.has(j)) { wet.set(j,opposite); q.push(j) }
    }
  }
  const complete = wet.size===20 && !leaks.size && fed.length===3
  return {wet,fed,leaks,complete}
}
function channelPath(path,filled,reverse=false) {
  return `<g fill="none" stroke-linejoin="round">
    <path d="${path}" stroke="#081615" stroke-width="24"/>
    <path d="${path}" stroke="#9b6b37" stroke-width="21"/>
    <path d="${path}" stroke="#ebc588" stroke-width="18"/>
    <path d="${path}" stroke="#44311c" stroke-width="15"/>
    <path d="${path}" stroke="${filled?'#50b6b2':'#27413b'}" stroke-width="12.5"/>
    ${filled?`<path class="mx-water" d="${path}" stroke="#ecffed" stroke-dasharray="2 10" stroke-linecap="round" stroke-width="3.1" style="animation-direction:${reverse?'reverse':'normal'}"/>`:''}
  </g>`
}
function bloom(x,y,live,index) {
  const petal = `<path d="M0 1 Q-13 -7 -8 -20 Q-5 -28 0 -26 Q7 -28 9 -18 Q11 -8 0 1Z" fill="${['#f4c1a3','#f4d98f','#e4a8a3'][index]}" stroke="#ffefd0" stroke-width="1.1"/>
    <path d="M0 -3 Q4 -9 0 -21 Q-5 -8 0 -3" fill="#ac5755" opacity=".55"/>`
  return at(x,y,`<path d="M-34 0 Q-18 5 0 0 M-18 1 Q-38 -30 -55 -24 Q-46 -7 -18 1 M-4 2 Q-25 34 -38 26 Q-37 13 -4 2" fill="${live?'#649977':'#305650'}" stroke="#b2be8b" stroke-width="1.4"/>
    <path d="M-35 -14 L-14 0 M-26 22 L-4 2" stroke="#e2d498" fill="none" stroke-width="1.1"/>
    ${live?`<g class="mx-bloom" style="animation-delay:${index*.22}s">${series(7,i=>`<g transform="rotate(${i*360/7})">${petal}</g>`)}
      <circle r="8" fill="#923d2b" stroke="#f8cc71" stroke-width="2"/>${series(8,i=>`<circle transform="rotate(${i*45})" cx="5" r="1.4" fill="#f7c660"/>`)}<circle r="2.7" fill="#ffda82"/></g>`:
      `<g transform="rotate(55)"><path d="M0 -20 Q16 -5 0 10 Q-16 -4 0 -20" fill="#977569" stroke="#deb888"/>
      <path d="M0 -7 L0 12 M-9 -6 Q7 0 0 12 Q-10 4 -9 -6 M9 -6 Q-7 0 0 12 Q10 4 9 -6" fill="#396860" stroke="#acc89b"/></g>`}`)
}
function gardenFace(s) {
  const {wet,fed,leaks,complete} = trace(s.tiles)
  const coord = i => [167+86*(i%5),66+86*Math.floor(i/5)]
  const pieces = s.tiles.map((mask,i)=>{
    const [x,y] = coord(i), filled=wet.has(i), edges=open(mask)
    return at(x,y,`<circle r="40" fill="#071a19" stroke="#705637" stroke-width="1.5"/>
      <circle r="36" fill="#162f2d" stroke="${brass}" stroke-width="2"/>
      <circle r="29" fill="none" stroke="#927342" stroke-dasharray="1 5"/>
      ${edges.map(d=>`<g transform="rotate(${d*90})">
        ${channelPath('M0 0 V-43',filled,wet.get(i)===d)}
        ${leaks.get(i)?.includes(d)?'<path d="M-5 -35 L0 -42 L5 -35" stroke="#fff1cb" stroke-width="2.2" fill="none"/>':''}
      </g>`).join('')}
      <circle r="14.5" fill="${brass}" stroke="#43321d"/>
      <circle r="10.6" fill="${filled?'#429c96':'#152a29'}" stroke="#554121" stroke-width="2"/>
      ${filled?'<path d="M0 -7 Q-10 6 0 7 Q10 6 0 -7" fill="#e5fff1"/>':'<circle r="3.5" fill="#81673b"/>'}`)
  }).join('')
  const gauge = at(67,152,`<circle r="43" fill="#0a1818" stroke="${brass}" stroke-width="4"/>
    <circle r="37" fill="url(#mx-ivory)"/>
    ${series(21,i=>`<path d="M0 -34 V${i%5===0?'-25':'-29'}" stroke="#50402e" stroke-width="1.6" transform="rotate(${i*12-120})"/>`)}
    <path d="M-2 7 L0 -28 L2 7Z" transform="rotate(${wet.size*12-120})" fill="#9b3625"/>
    <circle r="5" fill="${brass}" stroke="#674620"/>${inscribe(0,21,`${wet.size}/20`,12,'#4a351b',0)}`)
  return frame('Irrigation table',`
    <rect x="121" y="20" width="436" height="350" rx="11" fill="#061d1d" stroke="${antique}" stroke-width="5"/>
    ${channelPath('M64 152 H124',true)}
    ${exits.map((i,k)=>{ const y=coord(i)[1]; return channelPath('M554 '+y+' h36',fed.includes(i))+bloom(620,y,fed.includes(i),k) }).join('')}
    ${pieces}${gauge}
    ${inscribe(66,89,'CISTERN',13,'#dfc38d',1.4)}
    ${inscribe(66,253,'BLOOMS',13,'#dfc38d',1.4)}
    ${inscribe(66,287,`${fed.length} / 3`,24)}
    ${at(67,312,`<path d="M-30 0H-8 M8 0H30 M0 -5L5 0L0 5L-5 0Z" fill="${brass}" stroke="${brass}"/>`)}
    ${at(613,148,`<path d="M-28 16 Q-28 -11 0 -17 Q28 -11 28 16 Q0 -7 -28 16M0 -17 V25" fill="none" stroke="#bc9e68" stroke-width="1.5"/>
      <path d="M-15 18 Q0 5 0 25 Q0 5 15 18 Q11 25 0 25 Q-11 25 -15 18" fill="#bc9e68"/>`)}`,
    complete?'':s.tiles.map((mask,i)=>hit('p'+i,`Row ${1+Math.floor(i/5)}, column ${1+i%5}. ${open(mask).map(d=>cardinals[d]).join(', ')}. ${wet.has(i)?'Water flowing. ':''}Turn clockwise`,...coord(i),84,84,undefined,'mx-round')).join(''))
}
const garden = {
  title:'The glasshouse cistern',
  intro:'Turn each joint clockwise to carry water to all three buds. Leave no open ends.',
  clues:[
    'The gauge counts joints reached by water. A white drop marks a full joint. Each fork can carry water in both directions.',
    'Three bulbs, three outlets. The gardener has drawn a single winding stem through all twenty circles. No pipe is spare.'
  ],
  hints:[
    'Begin at the gauge on the left. The first elbow should pour upwards. Look for other elbows against the edges.',
    'The upper fork sends water right and down. The lower fork takes it from the left and splits it up and down. Work in from the corners.',
    'Reset. From the top row down, turn each joint this many times, reading left to right. 1 0 3 1 0  /  0 1 2 1 2  /  0 1 2 3 3  /  1 1 0 2 1.'
  ],
  initial:()=>({tiles:[...initialChannels]}),
  valid:s=>Array.isArray(s?.tiles) && s.tiles.length===20 && s.tiles.every((v,i)=>[0,1,2,3].some(n=>spin(initialChannels[i],n)===v)),
  solved:s=>trace(s.tiles).complete,
  render:gardenFace,
  act(s,action) {
    const match=/^p([0-9]|1[0-9])$/.exec(action)
    if (!match || trace(s.tiles).complete) return {state:s}
    const i=Number(match[1]), tiles=s.tiles.slice(), before=trace(tiles)
    tiles[i]=rotate(tiles[i])
    const {wet,fed,complete}=trace(tiles)
    const feedback=complete?'The frost is lifting from the glass.':!wet.size?'The first elbow is closed to the cistern.':
      fed.length===3?'Three blooms. A pipe is still open.':`${wet.size} of 20 joints full  ·  ${fed.length} of 3 flowers in bloom`
    return {state:{tiles},feedback,sound:wet.size>before.wet.size?'water':'brass'}
  }
}

// Music box. The two score fragments share the swallow. The return passage reverses
// their union and transposes every note down one key on this instrument.
const noteNames=['Sun','Leaf','Bell','Moon','Swallow','Peak','Star']
const outward=[1,3,4,2,5], melody=[...outward,...outward.slice().reverse().map(note=>note-1)]
const engravings=[
  `<circle r="8"/>${series(12,i=>`<path d="M0 -12 V-16" transform="rotate(${i*30})"/>`)}`,
  '<path d="M-11 10 Q-21 -9 13 -15 Q16 17 -11 10 M-14 14 L7 -8 M-5 4 L-6 -5 M-5 4 L5 4"/>',
  '<path d="M-14 9 C-12 3 -9 6 -9 -3 Q-9 -12 0 -12 Q9 -12 9 -3 C9 6 12 3 14 9Z M-4 10 Q0 19 4 10 M0 -12 V-16 M-10 5 H10"/>',
  '<path d="M5 -14 A15 15 0 1 0 14 9 A14 14 0 0 1 5 -14Z M7 -6 V1 M3.5 -2.5 H10.5"/>',
  '<path d="M-16 -10 Q-4 -8 0 0 Q2 -4 6 -3 L9 -3 L6 0 Q10 -8 16 -10 Q13 1 4 5 L7 14 L0 9 L-7 14 L-4 5 Q-13 1 -16 -10Z"/>',
  '<path d="M-16 12 L-4 -13 L5 2 L10 -6 L17 12Z M-10 -1 L-6 -4 L-3 -1 L0 -4 M-3 12 L5 2 M-9 12 L-5 5 M3 12 L7 7 M-13 16 H13"/>',
  '<path d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4Z M-10 -10 L-7 -7 M7 7 L10 10 M-10 10 L-7 7 M7 -7 L10 -10"/>'
]
function icon(n,x,y,scale=1,color='#64421f') {
  return at(x,y,`<g transform="scale(${scale})" stroke="${color}" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none">${engravings[n]}</g>`)
}
const tuned = s=>s.keys.length===melody.length && s.keys.every((n,i)=>n===melody[i])
function musicFace(s) {
  const done=tuned(s)
  const position=i=>60+i*61+(i>=5?11:0)
  const keyX=i=>85+i*85
  let buttons=''
  const cylinder=series(10,i=>{
    const note=s.keys[i], x=position(i), selected=s.edit===i,
      empty=note===undefined, next=empty && i===s.keys.length && s.edit===null
    if (!done && !empty) buttons+=hit('m'+i,`Pin ${i+1}, ${noteNames[note]}. Replace this note`,x,83,55,77,selected)
    return at(x,80,`<rect x="-26" y="-33" rx="5" width="52" height="70" fill="${empty?'#2c221b':'#17332f'}" stroke="${selected||next?'#ffeac2':'#6a4626'}" stroke-width="${selected||next?3:1.5}"/>
      <path d="M-20 -29 H20 M-20 33 H20" stroke="#a07549" opacity=".8"/>
      ${empty ? `<circle r="6" fill="#0b1b19" stroke="#957644" stroke-width="1.6"/>`:
        `${icon(note,0,-4,.82,'#f4d693')}${inscribe(0,24,noteNames[note],12.7,'#ead4aa',0)}`}
      ${selected||next?'<path d="M-6 -29 H6 L0 -22Z" fill="#fff2be"/>':''}
      ${!empty && (s.replay||done)?`<rect class="mx-sounding" x="-25" y="-32" width="50" height="68" rx="4" fill="#fff5c2" stroke="#fff0aa" stroke-width="4" style="animation-delay:${i*.42}s"/>`:''}`)
  })
  const keyboard=series(7,i=>{
    if (!done) buttons+=hit('n'+i,`Play ${noteNames[i]}`,keyX(i),243,82,143)
    const latest = s.keys.at(-1)===i && !s.replay && !done
    return at(keyX(i),170,`
      <rect x="-41.5" y="3" width="83" height="145" rx="6" fill="#825835"/>
      <rect x="-41.5" width="83" height="141" rx="6" fill="url(#mx-ivory)" stroke="#583821" stroke-width="1.3"/>
      <path d="M-35 134 H35" stroke="#c5ac78" stroke-width="1.7"/>
      ${icon(i,0,85,1.05)}${inscribe(0,123,noteNames[i],17,'#3d2b1e',.7)}
      ${latest?'<path d="M-34 137 H34" stroke="#8d462a" stroke-width="4.5"/>':''}
      ${s.replay||done ? s.keys.map((v,j)=>v===i?`<rect class="mx-sounding" x="-40" y="5" width="80" height="134" rx="5" fill="#c98a2a" stroke="#ab6624" stroke-width="3" style="animation-delay:${j*.42}s"/>`:'').join(''):''}`)
  })
  const lever=(x,width,label,action,graphic)=>{
    buttons+=hit(action,label,x,350,width,45)
    return at(x,350,`<rect x="${-width/2}" y="-18" width="${width}" height="36" rx="17" fill="#0c2323" stroke="${brass}" stroke-width="1.5"/>
      ${at(18-width/2,0,graphic)}${inscribe(10,5.7,label,16,'#f1dbb6',.45)}`)
  }
  return frame('A music box with seven engraved keys',`
    ${inscribe(183,31,'OUTWARD',14.5,'#edd4a7',3)}${inscribe(498,31,'RETURN',14.5,'#edd4a7',3)}
    <rect x="19" y="41" width="642" height="83" rx="10" fill="${antique}" stroke="${brass}" stroke-width="1.8"/>
    <path d="M28 44 H652 M28 121 H652 M340 45 V120" stroke="${brass}" stroke-width="3"/>
    ${cylinder}
    <rect x="30" y="139" width="620" height="188" rx="9" fill="${antique}" stroke="${brass}" stroke-width="2"/>
    <rect x="38" y="147" width="604" height="175" rx="6" fill="#180f09"/>
    ${series(38,i=>`<path d="M${45+i*16} 149 V165" stroke="${brass}" stroke-width="6"/>`)}
    ${keyboard}
    ${[0,1,3,4,5].map(i=>at(keyX(i)+42.5,168,`
      <rect x="-21" width="42" height="67" rx="4" fill="#140e0a"/>
      <rect x="-17" width="34" height="59" rx="3" fill="#242523" stroke="#56483b"/>
      <path d="M-13 5 V52 H13" stroke="#88725b" stroke-width="1.3" fill="none"/>`)).join('')}
    ${lever(done?340:237,174,'Play cylinder','play','<path d="M-4 -7 L8 0 L-4 7Z" fill="#e6c181"/>')}
    ${done?'':lever(443,174,'Undo note','undo','<path d="M-7 -2 H3 A5 5 0 0 1 3 8 H1 M-2 -7 L-7 -2 L-2 3" fill="none" stroke="#e6c181" stroke-width="2"/>')}`,buttons)
}
const music = {
  title:'The returning air',
  intro:'Join the two torn parts of the score. Play the ten notes in order. Select a filled pin to change it.',
  clues:[
    'Torn score, left edge intact. “Outward • Leaf, Moon, Swallow …” A tear runs through the swallow’s wing.',
    'The other half reads “… Swallow, Bell, Peak.” On the reverse, “Return along the same five notes, last to first. For each one, play the key one place to its left.”'
  ],
  hints:[
    'Two torn pieces of the same tune share one drawing at the join. Count it only once.',
    'Play the five outward notes. Read them backwards, starting at Peak. For each, press the key immediately to its left. Peak becomes Swallow.',
    'Outward • Leaf, Moon, Swallow, Bell, Peak. Return • Swallow, Leaf, Moon, Bell, Sun.'
  ],
  initial:()=>({keys:[],edit:null,replay:false}),
  valid:s=>Array.isArray(s?.keys) && s.keys.length<=10 && s.keys.every(v=>Number.isInteger(v) && v>=0 && v<=6) &&
    (s.edit===null || (Number.isInteger(s.edit) && s.edit>=0 && s.edit<s.keys.length)) && typeof s.replay==='boolean',
  solved:tuned,
  render:musicFace,
  act(s,action) {
    const keys=s.keys.slice()
    if (action==='play') return keys.length ? {state:{keys,edit:null,replay:true},notes:keys,feedback:'The pins play from left to right.'} :
      {state:s,feedback:'Play a key to set the first pin.'}
    if (tuned(s)) return {state:s}
    if (action==='undo') {
      keys.pop()
      return {state:{keys,edit:null,replay:false},feedback:keys.length?'Last pin lifted.':'The cylinder is clear.',sound:'click'}
    }
    if (/^m[0-9]$/.test(action) && Number(action[1])<keys.length) {
      const edit=Number(action[1])===s.edit?null:Number(action[1])
      return {state:{keys,edit,replay:false},feedback:edit===null?'Pin released.':`Play a key to replace note ${edit+1}.`,sound:'click'}
    }
    if (!/^n[0-6]$/.test(action)) return {state:s}
    if (keys.length===10 && s.edit===null) return {state:s,feedback:'The cylinder is full. Select a pin to replace it or undo a note.'}
    const pitch=Number(action[1])
    keys[s.edit??keys.length]=pitch
    const state={keys,edit:null,replay:false}, done=tuned(state)
    const feedback=done?'The cylinder turns on its own.':keys.length===10 ?
      (outward.every((v,i)=>keys[i]===v)?'The outward passage fits. Check the return.':'The outward notes catch on the comb. Check the join.') :
      `${noteNames[pitch]}  ·  ${keys.length} of 10 pins set`
    return {state,notes:done?melody.slice():[pitch],feedback}
  }
}

// Clockwork. At a common circular pitch a pair meshes iff the distance
// between the axles equals the sum of the pitch radii. Engraved spans
// are those distances in tooth units, not a placement table.
const pitch=2.25, stock={12:1,16:2,20:1,24:1,28:1}
const spindles=['A','B','C','D','E','F','G','H']
const centers={
  drive:[68,140], dial:[572,158], bell:[230,239],
  A:[158,140], B:[158,239], C:[230,86], D:[230,176],
  E:[311,86], F:[365,158], G:[468.5,158-Math.sqrt(117**2-103.5**2)], H:[473,158]
}
const fixed={drive:24,dial:24,bell:12}
const links=[['drive','A'],['A','B'],['A','C'],['C','D'],['D','bell'],['B','bell'],
  ['C','E'],['E','F'],['F','H'],['F','G'],['H','dial'],['G','dial']]
const span=(a,b)=>Math.hypot(centers[a][0]-centers[b][0],centers[a][1]-centers[b][1])/pitch
const remaining=(placed,n)=>stock[n]-placed.filter(v=>v===n).length
function train(placed) {
  const teeth={...fixed}
  placed.forEach((n,i)=>{ if (n) teeth[spindles[i]]=n })
  const ids=Object.keys(teeth)
  const neighbours=Object.fromEntries(ids.map(k=>[k,[]]))
  for (const [i,a] of ids.entries()) {
    for (const b of ids.slice(i+1)) {
      const separation=span(a,b) - teeth[a] - teeth[b]
      if (separation < -1e-5) return {error:'Those rims overlap. Try a smaller wheel or lift its neighbour.'}
      if (Math.abs(separation)<1e-5) {
        neighbours[a].push(b)
        neighbours[b].push(a)
      }
    }
  }
  const phase={}, direction={}, powered=new Set()
  for (const origin of ids) {
    if (direction[origin]) continue
    const queue=[origin]
    direction[origin]=1
    phase[origin]=0
    for (const a of queue) {
      if (origin==='drive') powered.add(a)
      for (const b of neighbours[a]) {
        if (direction[a]===direction[b]) return {error:'That loop would turn a wheel both ways. Break the loop.'}
        if (direction[b]) continue
        // At contact a tooth on one wheel faces a gap on its neighbour.
        const angle=Math.atan2(centers[b][1]-centers[a][1],centers[b][0]-centers[a][0])*180/Math.PI
        const fraction=(angle-phase[a])*teeth[a]/360
        phase[b]=(angle+180 - (0.5-fraction)*360/teeth[b]) % (360/teeth[b])
        direction[b]=-direction[a]
        queue.push(b)
      }
    }
  }
  return {teeth,neighbours,direction,phase,powered,complete:powered.has('dial')&&powered.has('bell')}
}
const cogOutlines=new Map()
function rim(n) {
  if (!cogOutlines.has(n)) {
    const r=pitch*n
    const points=[]
    for (let i=0;i<n;i++) {
      for (const [fraction,radius] of [[-.33,r-4.4],[-.22,r+.4],[-.14,r+3.5],[.14,r+3.5],[.22,r+.4],[.33,r-4.4]]) {
        const a=(i+fraction)*Math.PI*2/n
        points.push(`${(radius*Math.cos(a)).toFixed(2)},${(radius*Math.sin(a)).toFixed(2)}`)
      }
    }
    cogOutlines.set(n,`M${points.join(' ')}Z`)
  }
  return cogOutlines.get(n)
}
function gearArt(n,phase=0,direction=0) {
  const r=n*pitch, spokes=n===12?5:6
  return `<g transform="rotate(${phase})">
    <g ${direction?`class="mx-spin" style="animation-duration:${n*.52}s;animation-direction:${direction===1?'normal':'reverse'}"`:''}>
      <path d="${rim(n)}" fill="${direction?brass:antique}" stroke="#704420" stroke-width="1.2"/>
      <circle r="${r-7}" fill="#5c3e23" stroke="#fde8b6" stroke-width=".85"/>
      <circle r="${r-10}" fill="#12322f" stroke="#a98150" stroke-width="1.5"/>
      ${series(spokes,i=>`<g transform="rotate(${i*360/spokes})">
        <path d="M-5 1 L-3.2 ${9-r} H3.2 L5 1Z" fill="${brass}"/>
        <circle cy="${8-r}" r="1.45" fill="#412c19"/>
      </g>`)}
      <circle cx="${r-7.5}" r="2.4" fill="#ffe5a4" stroke="#492b13"/>
    </g></g>`
}
function hub(t,powered) {
  return `<circle r="15.8" fill="${brass}" stroke="#3c2513"/>
    <circle r="13" fill="${powered?'#195248':'#162927'}" stroke="#684426"/>
    ${inscribe(0,5.5,t,16,'#fff0c9',0)}`
}
function watchFace(live) {
  return `<circle r="39" fill="url(#mx-ivory)" stroke="#7e4f28" stroke-width="2.4"/>
    <circle r="34" fill="none" stroke="#9b6b38"/>
    ${series(60,i=>`<path d="M0 -33 V${i%5===0?'-26':'-30'}" stroke="#3c2a1b" stroke-width="${i%5===0?1.9:.9}" transform="rotate(${6*i})"/>`)}
    ${inscribe(0,21,'24',13,'#4d2e17',0)}
    <path d="M0 4 L-3 -15 L0 -20 L3 -15Z" fill="#34291e" transform="rotate(302)"/>
    <path d="M0 5 L-2 -24 L0 -30 L2 -24Z" fill="#803a27" ${live?'class="mx-spin" style="animation-duration:12s"':''}/>
    <circle r="3.7" fill="${brass}" stroke="#50351c"/>`
}
function gearFace(s) {
  const {teeth,neighbours,direction,phase,powered,complete}=train(s.placed)
  let buttons=''
  const guides=links.map(([a,b])=>{
    if (complete || neighbours[a]?.includes(b)) return ''
    const [x,y]=centers[a], [u,v]=centers[b]
    return `<path d="M${x} ${y} L${u} ${v}" fill="none" stroke="#bfa97c" opacity=".72" stroke-dasharray="4 4" stroke-width="1.7"/>`
  }).join('')
  const measures=links.map(([a,b])=>{
    if (complete || neighbours[a]?.includes(b)) return ''
    const [x,y]=centers[a], [u,v]=centers[b]
    return at((x+u)/2,(y+v)/2,`<rect x="-12.5" y="-10" width="25" height="20" rx="5" fill="#32281e" stroke="#bd9662"/>
      ${inscribe(0,5.25,Math.round(span(a,b)),15.5,'#ffe5b5',.2)}`)
  }).join('')
  const pins=spindles.map((name,i)=>{
    const [x,y]=centers[name], t=s.placed[i]
    const label=`Spindle ${name}, ${t?t+' teeth'+(powered.has(name)?', turning':''):'empty'}. ${s.hand?'Fit '+s.hand+' teeth':t?'Lift wheel':'Select a wheel first'}`
    if (!complete) buttons+=hit('s'+name,label,x+17,y,53,53,undefined,'mx-round')
    if (t || complete) return ''
    return at(x,y,`<circle r="22" fill="#0a2222" stroke="${s.hand?'#f8d591':'#aa8758'}" stroke-width="1.65" stroke-dasharray="2 3"/>
      <circle r="16.5" fill="${s.hand?brass:antique}" stroke="#e8bf82" stroke-width="1.2"/>
      <circle r="13" fill="#13201e"/>
      ${inscribe(0,6.2,name,18,'#fff2ce',.1)}`)
  }).join('')
  const wheels=Object.keys(teeth).map(a=>{
    const t=teeth[a], active=powered.has(a)
    return at(...centers[a],gearArt(t,phase[a],active?direction[a]:0)+
      (a==='dial'?watchFace(active):hub(t,active)))
  }).join('')
  const rack=Object.keys(stock).map((str,i)=>{
    const n=Number(str), x=92+124*i, left=remaining(s.placed,n), selected=s.hand===n
    if (!complete && left) buttons+=hit('g'+n,`${n} teeth, ${left} available`,x,338,119,72,selected)
    return at(x,338,`<g opacity="${left?1:.5}">
      <rect x="-57" y="-33" width="114" height="66" rx="9" fill="${selected?'#23594f':'#0a2221'}" stroke="${selected?'#fff5cb':'#957340'}" stroke-width="${selected?2.8:1.25}"/>
      ${at(-26,0,`<g transform="scale(${24/(pitch*n+4)})">${gearArt(n,0,0)}<circle r="${n*.86}" fill="${brass}"/></g>`)}
      ${inscribe(25,1,n,23,'#ffe6b4',.5)}${inscribe(25,20,`× ${left}`,14,'#edcb94',1)}
      ${selected?'<path d="M-7 -32 H7 L0 -24Z" fill="#ffe7a4"/>':''}
    </g>`)
  }).join('')
  const status=complete?'BOTH TRAINS RUNNING':powered.has('dial')?'DIAL RUNNING':powered.has('bell')?'BELL RUNNING':`${powered.size-1} WHEELS DRIVEN`
  const labels=inscribe(68,61,'DRIVE',14,'#ebcea3',2)+inscribe(572,80,'DIAL',14,'#ebcea3',2)+
    inscribe(284,244,'BELL',14,'#ebcea3',1.5)+inscribe(453,259,status,14,'#f7d597',1.6)+
    inscribe(453,279,s.hand?`${s.hand} teeth selected`:'',14,'#ffeac0',.4)
  const bell=powered.has('bell')?at(230,275,'<path d="M-14 -3 Q0 3 14 -3 M-18 1 Q0 10 18 1" stroke="#f3db9a" stroke-width="1.8" fill="none"/>'):''
  return frame('Clockmaker’s workbench',`
    ${at(17,0,guides+pins+wheels+measures+labels+bell)}
    <path d="M20 292 H660" stroke="${brass}" stroke-width="1.6"/>
    ${rack}`,buttons)
}
const workshop={
  title:'The midnight movement',
  intro:'Choose a wheel, then a spindle. Drive the clock dial and the bell. Tap a fitted wheel to lift it.',
  clues:[
    'A drawing of two touching wheels. “The number on the line is the sum of the two tooth counts. The drive and dial each have 24 teeth. The bell has 12.”',
    'A note in the repair ledger. “Eight pins, only six wheels. Leave two bare. One train must reach the dial and a branch must ring the bell.”'
  ],
  hints:[
    'Look at the little numbers between the spindles. The tooth counts on the two ends should add up to the number between them.',
    'The first span is 40. The drive has 24 teeth, so fit 16 at A. Branch down from C to the bell. Approach the dial through the lower of the last two pins.',
    'Fit 16 at A, 24 at C, 16 at D, 12 at E, 28 at F and 20 at H. Leave B and G empty.'
  ],
  initial:()=>({placed:Array(8).fill(0),hand:null}),
  valid:s=>Array.isArray(s?.placed) && s.placed.length===8 && s.placed.every(v=>v===0 || Number.isInteger(v)&&Object.hasOwn(stock,v)) &&
    Object.keys(stock).every(v=>remaining(s.placed,Number(v))>=0) &&
    (s.hand===null || Number.isInteger(s.hand)&&Object.hasOwn(stock,s.hand)&&remaining(s.placed,s.hand)>0) && !train(s.placed).error,
  solved:s=>!!train(s.placed).complete,
  render:gearFace,
  act(s,action) {
    if (train(s.placed).complete) return {state:s}
    if (/^g(12|16|20|24|28)$/.test(action)) {
      const selected=Number(action.slice(1))
      if (!remaining(s.placed,selected)) return {state:s,feedback:'Lift a wheel of that size first.'}
      const hand=s.hand===selected?null:selected
      return {state:{placed:s.placed.slice(),hand},feedback:hand?`${hand} teeth. Choose a spindle.`:'Wheel set down.',sound:'click'}
    }
    if (!/^s[A-H]$/.test(action)) return {state:s}
    const name=action[1],i=spindles.indexOf(name), placed=s.placed.slice()
    if (!s.hand && !placed[i]) return {state:s,feedback:'Choose a wheel from the tray first.'}
    placed[i]=s.hand || 0
    const {error,powered,complete,neighbours}=train(placed)
    if (error) return {state:s,feedback:error,sound:'brass'}
    const state={placed,hand:null}
    const feedback=complete?'The bell strikes and the minute hand stirs.':!s.hand?`Wheel lifted from ${name}.`:
      powered.has(name)?`Spindle ${name} is turning.`:neighbours[name].length?'The teeth mesh, but the drive is disconnected.':'A gap remains between the teeth.'
    return {state,feedback,sound:'gear'}
  }
}

return {2:garden,3:music,4:workshop}
})()

return {mechanisms};})();
modules["src/mysteries.js"]=(()=>{
// The etched symbols on the relics are also the notation of the final lock.
// All three apparatuses are pure functions of their persisted state.
const carriageEngravings = (() => {
  const range = n => Array.from({ length: n }, (_, i) => i)
  const escape = value => String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c])
  const index = (n, limit) => Number.isInteger(n) && n >= 0 && n < limit
  const unique = (a, n, limit = n) => Array.isArray(a) && a.length === n &&
    new Set(a).size === n && a.every(v => index(v, limit))
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i])
  const swap = (order, i, j) => {
    const next = order.slice()
    ;[next[i], next[j]] = [next[j], next[i]]
    return next
  }
  const reply = (state, feedback = '', sound = 'tick') => ({state, feedback, sound})
  const svg = (body, viewBox = '0 0 100 100', cls = '') =>
    `<svg class="${cls}" aria-hidden="true" viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
  const ring = (radius, width = 1, attrs = '') =>
    `<circle cx="50" cy="50" r="${radius}" stroke-width="${width}" ${attrs}/>`
  const ticks = (n, radius, size, width = 1, major = 5) => range(n).map(i =>
    `<path transform="rotate(${i * 360 / n} 50 50)" d="M50 ${50 - radius}v${i % major ? size : 1.8 * size}" stroke-width="${i % major ? width : 1.8 * width}"/>`
  ).join('')
  const gleam = '<path d="M50 6 Q53 44 94 50 Q54 55 50 94 Q46 55 6 50 Q46 45 50 6Z" fill="currentColor" stroke="none"/>'
  const marks = {
    peak: '<path d="M4 79 40 18 61 55 73 35 97 79ZM19 55 34 46 42 53 49 43 55 47M49 79 61 55M64 50 74 56 80 49M20 87H79"/><path d="m36 56-9 15m15-10-6 10M74 63l-5 9" stroke-width="2"/>',
    leaf: '<path d="M21 80Q-1 22 85 11Q91 91 21 80ZM12 91 71 28M36 66 32 44M50 52V31M35 66 59 62M53 48 71 44"/>',
    wave: '<path d="M11 45Q32 46 43 29C59 4 91 24 78 41Q77 28 65 36Q43 64 12 57M7 69Q18 57 32 69T58 69 91 69M10 82Q24 71 36 82T62 82 91 82M67 51Q80 43 91 57"/><circle cx="25" cy="25" r="4"/>',
    moon: '<path d="M60 8A42 42 0 1 0 90 69A36 36 0 0 1 60 8Z"/><path d="M24 50Q24 71 45 80" stroke-width="2"/><g transform="translate(47 13) scale(.46)"><path d="M50 5 59 41 95 50 59 59 50 95 41 59 5 50 41 41Z" fill="currentColor"/></g>',
    lamp: '<path d="M32 36H68L73 78H27ZM19 36 39 20H61L81 36ZM22 78H78L83 87H17ZM43 20V14A7 7 0 0 1 57 14V20M50 45Q32 71 50 72Q67 69 50 45ZM12 49l-7-5M12 60H4M88 49l7-5M88 60h8"/>',
    wing: '<path d="M6 21Q31 25 47 46Q53 37 60 43L72 43 61 49Q76 26 94 21Q85 49 61 59L68 83 50 68 32 83 39 59Q14 51 6 21Z"/><path d="M13 34 37 50M86 35 65 50M43 58 50 62 58 57" stroke-width="2"/>',
    bell: '<path d="M16 74C18 60 29 69 29 41A21 21 0 0 1 71 41C71 69 82 60 84 74ZM40 75A10 10 0 0 0 60 75M44 20V14A6 6 0 0 1 56 14V20M24 64H76M43 30Q37 33 37 45"/>'
  }
  const symbol = name => svg(`<g stroke-width="4.2">${marks[name]}</g>`, '0 0 100 100', 'my-symbol')
  const engraved = (paths, rotate = 0) =>
    svg(`<g transform="rotate(${rotate} 50 50)" stroke="#66401d" stroke-width="2">${paths}</g>`, '0 0 100 100', 'my-relic')

  const keepsakes = [
    {
      name: 'Brass key', mark: 'peak',
      description: 'The bow is worn thin on one side. A mountain peak is cut into the bit.',
      art: engraved(`
        <path fill="#d39a45" d="M45 33H55V80H67V94H47L45 92Z"/>
        <path d="M50 36V88M57 85H64M59 90H65" stroke="#fff0b8"/>
        <path fill="#f1c472" d="M35 36Q15 26 30 12Q37 6 43 11Q50-3 57 11Q64 6 70 12Q85 26 65 36Q62 42 50 43Q38 42 35 36Z"/>
        <path fill="#392a1e" d="M44 32C27 34 27 11 42 20Q50 1 58 20C73 11 73 34 56 32Q50 41 44 32Z"/>
        <path d="M50 17 55 25 50 32 45 25Z" fill="#80baaa"/>
        <rect fill="#e5b960" x="40" y="40" width="20" height="6" rx="3"/>
        <rect fill="#ffda81" x="42" y="48" width="16" height="4" rx="2"/>
        <rect fill="#ffda81" x="41" y="72" width="18" height="5" rx="2"/>
      `, 36)
    },
    {
      name: 'Celestial swallow', mark: 'wing',
      description: 'A swallow in blue enamel. It fits the little crown at the top of the dial.',
      art: engraved(`
        <circle cx="50" cy="50" r="43" fill="#bc8c48"/><circle cx="50" cy="50" r="39" fill="#19364c" stroke="#ffde96"/>
        <g stroke="#e5b872">${ticks(36, 37, 2.5, .85, 9)}</g>
        <g transform="translate(10 9) scale(.8)" stroke="#ffe4a6" stroke-width="2.4" fill="#4c96a7">${marks.wing}</g>
        <g transform="translate(41 17) scale(.18)" color="#fff2bc">${gleam}</g>
        <circle cx="50" cy="71" r="2" fill="#fff8d8" stroke="none"/>
      `)
    },
    {
      name: 'Preserved flower', mark: 'leaf',
      description: 'The blossom is nearly transparent. A single leaf is pressed into its brass mount.',
      art: engraved(`
        <path d="M49 92Q60 69 45 34" stroke="#d0af64" stroke-width="3"/>
        <path fill="#588463" stroke="#dfc584" d="M54 71Q53 47 81 43Q81 68 54 71ZM52 81Q29 79 21 54Q50 58 52 81Z"/>
        <path d="M53 73 73 52M51 82 27 61" stroke="#e8d8a1" stroke-width="1.5"/>
        ${range(8).map(i => `<path transform="rotate(${45*i} 43 32)" d="M43 34C30 24 30 7 43 6C56 7 56 24 43 34Z" stroke="#ffdfa5" fill="${i%2 ? '#ba6951' : '#e6a574'}" stroke-width="1.3"/>`).join('')}
        <circle cx="43" cy="32" r="8" fill="#ffcf6b"/><circle cx="43" cy="32" r="3" fill="#ad6631"/>
      `, 12)
    },
    {
      name: 'Music box', mark: 'bell',
      description: 'A bell is engraved on the lid. The cylinder repeats five marks in a loop. Leaf, moon, swallow, bell, peak.',
      art: engraved(`
        <path d="M9 50 14 17 72 9 79 43Z" fill="#965831" stroke="#eab565"/>
        <path d="M16 43 19 21 67 15 72 38Z" fill="#223e3a" stroke="#fada96"/>
        <g transform="translate(33 17) scale(.24)" stroke="#ffe1a0" stroke-width="5">${marks.bell}</g>
        <path d="M9 49 78 41 92 52 24 64Z" fill="#3e2419" stroke="#e5b86f"/>
        <path d="M10 49 25 63 25 88 10 76Z" fill="#703624" stroke="#e2ad5f"/>
        <path d="M25 63 92 52 90 77 25 88Z" fill="#a85b38" stroke="#ffd080"/>
        <path d="M30 68 87 58 85 73 30 82Z" fill="#573527" stroke="#d0a059"/>
        <path d="M24 51 72 45 78 50 30 57Z" fill="#e2b764" stroke="#eac078"/>
        ${range(8).map(i => `<path d="M${28+i*5} ${51-i*.62}l4 5" stroke-width="1.4"/>`).join('')}
        <rect x="52" y="62" width="11" height="12" fill="#f2cc77" rx="3"/><circle cx="57" cy="67" r="1" fill="#312317"/>
      `)
    },
    {
      name: 'Pocket watch', mark: 'moon',
      description: 'A crescent moon on the case. The arrow on the winding wheel runs counterclockwise.',
      art: engraved(`
        <circle cx="50" cy="11" r="8" stroke="#e6b661" stroke-width="4"/>
        <rect x="42" y="13" width="16" height="10" fill="#d6a151" rx="2"/>
        <circle cx="50" cy="57" r="39" fill="#dba454" stroke="#ffde95"/>
        <circle cx="50" cy="57" r="33" fill="#f4dfaf"/>
        <g transform="translate(0 7)" stroke="#724126">${ticks(60,30,2,.8)}</g>
        <g transform="translate(41 36) scale(.18)" stroke-width="4" stroke="#7e5533" fill="#c58b38">${marks.moon}</g>
        <path d="M35 44 50 57 70 45" stroke="#3c3025" stroke-width="3"/>
        <circle cx="50" cy="57" r="3" fill="#bc8b37"/>
        <path d="M50 57 43 78" stroke="#9e4436" stroke-width="1.2"/>
      `, 14)
    }
  ]

  // Library. The order of the books frees the seals. Read the seals from
  // opposite ends alternately, using book IDs so the sequence survives reload.
  const spines = [
    ['leaf', 'Leaf', '#345e4d', 96],
    ['peak', 'Peak', '#714235', 100],
    ['moon', 'Moon', '#304a63', 90],
    ['lamp', 'Lantern', '#794832', 97],
    ['wave', 'River', '#37595b', 93]
  ]
  const shelf = [1,4,0,2,3]
  const seals = [1,3,4,2,0]
  const library = {
    title: 'The travelling library',
    intro: 'Select two books to exchange them. The right itinerary will free the seals.',
    clues: [
      'The route begins in the mountains and ends at the lantern. A leaf fell between the river and the moon, touching both, with the river to its left.',
      'The binder’s trick. Press the seals from the ends towards the centre, left before right in each pair.'
    ],
    hints: [
      'Two records survive. One describes the journey, the other tells you how to work the binding.',
      'Put the peak and lantern at opposite ends. The river, leaf and moon form an unbroken passage. When the seals come loose, work inwards.',
      'Arrange Peak, River, Leaf, Moon, Lantern from left to right. Then press the seals under Peak, Lantern, River, Moon and Leaf in that order.'
    ],
    initial: () => ({order:range(5), selected:null, pressed:0}),
    valid: s => !!s && unique(s.order,5) && (s.selected === null || index(s.selected,5)) &&
      index(s.pressed,6) && (same(s.order,shelf) ? s.selected === null : s.pressed === 0),
    solved: s => s.pressed === 5 && same(s.order,shelf),
    act(s, action) {
      if (library.solved(s)) return reply(s)
      const ready = same(s.order,shelf)
      if (!ready && /^book[0-4]$/.test(action)) {
        const n = +action.slice(-1)
        if (s.selected === null || n === s.selected)
          return reply({...s, selected:s.selected === n ? null : n}, s.selected === n ? '' : 'Choose another spine to exchange it with.', 'page')
        const order = swap(s.order, s.selected, n)
        const freed = same(order,shelf)
        return reply({order, selected:null, pressed:0}, freed ? 'Five little seals slide into reach. How did the binder press them?' : 'The shelf shifts, but the seals are still caught.', freed ? 'chime' : 'page')
      }
      if (ready && /^seal[0-4]$/.test(action)) {
        if (+action.slice(-1) !== seals[s.pressed])
          return reply({...s, pressed:0}, 'The springs release together. Start again from the edges.', 'wrong')
        return reply({...s, pressed:s.pressed+1}, s.pressed===4 ? 'A drawer opens under the shelf.' : 'The brass catches.', 'brass')
      }
      return reply(s)
    },
    render(s) {
      const ready = same(s.order,shelf)
      const finished = library.solved(s)
      return `<div class="my-ap"><div class="my-shelf ${ready?'my-unbound':''} ${finished?'my-complete':''}">
        <div class="my-volumes">${s.order.map((id,i) => {
          const [mark,title,hide,height] = spines[id]
          const active = s.selected === i
          const pressed = seals.slice(0,s.pressed).includes(id)
          const button = ready ? `seal${id}` : `book${i}`
          return `<button type="button" class="my-spine" data-move="${button}" aria-label="${ready?'Press seal under':'Exchange'} ${title}, position ${i+1}" aria-pressed="${ready ? pressed : active}" style="--leather:${hide};height:${height}%" ${finished?'disabled':''}>
            <span class="my-foil"><span class="my-cameo">${symbol(mark)}</span><span>${title}</span></span>
            <span class="my-tooling">${svg('<path d="M6 15Q29 28 33 16T21 9Q19 16 29 13M94 15Q71 28 67 16T79 9Q81 16 71 13M37 15 50 6 63 15 50 24Z" stroke-width="1.8"/><circle cx="50" cy="15" r="3" fill="currentColor"/>','0 0 100 30')}</span>
            <span class="my-seal ${pressed?'my-down':''}">${svg(ring(42,2) + ticks(24,39,5,1.6,6) + '<path d="M50 21 67 50 50 79 33 50Z" stroke-width="3"/><path d="M50 34 59 50 50 66 41 50Z" fill="currentColor"/>')}</span>
          </button>`
        }).join('')}</div>
        <div class="my-sill"><span>${finished?'Drawer released':ready?'Press the seals':'Arrange the volumes'}</span></div>
      </div></div>`
    }
  }

  // Observatory. Each cell has a full-size button. The lake study is derived
  // from the same grid as the interactive plate so it cannot drift out of sync.
  const flight = [6,13,8,2,9,16,11]
  const skyName = n => 'ABCDEF'[n%6] + (1+Math.floor(n/6))
  const xy = (n, lake = false) => {
    const row = Math.floor(n/6)
    return [10+20*(n%6), 10+20*(lake ? 3-row : row)]
  }
  const skyGrid = range(6).map(i => `<path d="M${i*20+10} 0V80"/>`).join('') +
    range(4).map(i => `<path d="M0 ${i*20+10}H120"/>`).join('')
  const skyLines = (path, lake = false) => path.slice(1).map((n,i) =>
    `<path d="M${xy(path[i],lake)}L${xy(n,lake)}" pathLength="1" class="${!lake && i===path.length-2?'my-draw':''}"/>`
  ).join('')
  const lakeStudy = svg(`
    <g stroke-width=".4" opacity=".42">${skyGrid}</g><g stroke-width="1.7">${skyLines(flight,true)}</g>
    ${flight.map((v,i) => {
      const [x,y] = xy(v,true)
      return `<circle cx="${x}" cy="${y}" r="2.5" fill="currentColor"/>${i===0?`<circle cx="${x}" cy="${y}" r="6"/><circle cx="${x}" cy="${y}" r="8" stroke-width=".55"/>`:''}`
    }).join('')}
  `, '0 0 120 80', 'my-lake')
  const starDust = range(210).map(i => {
    const x = ((i*5737 + 71*i*i)%12037)/101
    const y = ((i*193 + 99*i*i)%8039)/101
    return `<circle fill="#f7eacc" opacity="${(i%7+2)/12}" stroke="none" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(i%4+1)*.058}"/>`
  }).join('')
  const observatory = {
    title: 'A bird in the glass',
    intro: 'Join seven stars in a single flight. Select a star again to retrace your line.',
    clues: [
      'The astronomer sketched a swallow reflected in the lake. The water traded height for depth, but west stayed west.',
      'Start with the double-ringed star at the western wingtip. Each square of the study spans one division of the telescope plate.'
    ],
    hints: [
      'Find the double rings on both the paper and the sky. Why do they sit at different heights?',
      'Turn the drawing upside down without swapping left and right. Go from A2 down to B3, then back up to C2. Follow every bend.',
      'Trace A2, B3, C2, C1, D2, E3, F2. Undo the last point if the line goes astray.'
    ],
    initial: () => ({path:[]}),
    valid: s => !!s && Array.isArray(s.path) && s.path.length <= 7 && unique(s.path,s.path.length,24),
    solved: s => same(s.path,flight),
    act(s,action) {
      if (observatory.solved(s)) return reply(s)
      if (action==='undo') return reply({path:s.path.slice(0,-1)}, 'One point lifted.')
      if (!/^star([0-9]|1[0-9]|2[0-3])$/.test(action)) return reply(s)
      const id = +action.slice(4)
      const visited = s.path.indexOf(id)
      if (visited!==-1) return reply({path:s.path.slice(0,visited)}, 'The line unwinds to that point.')
      const path = s.path.length===7 ? [id] : s.path.concat(id)
      if (path.length===7 && !same(path,flight))
        return reply({path}, 'The lines miss the swallow. Undo a point or start a new flight.', 'wrong')
      return reply({path}, same(path,flight) ? 'A swallow lifts out of the glass.' : path.map(skyName).join('  ·  '), 'chime')
    },
    render(s) {
      const finished = observatory.solved(s)
      return `<div class="my-ap"><div class="my-atlas ${finished?'my-complete':''}">
        <div class="my-sky">
          <div class="my-scope">
            <span class="my-axis my-horz">${[...'ABCDEF'].map(a=>`<span>${a}</span>`).join('')}</span>
            <span class="my-axis my-vert">${[1,2,3,4].map(a=>`<span>${a}</span>`).join('')}</span>
            <svg class="my-grid" aria-hidden="true" viewBox="0 0 120 80" preserveAspectRatio="none" fill="none">
              ${starDust}
              <g stroke="#aec0c2" opacity=".34" stroke-width=".22" stroke-dasharray=".62 .92">${skyGrid}</g>
              <g stroke="#fade90" stroke-width=".65" stroke-linecap="round">${skyLines(s.path)}</g>
            </svg>
            ${range(24).map(n=>{
              const here = s.path.includes(n)
              return `<button type="button" class="my-star ${n===6?'my-from':''}" data-move="star${n}" aria-label="Star ${skyName(n)}${n===6?', double ring':''}" aria-pressed="${here}" ${finished?'disabled':''}>
                ${svg((n===6?ring(46,2)+ring(39,1.8):'')+`<g transform="translate(19 19) scale(.62)">${gleam}<g transform="rotate(45 50 50) translate(19 19) scale(.62)">${gleam}</g></g>`)}
              </button>`
            }).join('')}
          </div>
        </div>
        <div class="my-study">
          <div class="my-sketch" role="img" aria-label="Lake study. Counting rows from the top, the drawing joins A3, B2, C3, C4, D3, E2, F3."><span>Lake study</span>${lakeStudy}<small>West &nbsp; · &nbsp; East</small></div>
          <div class="my-counter"><span>${s.path.length} / 7 stars</span><button type="button" data-move="undo" ${!s.path.length||finished?'disabled':''}>Undo point</button></div>
        </div>
      </div></div>`
    }
  }

  // The box plays leaf, moon, swallow, bell, peak in a loop. The watch gives
  // the direction and the bird identifies the fixed origin of the rotation.
  const melody = [2,4,1,3,0]
  const correctDial = range(5).map(i=>melody[(melody.indexOf(1)-i+5)%5])
  const assembled = [0,1,2]
  const torn = [2,0,1]
  const filled = slots => slots.every(n=>n!==null)
  const dialPlate = svg(`
    <circle cx="50" cy="50" r="48" fill="#1a2622" stroke="#bf9152" stroke-width=".55"/>
    <circle cx="50" cy="50" r="46" fill="#142521" stroke="#705438" stroke-width="2"/>
    ${ring(47,.25)}${ring(45,.35)}${ticks(100,44,1.8,.21,5)}${ring(40.4,.3)}
    <g opacity=".45">${range(5).map(i=>`<g transform="rotate(${72*i} 50 50)">
      <path d="M50 10C41 30 26 28 27 17Q19 30 35 35L50 50 65 35Q81 30 73 17C74 28 59 30 50 10Z" stroke-width=".34"/>
      <path d="M50 14 45 32 50 49 55 32Z" fill="#987343" stroke-width=".31"/>
      <path d="M50 4 51.4 6 50 8 48.6 6Z" fill="#f9d995" stroke-width=".1"/>
    </g>`).join('')}</g>
    ${ring(20,.35)}${ring(18,.75)}${ring(16,.3)}${ticks(60,15.5,1,.17)}
    <g transform="translate(39 39) scale(.22)" color="#cd9851">${gleam}<g transform="rotate(45 50 50)">${gleam}</g></g>
    <circle cx="50" cy="50" r="3" stroke-width=".8" fill="#5b8f81"/>
  `, '0 0 100 100', 'my-plate')
  const socketName = ['top','upper right','lower right','lower left','upper left']
  const tornEdges = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0],
    [5,3,6,4,16,6,8,4,10,5,4,7,5],
    [6,10,6,7,3,5,8,6,4,16,4,7,4],
    [0,0,0,0,0,0,0,0,0,0,0,0,0]
  ]
  // Both sides of each tear share one profile, independent of the letter text.
  const edge = (n, bottom) => tornEdges[n].map((y,i)=>{
    const v = n===0||n===3 ? 0 : y
    return `${i*100/12}% ${bottom ? 'calc(100% - '+(n===3?0:18-v)+'px)' : v+'px'}`
  })
  const scraps = (s, config) => {
    const done = same(s.paper,assembled)
    return `<div class="my-ap"><div class="my-fold ${done?'my-complete':''}">
      <div class="my-instruction">${done?'The fragments make a single letter.':'Exchange two scraps to match the torn edges.'}</div>
      <div class="my-letter">${s.paper.map((id,i)=>{
        const copy = escape(config.fragments[id])
        const clip = [...edge(id,false), ...edge(id+1,true).reverse()].join(',')
        return `<button type="button" class="my-paper" data-move="paper${i}" aria-label="Scrap ${i+1}, ${id===0?'straight top':id===2?'straight bottom':'torn on both sides'}. ${copy}" aria-pressed="${s.selected===i}" style="clip-path:polygon(${clip})" ${done?'disabled':''}><span>${copy}</span></button>`
      }).join('')}</div>
    </div></div>`
  }
  const chest = {
    title: 'The keepsake lock',
    intro: 'Match the keepsakes to the dial. Then piece together the letter.',
    clues: [
      'At the crown of the frame, a small swallow in flight. It is the only mark that does not move.',
      'A note from the maker. Follow the music box’s repeating tune, winding in the direction of the watch’s arrow. Every keepsake carries a mark.'
    ],
    hints: [
      'Look at the engraving on each keepsake. The box gives a loop, the watch a direction and the frame a starting point.',
      'Put the swallow at the top. From the swallow in the tune, follow the marks counterclockwise and wrap around to the first mark. The last step is to match the torn edges.',
      'Clockwise from the top, place the swallow, watch, flower, key and music box. For the letter, put the flat top first, both torn edges in the middle and the flat bottom last.'
    ],
    initial: () => ({slots:Array(5).fill(null), selected:null, paper:[...torn]}),
    valid(s) {
      if (!s || !Array.isArray(s.slots) || s.slots.length!==5 || !unique(s.paper,3)) return false
      const occupied = s.slots.filter(n=>n!==null)
      if (!unique(occupied,occupied.length,5)) return false
      const open = same(s.slots,correctDial)
      return (open || same(s.paper,torn)) && (s.selected===null ||
        (open ? !same(s.paper,assembled) && index(s.selected,3) : index(s.selected,5)))
    },
    solved: s => same(s.slots,correctDial) && same(s.paper,assembled),
    act(s,action) {
      if (chest.solved(s)) return reply(s)
      const n = +action.slice(-1)
      if (same(s.slots,correctDial)) {
        if (!/^paper[0-2]$/.test(action)) return reply(s)
        if (s.selected===null || n===s.selected)
          return reply({...s, selected:s.selected===n ? null : n}, s.selected===n ? '' : 'Choose a second scrap to exchange.', 'page')
        const paper = swap(s.paper,s.selected,n)
        return reply({...s, paper, selected:null}, same(paper,assembled) ? 'The door gives a little sigh.' : 'A torn edge is still exposed.', 'page')
      }
      if (/^relic[0-4]$/.test(action)) {
        const selected = s.selected===n ? null : n
        return reply({...s,selected}, selected===null ? '' : keepsakes[n].description)
      }
      if (!/^slot[0-4]$/.test(action)) return reply(s)
      if (s.selected===null) {
        if (s.slots[n]===null) return reply(s,'Select a keepsake first, then a setting on the dial.')
        return reply({...s, selected:s.slots[n]}, keepsakes[s.slots[n]].description)
      }
      const slots = s.slots.slice()
      const old = slots.indexOf(s.selected)
      if (old!==-1) slots[old] = slots[n]
      slots[n] = s.selected
      const next = {...s,slots,selected:null}
      if (same(slots,correctDial)) return reply(next,'The chest opens. Three torn scraps lift from the lining.', 'door')
      if (filled(slots)) return reply(next,'The bolt holds. Select two filled settings to exchange them.', 'wrong')
      return reply(next,'The setting turns beneath your fingers.', 'brass')
    },
    render(s,config) {
      if (same(s.slots,correctDial)) return scraps(s,config)
      const count = s.slots.filter(n=>n!==null).length
      return `<div class="my-ap"><div class="my-chest">
        <div class="my-dial">${dialPlate}
          ${s.slots.map((id,i)=>{
            const radians = i*2*Math.PI/5
            const pos = `left:${50+31*Math.sin(radians)}%;top:${50-31*Math.cos(radians)}%`
            return `<button type="button" class="my-slot" data-move="slot${i}" style="${pos}" aria-label="${socketName[i]} setting, ${id===null?'empty':keepsakes[id].name}" aria-pressed="${id!==null && id===s.selected}">
             ${id===null ? '<span>'+['XII','II','V','VII','X'][i]+'</span>' : keepsakes[id].art}
            </button>`
          }).join('')}
        </div>
        <div class="my-case">
          <span class="my-cap">The cylinder</span>
          <div class="my-tune" role="img" aria-label="Repeating melody. Leaf, moon, swallow, bell, peak.">
          ${melody.map(id=>symbol(keepsakes[id].mark)).join('')}</div>
          <span class="my-instruction">${s.selected!==null ? 'Choose a setting on the dial.' : count===5 ? 'Select two settings to swap them.' : 'Choose a keepsake, then a setting.'}</span>
          <div class="my-tray">${keepsakes.map((item,i) =>
            `<button type="button" class="my-object ${s.slots.includes(i)?'my-set':''}" data-move="relic${i}" aria-label="${item.name}, ${item.mark==='wing'?'swallow':item.mark}${s.slots.includes(i)?', placed':''}" aria-pressed="${s.selected===i}">${item.art}<span>${symbol(item.mark)}</span></button>`
          ).join('')}</div>
        </div>
      </div></div>`
    }
  }
  return {relics:keepsakes, puzzles:{0:library, 1:observatory, 5:chest}}
})()
const relics = carriageEngravings.relics
const mysteries = carriageEngravings.puzzles

return {relics,mysteries};})();
modules["src/state.js"]=(()=>{
const { mechanisms }=modules["src/mechanisms.js"];
const { mysteries }=modules["src/mysteries.js"];
const puzzles = Array.from({length:6},(_,i)=>mechanisms[i]||mysteries[i]);
const SAVE='meridian.sleeper.v1';
const PREFS='meridian.preferences.v1';
function fresh(){
  return {version:1, room:-1, progress:0, puzzles:puzzles.map(p=>p.initial()),
    found:Array(6).fill(0), hints:Array(6).fill(0), completed:null, letter:false, panel:null};
}
const defaults={master:.7,music:.56,effects:.76,muted:false,reduced:false,markers:true};
const inRange=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
const six=a=>Array.isArray(a)&&a.length===6;
function validGame(s){
  try{
    return s?.version===1 && inRange(s.progress,0,6) && inRange(s.room,-1,s.progress) &&
      (s.room!==-1||!s.progress) && typeof s.letter==='boolean' && (!s.letter||s.completed!==null) &&
      (s.completed===null ? s.room!==6 : s.progress===6 && typeof s.completed==='string' && isFinite(Date.parse(s.completed))) &&
      (s.panel===null||s.panel==='puzzle'&&inRange(s.room,0,5)) &&
      six(s.puzzles)&&s.puzzles.every((v,i)=>puzzles[i].valid(v)&&!!puzzles[i].solved(v)===(i<s.progress))&&
      six(s.found)&&s.found.every(n=>inRange(n,0,15))&&six(s.hints)&&s.hints.every(n=>inRange(n,0,3));
  }catch{return false}
}
function restore(storage){
  try{
    const raw=storage.getItem(SAVE);
    if(!raw)return {save:null};
    const s=JSON.parse(raw);
    if(validGame(s))return {save:s};
    return {save:null,invalid:true};
  }catch{return {save:null,invalid:true}}
}
function preferences(storage,reduced=false){
  const p={...defaults,reduced};
  try{
    const v=JSON.parse(storage.getItem(PREFS));
    for(const k of Object.keys(p)) if(typeof v?.[k]===typeof p[k]&&
      (typeof p[k]!=='number'||v[k]>=0&&v[k]<=1)) p[k]=v[k];
  }catch{}
  return p;
}
function persist(storage,key,data){
  try{storage.setItem(key,JSON.stringify(data));return true}catch{return false}
}
function move(s,action){
  const i=s.room,p=puzzles[i];
  if(!p||i!==s.progress)return {};
  const result=p.act(s.puzzles[i],action);
  if(!result||!p.valid(result.state))return {};
  s.puzzles[i]=result.state;
  if(p.solved(result.state)){s.progress++;result.won=true}
  return result;
}
function travel(s,to){
  if(!inRange(to,0,s.progress))return false;
  s.room=to;s.panel=null;
  if(to===6&&!s.completed)s.completed=new Date().toISOString();
  return true;
}

return {puzzles,SAVE,PREFS,fresh,defaults,validGame,restore,preferences,persist,move,travel};})();
modules["src/story.js"]=(()=>{
// Each painting has two clues, one mechanism and a quiet optional detail.
// The last coordinate is the carriage exit. Values are percentages of the original painting.
const stops=[
  {
    name:'The Library',theme:'Your story so far',
    objects:['Route manuscript','Silk bookmark','The five bindings','Terrestrial globe','Vestibule door'],
    coords:[[39,70],[18,39],[23,23],[9,52],[53,43]],
    secret:'The equator has come unstuck. Beneath it someone has pencilled a single line across the sea, stopping just short of land.',
    note:'The book opens where a ticket once lay. A single name is inked on the flyleaf. Yours.',
    win:'A drawer slides out under the desk. Inside, a brass key lies across a torn piece of paper.',
    exit:'Turn the brass key'
  },{
    name:'The Observatory',theme:'Places you dream of',
    objects:['Sky atlas','Reversing lens','Sight through the telescope','Celestial globe','Forward passage'],
    coords:[[33,75],[63,36],[80,21],[12,40],[94,61]],
    secret:'The globe turns under a finger. Beside the pole, a cartographer has drawn a tiny chair and a second one facing it.',
    note:'Outside, the lake holds a second sky. Only one of them moves.',
    win:'The last star hangs for a moment in the glass. An enamel swallow drops into the tray.',
    exit:'Enter the winter garden'
  },{
    name:'The Winter Garden',theme:'In your own time',
    objects:['Pressure gauge','Planting journal','Copper manifold','A folded timetable','Garden door'],
    coords:[[20,15],[85,69],[16,42],[91,51],[62,45]],
    secret:'The paper has kept its creases through a hundred miles of damp air.',
    note:'A frost line on the glass marks how high the vines climbed last year.',
    win:'Water slips through the last bend. A flower unfolds around a scrap of letter sealed in glass.',
    exit:'Follow the music'
  },{
    name:'The Music Room',theme:'The little things',
    objects:['Unfinished score','Gramophone','Piano keyboard','The silent box','Forward passage'],
    coords:[[33,40],[90,30],[35,53],[73,81],[94,64]],
    secret:'One last groove runs round the inside of the lid. A breath in, the scrape of a chair, then stillness.',
    note:'A small cylinder is turning inside the piano, just too slowly to hear.',
    win:'The piano answers the last note. Its little cylinder lifts free in a case of polished wood.',
    exit:'Follow the ticking'
  },{
    name:'The Clockmaker’s Workshop',theme:'Ordinary moments',
    objects:['Pin diagram','Horologist’s note','The movement','Cabinet of clocks','Forward passage'],
    coords:[[70,76],[88,65],[16,51],[35,23],[94,48]],
    secret:'All but one of the clocks stopped at the same minute. The odd one has a drawing of a sunrise where its hands should be.',
    note:'A label on the smallest watch reads “For the minutes you wish would last.”',
    win:'The first tick goes all the way down the train. A pocket watch slides along a velvet chute.',
    exit:'Open the last carriage'
  },{
    name:'The Forgotten Carriage',theme:'The people who hold you dear',
    objects:['Empty frame','Unsent letters','The locked chest','Covered chair','Mechanical door'],
    coords:[[12,37],[13,71],[64,70],[92,64],[44,40]],
    secret:'A bundle of envelopes lies under the cover. The handwriting changes from one to the next. The name on every envelope is yours.',
    note:'The dust stops at the door. There are five clean impressions in the lid of the chest.',
    win:'The seams disappear. A bolt draws back and, for the first time tonight, the wheels begin to slow.',
    exit:'Step onto the platform'
  }
];
const numbers=['I','II','III','IV','V','VI'];
const fragmentRooms=[0,2,4];
const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

return {stops,numbers,fragmentRooms,escapeText};})();
modules["src/icons.js"]=(()=>{
const strokes={
  case:'M3 8h18v12H3z M8 8V5q0-2 2-2h4q2 0 2 2v3M3 12q9 4 18 0M11 13h2v3h-2zM6 8v12M18 8v12',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14M5 8q2-.5 4 .5M5 11q2-.5 4 .5M15 8q2-1 4-.5M15 11q2-1 4-.5',
  clue:'M9 18h6M10 21h4M8 15c0-3-3-3-3-7a7 7 0 0 1 14 0c0 4-3 4-3 7zM12 7v5M9.5 9.5h5',
  settings:'M10 2h4l.6 2.6 2 .9 2.4-1.2 2.1 3-1.7 2.1.5 2.1 2.1 1.2-1 3.6-2.6.1-1.5 1.7.2 2.4-3.2 1.3-1.9-2-2 2-3.3-1.3.2-2.4-1.5-1.7-2.6-.1-1-3.6 2.2-1.2.5-2.1-1.7-2.1 2.1-3 2.4 1.2 2-.9zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  close:'M5 5l14 14M5 19L19 5',
  left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
  eye:'M1 12Q12-3 23 12 12 27 1 12M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  ticket:'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM16 5v2M16 10v4M16 17v2M6 9h6M6 13h4',
  mail:'M2 5h20v14H2z M2 5l10 9L22 5M2 19l7-8M22 19l-7-8',
  audio:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8M19 5q7 7 0 14',
  silent:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6M22 9l-6 6',
  reset:'M4 9a9 9 0 1 1 1 8 M4 3v6h6',
  map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3z M9 3v15M15 6v15',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  star:'M12 1q1 10 11 11-10 1-11 11Q11 13 1 12 11 11 12 1Z',
  flower:'M12 10C4 0 1 14 9 13-1 20 15 23 12 15 18 24 24 10 15 13 24 4 11 1 12 10Z M12 16v6M12 19q-3-5-7-3 2 4 7 3'
};
const icon=(name,size=22)=>`<svg aria-hidden="true" class="glyph" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[name]||strokes.star}"/></svg>`;
const insignia=`<svg viewBox="0 0 176 52" fill="none" class="insignia" aria-hidden="true" stroke="currentColor" stroke-width="1.2"><g id="wing"><path d="M68 20H5q12 10 61 7M66 30H22q14 8 45 6M69 39H41q10 6 33 5M66 24H23"/></g><use href="#wing" transform="translate(176 0) scale(-1 1)"/><circle cx="88" cy="26" r="22"/><circle cx="88" cy="26" r="18.8"/><path d="M88 8q0 18 16 18-16 0-16 18 0-18-16-18 16 0 16-18Z" fill="currentColor"/><path d="m78 16 20 20m-20 0 20-20"/></svg>`;
const flourish='<span aria-hidden="true" class="flourish"><i></i><b></b><i></i></span>';

return {icon,insignia,flourish};})();
modules["src/ticket.js"]=(()=>{
const { gift }=modules["personalise.js"];
const { escapeText }=modules["src/story.js"];
const { insignia, icon }=modules["src/icons.js"];
function ticket(reverse=false){
  const t=gift.ticket, e=escapeText;
  const fields=[['Departure',t.departure],['Journey',t.journey],['Validity',t.validity]];
  return `<article class="ticket ${reverse?'reverse':''}" aria-label="Railway ticket">
    <div class="ticketMain">
      <header>${insignia}<span>${e(gift.title)}</span><small>${e(t.number)}</small></header>
      ${reverse?`<div class="reverseMessage">${e(t.reverse)}</div>`:
      `<div class="ticketRoute"><div><small>Passenger</small><strong>${e(gift.recipient)}</strong></div>
      <div><small>Destination</small><strong>${e(t.destination)}</strong></div></div>
      <footer>${fields.map(([k,v])=>`<div><small>${k}</small>${e(v)}</div>`).join('')}</footer>`}
    </div>
    <div class="stub"><span>Carriage</span><strong>${e(t.carriage)}</strong>
    <div class="stamp">${icon('star',20)}<small>Class</small>${e(t.travelClass)}</div></div>
  </article>`
}

return {ticket};})();
modules["src/scenes.js"]=(()=>{
const { gift }=modules["personalise.js"];
const { icon, flourish, insignia }=modules["src/icons.js"];
const { stops,numbers,escapeText:e }=modules["src/story.js"];
const { asset }=modules["src/assets.js"];
const { ticket }=modules["src/ticket.js"];

const control=(id,symbol,label,cls='')=>`<button type="button" class="control ${cls}" data-act="${id}" title="${label}" aria-label="${label}">${icon(symbol)}<span>${label}</span></button>`;
function sceneArt(room,inside=''){
  const id=Math.max(0,room+1),image=asset('assets/scene-'+id+'.webp');
  return `<div class="landscape" style="--picture:url('${image}')"><div class="scrollview">
  <div class="painting"><img class="paint" alt="" fetchpriority="high" src="${image}"><canvas aria-hidden="true"></canvas>${inside}</div></div></div>`;
}
function titleScreen(save,settings,invalid){
  const words=gift.title.trim().split(/\s+/);
  const article=words[0]?.toLowerCase()==='the'?words.shift():'';
  const last=words.pop();
  const line=words.join(' ');
  return `<section class="screen titleScreen">

  ${sceneArt(-2)}<div class="titleShade"></div>
  <div class="titleCopy">
    ${insignia}
    <h1 aria-label="${e(gift.title)}">${article?`<small>${e(article)}</small>`:''}${line?`<span>${e(line)}</span>`:''}<span>${e(last)}</span></h1>
    ${flourish}
    <p>${e(gift.subtitle)}</p>
    <div class="menuActions">
    ${save?'<button class="primary" data-act="continue">Continue journey</button>':''}
    <button class="${save?'secondary':'primary'}" data-act="start">Begin journey</button>
    ${invalid?'<small>The old journey could not be read. A fresh ticket is ready.</small>':''}
    </div>
  </div>
  <nav class="corner" aria-label="Preferences">${control('sound',settings.muted?'silent':'audio',settings.muted?'Unmute':'Mute')}${control('settings','settings','Settings')}</nav>
  </section>`;
}
function boarding(back,note){
  return `<section class="screen boarding">${sceneArt(-1)}
  <div class="boardInner">${note?`
    <article class="paper note"><div class="eyebrow">In the conductor’s hand</div><p class="hand">${e(gift.openingNote)}</p>${flourish}<p>The compartment is empty. Every clock has stopped one minute short of midnight.</p></article>
    <button class="primary" data-act="board">Enter the library</button>`:`
    <p class="prologue">${e(gift.introduction)}</p>${ticket(back)}
    <div class="buttonRow">${gift.ticket.reverse?`<button class="secondary" data-act="flip">${icon('reset',18)} Turn over</button>`:''}<button class="primary" data-act="embark">Board the train</button></div>`}
  </div><button class="skip" data-act="board">Skip opening</button></section>`;
}
function marker(x,y,id,caption,kind='',seen=false){
  return `<button class="marker ${kind} ${seen?'seen':''} ${x>76?'west':x<18?'east':''}" style="left:${x}%;top:${y}%" aria-label="${e(caption)}" data-act="${id}"><span class="spark">${icon(kind==='door'?'lock':kind==='open'?'right':kind==='mail'?'mail':'star',kind==='mail'?25:18)}</span><span class="tip">${e(caption)}</span></button>`;
}
function carriage(s,prefs){
  const i=s.room,room=stops[i],solved=i<s.progress;
  const marks=room.coords.map(([x,y],j)=>marker(x,y,'inspect:'+j,
    j===4&&solved?room.exit:room.objects[j],j===4?(solved?'open':'door'):j===2?'device':'',j===2?solved:!!(s.found[i]&(1<<j)))).join('');
  return `<section class="screen play ${prefs.markers?'':'hiddenMarks'}">
    ${sceneArt(i,marks)}
    <div class="edgeShade"></div>
    <header class="hud">
      <button class="roomTitle" data-act="route" aria-label="Carriage map"><span class="eyebrow">Carriage ${numbers[i]} &nbsp; / &nbsp; VI</span><span>${room.name}</span></button>
      <div class="toolbar">
      ${control('objects','eye','Look around')}${control('items','case','Inventory')}${control('journal','book','Journal')}${control('hint','clue','Hint')}${control('settings','settings','Settings')}
      </div></header>
    <nav class="track" aria-label="Travel">
      ${i>0?control('prev','left','Previous carriage','back'):''}
      <button data-act="route" class="journey" aria-label="Route and carriage navigation">${stops.map((_,j)=>`<i class="${j===i?'here':j<s.progress?'done':''}"></i>`).join('')}</button>
      ${control('exit',solved?'right':'lock',solved?room.exit:'Locked door',solved?'forward ready':'forward')}
    </nav>
  </section>`
}
function platform(s){
  return `<section class="screen play arrival">
  ${sceneArt(6,marker(84,75,'letter','Open the envelope','mail')+marker(77,68,'bouquet','The bouquet','',false))}
  <div class="station"><span>${e(gift.station.sign.trim()||gift.birthdayDate.trim()||gift.station.fallback)}</span><small>${e(gift.station.line)}</small></div>
  <div class="envelopeGreeting" aria-hidden="true">${e(gift.greeting)}</div>
  <div class="toolbar finalToolbar">${control('items','case','Inventory')}${control('journal','book','Journal')}${control('settings','settings','Settings')}</div>
  <div class="platformMenu"><button class="primary" data-act="letter">${icon('mail',20)} ${s.letter?'Read again':'Open the envelope'}</button>
  ${s.letter?'<button class="secondary" data-act="souvenir">Keep ticket</button><button class="secondary" data-act="credits">Credits</button>':''}
  <button class="secondary" data-act="revisit">Revisit train</button></div>
  </section>`;
}

return {control,sceneArt,titleScreen,boarding,carriage,platform};})();
modules["src/inventory.js"]=(()=>{
const { relics }=modules["src/mysteries.js"];
const { icon }=modules["src/icons.js"];
const { escapeText,fragmentRooms,stops,numbers }=modules["src/story.js"];
const { gift }=modules["personalise.js"];
const { puzzles }=modules["src/state.js"];
function contents(s){
  const items=[{name:'Railway ticket',art:icon('ticket',56),description:gift.ticket.reverse}];
  for(let i=0;i<Math.min(5,s.progress);i++){
    items.push({...relics[i],id:i,inscription:gift.keepsakeMessages[i]});
    const n=fragmentRooms.indexOf(i);
    if(n>=0)items.push({name:'Letter fragment '+numbers[n],art:icon('mail',50),description:gift.fragments[n],paper:true});
  }
  if(s.found[2]&8)items.push({name:'Origami flower',art:icon('flower',50),description:gift.hiddenMessages[1]||'It fits in a buttonhole.'});
  return items;
}
function luggage(s,index){
  const items=contents(s),item=items[index]||items[0];
  return `<div class="inventory"><div class="itemgrid">${items.map((a,i)=>`<button data-act="item:${i}" aria-label="${escapeText(a.name)}" aria-pressed="${item===a}">${a.art}</button>`).join('')}</div>
    <div class="feature"><div class="relic">${item.art}</div><h3>${escapeText(item.name)}</h3>
    <p class="${item.paper?'hand':''}">${escapeText(item.description)}</p>
    ${item.inscription?`<p class="hand inscription">${escapeText(item.inscription)}</p>`:''}
    ${item===items[0]?'<button class="minor" data-act="ticket">Inspect ticket</button>':''}
    ${item.id===3?'<button class="minor" data-act="listen">Wind the box</button>':''}
    ${item.id===0&&s.room===0?'<button class="minor" data-act="exit">Use at the door</button>':''}
    </div></div>`;
}
function logbook(s){
  let pages='';
  for(let i=0;i<=Math.min(s.progress,5);i++){
    const room=stops[i];
    pages+=`<details ${i===Math.min(5,s.room)?'open':''}><summary>${numbers[i]} &nbsp; ${room.name}${s.progress>i?' &nbsp; ✓':''}</summary>
    <p class="journalNote">${room.note}</p>
    ${puzzles[i].clues.map((clue,k)=>`<p><strong>${room.objects[k]}</strong><br>${s.found[i]&(1<<k)?escapeText(clue):'Still to be examined.'}</p>`).join('')}
    ${s.progress>i?`<p>${room.win}</p>`:''}</details>`;
  }
  return `<div class="journal"><blockquote>${escapeText(gift.openingNote)}</blockquote>${pages}
    ${gift.photos.length?`<button class="inkButton" data-act="photo:0">Photographs</button>`:''}</div>`;
}

return {contents,luggage,logbook};})();
modules["src/panels.js"]=(()=>{
const { gift }=modules["personalise.js"];
const { icon,flourish,insignia }=modules["src/icons.js"];
const { puzzles }=modules["src/state.js"];
const { relics }=modules["src/mysteries.js"];
const { contents,luggage,logbook }=modules["src/inventory.js"];
const { stops,numbers,escapeText:e }=modules["src/story.js"];
const { asset }=modules["src/assets.js"];
const { ticket }=modules["src/ticket.js"];
const btn=(a,title,c='minor')=>`<button class="${c}" data-act="${a}">${title}</button>`;
function box(title,body,cls='',top=''){
  return `<section class="panel ${cls}"><button class="dismiss" aria-label="Close" data-act="close">${icon('close')}</button>
    ${top?`<div class="eyebrow">${top}</div>`:''}<h2 id="dialogTitle">${title}</h2>${body}</section>`;
}
function detail(s,j){
  const i=s.room,r=stops[i],[x,y]=r.coords[j];
  const text=j<2?puzzles[i].clues[j]:[r.secret,gift.references[i],i===2?gift.hiddenMessages[1]:''].filter(Boolean).join(' ');
  const crop=`<div class="crop" style="background-image:url('${asset('assets/scene-'+(i+1)+'.webp')}');background-position:${Math.min(100,Math.max(0,(x-14)*100/72))}% ${Math.min(100,Math.max(0,(y-9)*100/82))}%"></div>`;
  return box(r.objects[j],`${crop}<p class="inspectionText ${j<2?'hand':''}">${e(text)}</p>
  ${j<2?'<div class="inkSmall">Copied into your journal</div>':''}
  ${i===0&&j===1&&gift.hiddenMessages[0]?btn('margin','Look inside the binding','inkButton'):''}
  ${i===1&&j===3?btn('turnGlobe','Turn the globe','inkButton'):''}
  ${i===3&&j===1?btn('record','Turn the crank','inkButton'):''}
  ${j<2?btn('puzzle','Examine '+e(r.objects[2].toLowerCase()),'inkButton'):''}`,'paper inspection',r.name);
}
function machine(s,practice,feedback){
  const i=s.room,p=puzzles[i],solved=i<s.progress&&!practice,stage=practice||s.puzzles[i];
  const done=p.solved(stage);
  const btns=done?`${btn('reset','Play again')}${btn(solved?'claim':'close',solved?'Collect discovery':'Return to carriage','primary')}`:
    `${btn('reset',icon('reset',17)+' Reset')}${btn('clues',icon('book',17)+' Clues')}${btn('items',icon('case',17)+' Inventory')}${btn('hint',icon('clue',17)+' Hint')}`;
  return box(p.title,`<p class="instructions">${p.intro}</p><div class="machineViewport"><div class="machine">${p.render(stage,gift)}</div></div>
    <button class="enlarge" data-act="zoom" aria-pressed="false">${icon('full',15)} <span>Enlarge detail</span></button>
    <div class="feedback" role="status">${e(feedback||(done?stops[i].win:' '))}</div>
    <div class="buttonRow puzzleBtns">${btns}</div>`,'puzzlePanel',practice?'Practice • progress secured':stops[i].theme)
}
function panelFor(id,s,prefs,title,practice,feedback){
  const [key,v]=id.split(':'),n=Number(v||0),i=s?.room,r=stops[i],p=puzzles[i];
  switch(key){
    case 'inspect':return detail(s,n);
    case 'puzzle':return machine(s,practice,feedback);
    case 'margin':return box('In the margin',`<p class="hand">${e(gift.hiddenMessages[0])}</p>`,'paper');
    case 'turnGlobe':return box('The second sky',`<div class="orrery" style="background-image:url('${asset('assets/scene-2.webp')}')"></div><p>A tiny train of stars is engraved around the equator. On the far side of the globe, it disappears into a tunnel.</p>`);
    case 'journal':return box('Travel journal',logbook(s),'paper journalPanel',gift.ticket.line?e(gift.ticket.line):'');
    case 'items':return box('Your luggage',luggage(s,n),'wide','Personal effects');
    case 'ticket':return box('Passage for one',ticket(!!n)+(gift.ticket.reverse?btn('turnTicket','Turn over'):''),'wide');
    case 'objects':return box('Look around',`<p class="introQuiet">${r.note}</p><div class="list">${r.objects.map((name,j)=>btn('object:'+j,icon(j===4?i<s.progress?'right':'lock':j===2?'settings':j===3?'eye':'book',19)+name+((j<2&&s.found[i]&(1<<j))||j===2&&i<s.progress?' &nbsp; ✓':''),'lineButton')).join('')}</div>`,'',r.name);
    case 'route':return box('The night service',`<div class="list route">${stops.map((a,j)=>`<button class="lineButton" data-act="go:${j}" ${s.progress<j?'disabled':''}><span>${numbers[j]}</span>${a.name}${i===j?icon('star',18):s.progress<j?icon('lock',17):s.progress>j?'✓':''}</button>`).join('')}${s.progress===6?btn('go:6','The platform','lineButton'):''}</div>`,'','Carriage map');
    case 'locked':return box('The door is locked',`<p>${r.note}</p><p>Something in this carriage is still waiting for attention.</p>${btn('objects','Look around','primary')}`);
    case 'clues':return box('Field notes',`<div class="journal">${p.clues.map((text,k)=>`<h3>${r.objects[k]}</h3>${s.found[i]&(1<<k)?`<p>${e(text)}</p>`:btn('inspect:'+k,'Inspect now','inkButton')}`).join('')}</div>`,'paper',r.name);
    case 'hint':{
      if(i<s.progress&&!practice)return box('The way is open',`<p>${r.win}</p>${btn('exit',r.exit,'primary')}`);
      const level=Math.max(1,s.hints[i]);
      return box(['A small nudge','A closer look','The solution'][level-1],`<p class="tipBody">${e(p.hints[level-1])}</p>
      <div class="buttonRow">${level>1?btn('less','Earlier hint'):''}${level<3?btn('more',level===1?'Another hint':'Show solution','primary'):btn('close','Try it','primary')}</div>`,'',r.name+' &nbsp; · &nbsp; '+level+' of 3');
    }
    case 'claim':return box(i<5?relics[i].name:'The doors release',`
      <div class="relic">${i<5?relics[i].art:icon('mail',66)}</div>
      <p>${r.win}</p>${i<5?`<p class="engraving">${e(relics[i].description)}</p>`:`<p class="hand">${gift.fragments.map(e).join(' ')}</p>`}
      <div class="buttonRow">${btn('room','Stay awhile')}${btn('exit',r.exit,'primary')}</div>`,'reward reward'+i,'Carriage '+numbers[i]+' &nbsp; · &nbsp; Restored');
    case 'settings':return box(title?'Settings':'Journey paused',`
      <div class="settingsBody">${[['master','Master volume'],['music','Music'],['effects','Sound effects']].map(([k,label])=>`<label>${label}<input type="range" min="0" max="100" data-pref="${k}" value="${Math.round(prefs[k]*100)}"><output>${Math.round(prefs[k]*100)}</output></label>`).join('')}
      ${[['muted','Mute all audio'],['reduced','Reduced motion'],['markers','Show object glints']].map(([k,label])=>`<label>${label}<input type="checkbox" data-pref="${k}" ${prefs[k]?'checked':''}></label>`).join('')}</div>
      <div class="buttonRow">${document.fullscreenEnabled?btn('full',icon('full',17)+' Fullscreen'):''}${btn('controls','Controls')}${!title?btn('menu','Main menu'):''}${s?btn('restart','Restart'):''}</div>
      ${btn('close',title?'Done':'Resume','primary')}`);
    case 'controls':return box('Travelling by night',`<p>Inspect a glint, or choose an object under <em>Look around</em>. Select the carriage name to travel. Your journal keeps the clues you find.</p>
      <p>Tab moves between controls. Enter or Space selects. Escape closes a page or pauses the journey.</p>
      <p>J opens the journal, I opens your luggage, H offers a hint and L lists objects. Use the left and right arrow keys to travel.</p>
      <p>Hover over a glint to identify an object. Fullscreen is available in Settings on supported browsers.</p>`);
    case 'restart':return box('Begin a new journey?',`<p>The current ticket and puzzle progress will be replaced. Your sound and motion preferences will stay.</p><div class="buttonRow">${btn('close','Keep journey')}${btn('new','Start over','primary')}</div>`);
    case 'bouquet':return box('The bouquet',`<p>There is still a little frost in the folds of the paper.</p>${s.found[2]&8?'<p class="hand">The timetable flower fits beside the others.</p>':''}${btn('letter','Open the envelope','inkButton')}`,'paper');
    case 'letter':return box(e(gift.greeting),`
      <div class="letterBody" tabindex="0" aria-label="Personal letter">${gift.finalLetter.map(t=>`<p>${e(t)}</p>`).join('')}<p class="signature">${e(gift.signature||gift.sender)}</p></div>
      <div class="buttonRow"><button data-act="readOn" class="inkButton" hidden>Read on</button>${gift.photos.length?btn('photo:0','Photographs','inkButton'):''}${btn('souvenir','Keep ticket','inkButton')}${btn('credits','Credits','inkButton')}</div>`,'paper letter',[e(gift.birthdayDate),gift.birthdayAge?'Age '+e(gift.birthdayAge):''].filter(Boolean).join(' &nbsp; · &nbsp; '));
    case 'photo':{
      const photo=gift.photos[n];return box('Photographs',`<img alt="${e(photo.caption)}" class="photograph" src="${e(asset(photo.file))}"><p class="hand">${e(photo.caption)}</p>
      ${gift.photos.length>1?btn('nextPhoto','Next photograph'):''}`,'wide');
    }
    case 'credits':return box(e(gift.title),`<div class="creditsRoll">${insignia}<p>A birthday journey for<br><strong>${e(gift.recipient)}</strong></p><p>With love from<br><strong>${e(gift.sender)}</strong></p>${flourish}
    <p>Design, programming &amp; sound<br>Created with Codex</p><p>Painted scenery<br>OpenAI ImageGen</p><p>Type<br>Cormorant Garamond &amp; Caveat</p><p><em>${e(gift.subtitle)}</em></p></div>
    <div class="buttonRow">${btn('souvenir','Keep ticket')}${btn('room','Stay on the platform')}${btn('revisit','Revisit train','primary')}</div>`,'credits');
  }
}

return {machine,panelFor};})();
modules["src/atmosphere.js"]=(()=>{
// All paths use a 540 x 304 layout. Each window is masked separately so
// fast foreground trees and distant lights never cross the wooden mullions.
const glass=[
  [[337,85,351,77,349,149,339,149],[368,68,408,50,405,159,368,150],[448,33,506,10,531,148,451,156]],
  [[139,63,170,10,200,3,184,148,133,143],[202,4,305,0,302,151,191,151],[318,0,449,0,454,132,315,152],[462,9,502,29,504,112,465,115]],
  [[227,92,274,88,265,135,230,122],[391,104,422,77,422,151,395,146],[437,76,468,58,468,143,437,151],[485,42,532,16,530,144,483,141]],
  [[268,53,302,47,315,130,256,126],[348,43,386,38,410,132,346,133],[449,31,479,21,498,70,448,128]],
  [[267,75,305,72,308,158,254,158],[337,74,404,64,409,160,337,164],[450,60,488,54,503,95,450,100]],
  [[371,74,386,68,396,146,370,143],[451,43,506,22,524,143,450,146]]
];
const lights=[[[222,138],[291,52],[477,47]],[[30,194],[457,167],[121,32]],[[340,36],[328,90],[232,104]],[[125,98],[263,115],[225,100]],[[402,123],[42,72]],[[218,92],[392,78]]];
let raf=0,paused=false,observer;
function pauseSky(value){paused=value}
const mod=(n,m)=>((n%m)+m)%m;
// Stable particle seeds and soft light stamps can be shared between scenes.
const seeds=[],halos=new Map();
const random=n=>seeds[n]??=mod(Math.sin(826.93*n+37.3)*3976,1);
function halo(color){
  if(!halos.has(color)){
    const stamp=document.createElement('canvas');
    stamp.width=stamp.height=192;
    const brush=stamp.getContext('2d'),g=brush.createRadialGradient(96,96,0,96,96,96);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    brush.fillStyle=g;brush.fillRect(0,0,192,192);
    halos.set(color,stamp);
  }
  return halos.get(color);
}
const places=[[31,188],[76,221],[178,163],[193,186],[215,130],[243,168],[279,144],[291,158],[388,156],[403,174],[464,193],[506,183],[492,212],[161,235]];
function atmosphere(canvas,room,reduced,restored){
  cancelAnimationFrame(raf);
  observer?.disconnect();
  const ctx=canvas.getContext('2d'),w=540,h=304,title=room<0,platform=room===6;
  function fit(){
    // Cap the transparent effects layer near HD even on a 4K display.
    const scale=Math.min(3.5,Math.max(2.5,canvas.clientWidth*(window.devicePixelRatio||1)/w));
    const width=Math.round(w*scale),height=Math.round(h*scale);
    if(canvas.width===width&&canvas.height===height)return;
    canvas.width=width;canvas.height=height;ctx.setTransform(width/w,0,0,height/h,0,0);
  }
  const mask=new Path2D();
  for(const p of glass[room]||[]){
    mask.moveTo(p[0],p[1]);
    for(let j=2;j<p.length;j+=2)mask.lineTo(p[j],p[j+1]);
    mask.closePath();
  }
  const dot=(x,y,r,color)=>{
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  };
  function glow(x,y,r,color,opacity){
    ctx.globalAlpha=opacity;ctx.drawImage(halo(color),x-r,y-r,r*2,r*2);ctx.globalAlpha=1;
  }
  function trees(t){
    ctx.save();ctx.clip(mask);
    for(let k=0;k<2;k++)for(let i=0;i<27;i++){
      const x=mod(610*random(i*7+k)-t*(k?39:8),610)-20;
      const base=[167,160,165,147,162,165][room];
      const height=(k?48:22)*(.3+random(i+40)*.65),b=base-height;
      ctx.globalAlpha=k?.35:.23;ctx.fillStyle=['#02142b','#13263c','#122933','#292038','#493347','#7a4947'][room];
      ctx.beginPath();ctx.moveTo(x,b);
      for(let j=1;j<=4;j++){ctx.lineTo(x+height*(.07+j*.025),b+height*j/4);ctx.lineTo(x+height*.03,b+height*j/4)}
      for(let j=4;j>0;j--){ctx.lineTo(x-height*(.07+j*.025),b+height*j/4);ctx.lineTo(x-height*.03,b+height*(j-.9)/4)}
      ctx.closePath();ctx.fill();
      if(!k) dot(x,base-19-random(i*3)*6,.95,'#ffe4a7');
    }
    if(room<=2)flakes(t,115,165);
    if(room===2&&(!restored||t<2)){
      ctx.globalAlpha=.22*(restored?1-t/2:1);ctx.fillStyle='#b4e5ff';ctx.fillRect(0,0,540,180);
      for(let i=0;i<90;i++)dot(random(i)*535,random(i+34)*156,random(i+22)*3,'#e6f0ff');
    }
    ctx.restore();
  }
  function flakes(t,n,bottom){
    for(let i=0;i<n;i++){
      const layer=random(i+31),x=mod(random(i+81)*580-t*(layer*25+6)+Math.sin(t+i)*1.8,580)-10;
      const y=mod(random(i*3)*bottom+t*(layer*12+4),bottom);
      ctx.globalAlpha=.22+.53*layer;dot(x,y,.22+layer*layer*.81,'#edf8ff');
    }ctx.globalAlpha=1;
  }
  function bloom(t){
    ctx.save();
    for(let i=0;i<56;i++){
      const [cx,cy]=places[i%places.length],scale=(.35+random(i)*.55)*Math.min(1,Math.max(0,(t-random(i+1)*1.6)*1.3));
      ctx.save();ctx.translate(cx+random(i*2)*22-11,cy+random(i+1)*19-10);
      ctx.scale(scale,scale);ctx.rotate(i*1.5+.06*Math.sin(t+i));
      for(let j=0;j<5;j++){
        ctx.rotate(Math.PI*2/5);ctx.beginPath();ctx.ellipse(0,-3.3,2.6,4,0,0,Math.PI*2);
        ctx.fillStyle=['#e8b199','#ffe8bf','#ffe6d3','#e2a7a2'][i%4];ctx.fill();ctx.strokeStyle='#a9694c';ctx.lineWidth=.4;ctx.stroke();
      }
      dot(0,0,1.68,'#c87d26');dot(.4,-.4,.75,'#fff09d');ctx.restore()
    }
    glow(175,181,103,'#ffffbf',.14);glow(421,137,88,'#fffacc',.18);
    ctx.restore();
  }
  function exterior(t){
    ctx.save();
    for(let j=0;j<19;j++){
      const progress=mod(t*.19+j/19,1);
      const x=408-progress*144,y=114-48*Math.sqrt(progress)+Math.sin(progress*12)*6;
      glow(x,y,7+progress*24,'#c4d6ee',.13*(1-progress));
    }
    glow(427,156,28,'#ffb447',.46+Math.sin(t*5)*.04);glow(427,156,8,'#ffffdd',.9);
    for(let i=0;i<28;i++){
      const age=mod(t*.78+random(i),1);
      ctx.globalAlpha=.8*(1-age);dot(404-age*(random(i+77)*80+35),225+age*(random(i)*28-18),.54,'#ffca76')
    }
    ctx.restore();
    // Low branches pass at different speeds below the viaduct.
    for(let layer=0;layer<2;layer++){
      for(let j=0;j<12;j++){
        const x=mod(j*187-t*(layer?43:18),760)-80;
        const height=(layer?51:33)*(.42+.84*random(j+layer*8));
        ctx.save();ctx.translate(x,321-height);ctx.scale(height/60,height/60);
        ctx.globalAlpha=layer?.84:.64;
        ctx.fillStyle=layer?'#031320':'#12283d';
        for(let k=0;k<9;k++){
          const y=k*6,reach=k*1.74+3;
          ctx.beginPath();ctx.moveTo(0,y-6);
          for(let q=0;q<2;q++){
            const d=q?-1:1;
            ctx.quadraticCurveTo(d*reach*.3,y+2,d*reach,y+9);
            ctx.lineTo(d*reach*.36,y+7);ctx.lineTo(0,y+12);
          }
          ctx.closePath();ctx.fill();
          ctx.strokeStyle=layer?'#3e5971':'#526983';ctx.lineWidth=1;
          ctx.beginPath();ctx.moveTo(0,y-4);ctx.quadraticCurveTo(reach*.4,y+4,reach*.9,y+8);ctx.stroke();
        }
        ctx.restore();
      }
    }
    flakes(t,200,h);
  }
  function dawn(t){
    glow(113,125,39,'#ffdb8a',.13+.025*Math.sin(t*.94));
    glow(425,209,31,'#ffdb8a',.095+.023*Math.sin(t*1.1));
    for(let i=0;i<6;i++){
      const x=mod(100*i+t*3,630)-45;
      ctx.save();ctx.translate(x,168+Math.sin(i)*11);ctx.scale(3.5,.4);glow(0,0,45,'#fff5dc',.2);ctx.restore()
    }
    for(let i=0;i<7;i++){
      const x=mod(58+t*7+i*13,620)-34,y=67+Math.abs(i-3)*6+Math.cos(i*2)*4+4*Math.sin(.6*t);
      const wing=Math.sin(t*4+i*.46)*2;
      ctx.beginPath();ctx.moveTo(x-5,y-wing);ctx.quadraticCurveTo(x-2,y-1,x,y+1);ctx.quadraticCurveTo(x+2,y-1,x+5,y-wing);ctx.lineWidth=.9;ctx.strokeStyle='#664032';ctx.stroke()
    }
    // A few petals drift away from the bouquet, clear of the wax seal.
    ctx.save();
    for(let i=0;i<5;i++){
      const age=mod(t*(.069+random(i)*.022)+i/5,1);
      const x=438-52*age+Math.sin(t*.74+i)*4,y=187+38*age+random(i+7)*8;
      ctx.globalAlpha=.7*Math.sin(age*Math.PI);
      ctx.fillStyle=i%2?'#ffdb9f':'#f9a18a';
      ctx.beginPath();ctx.ellipse(x,y,1.78,.84+.3*Math.sin(t+i),i+t*.71,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  let last,next=0,t=reduced?5:0;
  function draw(time){
    if(!canvas.isConnected)return;
    raf=requestAnimationFrame(draw);
    if(paused||document.hidden){last=undefined;next=0;return}
    // Carry fractional frame time forward to avoid dropping alternating
    // frames at 59.94 Hz or drawing twice as often on high-refresh panels.
    if(time+.8<next)return;
    if(last!==undefined)t+=Math.min(70,time-last)/1000;
    next=(last===undefined||time-next>=1000/60?time:next)+1000/60;last=time;
    paint();
  }
  function paint(){
    ctx.clearRect(0,0,w,h);
    if(title)exterior(t);
    else if(platform)dawn(t);
    else {
      trees(t);
      for(const [x,y] of lights[room])glow(x,y,44,'#ffba57',.2+.03*Math.sin(t*3+x)+.025*Math.sin(t*5+y));
      if(room===2&&restored){
        bloom(t);
        for(let k=0;k<14;k++) {
          const r=mod(t*12+k*2,25);
          ctx.beginPath();ctx.ellipse(135,223,r,r*.29,0,0,Math.PI*2);
          ctx.globalAlpha=.4*(1-r/25);ctx.strokeStyle='#ffe0a4';ctx.lineWidth=.5;ctx.stroke();
        }
        ctx.globalAlpha=1;
      }
      if(room===5&&restored){
        const strength=Math.min(1,t*.7);
        glow(236,119,96,'#ffd791',.58*strength);
        ctx.fillStyle='#fff2c1';ctx.globalAlpha=strength*.86;ctx.fillRect(235,63,2.5,126);ctx.globalAlpha=1;
      }
      if(room===4&&restored){
        ctx.save();ctx.translate(102,77);ctx.rotate(t*.105);ctx.fillStyle='#3a2518';ctx.fillRect(-.65,-27,1.3,33);dot(0,0,2.4,'#f2bb58');ctx.restore()
      }
      for(let i=0;i<56;i++){
        ctx.globalAlpha=.18+.16*Math.sin(t+i);dot(mod(i*67+Math.sin(t*.3+i)*7,540),mod(320*random(i+9)-t*(random(i)*3+.4),320),.38+random(i)*.56,'#ffe9b6');
      }ctx.globalAlpha=1;
    }
  }
  fit();paint();
  if(typeof ResizeObserver!=='undefined'){
    observer=new ResizeObserver(()=>{fit();if(reduced||paused)paint()});
    observer.observe(canvas);
  }
  if(!reduced)raf=requestAnimationFrame(draw);
}

return {pauseSky,atmosphere};})();
modules["src/souvenir.js"]=(()=>{
// Self-contained engraving, drawn at print resolution. No external images are
// drawn into the canvas, so the download also works from the local file build.
const downloadTicket = async (gift) => {
  const { ticket, souvenir } = gift
  const birthday = String(gift.birthdayDate ?? '').trim()
  const age = String(gift.birthdayAge ?? '').trim()
  // An unconfigured birthday must never look like the date the game was played.
  if (document.fonts) {
    await Promise.allSettled(['600 80px Cormorant', '500 60px Caveat'].map(f => document.fonts.load(f)))
  }

  const canvas = document.createElement('canvas')
  canvas.width = 2700
  canvas.height = 1215
  const c = canvas.getContext('2d')
  c.scale(1.5, 1.5)
  const night = '#062529', ink = '#123d3c', teal = '#205550'
  const brass = '#cca461', ivory = '#fae6b1', ochre = '#98682d', red = '#8a3d31'
  const TAU = 2 * Math.PI
  // A repeatable grain and skyline for every copy of the commemorative print.
  let seed = 311226
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  function wash(x1, y1, x2, y2, ...colors) {
    const g = c.createLinearGradient(x1,y1,x2,y2)
    colors.forEach((v,i) => g.addColorStop(i / (colors.length - 1),v))
    return g
  }
  const foil = wash(0,0,1100,620,'#be8c43',ivory,'#c99c55','#fbe8b6','#aa7538')
  function shape(path, fill, stroke, width = 1) {
    const p = typeof path === 'string' ? new Path2D(path) : path
    if (fill) { c.fillStyle = fill; c.fill(p) }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p) }
    return p
  }
  function rect(x,y,w,h,fill,stroke,width) {
    const p = new Path2D()
    p.rect(x,y,w,h)
    return shape(p,fill,stroke,width)
  }
  function dot(x,y,r,fill,stroke,width) {
    const p = new Path2D()
    p.arc(x,y,r,0,TAU)
    return shape(p,fill,stroke,width)
  }
  function line(x,y,u,v,color,width = 1) {
    const p = new Path2D()
    p.moveTo(x,y); p.lineTo(u,v)
    shape(p,null,color,width)
  }
  function local(x,y,sx,sy,draw) {
    c.save()
    c.translate(x,y)
    c.scale(sx,sy)
    draw()
    c.restore()
  }
  function star(x,y,size,color) {
    local(x,y,size,size,() => shape('M0 -1 Q.08 -.08 .75 0 Q.08 .08 0 1 Q-.08 .08 -.75 0 Q-.08 -.08 0 -1',color))
  }
  function divider(x,y,w,color) {
    for (const side of [-1,1]) local(x,y,side,1,() => {
      line(20,0,w,0,color,1.4)
      line(29,4,w-27,4,color,.7)
      dot(15,0,2.4,color)
      star(w,0,5,color)
    })
    star(x,y,12,color)
  }
  const serif = 'Cormorant, Georgia, serif'
  const hand = 'Caveat, "Segoe Print", cursive'
  const sans = '"Trebuchet MS", Arial, sans-serif'
  function label(value,x,y,size,w,color,font=serif,spacing=0,weight=600) {
    const text = String(value ?? '').replace(/\s+/gu,' ').trim()
    c.save()
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = color
    if ('letterSpacing' in c) c.letterSpacing = spacing + 'px'
    const set = px => { c.font = weight + ' ' + px + 'px ' + font }
    set(size)
    const ratio = w / Math.max(1,c.measureText(text).width)
    if (ratio < 1) set(Math.max(18,size * ratio))
    // Draw the whole string at once to retain joined scripts and emoji clusters.
    c.fillText(text,x,y,w)
    c.restore()
  }
  function small(value,x,y,w,color,size=17,spacing=4) {
    label(String(value).toUpperCase(),x,y,size,w,color,sans,spacing)
  }
  function corners(left,right,top,bottom,color) {
    for (const x of [left,right]) for (const y of [top,bottom]) {
      local(x,y,x===left?1:-1,y===top?1:-1,() => {
        shape('M0 86 V46 C0 25 22 42 22 22 C42 22 25 0 46 0 H86 M4 66 Q44 42 41 19 Q40 5 53 8 Q67 11 56 21 Q49 24 49 16 M66 4 Q42 44 19 41 Q5 40 8 53 Q11 67 21 56 Q24 49 16 49',null,color,1.6)
        shape('M9 9 Q29 7 17 17 Q7 29 9 9 M20 34 Q24 21 35 19 Q33 31 20 34',color)
        star(9,9,6,color)
        dot(5,77,2,color); dot(77,5,2,color)
      })
    }
  }

  // Ticket stock and half-round cuts at the center perforation and outer ends.
  const outline = new Path2D('M26 0 H1167 A28 28 0 0 0 1223 0 H1774 Q1800 0 1800 26 V374 A31 31 0 0 0 1800 436 V784 Q1800 810 1774 810 H1223 A28 28 0 0 0 1167 810 H26 Q0 810 0 784 V436 A31 31 0 0 0 0 374 V26 Q0 0 26 0Z')
  c.clip(outline)
  rect(0,0,1800,810,wash(0,0,880,790,night,'#114140','#0b3132',night))
  rect(1195,0,605,810,wash(1195,0,1800,810,'#dfbf89','#fff1cd','#f5deb1','#e1bf86'))
  for (let i=0;i<48000;i++) {
    rect(random()*1800,random()*810,.5+random()*2,.55+random(),random()>.5?'#532b1012':'#fff4ca0e')
  }
  shape(outline,null,brass,10)
  for (const [l,r,col] of [[30,1165,foil],[1225,1770,ochre]]) {
    for (const d of [0,6]) rect(l+d,30+d,r-l-2*d,750-2*d,null,col,d?1:2)
    corners(l+6,r-6,36,774,col)
  }
  c.setLineDash([4,8])
  line(1195,35,1195,775,'#845c33',2.8)
  c.setLineDash([])
  for (const x of [0,1800]) {
    dot(x,405,47,x===0?night:'#efd6a4',x===0?brass:ochre,2)
    dot(x,405,40,null,x===0?brass:ochre)
    // The outline clip leaves the inner notch transparent.
    dot(x,405,31,null,brass,5)
  }

  const mid = 598
  for (const side of [-1,1]) local(mid,85,side,1,() => {
    line(253,0,421,0,brass,1.6)
    line(269,6,381,6,brass)
    star(241,0,8,ivory)
    star(429,0,5,brass)
  })
  small(ticket.line,mid,86,460,ivory,19,5)
  label(souvenir.heading || gift.title,mid,162,88,1010,foil,serif,1)

  // The long landscape panel is a miniature three-colour railway engraving.
  const panel = new Path2D('M126 228 H1069 Q1072 280 1124 283 V569 Q1072 572 1069 624 H126 Q123 572 71 569 V283 Q123 280 126 228 Z')
  c.save()
  c.clip(panel)
  rect(70,228,1060,400,wash(0,228,0,600,'#092a31','#205056','#a38557','#fadea0'))
  for (let i=0;i<122;i++) {
    const x=70+random()*1060, y=229+random()*177
    if (i%11===0) star(x,y,3+random()*5,ivory)
    else dot(x,y,.35+random()*1.1,ivory)
  }
  for (let r=80;r<149;r+=7) dot(823,367,r,null,'#ffdf9238',.9)
  dot(823,367,74,'#ffe4a6',ivory,2)
  for (let y=362;y<441;y+=5) {
    const dx = Math.sqrt(74**2 - (y-367)**2)
    line(823-dx,y,823+dx,y,'#b678395c',.8)
  }
  for (let i=0;i<54;i++) {
    const x = random()*1050, y = 300+random()*180
    line(x,y,x+15+random()*88,y,'#faeab032',.8)
  }
  // Faceted snow fields and engraved shadow lines parallel to each ridge.
  function peak(x,y,w,b,light,dark,snow) {
    const p = new Path2D()
    const ridge = [[-1,b],[-.55,.54],[-.46,.55],[-.21,.17],[-.16,.21],[0,0],[.09,.12],[.18,.15],[.53,.63],[.63,.6],[1,b]]
    ridge.forEach(([a,h],i) => p[i?'lineTo':'moveTo'](x+a*w,h===b?b:y+(b-y)*h))
    p.closePath()
    shape(p,light)
    c.save()
    c.clip(p)
    shape('M'+x+' '+y+'l'+(-w*.08)+' '+(b-y)*.31+' l'+w*.15+' '+(b-y)*.19+' L'+(x-w*.26)+' '+b+' H'+(x+w)+' V'+y+' Z',dark)
    for (let i=0;i<43;i++) {
      const a = x + random()*w*.76, d = y + random()*(b-y)*.78
      line(a,d,a+w*.25,d+(b-y)*.3,'#fae7ac38',1)
    }
    local(x,y,w,b-y,()=>shape('M-.64 .52 L0 -.06 L.55 .41 L.32 .35 L.23 .39 L.1 .19 L.08 .29 L.02 .12 L-.08 .4 L-.13 .28 L-.3 .49 L-.26 .32 L-.51 .62Z',snow))
    c.restore()
  }
  peak(610,332,223,492,'#aa966b','#526e62','#dfc48a')
  peak(305,312,244,503,'#668071','#264e4d','#f3d49a')
  peak(1022,301,248,527,'#668071','#315854','#eac787')
  peak(484,360,210,524,'#486d64','#174043','#d1b17a')
  peak(179,363,213,500,'#3a625d','#1a4545','#ba9e6e')
  shape('M50 401 Q249 454 401 442 T689 451 Q858 463 1134 394 V628 H50Z','#244d49')
  shape('M51 429 Q388 463 562 467 T1137 429 V628 H51Z','#123d3f')
  rect(51,478,1090,146,wash(0,478,0,624,'#aa976d','#315a55','#163d3b'))
  for (let i=0;i<220;i++) {
    const x=80+random()*1090,y=477+random()*150
    line(x,y,x+9+random()*49,y,'#f7e5ad47',1)
  }
  // Stone viaduct with fine brass courses and a narrow running rail.
  for(let x=37;x<1150;x+=124) local(x,532,1,1,() => {
    shape('M0 0 H124 V105 H114 V67 A52 52 0 0 0 10 67 V105 H0Z',night)
    shape('M11 99 V66 A51 51 0 0 1 113 66 V99 M15 99 V66 A47 47 0 0 1 109 66 V99',null,'#c8a366',1.3)
    for(let y=21;y<91;y+=8) line(-8,y,8,y,'#d7b27455',.8)
  })
  rect(60,518,1070,15,night)
  for (const y of [518,524,530,533]) line(58,y,1134,y,brass,y===518?2:1)
  for (let x=60;x<1134;x+=12) line(x,524,x+2,531,brass,.8)

  function wheel(x,r) {
    const y = 517-r
    dot(x,y,r,night,brass,1.5)
    dot(x,y,r-3,null,ochre,.9)
    for (let i=0;i<8;i++) line(x,y,x+Math.cos(i*TAU/8)*(r-2),y+Math.sin(i*TAU/8)*(r-2),brass,.9)
    dot(x,y,2.6,ivory)
  }
  for(let x=95;x<=512;x+=139) local(x,0,1,1,() => {
    rect(0,489,143,7,night)
    rect(3,461,133,39,night,brass,1.5)
    shape('M-1 461 Q0 453 13 453 H128 Q136 453 140 461Z',night,brass,1.5)
    line(4,487,136,487,brass)
    for (let i=0;i<8;i++) {
      rect(9+i*15.5,467,11.5,13,random()>.23?'#f9ce7c':'#735b36')
      line(14.75+i*15.5,467,14.75+i*15.5,480,night,.9)
    }
    for(const n of [17,36,104,123]) wheel(n,8.3)
  })
  // Steam in thin layered ribbons above the boiler.
  const steam = wash(173,0,844,0,'#f6e4b200','#f6e4b243','#f6e4b26b','#f6e4b2a7')
  for (let i=0;i<13;i++) {
    const d = i*1.72, p = new Path2D()
    p.moveTo(842+i*.4,424)
    p.bezierCurveTo(838,390+d,775,399+d,729,369+d)
    p.bezierCurveTo(678,335+d,666,338+d,602,337+d)
    p.bezierCurveTo(505,336+d,476,290+d,395,300+d)
    p.bezierCurveTo(313,311+d,281,262+d,173,278+d)
    shape(p,null,steam,.95)
  }
  rect(649,475,244,25,night,brass,1.3)
  shape('M653 467 L664 457 H713 L724 467Z M650 468 H725 V499 H650Z',night,brass,1.5)
  wheel(664,8); wheel(711,8)
  shape('M729 488 V445 H773 V459 H854 Q870 464 869 488 H879 L899 511 H881 L870 501 H730Z',night,brass,1.5)
  shape('M723 446 L725 440 H778 L781 446Z M789 459 V448 Q797 439 805 448 V459 Z M837 459 V435 L831 423 H855 L849 435 V459 Z',night,brass,1.5)
  rect(736,452,13,15,ivory)
  rect(752,452,13,15,'#edb866')
  line(775,462,775,488,brass,2)
  for (const n of [787,814,835,853]) line(n,460,n,484,brass,1.5)
  line(728,488,880,488,brass,2)
  line(747,471,857,471,brass)
  dot(874,468,5.5,ivory,brass,2)
  shape('M878 466 L1036 442 V486 L878 471Z',wash(878,0,1036,0,'#ffeda978','#ffe58b00'))
  for (const n of [748,784,820]) wheel(n,17)
  for (const n of [851,870]) wheel(n,9)
  line(745,504,820,504,ivory,2.5)
  for (const n of [748,784,820]) dot(n,504,2.8,brass)
  function pine(x,y,h) {
    local(x,y,h,h,() => {
      rect(-.013,-.92,.026,.92,night)
      for (let i=0;i<7;i++) {
        const a=-1+i*.113,w=.058+.021*i
        shape('M0 '+a+' L'+w+' '+(a+.21)+' L0 '+(a+.173)+' L'+(-w)+' '+(a+.21)+'Z',night)
        line(0,a,-w,a+.21,'#548073',.007)
      }
    })
  }
  for (let i=0;i<33;i++) {
    const x=44+random()*1111
    pine(x,642,18+random()*35+Math.pow(Math.abs(x-mid)/535,5)*245)
  }
  c.restore()
  shape(panel,null,foil,3)
  local(mid,426,.986,.965,() => local(-mid,-426,1,1,()=>shape(panel,null,'#eac37c',1)))
  label(souvenir.message,mid,674,43,980,ivory,hand,0,500)
  small(souvenir.edition,mid-235,733,423,brass,17,3.2)
  small('Issued by',mid+104,733,124,brass,16,2.8)
  label(souvenir.issuedBy || gift.sender,mid+315,733,28,260,ivory)
  star(mid,731,12,ivory)

  // The birthday is a display string, so there is no timezone shift or implied year.
  const x = 1497
  small(age ? 'Passenger  ·  Age '+age : 'Passenger',x,89,396,teal,18,5)
  const name = String(gift.recipient).trim().replace(/\s+/gu,' ')
  c.font = '500 60px ' + hand
  const words = name.split(' ')
  if (c.measureText(name).width > 585 && words.length > 1) {
    let best = 1, narrowest = Infinity
    for (let i=1;i<words.length;i++) {
      const width = Math.max(c.measureText(words.slice(0,i).join(' ')).width,
        c.measureText(words.slice(i).join(' ')).width)
      if (width < narrowest) { narrowest = width; best = i }
    }
    label(words.slice(0,best).join(' '),x,134,45,453,ink,hand,0,500)
    label(words.slice(best).join(' '),x,176,45,453,ink,hand,0,500)
  } else label(name,x,155,61,458,ink,hand,0,500)
  divider(x,219,198,ochre)
  const cy = 399
  for(const r of [143,139,126,122]) dot(x,cy,r,null,r===126?red:ochre,r===139?2:1.2)
  for (let i=0;i<120;i++) {
    const a=TAU*i/120, dx=Math.cos(a), dy=Math.sin(a), r=i%5===0?127:131
    line(x+r*dx,cy+r*dy,x+136*dx,cy+136*dy,red,i%5===0?1.8:.85)
  }
  for (const side of [-1,1]) local(x,cy,side,1,() => {
    for (let i=0;i<5;i++) {
      const y=-24+i*12
      shape('M150 '+y+' h'+(76-i*11)+' q-8 8 -21 8 H150Z',i%2?ochre:teal)
    }
  })
  star(x,cy-93,11,red)
  small('Destination',x,cy-59,183,red,14,2.6)
  const destination = souvenir.destination.trim().replace(/\s+/gu,' ')
  const breaks = Array.from(destination.matchAll(/ /g),match=>match.index)
  if (breaks.length && destination.length>8) {
    const midPoint = destination.length / 2
    const cut = breaks.reduce((a,b)=>Math.abs(a-midPoint)<=Math.abs(b-midPoint)?a:b)
    label(destination.slice(0,cut),x,cy-17,43,200,ink)
    label(destination.slice(cut+1),x,cy+22,47,204,ink)
  } else label(destination,x,cy+1,64,213,ink)
  divider(x,cy+57,75,ochre)
  small(souvenir.status,x,cy+87,151,teal,14,2)
  small(birthday ? 'Birthday' : 'Valid for',x,601,448,teal,18,3.4)
  label(birthday || ticket.validity,x,652,45,430,ink)
  divider(x,698,191,ochre)
  small(ticket.number+'  ·  '+ticket.departure,x,735,356,red,17,3)

  const png = await new Promise(resolve => canvas.toBlob(resolve,'image/png'))
  if (!png) throw new Error('The browser could not create a PNG.')
  const link = document.createElement('a')
  const url = URL.createObjectURL(png)
  link.href = url
  link.download = 'The-Midnight-Express-Birthday-Keepsake.png'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

return {downloadTicket};})();
modules["src/main.js"]=(()=>{
const { asset }=modules["src/assets.js"];
const { gift }=modules["personalise.js"];
const { audio }=modules["src/audio.js"];
const { SAVE,PREFS,fresh,restore,preferences,persist,travel,move,puzzles }=modules["src/state.js"];
const { stops }=modules["src/story.js"];
const { titleScreen,boarding,carriage,platform }=modules["src/scenes.js"];
const { panelFor }=modules["src/panels.js"];
const { atmosphere,pauseSky }=modules["src/atmosphere.js"];
const { downloadTicket }=modules["src/souvenir.js"];

const game=document.querySelector('#game'),modal=document.querySelector('#modal'),message=document.querySelector('#announcement');
document.title=gift.title;
game.setAttribute('aria-label',gift.title);
document.querySelector('meta[name="description"]').content=gift.subtitle;
let storage=null;
try{storage=window.localStorage}catch{}
const loaded=restore(storage),prefs=preferences(storage,matchMedia('(prefers-reduced-motion: reduce)').matches);
let s=loaded.save,title=true,reverse=false,note=false,practice=null,feedback='',stack=[],timer=0;
const top=()=>stack[stack.length-1];
function toast(text){
  clearTimeout(timer);message.textContent=text;message.classList.add('visible');
  timer=setTimeout(()=>message.classList.remove('visible'),3800);
}
let enlarged=false,pan=0;
function setZoom(){
  const viewport=modal.querySelector('.machineViewport');
  if(!viewport)return;
  viewport.classList.toggle('expanded',enlarged);
  const b=modal.querySelector('.enlarge');
  b.setAttribute('aria-pressed',String(enlarged));
  b.querySelector('span').textContent=enlarged?'Fit to screen':'Enlarge detail';
  viewport.scrollLeft=pan;
}
let warned=false;
function save(){
  if(!s||title)return;
  s.panel=stack.includes('puzzle')?'puzzle':null;
  if(!persist(storage,SAVE,s)&&!warned){warned=true;toast('Storage is unavailable. Progress lasts until this tab closes.')}
}
function settings(){
  audio.settings(prefs);
  document.documentElement.classList.toggle('reduced',prefs.reduced);
  persist(storage,PREFS,prefs);
}
function sky(){
  const canvas=game.querySelector('canvas');
  if(canvas)atmosphere(canvas,title?-2:s.room,prefs.reduced,!title&&s.room<s.progress);
}
function scene(){
  const i=title?-2:s.room;
  game.innerHTML=title?titleScreen(s,prefs,loaded.invalid):i===-1?boarding(reverse,note):i===6?platform(s):carriage(s,prefs);
  audio.scene(i);sky();
  const scroll=game.querySelector('.scrollview');
  if(scroll)scroll.scrollLeft=(scroll.scrollWidth-scroll.clientWidth)*(i===6?.9:.5);
  if(i>=0&&i<6){const img=new Image();img.src=asset('assets/scene-'+(i+2)+'.webp')}
}
function syncPause(){
  const paused=stack.includes('settings');
  audio.pause(paused);pauseSky(paused);
  document.documentElement.classList.toggle('paused',paused);
}
function updateLetterCue(){
  const body=modal.querySelector('.letterBody'),button=modal.querySelector('[data-act="readOn"]');
  if(!body||!button)return;
  const end=body.scrollHeight-body.clientHeight;
  button.hidden=end<=2;
  button.textContent=body.scrollTop>=end-2?'Back to top':'Read on';
}
window.addEventListener('resize',updateLetterCue);
document.fonts.ready.then(updateLetterCue);
function refresh(preserve=false){
  syncPause();
  if(!stack.length){if(modal.open)modal.close();return}
  const y=modal.scrollTop,active=document.activeElement;
  const oldViewport=modal.querySelector('.machineViewport');
  if(oldViewport)pan=oldViewport.scrollLeft;
  const retained=preserve&&(active?.dataset.move||active?.dataset.act);
  modal.innerHTML=panelFor(top(),s,prefs,title,practice,feedback);
  if(!modal.open)modal.showModal();
  modal.classList.toggle('discovery',top()==='claim');
  setZoom();
  const focus=retained&&Array.from(modal.querySelectorAll('button:not(:disabled)')).find(b=>(b.dataset.move||b.dataset.act)===retained);
  if(focus)focus.focus({preventScroll:true});
  else {
    const target=modal.querySelector('#dialogTitle');
    target.tabIndex=-1;target.focus({preventScroll:true});
  }
  modal.scrollTop=preserve?y:0;
  if(top()==='letter'){
    const body=modal.querySelector('.letterBody');
    body.addEventListener('scroll',updateLetterCue,{passive:true});
    updateLetterCue();
  }
}
function open(id,replace=false){
  if(id==='hint'&&s.hints[s.room]===0)s.hints[s.room]=1;
  if(replace)stack.pop();
  stack.push(id);refresh();save();
}
function close(all=false){
  const wasPuzzle=stack.includes('puzzle');
  if(all)stack=[];else stack.pop();
  if(!stack.includes('puzzle')){practice=null;feedback=''}
  if(!title&&s?.room===6&&!stack.includes('letter')&&!stack.includes('credits'))audio.scene(6);
  if(!stack.length&&wasPuzzle&&s.room<s.progress&&game.querySelector('.marker.door'))scene();
  refresh();save();
}
function go(index){
  clearTimeout(timer);message.classList.remove('visible');
  const firstArrival=index===6&&!s.completed;
  if(!travel(s,index)){open('locked');return}
  stack=[];practice=null;feedback='';refresh();save();
  audio.play(index===6?'train':'door');scene();
  if(firstArrival&&!prefs.reduced){
    const arrival=game.querySelector('.arrival');
    arrival.classList.add('firstArrival');
    const skip=document.createElement('button');skip.className='skip skipArrival';skip.dataset.act='skipArrival';skip.textContent='Skip arrival';
    arrival.append(skip);
    setTimeout(()=>arrival.classList.remove('firstArrival'),4100);
  }
  if(index===0&&!s.found[0]&&!s.progress)toast(matchMedia('(max-aspect-ratio:6/5)').matches?'Swipe to explore, or tap the eye to look around.':'Inspect a glint, or use the eye to look around.');
}
function begin(){
  loaded.invalid=false;title=false;reverse=false;note=false;s=fresh();
  stack=[];practice=null;refresh();scene();save();audio.play('train');
}
function inspect(j){
  if(j===4){exit();return}
  if(j===2){
    if(stack.includes('puzzle')){stack=stack.slice(0,stack.indexOf('puzzle')+1);refresh();save();return}
    enlarged=false;pan=0;stack=[];practice=null;feedback='';audio.play('brass');open('puzzle');return
  }
  s.found[s.room]|=1<<j;
  game.querySelector('[data-act="inspect:'+j+'"]')?.classList.add('seen');
  audio.play('page');open('inspect:'+j);
}
function exit(){
  if(s.progress>s.room){if(s.room===0)audio.play('key');go(s.room+1)}
  else open('locked')
}
function attempt(action){
  const i=s.room,p=puzzles[i];
  let result;
  if(practice||s.progress>i){
    const state=practice||s.puzzles[i];
    result=p.act(state,action);
    if(practice)practice=result.state;
  }else result=move(s,action);
  if(result.sound)audio.play(result.sound);
  if(result.notes?.length)audio.notes(result.notes);
  if(result.won&&!result.notes?.length)audio.play('solve');
  feedback=result.feedback||'';
  refresh(true);save();
  if(result.won){
    const claim=modal.querySelector('[data-act="claim"]');
    claim?.focus({preventScroll:true});
    if(i===2||i===4)sky();
  }
}
async function dispatch(a){
  const [key,v]=a.split(':'),n=Number(v),i=s?.room;
  switch(key){
    case 'sound':prefs.muted=!prefs.muted;settings();scene();if(!prefs.muted)audio.play('chime');break;
    case 'start':if(s)open('restart');else begin();break;
    case 'new':begin();break;
    case 'continue':title=false;stack=s.panel==='puzzle'?['puzzle']:[];scene();refresh();break;
    case 'menu':save();title=true;stack=[];practice=null;feedback='';refresh();scene();break;
    case 'flip':reverse=!reverse;audio.play('page');scene();break;
    case 'embark':note=true;audio.play('door');scene();break;
    case 'board':go(0);break;
    case 'close':close();break;
    case 'room':close(true);break;
    case 'go':go(n);break;
    case 'prev':if(i>0)go(i-1);break;
    case 'exit':exit();break;
    case 'revisit':go(5);break;
    case 'object':stack=[];inspect(n);break;
    case 'inspect':inspect(n);break;
    case 'puzzle':inspect(2);break;
    case 'zoom':enlarged=!enlarged;pan=0;setZoom();break;
    case 'reset':
      if(i<s.progress)practice=puzzles[i].initial();else s.puzzles[i]=puzzles[i].initial();
      feedback='Returned to the starting position.';audio.play('brass');refresh(true);save();break;
    case 'claim':
      stack=[];practice=null;feedback='';scene();open('claim');
      if(i===2)audio.play('water');
      if(i===4)audio.play('chime');
      if(i===5)audio.play('door');
      break;
    case 'less':case 'more':
      s.hints[i]=Math.max(1,Math.min(3,s.hints[i]+(a==='more'?1:-1)));refresh();save();break;
    case 'item':open('items:'+n,true);break;
    case 'skipArrival':game.querySelector('.arrival')?.classList.remove('firstArrival');break;
    case 'turnTicket':open(top()==='ticket:1'?'ticket':'ticket:1',true);audio.play('page');break;
    case 'listen':audio.notes([1,3,4,2,5,4,1,3,2,0]);break;
    case 'record':audio.notes([4,2,5]);break;
    case 'full':
      try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
      catch{modal.querySelector('[data-act="full"]').textContent='Fullscreen unavailable'}
      break;
    case 'nextPhoto':open('photo:'+((Number(top().split(':')[1])+1)%gift.photos.length),true);break;
    case 'letter':if(!s.letter){s.letter=true;scene()}audio.play('page');audio.scene(7);open('letter',top()==='bouquet');break;
    case 'credits':audio.scene(7);open('credits',top()==='letter');break;
    case 'readOn':{
      const body=modal.querySelector('.letterBody');
      const end=body.scrollHeight-body.clientHeight;
      body.scrollTo({top:body.scrollTop>=end-2?0:body.scrollTop+body.clientHeight*.85,behavior:prefs.reduced?'instant':'smooth'});
      break;
    }
    case 'souvenir':
      try{await downloadTicket(gift);audio.play('chime')}
      catch{const b=document.querySelector('dialog[open] [data-act="souvenir"]')||game.querySelector('[data-act="souvenir"]');b.textContent='Download unavailable • retry'}
      break;
    default:audio.play(['items','journal','clues','hint'].includes(key)?'page':'click');open(a);
  }
}
document.addEventListener('pointerdown',()=>audio.unlock(),{capture:true});
document.addEventListener('click',event=>{
  const b=event.target.closest('button');
  if(!b||b.disabled)return;
  if(b.dataset.move!==undefined)attempt(b.dataset.move);
  else if(b.dataset.act)dispatch(b.dataset.act);
});
modal.addEventListener('cancel',e=>{e.preventDefault();close()});
modal.addEventListener('click',e=>{
  if(e.target===modal){const a=modal.getBoundingClientRect();if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)close()}
});
modal.addEventListener('input',e=>{
  const b=e.target,k=b.dataset.pref;if(!k)return;
  prefs[k]=b.type==='range'?Number(b.value)/100:b.checked;
  if(b.type==='range')b.nextElementSibling.value=b.value;
  settings();
  if(title)scene();
  else if(k==='reduced')sky();
  else if(k==='markers')game.querySelector('.play')?.classList.toggle('hiddenMarks',!prefs.markers);
});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  audio.unlock();
  if(modal.open)return;
  if(e.key==='Escape'){e.preventDefault();if(game.querySelector('.firstArrival')){dispatch('skipArrival');return}if(!title&&s.room===-1)go(0);else open('settings');return}
  if(title||s.room<0||s.room===6)return;
  const a={j:'journal',i:'items',h:'hint',l:'objects',arrowleft:'prev',arrowright:'exit'}[e.key.toLowerCase()];
  if(a){e.preventDefault();dispatch(a)}
});
window.addEventListener('pagehide',save);
settings();scene();
// Preload paintings and both local fonts while the ticket is being read.
window.addEventListener('load',()=>{
  const load=async()=>{for(let i=1;i<8;i++){const pic=new Image();pic.src=asset('assets/scene-'+i+'.webp');try{await pic.decode()}catch{}}};
  load();document.fonts.load('20px Caveat');
});

return {};})();