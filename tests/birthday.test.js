import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { gift } from '../personalise.js';
import { titleScreen, boarding, carriage, platform } from '../src/scenes.js';
import { panelFor } from '../src/panels.js';
import { contents, luggage } from '../src/inventory.js';
import { fresh, defaults } from '../src/state.js';
import { relics } from '../src/mysteries.js';
import { escapeText as e } from '../src/story.js';

test('Opening pass, reverse and conductor’s message are bound to the configuration',()=>{
  const front=boarding(false,false);
  assert.ok(titleScreen(null,defaults,false).includes(e(gift.title)));
  for(const label of ['Passenger','Departure','Destination','Class','Carriage','Journey','Validity'])assert.ok(front.includes(label));
  for(const field of ['departure','destination','travelClass','carriage','journey','validity'])assert.ok(front.includes(e(gift.ticket[field])));
  assert.ok(front.includes(e(gift.recipient)));
  assert.ok(boarding(true,false).includes(e(gift.ticket.reverse)));
  assert.ok(boarding(false,true).includes(e(gift.openingNote)));
  assert.equal(front.includes('data-act="flip"'),Boolean(gift.ticket.reverse));
});

test('Existing keepsakes retain their original clues and three fragments',()=>{
  const s=fresh();s.progress=6;s.room=5;
  const items=contents(s);
  assert.equal(items.length,9);
  assert.deepEqual(items.filter(i=>i.paper).map(i=>i.description),gift.fragments);
  for(let i=0;i<5;i++){
    const pos=items.findIndex(item=>item.id===i);
    assert.equal(items[pos].description,relics[i].description);
    assert.ok(luggage(s,pos).includes(e(gift.keepsakeMessages[i])));
  }
  for(let i=0;i<6;i++){
    s.room=i;
    assert.ok(carriage(s,defaults).includes('data-act="inspect:2"'));
  }
});

test('Station sign priority, greeting and optional age require no calendar check',()=>{
  const original=structuredClone(gift);
  const s=fresh();s.room=6;s.progress=6;
  try{
    gift.birthdayDate='';gift.station.sign='';gift.birthdayAge='';
    assert.ok(platform(s).includes(e(gift.station.fallback)));
    assert.ok(!panelFor('letter',s,defaults,false).includes('Age '));
    gift.birthdayDate='Day & Month';gift.birthdayAge='XX';
    assert.ok(platform(s).includes('Day &amp; Month'));
    gift.station.sign='Special platform';
    assert.ok(platform(s).includes('Special platform'));
    const letter=panelFor('letter',s,defaults,false);
    assert.ok(letter.includes('Age XX'));
    assert.ok(letter.includes(e(gift.greeting)));
    for(const text of gift.finalLetter)assert.ok(letter.includes(e(text)));
    assert.ok(letter.includes(e(gift.signature||gift.sender)));
    assert.ok(panelFor('credits',s,defaults,false).includes(e(gift.sender)));
  }finally{Object.assign(gift,original)}
});

test('Name substitution accepts punctuation and leaves personal data as plain text',async()=>{
  const src=await readFile(new URL('../personalise.js',import.meta.url),'utf8');
  const custom=src.replace(/recipient: [^\n]+/,'recipient: "A & B",').replace(/sender: [^\n]+/,'sender: "C <D>",');
  const {gift:sample}=await import('data:text/javascript;base64,'+Buffer.from(custom).toString('base64'));
  assert.equal(sample.greeting,gift.greeting.replace(gift.recipient,'A & B'));
  assert.equal(sample.finalLetter[0],gift.finalLetter[0].replace(gift.recipient,'A & B'));
  assert.equal(sample.signature,gift.signature.replace(gift.sender,'C <D>'));
});
