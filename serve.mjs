import http from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export function serve(folder,port=4173){
  const root=resolve(folder);
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.ttf':'font/ttf','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml'};
  const server=http.createServer((req,res)=>{
    try {
      const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      const file=resolve(root,'.'+(path==='/'?'/index.html':path));
      if(!file.startsWith(root+sep)||!statSync(file).isFile())throw new Error();
      res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
      createReadStream(file).pipe(res);
    } catch {res.writeHead(404);res.end('Page not found');}
  });
  return server.listen(port,'127.0.0.1');
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const server=serve(process.argv.includes('--dist')?'dist':'.',Number(process.env.PORT)||4173);
  server.on('listening',()=>console.log('Local preview http://127.0.0.1:'+server.address().port+'/'));
}
