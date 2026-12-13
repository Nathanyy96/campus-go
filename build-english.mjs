import { runEditorialCompiler } from './scripts/compile-editorial.mjs';
import { fileURLToPath } from 'node:url';
import {mkdir,copyFile,rm,access} from 'node:fs/promises';
import path from 'node:path';
import {publicEnglishFiles as files} from './public-english.mjs';
// 直接於固定資料包建置；不依賴儲存庫中的舊生成檔。
await runEditorialCompiler(fileURLToPath(new URL('.', import.meta.url)));
await import('./word-bank-check.mjs');
for(const file of files)await access(file);
await rm('dist',{recursive:true,force:true});
for(const file of files){const dest=path.join('dist',file);await mkdir(path.dirname(dest),{recursive:true});await copyFile(file,dest);}
console.log('Static Campus English build: '+files.length+' files');
