// Browser checks for the source preview, input methods and sound output.
// The analyser observes the final signal without replacing the audio engine.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {once}=require('node:events');
const path=require('node:path');
const fs=require('node:fs/promises');
(async()=>{
  const {serve}=await import('../serve.mjs');
  const server=serve(path.resolve(__dirname,'..'),0);
  if(!server.listening)await once(server,'listening');
  let browser;
  try{
    browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||(process.platform==='win32'?'msedge':undefined)});
    const page=await browser.newPage({viewport:{width:1366,height:768}});
    page.setDefaultTimeout(5500);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      const connect=AudioNode.prototype.connect;
      AudioNode.prototype.connect=function(output,...args){
        if(output===this.context.destination){
          const monitor=window.probe=this.context.createAnalyser();
          connect.call(this,monitor);
          window.signal=()=>{
            const a=new Float32Array(monitor.fftSize);
            monitor.getFloatTimeDomainData(a);
            return Math.max(...a.map(Math.abs));
          };
        }
        return connect.call(this,output,...args);
      };
    });
    const q=a=>page.locator('[data-act="'+a+'"]:visible').last();
    const key=k=>page.keyboard.press(k);
    await page.goto('http://127.0.0.1:'+server.address().port+'/');
    await q('start').waitFor();
    assert.equal(await page.evaluate(()=>!!window.probe),false);
    await key('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'start');
    await key('Enter');
    await page.waitForFunction(()=>window.signal?.()>.0002);
    const peak=await page.evaluate(()=>window.signal());
    console.log('Live Web Audio output after Enter. Peak '+peak.toFixed(5));
    await key('Escape');
    await page.locator('.roomTitle').waitFor();
    await key('Escape');
    await page.waitForFunction(()=>window.signal()<.000005);
    console.log('Pause silenced the signal.');
    if(await page.evaluate(()=>document.fullscreenEnabled)){
      await q('full').click();
      await page.waitForFunction(()=>!!document.fullscreenElement);
      await q('full').click();
      await page.waitForFunction(()=>!document.fullscreenElement);
      console.log('Fullscreen entered and exited.');
    }
    await key('Escape');await page.waitForFunction(()=>window.signal()>.0002);
    await key('l');await q('object:0').click();await key('Escape');
    await key('h');await page.locator('.tipBody').waitFor();await key('Escape');
    await q('inspect:2').click();
    await q('clues').click();await q('inspect:1').click();await q('puzzle').click();
    await page.locator('.machine').waitFor();
    await page.setViewportSize({width:1920,height:1200});
    await page.locator('[data-move="book4"]').click();
    await key('Escape');
    await page.setViewportSize({width:1366,height:768});
    await q('inspect:2').click();
    await page.locator('[data-move="book1"]').click();
    await q('reset').click();await key('Escape');
    await key('ArrowRight');await page.getByText('The door is locked').waitFor();await key('Escape');
    await q('settings').click();
    await page.locator('[data-pref="muted"]').check();
    await key('Escape');
    await page.waitForFunction(()=>window.signal()<.000005);
    console.log('Keyboard, aspect changes, mute and door guard passed.');
    const folder=path.resolve(process.env.QA_DIR||'qa');await fs.mkdir(folder,{recursive:true});
    await page.screenshot({path:path.join(folder,'desktop-controls.png'),animations:'disabled'});
    assert.deepEqual(errors,[]);
  }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
