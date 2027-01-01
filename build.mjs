// Dependency-free, deliberately narrow bundler for this project's named ES modules.
// Each module gets an isolated closure. Import paths must be local and acyclic.
import { readFileSync as read, writeFileSync as write, mkdirSync, cpSync, statSync } from 'node:fs';
import { posix as path } from 'node:path';
import { gift } from './personalise.js';
const bundled=new Set(), output=[];
function compile(file){
  if(bundled.has(file)) return;
  bundled.add(file);
  const names=[];
  let code=read(file,'utf8').replace(/^import\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"];?/gm,(_,bindings,src)=>{
    const dep=path.join(path.dirname(file),src);
    compile(dep);
    return 'const {'+bindings.replace(/\s+as\s+/g,':')+'}=modules['+JSON.stringify(dep)+'];';
  }).replace(/\bexport\s+(?=(?:const|class|function|let|var)\s+(\w+))/g,(_,n)=>{names.push(n);return ''})
    .replace(/^export\s*\{([^}]+)\};?/gm,(_,list)=>{names.push(...list.trim().replace(/,$/,'').split(','));return ''});
  output.push('modules['+JSON.stringify(file)+']=(()=>{\n'+code+'\nreturn {'+names+'};})();');
}
compile('src/main.js');
for (const a of [...Array.from({length:8},(_,i)=>'assets/scene-'+i+'.webp'),...gift.photos.map(x=>x.file)])statSync(a);
const js='"use strict";\nconst modules=Object.create(null);\n'+output.join('\n');
new Function(js);
const html=read('index.html','utf8').replace(/<script type="module" src="src\/main.js"><\/script>/,'<script src="game.js"></script>')
.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,p)=>'<style>'+read(p,'utf8').replaceAll('../assets/','assets/')+'</style>');
mkdirSync('dist',{recursive:true});
cpSync('assets','dist/assets',{recursive:true});
write('dist/game.js',js);
write('dist/index.html',html);
console.log('Built dist/index.html with '+bundled.size+' modules and local assets.');

if(process.argv.includes('--gift')){
  const files=[...Array.from({length:8},(_,i)=>'assets/scene-'+i+'.webp'),...gift.photos.map(a=>a.file)];
  const archive={};
  const mime={'.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.avif':'image/avif','.gif':'image/gif'};
  for(const file of files){
    const type=mime[path.extname(file).toLowerCase()];
    if(!file.startsWith('assets/')||file.includes('..')||!type)throw Error('Use a local JPEG, PNG, GIF, AVIF or WebP in assets: '+file);
    archive[file]=[type,read(file).toString('base64')];
  }
  // Decode each illustration only once. Short blob URLs keep HTML updates inexpensive.
  const loader='globalThis.__railwayArt=Object.fromEntries(Object.entries('+JSON.stringify(archive)+').map(([name,[type,data]])=>[name,URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type}))]));';
  const licences=['Caveat','Cormorant'].map(n=>read('assets/'+n+'-LICENSE.txt','utf8')).join('\n');
  const portable=html.replace(/url\(['"](assets\/[\w-]+\.ttf)['"]\)/g,(_,p)=>"url('data:font/ttf;base64,"+read(p).toString('base64')+"')")
    .replace('<script src="game.js"></script>',()=>'<script>\n'+(loader+'\n'+js).replace(/<\/script/gi,'<\\/script')+'\n</script>\n<!--\n'+licences.replaceAll('--','—')+'\n-->');
  write('The Midnight Express.html',portable);
  console.log('Created the single-file gift edition.');
}
