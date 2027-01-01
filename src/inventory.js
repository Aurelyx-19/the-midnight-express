import { relics } from './mysteries.js';
import { icon } from './icons.js';
import { escapeText,fragmentRooms,stops,numbers } from './story.js';
import { gift } from '../personalise.js';
import { puzzles } from './state.js';
export function contents(s){
  const items=[{name:'Railway ticket',art:icon('ticket',56),description:gift.ticket.reverse}];
  for(let i=0;i<Math.min(5,s.progress);i++){
    items.push({...relics[i],id:i,inscription:gift.keepsakeMessages[i]});
    const n=fragmentRooms.indexOf(i);
    if(n>=0)items.push({name:'Letter fragment '+numbers[n],art:icon('mail',50),description:gift.fragments[n],paper:true});
  }
  if(s.found[2]&8)items.push({name:'Origami flower',art:icon('flower',50),description:gift.hiddenMessages[1]||'It fits in a buttonhole.'});
  return items;
}
export function luggage(s,index){
  const items=contents(s),item=items[index]||items[0];
  return `<div class="inventory"><div class="itemgrid">${items.map((a,i)=>`<button data-act="item:${i}" aria-label="${escapeText(a.name)}" aria-pressed="${item===a}">${a.art}</button>`).join('')}</div>
    <div class="feature"><div class="relic">${item.art}</div><h3>${escapeText(item.name)}</h3>
    <p class="${item.paper?'hand':''}">${escapeText(item.description)}</p>
    ${item.inscription?`<p class="hand inscription">${escapeText(item.inscription)}</p>`:''}
    ${item===items[0]?'<button class="minor" data-act="ticket">Inspect ticket</button>':''}
    ${item.id===3?'<button class="minor" data-act="listen">Wind the box</button>':''}
    ${item.id===0&&s.room===0?'<button class="minor" data-act="exit">Use at the door</button>':''}
    </div></div>`;
}
export function logbook(s){
  let pages='';
  for(let i=0;i<=Math.min(s.progress,5);i++){
    const room=stops[i];
    pages+=`<details ${i===Math.min(5,s.room)?'open':''}><summary>${numbers[i]} &nbsp; ${room.name}${s.progress>i?' &nbsp; ✓':''}</summary>
    <p class="journalNote">${room.note}</p>
    ${puzzles[i].clues.map((clue,k)=>`<p><strong>${room.objects[k]}</strong><br>${s.found[i]&(1<<k)?escapeText(clue):'Still to be examined.'}</p>`).join('')}
    ${s.progress>i?`<p>${room.win}</p>`:''}</details>`;
  }
  return `<div class="journal"><blockquote>${escapeText(gift.openingNote)}</blockquote>${pages}
    ${gift.photos.length?`<button class="inkButton" data-act="photo:0">Photographs</button>`:''}</div>`;
}
