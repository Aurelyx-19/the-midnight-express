import test from 'node:test'
import assert from 'node:assert/strict'
import {mechanisms as machines} from '../src/mechanisms.js'
const {2:garden,3:music,4:clock}=machines
const pipeTurns=[1,0,3,1,0, 0,1,2,1,2, 0,1,2,3,3, 1,1,0,2,1]
const pipeMoves=pipeTurns.flatMap((n,i)=>Array(n).fill('p'+i))
const pitches=[1,3,4,2,5,4,1,3,2,0]
const musicMoves=pitches.map(n=>'n'+n)
const gearMoves=['g16','sA','g24','sC','g16','sD','g12','sE','g28','sF','g20','sH']
const play=(p,moves,state=p.initial())=>moves.reduce((s,a)=>p.act(s,a).state,state)
for (const [p,moves] of [[garden,pipeMoves],[music,musicMoves],[clock,gearMoves]]) {
  test(`${p.title} — all interactions have accessible controls, survive saves and solve only on the last move`,()=>{
    let s=p.initial()
    const untouched=p.initial()
    assert.equal(p.valid(null),false)
    assert.equal(p.valid({}),false)
    for (const a of moves) {
      const previous=structuredClone(s)
      assert.equal(p.valid(s),true)
      assert.equal(p.solved(s),false)
      const html=p.render(s)
      assert.ok(html.includes(`data-move="${a}" aria-label="`),`control for ${a}`)
      assert.doesNotMatch(html,/NaN|undefined|Infinity/)
      const result=p.act(s,a)
      assert.deepEqual(s,previous,'action mutated its input')
      assert.ok(result.feedback)
      s=JSON.parse(JSON.stringify(result.state))
    }
    assert.equal(p.valid(s),true)
    assert.equal(p.solved(s),true)
    assert.doesNotMatch(p.render(s),/NaN|undefined|Infinity/)
    assert.deepEqual(p.act(s,moves[0]).state,s)
    assert.deepEqual(p.initial(),untouched,'reset mutated')
    assert.deepEqual(p.act(untouched,'bad action').state,untouched)
  })
}
test('Irrigation — a misdirected inlet stops flow and four quarter-turns undo it',()=>{
  const original=garden.initial()
  const dry=garden.act(original,'p5')
  assert.match(dry.feedback,/closed/)
  assert.equal(garden.solved(dry.state),false)
  assert.deepEqual(play(garden,['p5','p5','p5'],dry.state),original)
  const almost=play(garden,pipeMoves.slice(0,-1))
  assert.match(garden.render(almost),/2 \/ 3/)
  assert.ok(garden.solved(garden.act(almost,'p19').state))
  assert.equal(garden.valid({tiles:Array(20).fill(15)}),false)
})
test('Irrigation — enumerate all fitting orientations independently of the flow simulation',()=>{
  const board=[], original=garden.initial().tiles
  const working=[],ports=[4,14,19]
  function place(i) {
    if (i===20) {
      if (garden.solved({tiles:board})) working.push(board.slice())
      return
    }
    const options=new Set()
    for (let v=original[i]; !options.has(v); v=(v<<1&15)|(v>>3)) {
      options.add(v)
      if (Boolean(v&1)!==Boolean(i>=5 && (board[i-5]&4))) continue
      if (Boolean(v&8)!==Boolean(i%5===0 ? i===5 : board[i-1]&2)) continue
      if (i%5===4 && Boolean(v&2)!==ports.includes(i)) continue
      if (i>=15 && v&4) continue
      board[i]=v
      place(i+1)
    }
  }
  place(0)
  assert.deepEqual(working,[play(garden,pipeMoves).tiles])
})
test('Music — a wrong note can be heard, read, replaced or undone without replaying earlier bars',()=>{
  const off=musicMoves.slice()
  off[8]='n6'
  const wrong=play(music,off)
  assert.equal(music.solved(wrong),false)
  assert.match(music.render(wrong),/Pin 9, Star/)
  assert.deepEqual(music.act(wrong,'play').notes,wrong.keys)
  assert.deepEqual(music.act(wrong,'undo').state.keys,wrong.keys.slice(0,-1))
  assert.equal(music.act(wrong,'n4').state.keys.length,10)
  const edited=music.act(music.act(wrong,'m8').state,'n2')
  assert.deepEqual(edited.notes,pitches)
  assert.equal(music.solved(edited.state),true)
  assert.equal(music.valid({...wrong,keys:[7]}),false)
  assert.equal(music.valid({...wrong,edit:10}),false)
  assert.equal(music.valid({...wrong,keys:[...pitches,0]}),false)
})
test('Music — changing any one note prevents completion',()=>{
  for(let i=0;i<10;i++) for(let note=0;note<7;note++) {
    const keys=pitches.slice()
    keys[i]=note
    assert.equal(music.solved({...music.initial(),keys}),pitches[i]===note)
  }
})
test('Music — the outward passage gives the five marks on the final cylinder',()=>{
  const html=music.render(play(music,musicMoves.slice(0,5)))
  const names=Array.from(html.matchAll(/aria-label="Pin [1-5], ([A-Za-z]+)\./g),m=>m[1])
  assert.deepEqual(names,['Leaf','Moon','Swallow','Bell','Peak'])
})
test('Clock — collisions are reversible, no wheel can be duplicated, and both branches are necessary',()=>{
  const hand=clock.act(clock.initial(),'g28').state
  const overlap=clock.act(hand,'sA')
  assert.match(overlap.feedback,/overlap/)
  assert.deepEqual(overlap.state,hand)
  const one=play(clock,['g24','sC'])
  assert.equal(clock.valid({...one,hand:24}),false)
  assert.deepEqual(clock.act(one,'g24').state,one)
  assert.deepEqual(clock.act(one,'sC').state,clock.initial())
  assert.equal(clock.valid({...one,placed:[28,0,0,0,0,0,0,0]}),false)
  assert.equal(clock.valid({...one,placed:[16,0,24,16,12,28,20,20]}),false)
  const bell=play(clock,gearMoves.slice(0,6))
  assert.equal(clock.solved(bell),false)
  assert.match(clock.render(bell),/BELL RUNNING/)
  const dial=play(clock,gearMoves.filter((_,i)=>i!==4&&i!==5))
  assert.equal(clock.solved(dial),false)
  assert.match(clock.render(dial),/DIAL RUNNING/)
})
test('Clock — exhaustive rack search gives exactly one connected, collision-free train',()=>{
  const working=[]
  function fit(placed,left) {
    const s={placed:placed.concat(Array(8-placed.length).fill(0)),hand:null}
    if (!clock.valid(s)) return
    if (placed.length===8) {
      if (clock.solved(s)) working.push(placed)
      return
    }
    fit([...placed,0],left)
    for(const t of new Set(left)){
      const next=left.slice()
      next.splice(next.indexOf(t),1)
      fit([...placed,t],next)
    }
  }
  fit([],[12,16,16,20,24,28])
  assert.deepEqual(working,[[16,0,24,16,12,28,0,20]])
})
