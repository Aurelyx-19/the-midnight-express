import test from 'node:test'
import assert from 'node:assert/strict'
import {
  defaults, fresh, move, persist, preferences, PREFS, puzzles, restore, SAVE, travel, validGame
} from '../src/state.js'

// Model Web Storage's string-only contract. Every reload below goes through the
// production deserializer, so a mutable object cannot stand in for a save.
function memory() {
  const values = new Map()
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key,value) => values.set(key,String(value))
  }
}

function reload(storage, game) {
  assert.equal(persist(storage,SAVE,game),true)
  const restored = restore(storage)
  assert.deepEqual(restored,{save:game})
  assert.notEqual(restored.save.puzzles,game.puzzles)
  return restored.save
}

const pipeTurns = [1,0,3,1,0, 0,1,2,1,2, 0,1,2,3,3, 1,1,0,2,1]
const routes = [
  'book0 book1 book1 book4 book2 book4 book3 book4 seal1 seal3 seal4 seal2 seal0'.split(' '),
  'star6 star13 star8 star2 star9 star16 star11'.split(' '),
  pipeTurns.flatMap((turns,index) => Array(turns).fill('p'+index)),
  'n1 n3 n4 n2 n5 n4 n1 n3 n2 n0'.split(' '),
  'g16 sA g24 sC g16 sD g12 sE g28 sF g20 sH'.split(' '),
  'relic1 slot0 relic4 slot1 relic2 slot2 relic0 slot3 relic3 slot4 paper0 paper1 paper1 paper2'.split(' ')
]

test('A new ticket has independent state and cannot skip a carriage', () => {
  const game = fresh(), original = fresh()
  assert.equal(validGame(game),true)
  assert.equal(game.room,-1)
  assert.equal(game.progress,0)
  assert.equal(game.version,1)
  assert.equal(game.letter,false)
  assert.equal(game.completed,null)
  assert.deepEqual(restore(memory()),{save:null})
  assert.deepEqual(move(game,'book0'),{})
  for (const to of [-2,-1,1,5,6,7,Infinity,NaN,.5,'0',null,undefined]) {
    assert.equal(travel(game,to),false)
    assert.deepEqual(game,original)
  }
  assert.ok(travel(game,0))
  game.panel = 'puzzle'
  game.hints[0] = 3
  game.found[0] = 15
  move(game,'book0')
  assert.ok(validGame(game))
  assert.deepEqual(fresh(),original)
  assert.notEqual(game.puzzles[2].tiles,original.puzzles[2].tiles)
  assert.notEqual(game.puzzles[5].slots,original.puzzles[5].slots)
})

test('All six puzzles resume after every action and award progression exactly once', () => {
  const storage = memory()
  let game = reload(storage,fresh())
  for (const [room,route] of routes.entries()) {
    assert.equal(game.progress,room)
    assert.ok(travel(game,room))
    assert.equal(game.panel,null)
    game.panel = 'puzzle'
    game.found[room] = 1 << (room % 4)
    game.hints[room] = room % 4
    for (const [i,action] of route.entries()) {
      const last = i === route.length-1
      const result = move(game,action)
      assert.ok(result.state, 'Rejected action '+action)
      assert.equal(Boolean(result.won),last,'Unexpected completion on '+action)
      assert.equal(game.progress,room + Number(last))
      assert.equal(game.room,room)
      assert.equal(game.panel,'puzzle')
      assert.equal(game.completed,null)
      assert.equal(Boolean(puzzles[room].solved(game.puzzles[room])),last)
      game = reload(storage,game)
      if (!last) {
        assert.equal(travel(game,room+1),false)
        assert.equal(game.panel,'puzzle')
      }
      if (room > 0 && i === 1) {
        const partial = structuredClone(game.puzzles[room])
        assert.ok(travel(game,room-1))
        assert.equal(game.panel,null)
        game = reload(storage,game)
        assert.deepEqual(move(game,routes[room-1][0]),{})
        assert.ok(travel(game,room))
        assert.deepEqual(game.puzzles[room],partial)
        game.panel='puzzle'
      }
    }
    const finished = structuredClone(game)
    assert.deepEqual(move(game,route.at(-1)),{})
    assert.deepEqual(game,finished)
  }

  // Assembling the letter releases the door. The completion stamp is only
  // issued on arrival, and survives a return visit with the letter already read.
  assert.equal(game.progress,6)
  assert.equal(game.completed,null)
  assert.equal(game.letter,false)
  assert.ok(travel(game,6))
  assert.equal(game.panel,null)
  assert.equal(new Date(game.completed).toISOString(),game.completed)
  game = reload(storage,game)
  const stamp = game.completed
  game.letter = true
  game = reload(storage,game)
  for (let room=0;room<6;room++) {
    assert.ok(travel(game,room))
    assert.deepEqual(move(game,routes[room][0]),{})
    game = reload(storage,game)
  }
  assert.ok(travel(game,6))
  assert.deepEqual(move(game,'paper0'),{})
  assert.equal(game.completed,stamp)
  assert.equal(game.letter,true)
  assert.deepEqual(game.found,[1,2,4,8,1,2])
  assert.deepEqual(game.hints,[0,1,2,3,0,1])
  assert.equal(travel(game,7),false)
  assert.equal(travel(game,-1),false)
  assert.equal(reload(storage,game).letter,true)
})

test('Wrong moves do not bypass the door and reset clears only the current mechanism', () => {
  const game=fresh(), storage=memory()
  travel(game,0)
  game.hints[0]=2
  game.found[0]=7
  for (const action of [...routes[0].slice(0,9),'seal4']) move(game,action)
  assert.equal(game.progress,0)
  assert.equal(travel(game,1),false)
  assert.notDeepEqual(game.puzzles[0],puzzles[0].initial())
  game.puzzles[0]=puzzles[0].initial()
  const resume=reload(storage,game)
  assert.equal(resume.hints[0],2)
  assert.equal(resume.found[0],7)
  assert.deepEqual(resume.puzzles,fresh().puzzles)
  for (const action of routes[0]) move(resume,action)
  assert.ok(travel(resume,1))
})

test('Malformed storage, unsupported versions and inconsistent progression fail closed', () => {
  const storage=memory()
  for (const value of ['{bad','null','0','false','[]','"string"','{}']) {
    storage.setItem(SAVE,value)
    assert.deepEqual(restore(storage),{save:null,invalid:true})
  }
  const corrupt = [
    s=>s.version++, s=>delete s.version, s=>s.room=0.5, s=>s.room=6,
    s=>s.progress=-1, s=>s.progress=7, s=>s.progress='0', s=>s.panel='puzzle',
    s=>s.panel='map', s=>s.letter=true, s=>s.letter=0,
    s=>s.completed='2027-01-03T00:00:00.000Z', s=>s.puzzles.pop(),
    s=>s.puzzles.push({}), s=>s.found.pop(), s=>s.hints.push(0),
    s=>s.found[3]=-1, s=>s.found[4]=16, s=>s.hints[0]=4, s=>s.hints[5]=1.5,
    s=>s.puzzles[0].order=[0,1,2,2,3], s=>s.puzzles[1].path=[6,6],
    s=>s.puzzles[2].tiles[0]=0, s=>s.puzzles[3].keys=[7],
    s=>s.puzzles[4].hand=11, s=>s.puzzles[5].slots=[3,3,null,null,null],
    s=>{s.room=0;s.progress=1}, // Progress ahead of actual puzzle state.
    s=>{travel(s,0);for (const a of routes[0]) move(s,a);s.progress=0},
    ...routes.map((_,i)=>s=>s.puzzles[i]=null)
  ]
  for (const change of corrupt) {
    const state = fresh()
    change(state)
    assert.equal(validGame(state),false,String(change))
    persist(storage,SAVE,state)
    assert.deepEqual(restore(storage),{save:null,invalid:true})
  }
  // Corrupt data does not prevent a subsequent clean start.
  assert.deepEqual(reload(storage,fresh()),fresh())
})

test('Completion, letter and open panel are consistent with the station and return visits', () => {
  const game=fresh()
  for (const [room,route] of routes.entries()) {
    travel(game,room)
    for (const action of route) move(game,action)
  }
  assert.ok(validGame(game))
  assert.equal(validGame({...game,letter:true}),false)
  assert.equal(validGame({...game,room:6}),false)
  assert.equal(validGame({...game,room:-1}),false)
  assert.equal(validGame({...game,completed:'not-a-date'}),false)
  assert.equal(validGame({...game,completed:12345}),false)
  travel(game,6)
  assert.equal(validGame({...game,panel:'puzzle'}),false)
  assert.ok(validGame({...game,letter:true}))
  assert.ok(validGame({...game,room:0,panel:'puzzle',letter:true}))
})

test('Preferences respect motion defaults, clamp by rejection and are separate from progress', () => {
  const storage=memory()
  assert.deepEqual(preferences(storage),defaults)
  assert.deepEqual(preferences(storage,true),{...defaults,reduced:true})
  const custom = {master:0,music:1,effects:.19,muted:true,reduced:false,markers:false}
  assert.equal(persist(storage,PREFS,custom),true)
  assert.deepEqual(preferences(storage,true),custom)
  assert.deepEqual(restore(storage),{save:null})
  reload(storage,fresh())
  assert.deepEqual(preferences(storage),custom)
  persist(storage,PREFS,{master:-1,music:1.5,effects:'.1',muted:'yes',reduced:null,markers:false,other:12})
  assert.deepEqual(preferences(storage,true),{...defaults,reduced:true,markers:false})
  storage.setItem(PREFS,'{truncated')
  assert.deepEqual(preferences(storage,true),{...defaults,reduced:true})
  assert.deepEqual(restore(storage),{save:fresh()})
})

test('Denied access, quota errors and serialization errors never crash gameplay', () => {
  const denied={
    getItem(){throw new Error('Storage unavailable')},
    setItem(){throw new Error('Storage full')}
  }
  for (const storage of [denied,undefined,null]) {
    assert.deepEqual(restore(storage),{save:null,invalid:true})
    assert.deepEqual(preferences(storage,true),{...defaults,reduced:true})
    assert.equal(persist(storage,SAVE,fresh()),false)
    assert.equal(persist(storage,PREFS,defaults),false)
  }
  const storage=memory()
  const previous=reload(storage,fresh())
  const circular={}; circular.self=circular
  assert.equal(persist(storage,SAVE,circular),false)
  assert.deepEqual(restore(storage),{save:previous})
})
