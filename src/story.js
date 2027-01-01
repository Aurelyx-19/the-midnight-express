// Each painting has two clues, one mechanism and a quiet optional detail.
// The last coordinate is the carriage exit. Values are percentages of the original painting.
export const stops=[
  {
    name:'The Library',theme:'Your story so far',
    objects:['Route manuscript','Silk bookmark','The five bindings','Terrestrial globe','Vestibule door'],
    coords:[[39,70],[18,39],[23,23],[9,52],[53,43]],
    secret:'The equator has come unstuck. Beneath it someone has pencilled a single line across the sea, stopping just short of land.',
    note:'The book opens where a ticket once lay. A single name is inked on the flyleaf. Yours.',
    win:'A drawer slides out under the desk. Inside, a brass key lies across a torn piece of paper.',
    exit:'Turn the brass key'
  },{
    name:'The Observatory',theme:'Places you dream of',
    objects:['Sky atlas','Reversing lens','Sight through the telescope','Celestial globe','Forward passage'],
    coords:[[33,75],[63,36],[80,21],[12,40],[94,61]],
    secret:'The globe turns under a finger. Beside the pole, a cartographer has drawn a tiny chair and a second one facing it.',
    note:'Outside, the lake holds a second sky. Only one of them moves.',
    win:'The last star hangs for a moment in the glass. An enamel swallow drops into the tray.',
    exit:'Enter the winter garden'
  },{
    name:'The Winter Garden',theme:'In your own time',
    objects:['Pressure gauge','Planting journal','Copper manifold','A folded timetable','Garden door'],
    coords:[[20,15],[85,69],[16,42],[91,51],[62,45]],
    secret:'The paper has kept its creases through a hundred miles of damp air.',
    note:'A frost line on the glass marks how high the vines climbed last year.',
    win:'Water slips through the last bend. A flower unfolds around a scrap of letter sealed in glass.',
    exit:'Follow the music'
  },{
    name:'The Music Room',theme:'The little things',
    objects:['Unfinished score','Gramophone','Piano keyboard','The silent box','Forward passage'],
    coords:[[33,40],[90,30],[35,53],[73,81],[94,64]],
    secret:'One last groove runs round the inside of the lid. A breath in, the scrape of a chair, then stillness.',
    note:'A small cylinder is turning inside the piano, just too slowly to hear.',
    win:'The piano answers the last note. Its little cylinder lifts free in a case of polished wood.',
    exit:'Follow the ticking'
  },{
    name:'The Clockmaker’s Workshop',theme:'Ordinary moments',
    objects:['Pin diagram','Horologist’s note','The movement','Cabinet of clocks','Forward passage'],
    coords:[[70,76],[88,65],[16,51],[35,23],[94,48]],
    secret:'All but one of the clocks stopped at the same minute. The odd one has a drawing of a sunrise where its hands should be.',
    note:'A label on the smallest watch reads “For the minutes you wish would last.”',
    win:'The first tick goes all the way down the train. A pocket watch slides along a velvet chute.',
    exit:'Open the last carriage'
  },{
    name:'The Forgotten Carriage',theme:'The people who hold you dear',
    objects:['Empty frame','Unsent letters','The locked chest','Covered chair','Mechanical door'],
    coords:[[12,37],[13,71],[64,70],[92,64],[44,40]],
    secret:'A bundle of envelopes lies under the cover. The handwriting changes from one to the next. The name on every envelope is yours.',
    note:'The dust stops at the door. There are five clean impressions in the lid of the chest.',
    win:'The seams disappear. A bolt draws back and, for the first time tonight, the wheels begin to slow.',
    exit:'Step onto the platform'
  }
];
export const numbers=['I','II','III','IV','V','VI'];
export const fragmentRooms=[0,2,4];
export const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
