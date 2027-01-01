import { gift } from '../personalise.js';
import { icon,flourish,insignia } from './icons.js';
import { puzzles } from './state.js';
import { relics } from './mysteries.js';
import { contents,luggage,logbook } from './inventory.js';
import { stops,numbers,escapeText as e } from './story.js';
import { asset } from './assets.js';
import { ticket } from './ticket.js';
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
export function machine(s,practice,feedback){
  const i=s.room,p=puzzles[i],solved=i<s.progress&&!practice,stage=practice||s.puzzles[i];
  const done=p.solved(stage);
  const btns=done?`${btn('reset','Play again')}${btn(solved?'claim':'close',solved?'Collect discovery':'Return to carriage','primary')}`:
    `${btn('reset',icon('reset',17)+' Reset')}${btn('clues',icon('book',17)+' Clues')}${btn('items',icon('case',17)+' Inventory')}${btn('hint',icon('clue',17)+' Hint')}`;
  return box(p.title,`<p class="instructions">${p.intro}</p><div class="machineViewport"><div class="machine">${p.render(stage,gift)}</div></div>
    <button class="enlarge" data-act="zoom" aria-pressed="false">${icon('full',15)} <span>Enlarge detail</span></button>
    <div class="feedback" role="status">${e(feedback||(done?stops[i].win:' '))}</div>
    <div class="buttonRow puzzleBtns">${btns}</div>`,'puzzlePanel',practice?'Practice • progress secured':stops[i].theme)
}
export function panelFor(id,s,prefs,title,practice,feedback){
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
