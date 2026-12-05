import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ANIME_ART} from './character-art-anime.js';
const html=await readFile(new URL('./index.html',import.meta.url),'utf8');
const script=html.split('<script type="module">')[1].split('</script>')[0].replace("import {ANIME_ART} from './character-art-anime.js';","");
function run(extra){const nodes={app:{innerHTML:''},nav:{innerHTML:''}},handlers={};const doc={querySelector:s=>nodes[s.slice(1)],addEventListener:(k,v)=>handlers[k]=v};const storage={getItem:()=>null,setItem:()=>{}};return new Function('ANIME_ART','document','localStorage','handlers',script+'\n'+extra)(ANIME_ART,doc,storage,handlers);}
test('nine levels and four distinct options',()=>assert.equal(run('return words.length===27&&levels.every((l,i)=>words.filter(w=>w.level===i+1).length===3)&&words.every(w=>new Set([w.word,...w.other.map(o=>o[0])]).size===4&&new Set([w.zh,...w.other.map(o=>o[1])]).size===4);'),true));
test('all six pages render',()=>assert.equal(run('return tabs.every(([p])=>{go(p);return app.innerHTML.includes("<section");});'),true));
test('correct answers persist and unlock initial character',()=>assert.equal(run('go("practice");const w=words[0];for(const t of ["meaning","cloze"]){q={w,t,opts:[[w.word,w.zh],...w.other],chosen:null};answered=false;handlers.click({target:{closest:()=>({dataset:{answer:"0"}})}});}return state.correct===2&&mastered(w)&&state.unlocked.includes("S001-base")&&validate(JSON.parse(JSON.stringify(state))).correct===2;'),true));
test('collection counts only existing index entries',()=>assert.equal(run('return roster.length===49&&roster.flatMap(c=>c.looks).length===75;'),true));
