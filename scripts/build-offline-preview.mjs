// Package the verified static modules into one file that opens without a server.
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const inline=(s)=>s.replace(/^import .*;\r?\n/gm,'').replace(/^export (const|function) /gm,'$1 ').replace(/<\/script(?=[\t\n\f\r />])/gi,'<\\/script');
const dir=resolve('dist');
const files=['editorial-runtime.js','word-bank.js','study-schedule.js','collection-catalog.js'];
const sources=await Promise.all(files.map(f=>readFile(resolve(dir,f),'utf8')));
const index=await readFile(resolve(dir,'index.html'),'utf8');
const slot=/<script type="module">([\s\S]*?)<\/script>/;
if(!slot.test(index))throw Error('未找到網頁入口');
const html=index.replace(slot,(_,body)=>'<script type="module">\n'+[...sources,body].map(inline).join('\n\n')+'\n</script>');
await writeFile(process.argv[2]??'Campus-English-preview.html',html);
