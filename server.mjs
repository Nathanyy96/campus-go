import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {ANIME_ART} from './character-art-anime.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const publicFiles = new Set(['index.html','character-art-anime.js']);
for (const a of Object.values(ANIME_ART)) {
  for (const file of [a.fullbody,a.outfits?.date,a.outfits?.home]) {
    if (typeof file === 'string' && /^assets\/characters\/anime-v035\/[A-Za-z0-9._-]+\.png$/.test(file)) publicFiles.add(file);
  }
}
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png'};
export const server = http.createServer(async (req,res) => {
  res.setHeader('X-Content-Type-Options','nosniff');
  if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405);return res.end();}
  try {
    const u=new URL(req.url,'http://localhost');
    const name=u.pathname==='/'?'index.html':decodeURIComponent(u.pathname.slice(1));
    if (!publicFiles.has(name)) {res.writeHead(404);return res.end('Not found');}
    const body=await readFile(path.join(root,name));
    res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream','Content-Length':body.length,'Cache-Control':name.endsWith('.png')?'public, max-age=3600':'no-cache'});
    return res.end(req.method==='HEAD'?undefined:body);
  } catch {res.writeHead(404);return res.end('Not found');}
});
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  server.listen(Number(process.env.PORT)||10000,'0.0.0.0',()=>console.log('Campus English is ready'));
}
