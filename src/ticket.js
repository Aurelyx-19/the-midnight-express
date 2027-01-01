import { gift } from '../personalise.js';
import { escapeText } from './story.js';
import { insignia, icon } from './icons.js';
export function ticket(reverse=false){
  const t=gift.ticket, e=escapeText;
  const fields=[['Departure',t.departure],['Journey',t.journey],['Validity',t.validity]];
  return `<article class="ticket ${reverse?'reverse':''}" aria-label="Railway ticket">
    <div class="ticketMain">
      <header>${insignia}<span>${e(gift.title)}</span><small>${e(t.number)}</small></header>
      ${reverse?`<div class="reverseMessage">${e(t.reverse)}</div>`:
      `<div class="ticketRoute"><div><small>Passenger</small><strong>${e(gift.recipient)}</strong></div>
      <div><small>Destination</small><strong>${e(t.destination)}</strong></div></div>
      <footer>${fields.map(([k,v])=>`<div><small>${k}</small>${e(v)}</div>`).join('')}</footer>`}
    </div>
    <div class="stub"><span>Carriage</span><strong>${e(t.carriage)}</strong>
    <div class="stamp">${icon('star',20)}<small>Class</small>${e(t.travelClass)}</div></div>
  </article>`
}
