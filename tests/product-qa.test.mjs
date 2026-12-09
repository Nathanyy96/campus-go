import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {words,senseKey,contexts,questionCount,choicesFor} from '../word-bank.js';
import {collectionCatalog} from '../collection-catalog.js';
import {restoreReview,recordReview,dueWords} from '../study-schedule.js';

const source=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  .split('<script type="module">')[1].split('</script>')[0].replace(/^import .*;$/gm,'');
const deps={words,senseKey,contexts,questionCount,choicesFor,collectionCatalog,restoreReview,recordReview,dueWords};
function site(extra, store=new Map(), window={}, callbacks={}){
  const nodes={app:{innerHTML:''},nav:{innerHTML:''},speechStatus:{textContent:''}};
  const handlers={}, document={querySelector:s=>nodes[s.slice(1)],addEventListener:(t,cb)=>{handlers[t]=cb;}};
  const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  return new Function(...Object.keys(deps),'document','localStorage','window','SpeechSynthesisUtterance','speechSynthesis','handlers','nodes','callbacks',source+'\n'+extra)
    (...Object.values(deps),document,localStorage,window,window.SpeechSynthesisUtterance,window.speechSynthesis,handlers,nodes,callbacks);
}
const click='const click=(id,dataset={})=>handlers.click({target:{closest:()=>({id,dataset})}});';
const input='const input=(id,value)=>handlers.input({target:{id,value,selectionStart:null,selectionEnd:null}});';
const change='const change=(id,value)=>handlers.change({target:{id,value}});';
test('隱藏中文後不顯示搭配、語域或譯文，保留英文例句',()=>{
  const html=site(click+input+`
    go('vocab');input('search','interested');click('hide');
    return app.innerHTML;`);
  assert.match(html,/interested in photography/);
  assert.doesNotMatch(html,/名詞或動名詞|語域：|class="translation"|對……感興趣/);
});
test('重開單字庫維持隱藏、搜尋和級別，不更動主紀錄',()=>{
  const store=new Map();
  const progress=JSON.stringify({version:1,progress:{apple:{types:['cloze']}},bookmarks:[],wrong:[],attempts:1,correct:1,unlocked:[],startLevel:1});
  store.set('campus-english-v01',progress);
  site(click+input+change+`
    go('vocab');change('level','9');input('search','sanc');click('hide');
    go('practice');if(level!==1)throw Error('詞庫級別不應蓋過題庫');`,store);
  assert.deepEqual(site("go('vocab');return [level,query,hide,state.attempts];",store),[9,'sanc',true,1]);
  assert.equal(store.get('campus-english-v01'),progress);
});
test('從進階混練或單義返回同一級別，不改首頁預設',()=>{
  const result=site(click+`
    state.startLevel=1;
    go('vocab');click('',{practiceWord:'sanction'});click('backToBank');
    if(focusWord||focusSense||q?.w.level!==9||level!==9)throw Error('混練返回錯誤');
    go('vocab');click('',{sense:'interested:curious'});const n=level;click('backToBank');
    return [n,level,q?.w.level,focusSense,state.startLevel];`);
  assert.deepEqual(result,[4,4,4,null,1]);
});
test('答對最後一個錯題後使用貼合情境的完成文案',()=>{
  const html=site(click+`
    state.wrong=['apple'];click('reviewStart');
    click('',{answer:String(q.opts.findIndex(o=>o[0]==='apple'))});click('next');
    return app.innerHTML;`);
  assert.match(html,/錯題已練完/);
  assert.doesNotMatch(html,/加回已略過/);
});
test('單字庫詞性顯示繁中，也保留 n. 等 abbrev 搜尋',()=>{
  const r=site(input+`
    go('vocab');const a=app.innerHTML;
    input('search','n.');return [a,/apple/.test(app.innerHTML)];`);
  assert.match(r[0],/data-headword="apple"[^]*?<h3 lang="en">apple<\/h3>[^]*?<span class="sense-pos">名詞<\/span>/);
  assert.equal(r[1],true);
});
test('發音有開始、播放、結束、失敗回饋',()=>{
  const callbacks={utterance:null};
  const window={SpeechSynthesisUtterance:class{constructor(word){this.text=word;}},speechSynthesis:{
    cancel(){},speak(u){callbacks.utterance=u;}}};
  const r=site(click+`
    go('vocab');click('',{speak:'apple'});
    const p=[nodes.speechStatus.textContent];callbacks.utterance.onstart();
    p.push(nodes.speechStatus.textContent);callbacks.utterance.onerror({error:'synthesis-failed'});
    p.push(nodes.speechStatus.textContent);click('',{speak:'borrow'});
    callbacks.utterance.onstart();callbacks.utterance.onend();p.push(nodes.speechStatus.textContent);
    return p;`,new Map(),window,callbacks);
  assert.deepEqual(r,['準備發音：apple','播放中：apple','無法播放 apple，請確認瀏覽器有可用的英文語音。','發音結束：borrow']);
});
