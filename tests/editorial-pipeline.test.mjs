import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {applyAuditedReasonOverlays,compileEditorial,runEditorialCompiler,renderEditorialRuntime} from '../scripts/compile-editorial.mjs';

const original='Campus English 原創';
const entry=(word='take place',slug='happen')=>({
  id:word+':'+slug,word,pos:'固定動詞片語',zh:'發生；舉行',level:5,kind:'固定片語',register:'中性',
  pattern:'活動 + take place',provenance:original,
  studyExamples:[['The concert will take place on Friday.','音樂會週五舉行。'],
    ['Because the main hall is being renovated, the ceremony will take place in the courtyard instead.','因為大禮堂正在整修，典禮改在中庭舉行。']]
});
const pair=(id='take-place-01',senseId='take place:happen')=>({
  id,senseId,provenance:{origin:original},
  meaning:{sentence:'When will the awards ceremony ___?',translation:'頒獎典禮何時舉行？',reason:'問的是活動舉行的時間。'},
  cloze:{sentence:'The event will ___ outdoors if the weather permits.',translation:'如果天氣許可，活動會在戶外舉行。',reason:'空格表示這場活動將在戶外舉行。'},
  other:[['look up','查詢'],['break down','壞掉'],['hand out','發放']]
});

test('independent packs join by sense without fabricating unfinished questions',()=>{
  const complete=entry();
  const pending=entry('look forward to','anticipate');
  pending.studyExamples=[['I look forward to it.','我很期待。'],
    ['Our volunteers look forward to meeting new neighbors at the park on Saturday.','志工們期待週六在公園裡認識新鄰居。']];
  const input=pair();
  const out=compileEditorial({entries:[complete,pending],questions:[input]});
  assert.deepEqual(out.pending,[pending.id]);
  assert.equal(out.rows.length,1);
  const [row]=out.rows;
  assert.equal(row.id,complete.id);
  assert.deepEqual(row.studyExamples,complete.studyExamples);
  assert.deepEqual(row.quiz,{meaning:input.meaning,cloze:input.cloze});
  assert.equal(row.sentence,input.cloze.sentence);
  assert.equal(row.pairId,input.id);
  assert.deepEqual(row.other,input.other);
  assert.equal('provenance' in row,false);
  assert.deepEqual(out.duplicates,[]);
});

test('additional pairs attach as question contexts',()=>{
  const p=pair('take-place-02');
  p.meaning.sentence='The exhibition will ___ next month.';
  p.cloze.sentence='Do you know where the conference will ___?';
  const {rows:[row]}=compileEditorial({entries:[entry()],questions:[pair(),p]});
  assert.equal(row.examples[0].pairId,p.id);
  assert.deepEqual(row.examples[0].quiz,pickQuestions(p));
});

function pickQuestions({meaning,cloze}){return {meaning,cloze};}

test('audited corrections guard the frozen Meaning reason and preserve all other question data',()=>{
  const q=pair(),unchanged=structuredClone(q);
  const row={pairId:q.id,mode:'meaning',previousReason:q.meaning.reason,reason:'此處問頒獎典禮的時間，不是物件發放的時間。'};
  const [patched]=applyAuditedReasonOverlays([q],[row]);
  assert.deepEqual(patched,{...q,meaning:{...q.meaning,reason:row.reason}});
  assert.deepEqual(q,unchanged);
  assert.throws(()=>applyAuditedReasonOverlays([q],[{...row,mode:'cloze'}]),/only visible Meaning/);
  assert.throws(()=>applyAuditedReasonOverlays([q],[{...row,previousReason:'不符'}]),/unexpected previous reason/);
  assert.throws(()=>applyAuditedReasonOverlays([q],[{...row,pairId:'missing'}]),/unexpected previous reason/);
  assert.throws(()=>applyAuditedReasonOverlays([q],[{...row,cloze:q.cloze}]),/unexpected cloze/);
});

test('legacy overlays preserve IDs and use append-only question contexts',()=>{
  const old={word:'take place',zh:'發生；舉行',id:'take place',examples:[{sentence:'An older sentence ___ here.'}]};
  const meta={...entry(),id:old.id};
  const {rows,metadata}=compileEditorial({entries:[meta],questions:[pair('legacy-new-pair',old.id)],legacySenses:new Map([[old.id,old]])});
  assert.deepEqual(rows,[]);
  assert.deepEqual(old.examples,[{sentence:'An older sentence ___ here.'}]);
  assert.deepEqual(Object.keys(metadata[old.id]).sort(),['extraExamples','kind','pattern','register','studyExamples']);
  assert.equal(metadata[old.id].extraExamples[0].pairId,'legacy-new-pair');
  assert.throws(()=>compileEditorial({entries:[meta]}),/invalid sense ID/);
});

test('reject duplicate IDs, unknown targets, malformed forms and normalized option duplicates',()=>{
  const e=entry(), p=pair();
  const run=(entryRows,questionRows)=>compileEditorial({entries:entryRows,questions:questionRows});
  assert.throws(()=>run([e,e],[p]),/duplicate sense ID/);
  assert.throws(()=>run([e],[p,p]),/duplicate ID/);
  assert.throws(()=>run([e],[{...p,senseId:'unknown:sense'}]),/unknown sense/);
  assert.throws(()=>run([e],[{...p,other:[...p.other.slice(0,2),['LOOK UP','不同意思']]}]),/duplicate option/);
  assert.throws(()=>run([e],[{...p,other:[...p.other.slice(0,2),['move on','發生；舉行']]}]),/duplicate option/);
  assert.throws(()=>run([e],[{...p,extra:'oops'}]),/unexpected extra/);
  assert.throws(()=>run([e],[{...p,meaning:{...p.meaning,sentence:'Two ___ different ___ blanks.'}}]),/one exact ___ blank/);
  assert.throws(()=>run([e],[{...p,meaning:{...p.meaning,sentence:'An oversized ____ blank.'}}]),/one exact ___ blank/);
  assert.throws(()=>run([e],[{...p,meaning:{...p.meaning,sentence:p.cloze.sentence.toUpperCase()}}]),/stems must differ/);
  assert.throws(()=>run([{...e,studyExamples:[...e.studyExamples].reverse()}],[p]),/second study example must be longer/);
});

test('normalized completed-sentence duplicates are reported across distinct pairs',()=>{
  const p=pair(), next=pair('take-place-02');
  next.meaning.sentence=p.meaning.sentence.toUpperCase();
  next.cloze.sentence='Do you know where the conference will ___?';
  const {duplicates}=compileEditorial({entries:[entry()],questions:[p,next]});
  assert.deepEqual(duplicates,[{first:p.id+'/meaning',second:next.id+'/meaning'}]);
});

test('CLI roundtrip generates a deterministic module and rejects stale data',async t=>{
  const root=await mkdtemp(join(tmpdir(),'campus-editorial-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  for(const kind of ['entries','questions']) await mkdir(join(root,'editorial',kind),{recursive:true});
  await writeFile(join(root,'word-bank.js'),"import './editorial-runtime.js';\nconst legacyWords = [\n{word:'old',zh:'舊的'}\n];\n");
  await writeFile(join(root,'editorial','entries','seed.json'),JSON.stringify([entry()]));
  await writeFile(join(root,'editorial','questions','seed.json'),JSON.stringify([pair()]));
  const out=await runEditorialCompiler(root);
  assert.equal(out.rows.length,1);
  const dest=join(root,'editorial-runtime.js');
  const originalText=await readFile(dest,'utf8');
  assert.match(originalText,/export const editorialRows/);
  assert.match(originalText,/take place:happen/);
  await runEditorialCompiler(root,{check:true});
  await writeFile(dest,'// stale');
  await assert.rejects(runEditorialCompiler(root,{check:true}),/out of date/);
  await runEditorialCompiler(root);
  assert.equal(await readFile(dest,'utf8'),originalText);
  await writeFile(join(root,'editorial','questions','seed.json'),JSON.stringify([pair(),{
    ...pair('duplicate-02'),cloze:{...pair().cloze,sentence:'Do you know where the conference will ___?'}
  }]));
  await assert.rejects(runEditorialCompiler(root),/duplicate editorial sentences/);
  assert.equal(await readFile(dest,'utf8'),originalText);
});

test('大型同欄位詞庫減少重複欄名，重建物件和備用欄位不變',async()=>{
  const rows=Array.from({length:200},(_,i)=>({senseId:'s:'+i,headword:'字'+i,longUsageLabel:'原創搭配',choices:[i,false,null]}));
  const metadata={old:{level:2}},pending=['later'];
  const render=rows=>renderEditorialRuntime({rows,metadata,pending});
  const data=source=>'data:text/javascript;base64,'+Buffer.from(source).toString('base64');
  const optimized=render(rows);
  assert.match(optimized,/const rowKeys/);
  const run=await import(data(optimized));
  assert.deepEqual(run.editorialRows,rows);
  assert.equal(Object.getPrototypeOf(run.editorialMetadata),null);
  assert.deepEqual({...run.editorialMetadata},metadata);
  assert.deepEqual(run.editorialPending,pending);
  assert.ok(Buffer.byteLength(optimized)<Buffer.byteLength(JSON.stringify(rows)));
  for (const mixed of [[], [...rows,{different:true}], [...rows,{...rows[0],headword:undefined}]]) {
    const s=render(mixed);
    assert.doesNotMatch(s,/const rowKeys/);
    assert.deepEqual((await import(data(s))).editorialRows,JSON.parse(JSON.stringify(mixed)));
  }
});


test('大型題庫只儲存一次完全相同的克漏字欄位，匯入保持原物件',async()=>{
  const rows=Array.from({length:120},(_,i)=>{
    const cloze={sentence:'Sentence for '+i+' with a gap ___ and no duplicated output.',
      translation:'含一個空白的原創題目 '+i+'，譯文與頂層欄位一模一樣。',reason:'解題原因 '+i};
    return {id:'sense:'+i,...cloze,quiz:{meaning:{...cloze,sentence:'Different ___ prompt '+i},cloze},optional:null};
  });
  const render=rows=>renderEditorialRuntime({rows,metadata:{},pending:[]});
  const load=code=>import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
  const optimized=render(rows),wide=JSON.stringify(rows);
  assert.match(optimized,/const clozeKeys/);
  assert.ok(Buffer.byteLength(optimized)<Buffer.byteLength(wide)*0.92);
  assert.deepEqual((await load(optimized)).editorialRows,rows);
  const mismatch=[...rows.slice(0,119),{...rows.at(-1),reason:'另有用途的頂層解析'}];
  assert.doesNotMatch(render(mismatch),/const clozeKeys/);
  assert.deepEqual((await load(render(mismatch))).editorialRows,mismatch);
});

test('13:00 editorial audit preserves the action, technique and hardware distinctions', async () => {
  const wb=await import('../word-bank.js');
  const index=new Map(wb.words.map(w=>[wb.senseKey(w),w]));
  const back=index.get('backwash:reverse-water-flow-through-filter');
  assert.ok(back);assert.match(back.quiz.cloze.sentence,/___ the filter/);
  assert.match(back.quiz.cloze.reason,/相反/);
  assert.equal(wb.choicesFor(back,'cloze')[0][0],'backwash');
  const crumbs=index.get('breadcrumbs:main');
  assert.match(crumbs.quiz.meaning.sentence,/crushing several slices of dry bread/);
  const flip=index.get('flip-up lenses:main');
  assert.doesNotMatch(flip.quiz.cloze.reason,/前一句/);
  assert.match(flip.quiz.cloze.reason,/鉸鏈/);
  const calc=index.get('stroke rate:main');
  assert.equal(wb.choicesFor(calc,'cloze')[0][1],calc.zh);
});

test('固定兩題型簡化欄位，保留物件順序與含自訂回饋的原始結構',async()=>{
  const rows=Array.from({length:120},(_,i)=>{
    const c={sentence:'Pick one ___ '+i+'.',translation:'有一個空格。',reason:'辨認正確搭配。'};
    return {id:'entry:'+i,...c,quiz:{meaning:{...c,sentence:'A separate ___ cue '+i+'.'},cloze:c},nullable:null};
  });
  const load=async list=>{
    const code=renderEditorialRuntime({rows:list,metadata:{},pending:[]});
    return [code,(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).editorialRows];
  };
  const [code,actual]=await load(rows);
  assert.match(code,/const quizModes/);
  assert.deepEqual(actual,rows);
  assert.deepEqual(Object.keys(actual[0].quiz.meaning),Object.keys(rows[0].quiz.meaning));
  const extra=structuredClone(rows);
  extra[0].quiz.meaning.optionFeedback=[['wrong','錯','語境不合']];
  const [fallback,original]=await load(extra);
  assert.doesNotMatch(fallback,/const quizModes/);
  assert.deepEqual(original,extra);
});

test('兩種題型共用完全一致的文字時不重複儲存，不同解析仍保留',async()=>{
  const rows=Array.from({length:120},(_,i)=>{
    const cloze={sentence:'Choose ___ in this new sentence '+i+'.',translation:'替這個句子選一個答案。',reason:'請從前後文判斷，依照提示找出唯一合適的答案。'};
    const meaning={...cloze,sentence:'What does ___ mean in sample '+i+'?',reason:i%2?'請找出在這句話裡最合適的字義。':cloze.reason};
    return {id:'word:meaning-'+i,...cloze,quiz:{meaning,cloze}};
  });
  const code=renderEditorialRuntime({rows,metadata:{},pending:[]});
  assert.match(code,/const quizModes/);
  assert.equal(code.match(/請從前後文判斷，依照提示找出唯一合適的答案。/g)?.length,120);
  const actual=(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).editorialRows;
  assert.deepEqual(actual,rows);
  assert.deepEqual(Object.keys(actual[0].quiz.meaning),Object.keys(rows[0].quiz.meaning));
});
