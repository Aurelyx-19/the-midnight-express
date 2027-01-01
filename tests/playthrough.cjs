// Run after node build.mjs. Only the deliberately corrupted save is written
// directly. Every move, reset, trip and discovery is made through the visible UI.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { once } = require('node:events')
const { pathToFileURL } = require('node:url')
const fs = require('node:fs/promises')
const path = require('node:path')

const root = path.resolve(__dirname,'..')
const out = path.resolve(process.env.QA_DIR || 'qa')
const split = text => text.split(' ')
const routes = [
  split('book0 book1 book1 book4 book2 book4 book3 book4 seal1 seal3 seal4 seal2 seal0'),
  split('star6 star13 star8 star2 star9 star16 star11'),
  [1,0,3,1,0, 0,1,2,1,2, 0,1,2,3,3, 1,1,0,2,1].flatMap((n,i)=>Array(n).fill('p'+i)),
  split('n1 n3 n4 n2 n5 n4 n1 n3 n2 n0'),
  split('g16 sA g24 sC g16 sD g12 sE g28 sF g20 sH'),
  split('relic1 slot0 relic4 slot1 relic2 slot2 relic0 slot3 relic3 slot4 paper0 paper1 paper1 paper2')
]
const wrong = [
  [...routes[0].slice(0,9),'seal4'],
  split('star12 star7 star14 star20 star15 star10 star17'),
  ['p5'], [...routes[3].slice(0,8),'n6','n0'], ['g28','sA'],
  split('relic4 slot0 relic1 slot1 relic2 slot2 relic0 slot3 relic3 slot4')
]

async function journey(browser, url, width, height) {
  const { SAVE, PREFS, puzzles } = await import('../src/state.js')
  const { gift } = await import('../personalise.js')
  const { stops } = await import('../src/story.js')
  const portable = url.startsWith('file:')
  const thorough = width === 1366
  const viewport = {width,height}
  const context = await browser.newContext({viewport,acceptDownloads:true,
    reducedMotion:'no-preference',deviceScaleFactor:1})
  const dir = path.join(out,width+'x'+height)
  await fs.mkdir(dir,{recursive:true})
  const errors = []
  let page, step = 'launch'
  if(portable){
    await context.setOffline(true)
    context.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected network request '+r.url())})
  }
  async function open() {
    page = await context.newPage()
    page.setDefaultTimeout(7000)
    page.on('pageerror', e=>errors.push(step+' • '+e.stack))
    page.on('console', msg=>{
      if (msg.type()==='error') errors.push(step+' • '+msg.text())
    })
    page.on('response', r=>{if (r.status()>=400) errors.push(r.status()+' '+r.url())})
    await page.goto(url,{waitUntil:'load'})
    await page.locator('.titleScreen').waitFor()
  }
  const loc = selector => page.locator(selector)
  const act = id => loc('[data-act="'+id+'"]:visible').last()
  const modal = () => loc('dialog[open]')
  const machine = () => loc('dialog[open] .machine')
  async function press(control) {
    await control.waitFor({state:'visible'})
    await control.click()
  }
  const click = id => press(act(id))
  const commands = async list => {
    for (const a of list) await press(loc('dialog[open] [data-move="'+a+'"]:visible').last())
  }
  const read = key => page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const save = () => read(SAVE)
  async function dismiss() {
    // An inspection opened from an index can return to its parent panel.
    for (let i=0;i<5 && await modal().count();i++) await press(modal().locator('.dismiss'))
    await modal().waitFor({state:'hidden'})
  }
  async function shot(name) {
    await page.evaluate(async ()=>{
      await document.fonts.ready
      for (const img of document.querySelectorAll('img.paint')) {
        await img.decode()
        if (!img.naturalWidth || !img.naturalHeight) throw new Error('Missing illustration: '+img.src)
      }
    })
    await page.screenshot({path:path.join(dir,name+'.png'),animations:'disabled'})
  }
  async function room(i) {
    await modal().waitFor({state:'hidden'})
    if (i===6) await loc('.arrival .station').waitFor()
    else {
      await loc('.roomTitle').filter({hasText:stops[i].name}).waitFor()
      assert.equal(await loc('.marker').count(),5)
    }
    const state = await save()
    assert.equal(state.room,i)
    assert.ok(state.progress>=i)
    if(portable)await loc('.paint[src^="blob:"]').waitFor()
    else await loc('.paint[src="assets/scene-'+(i+1)+'.webp"]').waitFor()
  }
  async function resume() {
    await click('continue')
    await machine().waitFor()
  }
  async function options() {
    await click('settings')
    for (const [name,v] of [['master',47],['music',29],['effects',71]]) {
      await loc('[data-pref="'+name+'"]').fill(String(v))
      assert.equal((await read(PREFS))[name],v/100)
    }
    for (const key of ['muted','reduced','markers']) {
      const field=loc('[data-pref="'+key+'"]')
      const before=await field.isChecked()
      await field.click()
      assert.equal((await read(PREFS))[key],!before)
      if (key!=='reduced') await field.click()
    }
    await shot('01-settings')
    await dismiss()
    await click('sound')
    assert.equal((await read(PREFS)).muted,true)
    await click('sound')
    assert.equal((await read(PREFS)).muted,false)
    await page.reload()
    await click('settings')
    assert.equal(await loc('[data-pref="reduced"]').isChecked(),true)
    assert.equal(await loc('[data-pref="master"]').inputValue(),'47')
    await dismiss()
  }
  async function explore(i) {
    await click('exit')
    await modal().getByText('The door is locked',{exact:true}).waitFor()
    await dismiss()
    await click('route')
    if (i<5) assert.equal(await act('go:'+(i+1)).isDisabled(),true)
    await dismiss()
    if (i===0) {
      await click('objects')
      assert.equal(await modal().locator('.lineButton').count(),5)
      await dismiss()
      await page.keyboard.press('i')
      await loc('.inventory').waitFor()
      await click('ticket')
      if(gift.ticket.reverse){
        await click('turnTicket')
        await loc('dialog .reverseMessage').waitFor()
      }
      await dismiss()
    }
    for (const j of [0,1,3]) {
      await click('inspect:'+j)
      await loc('.inspectionText').waitFor()
      if (j<2) assert.equal((await loc('.inspectionText').textContent()).trim(),puzzles[i].clues[j].trim())
      if (i===0 && j===0) await shot('04-inspection')
      if (i===0 && j===1 && gift.hiddenMessages[0]) await click('margin')
      if (i===1 && j===3) await click('turnGlobe')
      if (i===3 && j===1) await click('record')
      await dismiss()
    }
    const found = (await save()).found[i]
    assert.equal(found&11,11,'Both clues and optional object should be recorded')
    if (i===0) await page.keyboard.press('j')
    else await click('journal')
    await loc('.journalPanel').waitFor()
    const entry = await loc('.journal details[open]').textContent()
    for (const clue of puzzles[i].clues) assert.ok(entry.includes(clue))
    if (i===5) await shot('journal')
    await page.keyboard.press('Escape')
    await modal().waitFor({state:'hidden'})
    await click('hint')
    for (let level=0;level<3;level++) {
      if (level) await click('more')
      await loc('.tipBody').waitFor()
      assert.equal(await loc('.tipBody').textContent(),puzzles[i].hints[level])
      assert.equal((await save()).hints[i],level+1)
    }
    await click('less')
    assert.equal(await loc('.tipBody').textContent(),puzzles[i].hints[1])
    await dismiss()
  }
  async function retry(i) {
    await commands(wrong[i])
    assert.equal((await save()).progress,i)
    assert.equal(await act('claim').count(),0)
    assert.ok((await loc('.feedback').textContent()).trim(),'No feedback for wrong attempt in room '+i)
    await click('reset')
    assert.deepEqual((await save()).puzzles[i],puzzles[i].initial())
  }
  async function puzzle(i) {
    if(portable){
      await click('objects')
      await click('object:2')
    }else await click('inspect:2')
    await machine().waitFor()
    const id = 'carriage-'+(i+1)
    await shot(id+'-puzzle')
    if (thorough) {
      await retry(i)
      // At least two moves make a distinct partial state for every mechanism.
      await commands(routes[i].slice(0,2))
      const partial = await save()
      assert.notDeepEqual(partial.puzzles[i],puzzles[i].initial())
      assert.equal(partial.panel,'puzzle')
      if (i===1) {
        await page.close()
        await open()
      } else {
        await page.reload()
        await loc('.titleScreen').waitFor()
      }
      await resume()
      assert.deepEqual((await save()).puzzles[i],partial.puzzles[i])
      await commands(routes[i].slice(2))
    } else {
      await commands(routes[i])
    }
    await act('claim').waitFor()
    assert.equal((await save()).progress,i+1)
    if (thorough) await shot(id+'-solved')
    await click('claim')
    await modal().locator('[data-act="exit"]').waitFor()
    if (thorough) await shot(id+'-reward')
    if(!thorough && i===2){
      await click('room')
      await page.waitForTimeout(2600)
      await shot('garden-bloom')
    }
    if(i===1&&thorough){
      await click('room')
      await click('inspect:2')
      await click('reset')
      await commands(['star1','star2'])
      await dismiss()
      assert.equal((await save()).progress,2)
      await click('inspect:4')
      await room(2)
      return
    }
    await click('exit')
    await room(i+1)
  }
  async function finish() {
    if(await act('skipArrival').count())await shot('arrival-cinematic')
    if(await act('skipArrival').count())await click('skipArrival')
    await shot('platform')
    assert.equal(await loc('.station span').textContent(), gift.station.sign.trim()||gift.birthdayDate.trim()||gift.station.fallback)
    assert.equal(await loc('.station small').textContent(),gift.station.line)
    const arrived = await save()
    assert.equal(arrived.letter,false)
    assert.ok(Number.isFinite(Date.parse(arrived.completed)))
    if (thorough) {
      await click('items')
      await loc('.inventory').waitFor()
      assert.equal(await loc('.itemgrid button').count(),10)
      for (let n=0;n<10;n++) {
        const item=act('item:'+n)
        await press(item)
        assert.equal(await item.getAttribute('aria-pressed'),'true')
        assert.equal(await loc('.feature h3').textContent(),await item.getAttribute('aria-label'))
        if (await act('listen').count()) await click('listen')
      }
      await shot('luggage')
      await dismiss()
      await click('bouquet')
      await modal().getByText(/timetable flower/).waitFor()
      await dismiss()
    }
    if(await act('skipArrival').count())await click('skipArrival')
    await loc('.marker.mail').hover()
    await loc('.envelopeGreeting').waitFor()
    assert.equal(await loc('.envelopeGreeting').textContent(),gift.greeting)
    await shot('greeting')
    await click('letter')
    await loc('.letterBody').waitFor()
    assert.equal(await loc('.letter h2').textContent(),gift.greeting)
    assert.deepEqual(await loc('.letterBody p').allTextContents(),[...gift.finalLetter,gift.signature||gift.sender])
    assert.equal((await save()).letter,true)
    await shot('letter')
    if(await act('readOn').count()){
      await click('readOn')
      await page.waitForFunction(()=>document.querySelector('.letterBody').scrollTop>0)
    }
    await loc('.signature').scrollIntoViewIfNeeded()
    await shot('letter-end')
    const [download] = await Promise.all([page.waitForEvent('download'),click('souvenir')])
    const target = path.join(dir,'keepsake.png')
    await download.saveAs(target)
    const bytes = await fs.readFile(target)
    assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
    assert.equal(bytes.readUInt32BE(16),2700)
    assert.equal(bytes.readUInt32BE(20),1215)
    assert.ok(bytes.length>50000)
    await click('credits')
    await loc('.creditsRoll').waitFor()
    await shot('credits')
    await click('revisit')
    await loc('.roomTitle:visible,dialog[open] .route:visible').first().waitFor()
    if (!await modal().count()) await click('route')
    await click('go:0')
    await room(0)
    assert.equal((await save()).progress,6)
    await click('exit')
    await room(1)
    await click('prev')
    await room(0)
    await click('route')
    await click('go:6')
    await room(6)
    assert.equal((await save()).completed,arrived.completed)
    await click('settings')
    await click('menu')
    await click('continue')
    await room(6)
    assert.equal((await save()).letter,true)
    await click('settings')
    await click('restart')
    await dismiss()
    assert.equal((await save()).progress,6)
    await click('settings')
    await click('restart')
    await click('new')
    await loc('.boarding').waitFor()
    assert.equal((await save()).progress,0)
    assert.equal((await save()).letter,false)
    assert.equal((await save()).completed,null)
    if (thorough) assert.equal((await read(PREFS)).reduced,true)
  }
  try {
    await open()
    await shot('00-title')
    assert.equal(await page.title(),gift.title)
    assert.equal(await loc('.titleCopy p').textContent(),gift.subtitle)
    assert.doesNotMatch(await loc('body').innerText(),/birthday|new year/i)
    assert.ok(await page.evaluate(()=>document.fonts.check('bold 20px Cormorant')), 'Title font unavailable')
    if (thorough) {
      step='settings and accessibility'
      await options()
      step='corrupt save recovery'
      await page.evaluate(k=>localStorage.setItem(k,'{incomplete:'),SAVE)
      await page.reload()
      await loc('.titleScreen').getByText(/could not be read/).waitFor()
      assert.equal(await act('continue').count(),0)
    }
    step='opening'
    await click('start')
    await loc('.ticketRoute').waitFor()
    assert.ok((await loc('.ticketRoute').textContent()).includes(gift.recipient))
    const ticketText=await loc('.ticket').textContent()
    for(const k of ['departure','destination','travelClass','carriage','journey','validity'])assert.ok(ticketText.includes(gift.ticket[k]),k)
    await shot('02-ticket')
    if(gift.ticket.reverse){
      await click('flip')
      assert.equal(await loc('.reverseMessage').textContent(),gift.ticket.reverse)
      await shot('02-reverse')
    }
    await click('embark')
    await loc('.note').waitFor()
    await shot('03-note')
    await press(loc('.boardInner [data-act="board"]'))
    for (let i=0;i<6;i++) {
      step='carriage '+(i+1)
      await room(i)
      await shot('carriage-'+(i+1))
      if (thorough) await explore(i)
      step='puzzle '+(i+1)
      await puzzle(i)
      console.log(width+'×'+height+' • '+stops[i].name+' passed')
    }
    step='station, letter, keepsake, return and restart'
    await finish()
    assert.deepEqual(errors,[],'Browser errors:\n'+errors.join('\n'))
    console.log(width+'×'+height+' • Journey complete. Evidence in '+dir)
  } catch (error) {
    console.error('Failure at '+step+' ('+width+'×'+height+')',errors)
    if (page && !page.isClosed()) {
      await page.screenshot({path:path.join(dir,'failure.png')}).catch(()=>{})
      console.error((await loc('body').innerText().catch(()=>'' )).slice(-1200))
    }
    throw error
  } finally {
    await context.close()
  }
}

async function run() {
  await fs.access(path.join(root,'dist/index.html'))
  const { serve } = await import('../serve.mjs')
  const server = serve(path.join(root,'dist'),0)
  let browser
  try {
    if (!server.listening) await once(server,'listening')
    const url='http://127.0.0.1:'+server.address().port+'/'
    const channel=process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':undefined)
    browser=await chromium.launch({headless:true,channel})
    await journey(browser,url,1366,768)
    await journey(browser,url,1920,1080)
    if(process.argv.includes('--gift')){
      await journey(browser,pathToFileURL(path.join(root,'The Midnight Express.html')).href,1920,1200)
    }
  } finally {
    await browser?.close()
    server.close()
  }
}

run().catch(error=>{ console.error(error); process.exitCode=1 })
