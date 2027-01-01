// Run after node build.mjs. Set OLD_PROJECT to an unpacked pre-update project
// to exercise its real v1 saves. No application state or code is patched.
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const { once } = require('node:events')
const path = require('node:path')
const { pathToFileURL, fileURLToPath } = require('node:url')

const root = path.resolve(__dirname, '..')
const output = path.resolve(process.env.QA_DIR || 'qa', 'desktop')
const origin = process.env.OLD_PROJECT || root
const previous = path.resolve(origin.startsWith('file:') ? fileURLToPath(origin) : origin)
const resolutions = [[1366,768],[1920,1080],[1920,1200],[2560,1440],[2880,1800]]
const moves = [
  'book0 book1 book1 book4 book2 book4 book3 book4 seal1 seal3 seal4 seal2 seal0'.split(' '),
  'star6 star13 star8 star2 star9 star16 star11'.split(' '),
  [1,0,3,1,0, 0,1,2,1,2, 0,1,2,3,3, 1,1,0,2,1].flatMap((n,i)=>Array(n).fill('p'+i)),
  'n1 n3 n4 n2 n5 n4 n1 n3 n2 n0'.split(' '),
  'g16 sA g24 sC g16 sD g12 sE g28 sF g20 sH'.split(' '),
  'relic1 slot0 relic4 slot1 relic2 slot2 relic0 slot3 relic3 slot4 paper0 paper1 paper1 paper2'.split(' ')
]

async function checkpoints() {
  const stateFile = previous.endsWith('state.js') ? previous : path.join(previous,'src/state.js')
  const old = await import(pathToFileURL(stateFile).href)
  const current = await import('../src/state.js')
  assert.equal(old.SAVE,current.SAVE,'The new build must locate existing saves')
  const game = old.fresh()
  const rooms = []
  let scraps
  function capture() {
    const storage = new Map()
    const store = {setItem:(key,value)=>storage.set(key,value), getItem:key=>storage.get(key)}
    assert.ok(old.validGame(game))
    assert.ok(old.persist(store,old.SAVE,game))
    const json = storage.get(old.SAVE)
    assert.deepEqual(current.restore(store).save,JSON.parse(json),'Old save changed during restore')
    return json
  }
  for (let i=0;i<moves.length;i++) {
    assert.ok(old.travel(game,i))
    rooms.push(capture())
    // The player has read the two clues and found the optional object.
    game.found[i] = 11
    game.panel = 'puzzle'
    for (const action of moves[i]) {
      if (i===5 && action===moves[i].at(-1)) scraps = capture()
      const change = old.move(game,action)
      assert.ok(change.state,'Invalid checkpoint move '+action)
    }
    assert.equal(game.progress,i+1)
  }
  assert.ok(old.travel(game,6))
  const platform = capture()
  assert.ok(scraps)
  console.log('Verified six carriage saves, a mid-puzzle save and a platform save from '+stateFile)
  return {key:old.SAVE, rooms, scraps, platform}
}

// Called in the page after a screenshot has settled entry animations. The
// illustration must be fully visible, including the title on 16:10 displays.
function inspectLayout() {
  const $ = selector => document.querySelector(selector)
  const problems = []
  const check = (ok,why) => { if(!ok) problems.push(why) }
  const rect = el => el.getBoundingClientRect()
  const fits = r => r.width>0 && r.height>0 && r.left>=-1 && r.top>=-1 &&
    r.right<=innerWidth+1 && r.bottom<=innerHeight+1
  const img = $('.paint')
  const box = rect(img)
  const cover = !!$('.titleScreen,.boarding')
  const modal = $('dialog[open]')
  const markers = Array.from(document.querySelectorAll('.marker'))
  const ratio = box.width/box.height
  check(Math.abs(ratio - 16/9)<.003,'Painting lost its 16:9 aspect ratio')
  check(Math.abs(ratio - img.naturalWidth/img.naturalHeight)<.004,'Illustration stretched')
  {
    check(fits(box),'Scene cut off by viewport')
    check(Math.abs(box.left*2+box.width-innerWidth)<2 && Math.abs(box.top*2+box.height-innerHeight)<2,
      'Scene is off centre')
    check(Math.min(innerWidth-box.width,innerHeight-box.height)<2,'Scene too small for viewport')
  }
  for (const el of document.querySelectorAll('html,body,#game,.panel,.machineViewport,.letterBody,.ticket,.ticketMain,dialog[open]')) {
    check(el.scrollWidth<=el.clientWidth+2,
      (el.className || el.tagName)+' horizontal overflow of '+(el.scrollWidth-el.clientWidth)+'px')
  }
  for (const el of document.querySelectorAll('.titleCopy,.menuActions,.boarding .ticket,.hud,.track,.station,.platformMenu,.finalToolbar,dialog[open]')) {
    check(fits(rect(el)),'Clipped '+(el.className||el.tagName))
  }
  check(markers.length===(cover?0:$('.arrival')?2:5),'Unexpected number of scene markers')
  for (const el of markers) {
    const r = rect(el), cx = r.left+r.width/2, cy = r.top+r.height/2
    const name = el.getAttribute('aria-label')
    check(fits(r) && r.width>=44 && r.height>=44, 'Clipped or undersized marker '+name)
    check(Math.abs((cx-box.left)/box.width*100-parseFloat(el.style.left))<.15 &&
      Math.abs((cy-box.top)/box.height*100-parseFloat(el.style.top))<.15,'Misaligned marker '+name)
    if (!modal) check(document.elementFromPoint(cx,cy)?.closest('.marker')===el,'Obscured marker '+name)
  }
  return {problems, scene:[box.x,box.y,box.width,box.height], markers:markers.length,
    dialog:modal?[modal.clientWidth,modal.clientHeight,modal.scrollHeight]:null}
}

async function desktop(browser,url,checkpoints,width,height) {
  const size = width+'x'+height
  const dir = path.join(output,size)
  await fs.mkdir(dir,{recursive:true})
  const { stops } = await import('../src/story.js')
  const { gift } = await import('../personalise.js')
  const errors = [], checks = {}
  const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:1,acceptDownloads:true})
  let page, step = 'opening'
  const act = id => page.locator('[data-act="'+id+'"]:visible').last()
  const read = () => page.evaluate(key=>JSON.parse(localStorage.getItem(key)),checkpoints.key)
  async function open(json) {
    await page?.close()
    page = await context.newPage()
    page.setDefaultTimeout(10000)
    page.on('pageerror',e=>errors.push(step+' • '+e.stack))
    page.on('console',m=>{if(m.type()==='error') errors.push(step+' • '+m.text())})
    page.on('response',r=>{if(r.status()>=400) errors.push(r.status()+' '+r.url())})
    // A fresh document loads the old bytes through the regular Continue path.
    if (json) await page.addInitScript(({key,json})=>localStorage.setItem(key,json),{key:checkpoints.key,json})
    await page.goto(url,{waitUntil:'load'})
    await page.locator('.titleScreen').waitFor()
    if (json) {
      await act('continue').click()
      await page.locator('.play').waitFor()
      assert.deepEqual(await read(),JSON.parse(json),'Continue overwrote the previous save')
    }
  }
  async function shot(name) {
    step = name
    await page.mouse.move(width-2,height-2)
    await page.evaluate(async()=>{
      await document.fonts.ready
      await document.querySelector('img.paint').decode()
    })
    await page.screenshot({path:path.join(dir,name+'.jpg'),type:'jpeg',quality:87,animations:'disabled'})
    const metrics = await page.evaluate(inspectLayout)
    checks[name] = metrics
    errors.push(...metrics.problems.map(problem=>name+' • '+problem))
  }
  try {
    await open()
    await shot('00-title')
    await act('start').click()
    await page.locator('.boarding .ticket').waitFor()
    assert.ok((await page.locator('.ticket').innerText()).includes(gift.recipient))
    await shot('01-ticket')
    for (let i=0;i<6;i++) {
      step = 'carriage-'+(i+1)
      await open(checkpoints.rooms[i])
      await page.locator('.roomTitle').filter({hasText:stops[i].name}).waitFor()
      await shot(step)
      await act('inspect:2').click()
      await page.locator('dialog[open] .machine').waitFor()
      assert.deepEqual(await read(),{...JSON.parse(checkpoints.rooms[i]),panel:'puzzle'})
      await shot('carriage-'+(i+1)+'-puzzle')
    }
    step = 'assemble fragments'
    await open(checkpoints.scraps)
    await page.locator('dialog[open] [data-move="paper2"]').click()
    await act('claim').waitFor()
    assert.equal((await read()).progress,6)
    const fragments = await page.locator('.my-paper').allTextContents()
    assert.deepEqual(fragments,gift.fragments)
    await shot('fragments-assembled')
    step = 'resume at platform'
    await open(checkpoints.platform)
    await page.locator('.arrival .station').waitFor()
    await shot('platform')
    await page.locator('.platformMenu [data-act="letter"]').click()
    await page.locator('dialog[open] .letterBody').waitFor()
    assert.equal((await page.locator('dialog[open] h2').first().textContent()).trim(),gift.greeting)
    assert.equal((await read()).letter,true)
    assert.equal((await read()).completed,JSON.parse(checkpoints.platform).completed)
    await shot('birthday-letter')
    const keep = page.locator('dialog[open] [data-act="souvenir"]')
    await keep.scrollIntoViewIfNeeded()
    const visible = await keep.evaluate(el=>{
      const r=el.getBoundingClientRect(), d=el.closest('dialog').getBoundingClientRect()
      return r.top>=d.top-1 && r.bottom<=d.bottom+1 &&
        el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
    })
    assert.ok(visible,'The end of the letter cannot be reached')
    const body=page.locator('.letterBody')
    if(await body.evaluate(d=>d.scrollHeight>d.clientHeight+1)){
      await body.evaluate(d=>d.scrollTop=d.scrollHeight)
      const visibleEnd=await page.locator('.signature').evaluate(el=>el.getBoundingClientRect().bottom<=el.parentElement.getBoundingClientRect().bottom+1)
      assert.ok(visibleEnd,'The signature was clipped')
      await shot('birthday-letter-end')
    }
    if (width===1366) {
      step = 'download souvenir'
      const [download] = await Promise.all([page.waitForEvent('download'),keep.click()])
      const file = path.join(dir,'souvenir.png')
      await download.saveAs(file)
      const bytes = await fs.readFile(file)
      assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
      assert.equal(bytes.readUInt32BE(16),2700)
      assert.equal(bytes.readUInt32BE(20),1215)
      assert.ok(bytes.length>50000,'Unexpectedly small souvenir')
    }
    assert.deepEqual(errors,[],errors.join('\n'))
    console.log(size+' • '+Object.keys(checks).length+' desktop captures passed in '+dir)
  } catch (e) {
    if (page && !page.isClosed()) await page.screenshot({path:path.join(dir,'failure.jpg')}).catch(()=>{})
    console.error(size+' • '+step,errors)
    throw e
  } finally {
    await fs.writeFile(path.join(dir,'layout.json'),JSON.stringify({size,checks,errors},null,2))
    await context.close()
  }
}

async function run() {
  const saves = await checkpoints()
  if (process.argv.includes('--snapshots-only')) return
  const { chromium } = require('playwright')
  const { serve } = await import('../serve.mjs')
  const folder = process.argv.includes('--source') ? root : path.join(root,'dist')
  await fs.access(path.join(folder,'index.html'))
  const server = serve(folder,0)
  let browser
  const failures = []
  try {
    if (!server.listening) await once(server,'listening')
    const url = 'http://127.0.0.1:'+server.address().port+'/'
    const channel = process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)
    browser = await chromium.launch({headless:true,channel})
    for (const [w,h] of resolutions) {
      try { await desktop(browser,url,saves,w,h) }
      catch (e) { failures.push(e) }
    }
    if (failures.length) throw new AggregateError(failures,'Desktop verification failed')
  } finally {
    await browser?.close()
    server.close()
  }
}
module.exports={checkpoints}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
