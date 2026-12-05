import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {collectionCatalog} from './collection-catalog.js';
import {restoreReview, recordReview, dueWords} from './study-schedule.js';
import {server} from './server.mjs';
const html=await readFile(new URL('./index.html',import.meta.url),'utf8');
const script=html.split('<script type="module">')[1].split('</script>')[0].replace(/^import .*;$/gm,'');
function run(extra, prior=null){
  const nodes={app:{innerHTML:''},nav:{innerHTML:''}},handlers={};
  const doc={querySelector:s=>nodes[s.slice(1)],addEventListener:(k,v)=>handlers[k]=v};
  let saved=prior;
  const storage={getItem:()=>saved,setItem:(_k,v)=>{saved=v;}};
  return new Function('collectionCatalog','restoreReview','recordReview','dueWords','document','localStorage','handlers','saved',script+'\n'+extra)
    (collectionCatalog,restoreReview,recordReview,dueWords,doc,storage,handlers,()=>saved);
}
test('nine levels and four distinct options',()=>assert.equal(run('return words.length===27&&levels.every((l,i)=>words.filter(w=>w.level===i+1).length===3)&&words.every(w=>new Set([w.word,...w.other.map(o=>o[0])]).size===4&&new Set([w.zh,...w.other.map(o=>o[1])]).size===4);'),true));
test('all six pages render',()=>assert.equal(run('return tabs.every(([p])=>{go(p);return app.innerHTML.includes("<section");});'),true));
test('correct answers persist and unlock initial character',()=>assert.equal(run('go("practice");const w=words[0];for(const t of ["meaning","cloze"]){q={w,t,opts:[[w.word,w.zh],...w.other],chosen:null};answered=false;handlers.click({target:{closest:()=>({dataset:{answer:"0"}})}});}return state.correct===2&&mastered(w)&&state.unlocked.includes("S001-base")&&validate(JSON.parse(JSON.stringify(state))).correct===2;'),true));
test('collection counts only existing index entries',()=>assert.equal(run('return roster.length===49&&roster.flatMap(c=>c.looks).length===75;'),true));
const day=86_400_000;
test('review advances only when due; wrong answer resets interval',()=>{
  const now=1_790_000_000_000;
  const first=recordReview(undefined,true,now);
  assert.deepEqual(first,{stage:1,dueAt:now+day});
  assert.deepEqual(recordReview(first,true,now+1),first);
  const next=recordReview(first,true,now+day);
  assert.deepEqual(next,{stage:2,dueAt:now+4*day});
  const wrong=recordReview(next,false,now+day);
  assert.deepEqual(wrong,{stage:0,dueAt:now+day+600_000});
  assert.deepEqual(dueWords([{word:'apple'}],{apple:{review:wrong}},wrong.dueAt-1),[]);
  assert.equal(dueWords([{word:'apple'}],{apple:{review:wrong}},wrong.dueAt).length,1);
});
test('v0.1 backups keep progress and first review; due session ends after one correct answer',()=>{
  const prior=JSON.stringify({version:1,progress:{apple:{types:['meaning','cloze']}},bookmarks:['apple'],wrong:[],attempts:2,correct:2,unlocked:['S001-base']});
  const result=run(`
    go('review');
    if(!app.innerHTML.includes('到期複習 · 1 字')) throw Error(app.innerHTML);
    const click=(id,dataset={})=>handlers.click({target:{closest:()=>({id,dataset})}});
    click('dueStart');
    if(q?.w.word!=='apple') throw Error('wrong question');
    click('',{answer:String(q.opts.findIndex(o=>o[0]==='apple'))});
    click('next');
    if(!app.innerHTML.includes('到期複習已完成')) throw Error(app.innerHTML);
    return validate(JSON.parse(saved()));
  `,prior);
  assert.deepEqual(result.bookmarks,['apple']);
  assert.equal(result.correct,3);
  assert.ok(result.unlocked.includes('S001-base'));
  assert.ok(result.progress.apple.review.dueAt>Date.now());
});
test('public server serves learning modules but not legacy images, source lists or APIs',async(t)=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base='http://127.0.0.1:'+server.address().port;
  for(const p of ['/','/study-schedule.js','/collection-catalog.js']) assert.equal((await fetch(base+p)).status,200,p);
  for(const p of ['/character-art-anime.js','/assets/characters/anime-v035/S002-W01-anime.png','/.vocabulary-work/candidates/manifest.json','/api/save']) assert.equal((await fetch(base+p)).status,404,p);
});
test('all original sample sentences have Traditional Chinese translations',()=>{
  assert.equal(run('return words.every(w=>/[^\x00-\x7F]/.test(w.translation));'),true);
  assert.match(run("go('vocab');return app.innerHTML;"),/她吃了一顆蘋果/);
});
