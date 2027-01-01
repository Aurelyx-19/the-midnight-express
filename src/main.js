import { asset } from './assets.js';
import { gift } from '../personalise.js';
import { audio } from './audio.js';
import { SAVE,PREFS,fresh,restore,preferences,persist,travel,move,puzzles } from './state.js';
import { stops } from './story.js';
import { titleScreen,boarding,carriage,platform } from './scenes.js';
import { panelFor } from './panels.js';
import { atmosphere,pauseSky } from './atmosphere.js';
import { downloadTicket } from './souvenir.js';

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
