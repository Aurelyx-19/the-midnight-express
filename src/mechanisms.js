export const mechanisms = (() => {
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
