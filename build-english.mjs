import {mkdir,copyFile,rm,access} from 'node:fs/promises';
import path from 'node:path';
import {ANIME_ART} from './character-art-anime.js';
const files=new Set(['index.html','character-art-anime.js']);
for(const a of Object.values(ANIME_ART))for(const f of [a.fullbody,a.outfits?.date,a.outfits?.home])if(typeof f==='string'&&/^assets\/characters\/anime-v035\/[A-Za-z0-9._-]+\.png$/.test(f))files.add(f);
for(const file of files)await access(file);
await rm('dist',{recursive:true,force:true});
for(const file of files){const dest=path.join('dist',file);await mkdir(path.dirname(dest),{recursive:true});await copyFile(file,dest);}
console.log('Static Campus English build: '+files.size+' files');
