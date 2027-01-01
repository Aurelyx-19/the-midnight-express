import { gift } from '../personalise.js';
import { icon, flourish, insignia } from './icons.js';
import { stops,numbers,escapeText as e } from './story.js';
import { asset } from './assets.js';
import { ticket } from './ticket.js';

export const control=(id,symbol,label,cls='')=>`<button type="button" class="control ${cls}" data-act="${id}" title="${label}" aria-label="${label}">${icon(symbol)}<span>${label}</span></button>`;
export function sceneArt(room,inside=''){
  const id=Math.max(0,room+1),image=asset('assets/scene-'+id+'.webp');
  return `<div class="landscape" style="--picture:url('${image}')"><div class="scrollview">
  <div class="painting"><img class="paint" alt="" fetchpriority="high" src="${image}"><canvas aria-hidden="true"></canvas>${inside}</div></div></div>`;
}
export function titleScreen(save,settings,invalid){
  const words=gift.title.trim().split(/\s+/);
  const article=words[0]?.toLowerCase()==='the'?words.shift():'';
  const last=words.pop();
  const line=words.join(' ');
  return `<section class="screen titleScreen">

  ${sceneArt(-2)}<div class="titleShade"></div>
  <div class="titleCopy">
    ${insignia}
    <h1 aria-label="${e(gift.title)}">${article?`<small>${e(article)}</small>`:''}${line?`<span>${e(line)}</span>`:''}<span>${e(last)}</span></h1>
    ${flourish}
    <p>${e(gift.subtitle)}</p>
    <div class="menuActions">
    ${save?'<button class="primary" data-act="continue">Continue journey</button>':''}
    <button class="${save?'secondary':'primary'}" data-act="start">Begin journey</button>
    ${invalid?'<small>The old journey could not be read. A fresh ticket is ready.</small>':''}
    </div>
  </div>
  <nav class="corner" aria-label="Preferences">${control('sound',settings.muted?'silent':'audio',settings.muted?'Unmute':'Mute')}${control('settings','settings','Settings')}</nav>
  </section>`;
}
export function boarding(back,note){
  return `<section class="screen boarding">${sceneArt(-1)}
  <div class="boardInner">${note?`
    <article class="paper note"><div class="eyebrow">In the conductor’s hand</div><p class="hand">${e(gift.openingNote)}</p>${flourish}<p>The compartment is empty. Every clock has stopped one minute short of midnight.</p></article>
    <button class="primary" data-act="board">Enter the library</button>`:`
    <p class="prologue">${e(gift.introduction)}</p>${ticket(back)}
    <div class="buttonRow">${gift.ticket.reverse?`<button class="secondary" data-act="flip">${icon('reset',18)} Turn over</button>`:''}<button class="primary" data-act="embark">Board the train</button></div>`}
  </div><button class="skip" data-act="board">Skip opening</button></section>`;
}
function marker(x,y,id,caption,kind='',seen=false){
  return `<button class="marker ${kind} ${seen?'seen':''} ${x>76?'west':x<18?'east':''}" style="left:${x}%;top:${y}%" aria-label="${e(caption)}" data-act="${id}"><span class="spark">${icon(kind==='door'?'lock':kind==='open'?'right':kind==='mail'?'mail':'star',kind==='mail'?25:18)}</span><span class="tip">${e(caption)}</span></button>`;
}
export function carriage(s,prefs){
  const i=s.room,room=stops[i],solved=i<s.progress;
  const marks=room.coords.map(([x,y],j)=>marker(x,y,'inspect:'+j,
    j===4&&solved?room.exit:room.objects[j],j===4?(solved?'open':'door'):j===2?'device':'',j===2?solved:!!(s.found[i]&(1<<j)))).join('');
  return `<section class="screen play ${prefs.markers?'':'hiddenMarks'}">
    ${sceneArt(i,marks)}
    <div class="edgeShade"></div>
    <header class="hud">
      <button class="roomTitle" data-act="route" aria-label="Carriage map"><span class="eyebrow">Carriage ${numbers[i]} &nbsp; / &nbsp; VI</span><span>${room.name}</span></button>
      <div class="toolbar">
      ${control('objects','eye','Look around')}${control('items','case','Inventory')}${control('journal','book','Journal')}${control('hint','clue','Hint')}${control('settings','settings','Settings')}
      </div></header>
    <nav class="track" aria-label="Travel">
      ${i>0?control('prev','left','Previous carriage','back'):''}
      <button data-act="route" class="journey" aria-label="Route and carriage navigation">${stops.map((_,j)=>`<i class="${j===i?'here':j<s.progress?'done':''}"></i>`).join('')}</button>
      ${control('exit',solved?'right':'lock',solved?room.exit:'Locked door',solved?'forward ready':'forward')}
    </nav>
  </section>`
}
export function platform(s){
  return `<section class="screen play arrival">
  ${sceneArt(6,marker(84,75,'letter','Open the envelope','mail')+marker(77,68,'bouquet','The bouquet','',false))}
  <div class="station"><span>${e(gift.station.sign.trim()||gift.birthdayDate.trim()||gift.station.fallback)}</span><small>${e(gift.station.line)}</small></div>
  <div class="envelopeGreeting" aria-hidden="true">${e(gift.greeting)}</div>
  <div class="toolbar finalToolbar">${control('items','case','Inventory')}${control('journal','book','Journal')}${control('settings','settings','Settings')}</div>
  <div class="platformMenu"><button class="primary" data-act="letter">${icon('mail',20)} ${s.letter?'Read again':'Open the envelope'}</button>
  ${s.letter?'<button class="secondary" data-act="souvenir">Keep ticket</button><button class="secondary" data-act="credits">Credits</button>':''}
  <button class="secondary" data-act="revisit">Revisit train</button></div>
  </section>`;
}
