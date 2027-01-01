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
export const relics = carriageEngravings.relics
export const mysteries = carriageEngravings.puzzles
