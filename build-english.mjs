import './word-bank-check.mjs';
import {mkdir,copyFile,rm,access} from 'node:fs/promises';
import path from 'node:path';
import {publicEnglishFiles as files} from './public-english.mjs';
for(const file of files)await access(file);
await rm('dist',{recursive:true,force:true});
for(const file of files){const dest=path.join('dist',file);await mkdir(path.dirname(dest),{recursive:true});await copyFile(file,dest);}
console.log('Static Campus English build: '+files.length+' files');
