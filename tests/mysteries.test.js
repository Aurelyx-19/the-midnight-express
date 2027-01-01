import test from 'node:test'
import assert from 'node:assert/strict'
import { mysteries, relics } from '../src/mysteries.js'
import { gift } from '../personalise.js'

const library = mysteries[0]
const sky = mysteries[1]
const chest = mysteries[5]
const rearrange = 'book0 book1 book1 book4 book2 book4 book3 book4'
const press = 'seal1 seal3 seal4 seal2 seal0'
const trace = 'star6 star13 star8 star2 star9 star16 star11'
const wind = 'relic1 slot0 relic4 slot1 relic2 slot2 relic0 slot3 relic3 slot4'
const repair = 'paper0 paper1 paper1 paper2'

function play(puzzle, commands, start = puzzle.initial()) {
  let state = start
  for (const action of commands.split(' ')) {
    const before = structuredClone(state)
    assert.ok(puzzle.render(state,gift).includes('data-move="' + action + '"'), 'missing control ' + action)
    const result = puzzle.act(state,action)
    assert.deepEqual(state,before,'actions must not mutate previous save data')
    state = JSON.parse(JSON.stringify(result.state))
    assert.ok(puzzle.valid(state),'failed to restore after ' + action)
  }
  return state
}

function* permutations(choices, sequence = []) {
  if (!choices.length) yield sequence
  for (const next of choices) {
    yield* permutations(choices.filter(c=>c!==next),sequence.concat(next))
  }
}

test('Each puzzle can be completed entirely through rendered controls, restoring after every move', () => {
  for (const [p,route] of [[library,rearrange+' '+press],[sky,trace],[chest,wind+' '+repair]]) {
    const first = p.initial()
    assert.equal(p.solved(first), false)
    const end = play(p,route)
    assert.ok(p.solved(end))
    assert.match(p.render(end,gift),/my-complete/)
    assert.deepEqual(p.act(end,route.split(' ')[0]).state,end)
    assert.deepEqual(p.initial(),first)
    assert.equal(p.hints.length,3)
    assert.equal(p.clues.length,2)
  }
})

test('Library accepts exactly one itinerary and one binder sequence', () => {
  const ready = play(library,rearrange)
  let itineraries = 0, releases = 0
  for (const order of permutations([0,1,2,3,4])) {
    const arranged = {...library.initial(),order}
    assert.ok(library.valid(arranged))
    if (library.render(arranged,gift).includes('data-move="seal')) itineraries++
    const result = order.reduce((s,n)=>library.act(s,'seal'+n).state,ready)
    if (library.solved(result)) releases++
  }
  assert.equal(itineraries,1)
  assert.equal(releases,1)
  assert.deepEqual(play(library,'book3 book3'),library.initial())
  assert.deepEqual(play(library,'seal1 seal4',ready),ready)
  assert.ok(library.solved(play(library,press,ready)))
})

test('Observatory uses a vertical reflection, supports retracing, and recovers from a full wrong path', () => {
  const reflection = play(sky,'star12 star7 star14 star20 star15 star10 star17')
  assert.equal(sky.solved(reflection),false)
  assert.ok(sky.solved(play(sky,trace,reflection)))
  assert.deepEqual(play(sky,'star6 star13 star1 star13'),{path:[6]})
  assert.deepEqual(play(sky,'star6 undo'),sky.initial())
  const path = play(sky,trace).path
  const invert = n => (3-Math.floor(n/6))*6+n%6
  assert.deepEqual(path.map(invert),reflection.path)
  for (let i=0;i<path.length;i++) {
    for (let n=0;n<24;n++) {
      if (path.includes(n)) continue
      const alternate = [...path]
      alternate[i]=n
      assert.equal(sky.solved({path:alternate}),false)
    }
  }
})

test('A single arrangement opens the chest and a single ordering mends the fragments', () => {
  assert.deepEqual(relics.map(r=>r.mark),['peak','wing','leaf','bell','moon'])
  let opened=0, restored=0
  for (const order of permutations([0,1,2,3,4])) {
    const state = order.reduce((s,n,i)=>chest.act(chest.act(s,'relic'+n).state,'slot'+i).state,chest.initial())
    assert.ok(chest.valid(state))
    if (chest.render(state,gift).includes('data-move="paper0"')) opened++
  }
  const open = play(chest,wind)
  assert.deepEqual(open.slots,[1,4,2,0,3])
  for (const paper of permutations([0,1,2])) {
    const state = {...open,paper}
    assert.ok(chest.valid(state))
    if (chest.solved(state)) restored++
  }
  assert.equal(opened,1)
  assert.equal(restored,1)
})

test('The dial permits replacement, direct swaps and correction without reset', () => {
  const wrong = play(chest,'relic4 slot0 relic1 slot1 relic2 slot2 relic0 slot3 relic3 slot4')
  assert.ok(!chest.solved(wrong))
  assert.deepEqual(play(chest,'slot0 slot1',wrong),play(chest,wind))
  assert.deepEqual(play(chest,'relic1 slot0',wrong),play(chest,wind))
  const moved = play(chest,'relic0 slot1 relic0 slot4 relic1 slot4')
  assert.deepEqual(moved.slots,[null,null,null,null,1])
  const custom = {fragments:['You & me', '<script>bad()</script>', 'Thanks!']}
  const rendered = chest.render(play(chest,wind+' '+repair),custom)
  assert.ok(rendered.includes('You &amp; me'))
  assert.ok(rendered.includes('&lt;script&gt;'))
  assert.ok(!rendered.includes('<script>'))
})

test('Corrupted puzzle saves cannot skip gates or create duplicate objects', () => {
  for (const p of [library,sky,chest]) {
    for (const invalid of [null, false, 1, 'text', [], {}]) assert.equal(p.valid(invalid),false)
  }
  assert.ok(!library.valid({...library.initial(),order:[0,1,2,3,3]}))
  assert.ok(!library.valid({...library.initial(),pressed:5}))
  assert.ok(!sky.valid({path:[6,6]}))
  assert.ok(!sky.valid({path:[24]}))
  assert.ok(!sky.valid({path:[0,1,2,3,4,5,6,7]}))
  assert.ok(!chest.valid({...chest.initial(),paper:[0,1,2]}))
  assert.ok(!chest.valid({...chest.initial(),slots:[1,2,1,null,null]}))
  assert.ok(!chest.valid({...chest.initial(),slots:[1,2,null,null,-2]}))
})
