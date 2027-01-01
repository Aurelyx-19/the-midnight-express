// Self-contained engraving, drawn at print resolution. No external images are
// drawn into the canvas, so the download also works from the local file build.
export const downloadTicket = async (gift) => {
  const { ticket, souvenir } = gift
  const birthday = String(gift.birthdayDate ?? '').trim()
  const age = String(gift.birthdayAge ?? '').trim()
  // An unconfigured birthday must never look like the date the game was played.
  if (document.fonts) {
    await Promise.allSettled(['600 80px Cormorant', '500 60px Caveat'].map(f => document.fonts.load(f)))
  }

  const canvas = document.createElement('canvas')
  canvas.width = 2700
  canvas.height = 1215
  const c = canvas.getContext('2d')
  c.scale(1.5, 1.5)
  const night = '#062529', ink = '#123d3c', teal = '#205550'
  const brass = '#cca461', ivory = '#fae6b1', ochre = '#98682d', red = '#8a3d31'
  const TAU = 2 * Math.PI
  // A repeatable grain and skyline for every copy of the commemorative print.
  let seed = 311226
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  function wash(x1, y1, x2, y2, ...colors) {
    const g = c.createLinearGradient(x1,y1,x2,y2)
    colors.forEach((v,i) => g.addColorStop(i / (colors.length - 1),v))
    return g
  }
  const foil = wash(0,0,1100,620,'#be8c43',ivory,'#c99c55','#fbe8b6','#aa7538')
  function shape(path, fill, stroke, width = 1) {
    const p = typeof path === 'string' ? new Path2D(path) : path
    if (fill) { c.fillStyle = fill; c.fill(p) }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p) }
    return p
  }
  function rect(x,y,w,h,fill,stroke,width) {
    const p = new Path2D()
    p.rect(x,y,w,h)
    return shape(p,fill,stroke,width)
  }
  function dot(x,y,r,fill,stroke,width) {
    const p = new Path2D()
    p.arc(x,y,r,0,TAU)
    return shape(p,fill,stroke,width)
  }
  function line(x,y,u,v,color,width = 1) {
    const p = new Path2D()
    p.moveTo(x,y); p.lineTo(u,v)
    shape(p,null,color,width)
  }
  function local(x,y,sx,sy,draw) {
    c.save()
    c.translate(x,y)
    c.scale(sx,sy)
    draw()
    c.restore()
  }
  function star(x,y,size,color) {
    local(x,y,size,size,() => shape('M0 -1 Q.08 -.08 .75 0 Q.08 .08 0 1 Q-.08 .08 -.75 0 Q-.08 -.08 0 -1',color))
  }
  function divider(x,y,w,color) {
    for (const side of [-1,1]) local(x,y,side,1,() => {
      line(20,0,w,0,color,1.4)
      line(29,4,w-27,4,color,.7)
      dot(15,0,2.4,color)
      star(w,0,5,color)
    })
    star(x,y,12,color)
  }
  const serif = 'Cormorant, Georgia, serif'
  const hand = 'Caveat, "Segoe Print", cursive'
  const sans = '"Trebuchet MS", Arial, sans-serif'
  function label(value,x,y,size,w,color,font=serif,spacing=0,weight=600) {
    const text = String(value ?? '').replace(/\s+/gu,' ').trim()
    c.save()
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = color
    if ('letterSpacing' in c) c.letterSpacing = spacing + 'px'
    const set = px => { c.font = weight + ' ' + px + 'px ' + font }
    set(size)
    const ratio = w / Math.max(1,c.measureText(text).width)
    if (ratio < 1) set(Math.max(18,size * ratio))
    // Draw the whole string at once to retain joined scripts and emoji clusters.
    c.fillText(text,x,y,w)
    c.restore()
  }
  function small(value,x,y,w,color,size=17,spacing=4) {
    label(String(value).toUpperCase(),x,y,size,w,color,sans,spacing)
  }
  function corners(left,right,top,bottom,color) {
    for (const x of [left,right]) for (const y of [top,bottom]) {
      local(x,y,x===left?1:-1,y===top?1:-1,() => {
        shape('M0 86 V46 C0 25 22 42 22 22 C42 22 25 0 46 0 H86 M4 66 Q44 42 41 19 Q40 5 53 8 Q67 11 56 21 Q49 24 49 16 M66 4 Q42 44 19 41 Q5 40 8 53 Q11 67 21 56 Q24 49 16 49',null,color,1.6)
        shape('M9 9 Q29 7 17 17 Q7 29 9 9 M20 34 Q24 21 35 19 Q33 31 20 34',color)
        star(9,9,6,color)
        dot(5,77,2,color); dot(77,5,2,color)
      })
    }
  }

  // Ticket stock and half-round cuts at the center perforation and outer ends.
  const outline = new Path2D('M26 0 H1167 A28 28 0 0 0 1223 0 H1774 Q1800 0 1800 26 V374 A31 31 0 0 0 1800 436 V784 Q1800 810 1774 810 H1223 A28 28 0 0 0 1167 810 H26 Q0 810 0 784 V436 A31 31 0 0 0 0 374 V26 Q0 0 26 0Z')
  c.clip(outline)
  rect(0,0,1800,810,wash(0,0,880,790,night,'#114140','#0b3132',night))
  rect(1195,0,605,810,wash(1195,0,1800,810,'#dfbf89','#fff1cd','#f5deb1','#e1bf86'))
  for (let i=0;i<48000;i++) {
    rect(random()*1800,random()*810,.5+random()*2,.55+random(),random()>.5?'#532b1012':'#fff4ca0e')
  }
  shape(outline,null,brass,10)
  for (const [l,r,col] of [[30,1165,foil],[1225,1770,ochre]]) {
    for (const d of [0,6]) rect(l+d,30+d,r-l-2*d,750-2*d,null,col,d?1:2)
    corners(l+6,r-6,36,774,col)
  }
  c.setLineDash([4,8])
  line(1195,35,1195,775,'#845c33',2.8)
  c.setLineDash([])
  for (const x of [0,1800]) {
    dot(x,405,47,x===0?night:'#efd6a4',x===0?brass:ochre,2)
    dot(x,405,40,null,x===0?brass:ochre)
    // The outline clip leaves the inner notch transparent.
    dot(x,405,31,null,brass,5)
  }

  const mid = 598
  for (const side of [-1,1]) local(mid,85,side,1,() => {
    line(253,0,421,0,brass,1.6)
    line(269,6,381,6,brass)
    star(241,0,8,ivory)
    star(429,0,5,brass)
  })
  small(ticket.line,mid,86,460,ivory,19,5)
  label(souvenir.heading || gift.title,mid,162,88,1010,foil,serif,1)

  // The long landscape panel is a miniature three-colour railway engraving.
  const panel = new Path2D('M126 228 H1069 Q1072 280 1124 283 V569 Q1072 572 1069 624 H126 Q123 572 71 569 V283 Q123 280 126 228 Z')
  c.save()
  c.clip(panel)
  rect(70,228,1060,400,wash(0,228,0,600,'#092a31','#205056','#a38557','#fadea0'))
  for (let i=0;i<122;i++) {
    const x=70+random()*1060, y=229+random()*177
    if (i%11===0) star(x,y,3+random()*5,ivory)
    else dot(x,y,.35+random()*1.1,ivory)
  }
  for (let r=80;r<149;r+=7) dot(823,367,r,null,'#ffdf9238',.9)
  dot(823,367,74,'#ffe4a6',ivory,2)
  for (let y=362;y<441;y+=5) {
    const dx = Math.sqrt(74**2 - (y-367)**2)
    line(823-dx,y,823+dx,y,'#b678395c',.8)
  }
  for (let i=0;i<54;i++) {
    const x = random()*1050, y = 300+random()*180
    line(x,y,x+15+random()*88,y,'#faeab032',.8)
  }
  // Faceted snow fields and engraved shadow lines parallel to each ridge.
  function peak(x,y,w,b,light,dark,snow) {
    const p = new Path2D()
    const ridge = [[-1,b],[-.55,.54],[-.46,.55],[-.21,.17],[-.16,.21],[0,0],[.09,.12],[.18,.15],[.53,.63],[.63,.6],[1,b]]
    ridge.forEach(([a,h],i) => p[i?'lineTo':'moveTo'](x+a*w,h===b?b:y+(b-y)*h))
    p.closePath()
    shape(p,light)
    c.save()
    c.clip(p)
    shape('M'+x+' '+y+'l'+(-w*.08)+' '+(b-y)*.31+' l'+w*.15+' '+(b-y)*.19+' L'+(x-w*.26)+' '+b+' H'+(x+w)+' V'+y+' Z',dark)
    for (let i=0;i<43;i++) {
      const a = x + random()*w*.76, d = y + random()*(b-y)*.78
      line(a,d,a+w*.25,d+(b-y)*.3,'#fae7ac38',1)
    }
    local(x,y,w,b-y,()=>shape('M-.64 .52 L0 -.06 L.55 .41 L.32 .35 L.23 .39 L.1 .19 L.08 .29 L.02 .12 L-.08 .4 L-.13 .28 L-.3 .49 L-.26 .32 L-.51 .62Z',snow))
    c.restore()
  }
  peak(610,332,223,492,'#aa966b','#526e62','#dfc48a')
  peak(305,312,244,503,'#668071','#264e4d','#f3d49a')
  peak(1022,301,248,527,'#668071','#315854','#eac787')
  peak(484,360,210,524,'#486d64','#174043','#d1b17a')
  peak(179,363,213,500,'#3a625d','#1a4545','#ba9e6e')
  shape('M50 401 Q249 454 401 442 T689 451 Q858 463 1134 394 V628 H50Z','#244d49')
  shape('M51 429 Q388 463 562 467 T1137 429 V628 H51Z','#123d3f')
  rect(51,478,1090,146,wash(0,478,0,624,'#aa976d','#315a55','#163d3b'))
  for (let i=0;i<220;i++) {
    const x=80+random()*1090,y=477+random()*150
    line(x,y,x+9+random()*49,y,'#f7e5ad47',1)
  }
  // Stone viaduct with fine brass courses and a narrow running rail.
  for(let x=37;x<1150;x+=124) local(x,532,1,1,() => {
    shape('M0 0 H124 V105 H114 V67 A52 52 0 0 0 10 67 V105 H0Z',night)
    shape('M11 99 V66 A51 51 0 0 1 113 66 V99 M15 99 V66 A47 47 0 0 1 109 66 V99',null,'#c8a366',1.3)
    for(let y=21;y<91;y+=8) line(-8,y,8,y,'#d7b27455',.8)
  })
  rect(60,518,1070,15,night)
  for (const y of [518,524,530,533]) line(58,y,1134,y,brass,y===518?2:1)
  for (let x=60;x<1134;x+=12) line(x,524,x+2,531,brass,.8)

  function wheel(x,r) {
    const y = 517-r
    dot(x,y,r,night,brass,1.5)
    dot(x,y,r-3,null,ochre,.9)
    for (let i=0;i<8;i++) line(x,y,x+Math.cos(i*TAU/8)*(r-2),y+Math.sin(i*TAU/8)*(r-2),brass,.9)
    dot(x,y,2.6,ivory)
  }
  for(let x=95;x<=512;x+=139) local(x,0,1,1,() => {
    rect(0,489,143,7,night)
    rect(3,461,133,39,night,brass,1.5)
    shape('M-1 461 Q0 453 13 453 H128 Q136 453 140 461Z',night,brass,1.5)
    line(4,487,136,487,brass)
    for (let i=0;i<8;i++) {
      rect(9+i*15.5,467,11.5,13,random()>.23?'#f9ce7c':'#735b36')
      line(14.75+i*15.5,467,14.75+i*15.5,480,night,.9)
    }
    for(const n of [17,36,104,123]) wheel(n,8.3)
  })
  // Steam in thin layered ribbons above the boiler.
  const steam = wash(173,0,844,0,'#f6e4b200','#f6e4b243','#f6e4b26b','#f6e4b2a7')
  for (let i=0;i<13;i++) {
    const d = i*1.72, p = new Path2D()
    p.moveTo(842+i*.4,424)
    p.bezierCurveTo(838,390+d,775,399+d,729,369+d)
    p.bezierCurveTo(678,335+d,666,338+d,602,337+d)
    p.bezierCurveTo(505,336+d,476,290+d,395,300+d)
    p.bezierCurveTo(313,311+d,281,262+d,173,278+d)
    shape(p,null,steam,.95)
  }
  rect(649,475,244,25,night,brass,1.3)
  shape('M653 467 L664 457 H713 L724 467Z M650 468 H725 V499 H650Z',night,brass,1.5)
  wheel(664,8); wheel(711,8)
  shape('M729 488 V445 H773 V459 H854 Q870 464 869 488 H879 L899 511 H881 L870 501 H730Z',night,brass,1.5)
  shape('M723 446 L725 440 H778 L781 446Z M789 459 V448 Q797 439 805 448 V459 Z M837 459 V435 L831 423 H855 L849 435 V459 Z',night,brass,1.5)
  rect(736,452,13,15,ivory)
  rect(752,452,13,15,'#edb866')
  line(775,462,775,488,brass,2)
  for (const n of [787,814,835,853]) line(n,460,n,484,brass,1.5)
  line(728,488,880,488,brass,2)
  line(747,471,857,471,brass)
  dot(874,468,5.5,ivory,brass,2)
  shape('M878 466 L1036 442 V486 L878 471Z',wash(878,0,1036,0,'#ffeda978','#ffe58b00'))
  for (const n of [748,784,820]) wheel(n,17)
  for (const n of [851,870]) wheel(n,9)
  line(745,504,820,504,ivory,2.5)
  for (const n of [748,784,820]) dot(n,504,2.8,brass)
  function pine(x,y,h) {
    local(x,y,h,h,() => {
      rect(-.013,-.92,.026,.92,night)
      for (let i=0;i<7;i++) {
        const a=-1+i*.113,w=.058+.021*i
        shape('M0 '+a+' L'+w+' '+(a+.21)+' L0 '+(a+.173)+' L'+(-w)+' '+(a+.21)+'Z',night)
        line(0,a,-w,a+.21,'#548073',.007)
      }
    })
  }
  for (let i=0;i<33;i++) {
    const x=44+random()*1111
    pine(x,642,18+random()*35+Math.pow(Math.abs(x-mid)/535,5)*245)
  }
  c.restore()
  shape(panel,null,foil,3)
  local(mid,426,.986,.965,() => local(-mid,-426,1,1,()=>shape(panel,null,'#eac37c',1)))
  label(souvenir.message,mid,674,43,980,ivory,hand,0,500)
  small(souvenir.edition,mid-235,733,423,brass,17,3.2)
  small('Issued by',mid+104,733,124,brass,16,2.8)
  label(souvenir.issuedBy || gift.sender,mid+315,733,28,260,ivory)
  star(mid,731,12,ivory)

  // The birthday is a display string, so there is no timezone shift or implied year.
  const x = 1497
  small(age ? 'Passenger  ·  Age '+age : 'Passenger',x,89,396,teal,18,5)
  const name = String(gift.recipient).trim().replace(/\s+/gu,' ')
  c.font = '500 60px ' + hand
  const words = name.split(' ')
  if (c.measureText(name).width > 585 && words.length > 1) {
    let best = 1, narrowest = Infinity
    for (let i=1;i<words.length;i++) {
      const width = Math.max(c.measureText(words.slice(0,i).join(' ')).width,
        c.measureText(words.slice(i).join(' ')).width)
      if (width < narrowest) { narrowest = width; best = i }
    }
    label(words.slice(0,best).join(' '),x,134,45,453,ink,hand,0,500)
    label(words.slice(best).join(' '),x,176,45,453,ink,hand,0,500)
  } else label(name,x,155,61,458,ink,hand,0,500)
  divider(x,219,198,ochre)
  const cy = 399
  for(const r of [143,139,126,122]) dot(x,cy,r,null,r===126?red:ochre,r===139?2:1.2)
  for (let i=0;i<120;i++) {
    const a=TAU*i/120, dx=Math.cos(a), dy=Math.sin(a), r=i%5===0?127:131
    line(x+r*dx,cy+r*dy,x+136*dx,cy+136*dy,red,i%5===0?1.8:.85)
  }
  for (const side of [-1,1]) local(x,cy,side,1,() => {
    for (let i=0;i<5;i++) {
      const y=-24+i*12
      shape('M150 '+y+' h'+(76-i*11)+' q-8 8 -21 8 H150Z',i%2?ochre:teal)
    }
  })
  star(x,cy-93,11,red)
  small('Destination',x,cy-59,183,red,14,2.6)
  const destination = souvenir.destination.trim().replace(/\s+/gu,' ')
  const breaks = Array.from(destination.matchAll(/ /g),match=>match.index)
  if (breaks.length && destination.length>8) {
    const midPoint = destination.length / 2
    const cut = breaks.reduce((a,b)=>Math.abs(a-midPoint)<=Math.abs(b-midPoint)?a:b)
    label(destination.slice(0,cut),x,cy-17,43,200,ink)
    label(destination.slice(cut+1),x,cy+22,47,204,ink)
  } else label(destination,x,cy+1,64,213,ink)
  divider(x,cy+57,75,ochre)
  small(souvenir.status,x,cy+87,151,teal,14,2)
  small(birthday ? 'Birthday' : 'Valid for',x,601,448,teal,18,3.4)
  label(birthday || ticket.validity,x,652,45,430,ink)
  divider(x,698,191,ochre)
  small(ticket.number+'  ·  '+ticket.departure,x,735,356,red,17,3)

  const png = await new Promise(resolve => canvas.toBlob(resolve,'image/png'))
  if (!png) throw new Error('The browser could not create a PNG.')
  const link = document.createElement('a')
  const url = URL.createObjectURL(png)
  link.href = url
  link.download = 'The-Midnight-Express-Birthday-Keepsake.png'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
