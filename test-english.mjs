import {words, senseKey, contexts, questionCount, choicesFor} from './word-bank.js';
import './word-bank-check.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {restoreReview, recordReview, dueWords} from './study-schedule.js';
import {server} from './server.mjs';
const html=await readFile(new URL('./index.html',import.meta.url),'utf8');
const script=html.split('<script type="module">')[1].split('</script>')[0].replace(/^import .*;$/gm,'');
function run(extra, prior=null){
  const nodes={app:{innerHTML:''},nav:{innerHTML:''}},handlers={};
  const doc={querySelector:s=>nodes[s.slice(1)],addEventListener:(k,v)=>handlers[k]=v};
  let saved=prior;
  const storage={getItem:()=>saved,setItem:(_k,v)=>{saved=v;}};
  return new Function('words','senseKey','contexts','questionCount','choicesFor','restoreReview','recordReview','dueWords','document','localStorage','handlers','saved',script+'\n'+extra)
    (words,senseKey,contexts,questionCount,choicesFor,restoreReview,recordReview,dueWords,doc,storage,handlers,()=>saved);
}
test('nine levels and four distinct options',()=>assert.equal(run('return words.length===6733&&groups.size===5784&&levels.every((l,i)=>words.filter(w=>w.level===i+1&&!w.kind).length===[25,25,25,10,730,728,729,730,727][i])&&words.every(w=>new Set([w.word,...w.other.map(o=>o[0])]).size===4&&new Set([w.zh,...w.other.map(o=>o[1])]).size===4);'),true));
test('all five public pages render',()=>assert.equal(run('return tabs.every(([p])=>{go(p);return app.innerHTML.includes("<section");});'),true));
test('correct answers persist and do not unlock hidden collectibles',()=>assert.equal(run('go("practice");const w=words[0];for(const t of ["meaning","cloze"]){q={w,t,opts:[[w.word,w.zh],...w.other],chosen:null};answered=false;handlers.click({target:{closest:()=>({dataset:{answer:"0"}})}});}return state.correct===2&&mastered(w)&&state.unlocked.length===0&&validate(JSON.parse(JSON.stringify(state))).correct===2;'),true));
test('lobby exposes real study counts and excludes public collection routes',()=>{
 const a=run(`const homeMarkup=app.innerHTML; go('collection'); return [homeMarkup, app.innerHTML===homeMarkup,tabs.length];`);
 assert.match(a[0],/13,754/);assert.match(a[0],/5,784/);assert.match(a[0],/6,733/);assert.match(a[0],/開始練習/);
 assert.doesNotMatch(a[0],/收藏|圖鑑|連續學習|今日學習目標/);
 assert.deepEqual(a.slice(1),[true,5]);
 assert.equal(run(`return (app.innerHTML.match(/data-start-path=/g)||[]).length;`),9);
});
test('saving and re-exporting legacy progress preserves hidden collectible IDs',()=>{
 const prior={version:1,progress:{apple:{types:['cloze']}},bookmarks:['apple'],wrong:[],attempts:1,correct:1,unlocked:['S001-base','arbitrary-old-look'],startLevel:1};
 const result=run(`state.attempts++;save();return JSON.parse(saved());`,JSON.stringify(prior));
 assert.deepEqual(result.unlocked,prior.unlocked);
 assert.deepEqual(result.bookmarks,prior.bookmarks);
});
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
  for(const p of ['/','/study-schedule.js','/word-bank.js','/editorial-runtime.js']) assert.equal((await fetch(base+p)).status,200,p);
  for(const p of ['/collection-catalog.js','/character-art-anime.js','/assets/characters/anime-v035/S002-W01-anime.png','/.vocabulary-work/candidates/manifest.json','/api/save']) assert.equal((await fetch(base+p)).status,404,p);
});
test('all original question-bank sentences have Traditional Chinese translations and hints',()=>{
  assert.equal(run('return words.every(w=>/[^\x00-\x7F]/.test(w.translation)&&w.reason.length>5);'),true);
  assert.match(run("go('vocab');return app.innerHTML;"),/她吃了一顆蘋果/);
});
test('choose an advanced starting level without unlocking or completing lower levels',()=>{
  const state=run(`
    handlers.change({target:{id:'startLevel',value:'8'}});
    go('practice');
    if(q?.w.level!==8)throw Error('not at chosen level');
    go('vocab');
    if(level!==0||!app.innerHTML.includes('apple'))throw Error('word library should retain all levels');
    go('practice');
    if(q?.w.level!==8)throw Error('starting level should persist across pages');
    return validate(JSON.parse(saved()));
  `);
  assert.equal(state.startLevel,8);
  assert.deepEqual(state.unlocked,[]);
  assert.equal(state.attempts,0);
});
test('known words leave all practice queues without counting as correct and can be restored',()=>{
  const raw=JSON.stringify({version:1,progress:{apple:{types:['meaning'],review:{stage:1,dueAt:0}}},bookmarks:['apple'],wrong:['apple'],attempts:1,correct:0,unlocked:[],known:[],startLevel:1});
  const ok=run(`
    const mark=id=>handlers.click({target:{closest:()=>({dataset:{known:id}})}});
    go('vocab');
    mark('apple');
    if(state.attempts!==1||state.correct||state.unlocked.length||total())throw Error('skip gave mastery');
    if(activeDue().length||activeWrong().length)throw Error('skip still queued');
    go('practice');for(let i=0;i<10;i++){newQuestion();if(q.w.word==='apple')throw Error('skip still practiced');}
    state=validate(JSON.parse(saved()));
    go('review');mark('apple');
    return activeDue()[0].word==='apple'&&activeWrong()[0]==='apple'&&state.bookmarks.includes('apple');
  `,raw);
  assert.equal(ok,true);
});
test('all skipped at a selected level produces a safe empty state',()=>{
  assert.equal(run(`
    state.startLevel=1;state.known=words.filter(w=>w.level===1).map(senseKey);go('practice');
    return q===null&&app.innerHTML.includes('可以換一級');
  `),true);
});
test('all 13754 questions render and grade both incorrect and correct selections',()=>{
  const n=run(`
    let count=0;
    const click=i=>handlers.click({target:{closest:()=>({dataset:{answer:String(i)}})}});
    for(const w of words)for(const mode of ['meaning','cloze'])for(let e=0;e<contexts(w).length;e++){
      state=initial();state.startLevel=w.level;
      // 使用真實的單義練習範圍，而不是為每題把其餘詞庫全數標為略過。
      type=mode;page='practice';level=w.level;focusSense=senseKey(w);q=null;
      newQuestion();
      q.e=e;q.opts=choicesFor(w,mode,contexts(w)[e]);render();
      if(q?.w!==w||q.t!==mode||(app.innerHTML.match(/data-answer=/g)||[]).length!==4)throw Error(w.word+' '+mode);
      click(q.opts.findIndex(o=>o[0]!==w.word));
      if(state.correct!==0||state.attempts!==1||!state.wrong.includes(senseKey(w))||!app.innerHTML.includes('解題線索'))throw Error('wrong '+w.word);
      newQuestion();q.e=e;q.opts=choicesFor(w,mode,contexts(w)[e]);click(q.opts.findIndex(o=>o[0]===w.word));
      if(state.correct!==1||state.attempts!==2||state.wrong.includes(senseKey(w))||!app.innerHTML.includes(esc((contexts(w)[e].quiz?.[mode]??contexts(w)[e]).reason)))throw Error('correct '+w.word);
      count++;
    }
    return count;
  `);
  assert.equal(n,13754);
});
test('a second sense stays ungraded when answering, skipping or bookmarking the first',()=>{
  const result=run(`
    const click=(dataset)=>handlers.click({target:{closest:()=>({dataset})}});
    const a=entries.get('charge:bill'), b=entries.get('charge:control');
    click({book:'charge:bill'});
    click({sense:'charge:bill'});
    const first=q.e;
    type='meaning';newQuestion();q.e=first;
    click({answer:String(q.opts.findIndex(o=>o[0]===a.word))});
    if(mastered(a)||state.progress['charge:control'])throw Error('too early or crossed sense');
    type='cloze';newQuestion();
    if(first===q.e)throw Error('second context should be used');
    click({answer:String(q.opts.findIndex(o=>o[0]===a.word))});
    if(!mastered(a)||mastered(b)||total()!==0)throw Error('senses incorrectly counted');
    click({known:'charge:bill'});
    if(!isKnown(a)||isKnown(b))throw Error('skip crossed sense');
    click({sense:'charge:control'});
    if(q?.w!==b)throw Error('lost second sense');
    click({answer:String(q.opts.findIndex(o=>o[0]!==b.word))});
    return validate(JSON.parse(saved()));
  `);
  assert.ok(result.progress['charge:bill'].review);
  assert.deepEqual(result.progress['charge:bill'].examples.slice().sort(),[0,1]);
  assert.ok(result.progress['charge:control'].review);
  assert.deepEqual(result.wrong,['charge:control']);
  assert.deepEqual(result.bookmarks,['charge:bill']);
  assert.deepEqual(result.known,['charge:bill']);
});
test('same-spelling senses are meaningful distractors, never duplicate cloze answers',()=>{
  const penalty=words.find(w=>w.id==='sanction:penalty');
  const permit=words.find(w=>w.id==='sanction:approval');
  assert.ok(choicesFor(penalty,'meaning').some(o=>o[1]===permit.zh&&o[0]!==penalty.word));
  assert.equal(choicesFor(penalty,'cloze').filter(o=>o[0]==='sanction').length,1);
  for(const w of words)assert.equal(new Set(choicesFor(w,'meaning').map(o=>o[1])).size,4);
});

test('same-headword drill alternates senses without including skipped senses or unrelated words',()=>{
  assert.equal(run(`
    const click=(dataset)=>handlers.click({target:{closest:()=>({dataset})}});
    go('vocab');query='commission';render();
    if((app.innerHTML.match(/data-practice-word="commission"/g)||[]).length!==1)throw Error('missing or repeated group control');
    click({practiceWord:'commission'});
    if(!app.innerHTML.includes('混練 commission')||q?.w.word!=='commission')throw Error('no group drill');
    const first=senseKey(q.w);
    newQuestion();
    const second=senseKey(q.w);
    if(first===second||q.w.word!=='commission')throw Error('did not alternate');
    for(const word of words.filter(w=>w.word==='commission'&&senseKey(w)!==second))click({known:senseKey(word)});
    for(let i=0;i<4;i++){newQuestion();if(senseKey(q?.w)!==second)throw Error('included skipped sense');}
    click({known:second});
    if(q!==null||!app.innerHTML.includes('目前沒有符合範圍'))throw Error('leaked outside word');
    click({page:'practice'});
    return q!==null&&q.w.word!=='commission';
  `),true);
});

test('homepage path cards start and remember the selected advanced group',()=>{
  const result=run(`
    if(!app.innerHTML.includes('今天，讀懂')||!app.innerHTML.includes('data-start-path="9"'))throw Error('missing home group choices');
    const click=d=>handlers.click({target:{closest:()=>({dataset:d})}});
    click({startPath:'9'});
    if(page!=='practice'||level!==9||q?.w.level!==9||state.startLevel!==9)throw Error('wrong group');
    if(state.attempts!==0)throw Error('starting a lesson must not count as an answer');
    click({page:'home'});
    if(!app.innerHTML.includes('data-start-path="9" aria-current="true"'))throw Error('choice lost');
    click({startPath:'999'});
    if(page!=='home'||state.startLevel!==9)throw Error('invalid path applied');
    return JSON.parse(saved()).startLevel;
  `);
  assert.equal(result,9);
});
test('homepage prioritizes due review without polluting or restricting the saved starting level',()=>{
  const result=run(`
    state.startLevel=9;
    const w=words.find(w=>w.level===1);
    state.progress[senseKey(w)]={types:['meaning'],examples:[0],review:{stage:1,dueAt:Date.now()-1000}};
    render();
    if(!app.innerHTML.includes('id="dueStart"'))throw Error('missing review entry');
    handlers.click({target:{closest:()=>({id:'dueStart',dataset:{}})}});
    return [page,reviewMode,q?.w.level,state.startLevel];
  `);
  assert.deepEqual(result,['practice','due',1,9]);
});
test('vocabulary renders at most forty complete headword groups and searches the full bank after paging',()=>{
  const result=run(`
    const click=d=>handlers.click({target:{closest:()=>({dataset:d})}});
    const count=()=>app.innerHTML.split('class="headword-card"').length-1;
    go('vocab');
    const first=count();
    click({vocabPage:'1'});
    if(vocabPage!==1||!app.innerHTML.includes('第 41–80 個詞條'))throw Error('page did not advance');
    const word=words.at(-1);
    handlers.input({target:{id:'search',value:word.word}});
    if(vocabPage!==0||!app.innerHTML.includes('data-sense="'+senseKey(word)+'"'))throw Error('full search did not reset');
    handlers.change({target:{id:'level',value:'1'}});
    if(vocabPage!==0||!app.innerHTML.includes('沒有符合的詞條'))throw Error('level filter failed');
    return first;
  `);
  assert.equal(result,40);
});

test('phrases stay after words in the same vocabulary and use the same search',()=>{
  assert.equal(run(`
    go('vocab');const origin=page;
    handlers.click({target:{closest:()=>({id:'jumpExpressions',dataset:{}})}});
    if(page!==origin||!app.innerHTML.includes('片語與慣用語')||!app.innerHTML.includes('for instance'))throw Error('jump');
    query='as long as';vocabPage=0;render();
    return expressionStart>0&&vocabGroups.slice(expressionStart).every(g=>g.expression)&&
      (app.innerHTML.match(/data-sense="as long as:/g)||[]).length===3&&app.innerHTML.includes('短例句')&&app.innerHTML.includes('長例句');
  `),true);
});
test('collocations are searchable and different question types have distinct stems',()=>{
  assert.equal(run(`
    go('vocab');query='interested in';render();
    const w=entries.get('interested:curious');
    const search=app.innerHTML.includes('interested:curious')&&app.innerHTML.includes('名詞或動名詞');
    focusSense=w.id;page='practice';type='meaning';q=null;newQuestion();render();
    const a=app.innerHTML.includes('learning ceramics');
    type='cloze';q=null;newQuestion();render();
    return search&&a&&app.innerHTML.includes('local history');
  `),true);
});

test('每頁以完整詞條分組，所有 5,784 個詞條與 6,733 個義項各只出現一次',()=>{
 const counts=run(`
   const seenHeads=new Set(),seenSenses=new Set();
   go('vocab');
   const n=Math.ceil(vocabGroups.length/VOCAB_PAGE_SIZE);
   for(let i=0;i<n;i++){
     vocabPage=i;render();
     const heads=[...app.innerHTML.matchAll(/data-headword="([^"]+)"/g)].map(m=>m[1]);
     const senses=[...app.innerHTML.matchAll(/data-sense-row="([^"]+)"/g)].map(m=>m[1]);
     if(heads.length!==Math.min(40,vocabGroups.length-i*40))throw Error('page has the wrong group count');
     for(const h of heads){if(seenHeads.has(h))throw Error('duplicate headword '+h);seenHeads.add(h);}
     for(const s of senses){if(seenSenses.has(s))throw Error('duplicate sense '+s);seenSenses.add(s);}
   }
   const ids=new Set(words.map(w=>esc(senseKey(w))));
   return [seenHeads.size,seenSenses.size,[...ids].every(id=>seenSenses.has(id)),vocabGroups.filter(g=>g.senses.length>1).length];
 `);
 assert.deepEqual(counts,[5784,6733,true,753]);
});

test('同一片語各義相連，只給一個標題、發音和混練；中文釋義也找得到整組',()=>{
 const r=run(`
   go('vocab');query='　AS   LONG AS　';render();
   const card=app.innerHTML.match(/<article class="headword-card" data-headword="as long as">[\\s\\S]*?<\\/article>/)?.[0];
   if(!card)throw Error('missing phrase');
   const group=groups.get('as long as');
   const gloss=group.at(-1).zh;
   const found=vocabResults(group.at(-1).level,gloss).find(g=>g.key==='as long as');
   return [card,group.length,found?.senses.length,found?.matching.has(senseKey(group.at(-1))),groupKey('ice-cream')===groupKey('ice cream')];
 `);
 assert.equal((r[0].match(/<h3 /g)||[]).length,1);
 assert.equal((r[0].match(/data-speak=/g)||[]).length,1);
 assert.equal((r[0].match(/data-practice-word=/g)||[]).length,1);
 for(const tool of ['data-sense-row=','data-book=','data-known=','短例句','長例句'])assert.equal(r[0].split(tool).length-1,3,tool);
 assert.deepEqual(r.slice(1),[3,3,true,false]);
});

test('跨級篩選保留全組，只標符合義；混練不遺失其他級別的未略過義',()=>{
 const r=run(`
  const data=d=>handlers.click({target:{closest:()=>({dataset:d})}});
  go('vocab');query='interested';level=6;vocabLevel=6;render();
  const g=vocabResults(6,'interested').find(g=>g.key==='interested');
  if(!g||g.senses.length!==2||g.matching.size!==1||!app.innerHTML.includes('跨級詞條'))throw Error('cross-level rendering');
  data({practiceWord:'interested'});const a=q.w.level;
  newQuestion();const b=q.w.level;
  handlers.click({target:{closest:()=>({id:'backToBank',dataset:{}})}});
  return [a,b,level].map(Number);
 `);
 assert.deepEqual(r.slice(0,2).sort(),[4,6]);
 assert.equal(r[2],6);
});

test('舊單義收藏及進度依原 ID 保留，新練習不覆寫同詞另一義',()=>{
 const legacy={version:1,progress:{'sanction:approval':{types:['cloze'],examples:[0]}},bookmarks:['sanction:approval'],known:['sanction:penalty'],wrong:[],attempts:1,correct:1,unlocked:['S001-base']};
 const r=run(`
  const click=d=>handlers.click({target:{closest:()=>({dataset:d})}});
  go('vocab');query='sanction';render();
  if(!app.innerHTML.includes('data-book="sanction:approval" aria-pressed="true"'))throw Error('bookmark changed');
  click({practiceWord:'sanction'});
  const members=words.filter(w=>w.word==='sanction'&&!isKnown(w)).map(senseKey);
  const seen=new Set();for(let i=0;i<members.length;i++){seen.add(senseKey(q.w));newQuestion();}
  if(seen.size<2||[...seen].some(k=>!members.includes(k)))throw Error('mixed practice leaked or failed to alternate');
  for(const k of members){click({sense:k});if(senseKey(q?.w)!==k)throw Error('did not open expected individual sense');}
  click({sense:'sanction:approval'});if(q?.w.id!=='sanction:approval')throw Error('did not target own sense');
  click({answer:String(q.opts.findIndex(o=>o[0]==='sanction'))});
  return JSON.parse(saved());
 `,JSON.stringify(legacy));
 assert.deepEqual(r.bookmarks,legacy.bookmarks);
 assert.deepEqual(r.known,legacy.known);
 assert.deepEqual(r.unlocked,legacy.unlocked);
 assert.ok(r.progress['sanction:approval']);
 assert.equal(r.progress['sanction:penalty'],undefined);
});
