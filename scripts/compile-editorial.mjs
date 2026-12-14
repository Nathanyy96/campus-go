import {readFile,readdir,writeFile,rename,rm} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';

const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/gu,' ').trim();
const stemKey = s => normalize(s).replace(/[\p{P}\p{S}]+/gu,' ').replace(/\s+/gu,' ').trim();
const fail = (where,issue) => { throw new Error(where+': '+issue); };
const record = (value,fields,where) => {
  if(!value || typeof value!=='object' || Array.isArray(value)) fail(where,'expected an object');
  for(const k of fields) if(!Object.hasOwn(value,k)) fail(where,'missing '+k);
  for(const k of Object.keys(value)) if(!fields.includes(k)) fail(where,'unexpected '+k);
};
const str = (value,where) => {
  if(typeof value!=='string'||!value.length||value!==value.trim()||/[\p{Cc}\p{Cf}]/u.test(value)) fail(where,'expected nonempty single-line text');
};
const isArray = (value,where) => {
  if(!Array.isArray(value)) fail(where,'expected an array');
};
const provenance = (value,where) => {
  if(typeof value==='string') return str(value,where);
  if(!value||typeof value!=='object'||Array.isArray(value)||!Object.keys(value).length) fail(where,'expected provenance description or evidence object');
  for(const [k,v] of Object.entries(value)) str(v,where+'.'+k);
};
const tuple = (value,where) => {
  if(!Array.isArray(value)||value.length!==2) fail(where,'expected a two-string tuple');
  value.forEach((v,i)=>str(v,where+'['+i+']'));
};
const metaFields = ['kind','register','pattern','studyExamples'];
const entryFields = ['id','word','pos','zh','level',...metaFields,'provenance'];
const questionFields = ['id','senseId','meaning','cloze','other','provenance'];
const quizFields = ['sentence','translation','reason'];
const lemmaPattern = /^[a-z0-9]+(?:[ '-][a-z0-9]+)*$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const pairIdPattern = /^[a-z0-9]+(?:[-_:/.][a-z0-9]+)*$/;
const englishWordCount = s => (s.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)||[]).length;
const objectFields = (o,keys) => Object.fromEntries(keys.map(k=>[k,o[k]]));
const legacyMap = input => input instanceof Map ? new Map(input) :
  new Map(input.map(w=>[w.id??w.word,w]));

export function compileEditorial({entries=[],questions=[],legacySenses=[]}={}) {
  isArray(entries,'entries'); isArray(questions,'questions');
  const legacy=legacyMap(legacySenses), senses=new Map(), pairIds=new Set();
  const groups=new Map(), checkedSentences=new Map(), duplicates=[];
  const sentence = (text,id) => {
    const key=stemKey(text);
    if(checkedSentences.has(key)) duplicates.push({first:checkedSentences.get(key),second:id});
    else checkedSentences.set(key,id);
  };
  entries.forEach((row,i)=>{
    const where='entries['+i+']';
    record(row,entryFields,where);
    for(const k of ['id','word','pos','zh','kind','register','pattern']) str(row[k],where+'.'+k);
    provenance(row.provenance,where+'.provenance');
    const {id,word,level,studyExamples}=row;
    if(!lemmaPattern.test(word)||word!==normalize(word)) fail(where,'invalid headword '+word);
    if(!(id===word&&legacy.has(id)) && (!id.startsWith(word+':')||!slugPattern.test(id.slice(word.length+1)))) fail(where,'invalid sense ID '+id);
    if(legacy.has(id)&&legacy.get(id).word!==word) fail(where,'legacy headword mismatch for '+id);
    if(senses.has(id)) fail(where,'duplicate sense ID '+id);
    if(!Number.isInteger(level)||level<1||level>9) fail(where,'invalid level '+level);
    if(!Array.isArray(studyExamples)||studyExamples.length!==2) fail(where,'requires exactly two study examples');
    studyExamples.forEach((p,j)=>{
      tuple(p,where+'.studyExamples['+j+']');
      if(p[0].includes('___')||p[1].includes('___')) fail(where,'study examples must not have blanks');
      sentence(p[0],id+'/study-'+(j+1));
    });
    if(englishWordCount(studyExamples[0][0])>=englishWordCount(studyExamples[1][0])) fail(where,'second study example must be longer');
    senses.set(id,row);
  });
  questions.forEach((pair,i)=>{
    const where='questions['+i+']';
    record(pair,questionFields,where);
    str(pair.id,where+'.id'); str(pair.senseId,where+'.senseId');
    provenance(pair.provenance,where+'.provenance');
    if(!pairIdPattern.test(pair.id)) fail(where,'invalid question-pair ID '+pair.id);
    if(pairIds.has(pair.id)||senses.has(pair.id)||legacy.has(pair.id)) fail(where,'duplicate ID '+pair.id);
    pairIds.add(pair.id);
    const target=legacy.get(pair.senseId)??senses.get(pair.senseId);
    if(!target) fail(where,'unknown sense '+pair.senseId);
    for(const mode of ['meaning','cloze']){
      const context=pair[mode];
      record(context,quizFields,where+'.'+mode);
      for(const k of quizFields) str(context[k],where+'.'+mode+'.'+k);
      const blanks=context.sentence.match(/_+/g)?.filter(x=>x.length>=3);
      if(!blanks||blanks.length!==1||blanks[0]!=='___') fail(where+'.'+mode,'requires one exact ___ blank');
      sentence(context.sentence.replace('___',target.word),pair.id+'/'+mode);
    }
    if(stemKey(pair.meaning.sentence)===stemKey(pair.cloze.sentence)) fail(where,'meaning and cloze stems must differ');
    if(!Array.isArray(pair.other)||pair.other.length!==3) fail(where,'requires exactly three distractors');
    pair.other.forEach((p,j)=>tuple(p,where+'.other['+j+']'));
    const options=[[target.word,target.zh],...pair.other];
    for(let col=0;col<2;col++) if(new Set(options.map(opt=>normalize(opt[col]))).size!==4) fail(where,'duplicate option in column '+(col+1));
    const projection={...pair.cloze,other:pair.other,quiz:{meaning:pair.meaning,cloze:pair.cloze},pairId:pair.id};
    const list=groups.get(pair.senseId)??[];
    list.push(projection); groups.set(pair.senseId,list);
  });
  const rows=[],pending=[],metadata=Object.create(null);
  for(const [id,row] of senses){
    const pairs=groups.get(id)??[];
    const meta=objectFields(row,metaFields);
    if(legacy.has(id)){
      metadata[id]=meta; // Preserve published spelling, core sense data, and old question IDs.
    }else if(pairs.length){
      const {word,pos,zh,level}=row;
      rows.push({id,word,pos,zh,level,...meta,...pairs[0],...(pairs.length>1?{examples:pairs.slice(1)}:{})});
    }else{
      pending.push(id);
    }
  }
  for(const [id,pairs] of groups) if(legacy.has(id)){
    // This is an append-only payload, not a replacement for existing examples.
    metadata[id]={...metadata[id],extraExamples:pairs};
  }
  return {rows,metadata,pending,duplicates};
}

async function readPacks(dir){
  let names;
  try{ names=(await readdir(dir,{withFileTypes:true})).filter(e=>e.isFile()&&e.name.endsWith('.json')).map(e=>e.name).sort(); }
  catch(error){ if(error.code==='ENOENT') return []; throw error; }
  const out=[];
  for(const name of names){
    const path=join(dir,name);
    let pack;
    try{ pack=JSON.parse(await readFile(path,'utf8')); }
    catch(error){ fail(path,error.message); }
    isArray(pack,path);
    out.push(...pack);
  }
  return out;
}

async function readLegacySenses(root){
  const src=await readFile(join(root,'word-bank.js'),'utf8');
  // Evaluate only the trusted project's literal legacy array, not its runtime
  // imports (the generated module may not exist in a clean checkout yet).
  const literal=src.match(/^\s*(?:export\s+)?const\s+(?:legacyWords|words)\s*=\s*(\[[\s\S]*?^\s*\])\s*;/mu)?.[1];
  if(!literal) fail('word-bank.js','cannot locate the literal legacyWords or words array');
  return runInNewContext('('+literal+')',Object.create(null),{timeout:1000,contextCodeGeneration:{strings:false,wasm:false}});
}

// 大批同欄位資料只存一次欄位名稱；匯入結果仍是原本的物件與欄位順序。
export function renderEditorialRuntime(result){
  const keys=Object.keys(result.rows[0]??{});
  const compatible=result.rows.length>=100 && keys.length>0 && result.rows.every(row=>{
    const own=Object.keys(row);
    return own.length===keys.length && own.every((key,i)=>key===keys[i] && row[key]!==undefined);
  });
  const objects='export const editorialRows = [\n'+result.rows.map(row=>'  '+JSON.stringify(row)).join(',\n')+'\n];\n';
  const clozeKeys=['sentence','translation','reason'];
  const quizIndex=keys.indexOf('quiz');
  const reused=compatible && quizIndex>=0 && result.rows.every(row=>clozeKeys.every(key=>
    typeof row[key]==='string' && row.quiz?.cloze?.[key]===row[key]));
  // 題列頂層與克漏字描述一致時只存一份；壓縮固定題目欄位前先核對形狀，避免遺漏自訂資料。
  const quizModes=['meaning','cloze'];
  const sameShape=(value,shape)=>{
    const own=Object.keys(value??{});
    return own.length===shape.length && own.every((key,i)=>key===shape[i] && typeof value[key]==='string');
  };
  const compactQuiz=reused && result.rows.every(row=>{
    const own=Object.keys(row.quiz);
    return own.length===quizModes.length && quizModes.every((mode,i)=>own[i]===mode && sameShape(row.quiz[mode],clozeKeys));
  });
  const tupleRows=compatible && result.rows.map(row=>'  '+JSON.stringify(keys.map(key=>{
    if(reused && clozeKeys.includes(key))return null;
    if(compactQuiz && key==='quiz')return quizModes.map(mode=>clozeKeys.map(field=>{
      // 兩種題型的文字相同時，只保留克漏字的原字串。
      return mode==='meaning' && row.quiz.meaning[field]===row.quiz.cloze[field] ? null : row.quiz[mode][field];
    }));
    return row[key];
  }))).join(',\n');
  const binding=compactQuiz?'row=>{const quiz=Object.fromEntries(quizModes.map((mode,j)=>[mode,Object.fromEntries(clozeKeys.map((key,k)=>[key,row[quizIndex][j][k]??row[quizIndex][1][k]]))]));return Object.fromEntries(rowKeys.map((key,i)=>[key,i===quizIndex?quiz:row[i]===null&&clozeKeys.includes(key)?quiz.cloze[key]:row[i]]));}'
    :reused?'row=>Object.fromEntries(rowKeys.map((key,i)=>[key,row[i]===null&&clozeKeys.includes(key)?row[quizIndex].cloze[key]:row[i]]))'
    :'row=>Object.fromEntries(rowKeys.map((key,i)=>[key,row[i]]))';
  const tuples=compatible?'const rowKeys = '+JSON.stringify(keys)+';\n'+
    (reused?'const quizIndex = '+quizIndex+';\nconst clozeKeys = '+JSON.stringify(clozeKeys)+';\n':'')+
    (compactQuiz?'const quizModes = '+JSON.stringify(quizModes)+';\n':'')+
    'export const editorialRows = [\n'+tupleRows+'\n].map('+binding+');\n':'';
  return '// Generated by scripts/compile-editorial.mjs. Do not edit by hand.\n'+
    (tuples && Buffer.byteLength(tuples)<Buffer.byteLength(objects)?tuples:objects)+
    'export const editorialMetadata = Object.assign(Object.create(null), '+JSON.stringify(result.metadata,null,2)+');\n'+
    'export const editorialPending = '+JSON.stringify(result.pending,null,2)+';\n';
}

// A later sense can change one displayed distractor on an existing Meaning
// question. This separate audit overlay changes feedback only, never the
// frozen question pack, grading key, context or progress identity.
export function applyAuditedReasonOverlays(questions, overlays){
  const byId=new Map(questions.map((q,i)=>[q.id,i])), revised=[...questions];
  overlays.forEach((row,i)=>{
    const where='audited reason overlay['+i+']';
    record(row,['pairId','mode','previousReason','reason'],where);
    for(const k of ['pairId','mode','previousReason','reason'])str(row[k],where+'.'+k);
    if(row.mode!=='meaning')fail(where,'only visible Meaning feedback can be overlaid');
    const idx=byId.get(row.pairId), old=revised[idx];
    if(!old||old.meaning?.reason!==row.previousReason)fail(where,'unexpected previous reason for '+row.pairId);
    if(row.previousReason===row.reason)fail(where,'override must change the visible feedback');
    revised[idx]={...old,meaning:{...old.meaning,reason:row.reason}};
  });
  return revised;
}

async function readAuditedReasonOverlays(root){
  const dir=join(root,'editorial','reviews');let names;
  try{names=await readdir(dir,{withFileTypes:true});}
  catch(error){if(error.code==='ENOENT')return [];throw error;}
  const packs=await Promise.all(names.filter(e=>e.isFile()&&/^\d{8}-\d{4}-older-visible-feedback\.json$/.test(e.name)).map(e=>e.name).sort().map(async name=>{
    const pack=JSON.parse(await readFile(join(dir,name),'utf8'));
    isArray(pack,name);return pack;
  }));
  return packs.flat();
}

export async function runEditorialCompiler(root=fileURLToPath(new URL('..',import.meta.url)),{check=false}={}){
  const [entries,questions,legacySenses,overlays]=await Promise.all([
    readPacks(join(root,'editorial','entries')),readPacks(join(root,'editorial','questions')),readLegacySenses(root),readAuditedReasonOverlays(root)
  ]);
  const result=compileEditorial({entries,questions:applyAuditedReasonOverlays(questions,overlays),legacySenses});
  if(result.duplicates.length){
    fail('duplicate editorial sentences',result.duplicates.map(({first,second})=>first+' = '+second).join('; '));
  }
  const code=renderEditorialRuntime(result);
  const output=join(root,'editorial-runtime.js');
  if(check){
    if(await readFile(output,'utf8')!==code) fail(output,'is out of date; rerun the compiler');
  }else{
    const tmp=output+'.'+process.pid+'.tmp';
    try{ await writeFile(tmp,code); await rename(tmp,output); }
    finally{ await rm(tmp,{force:true}); }
  }
  return result;
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const args=process.argv.slice(2);
  if(args.some(x=>x!=='--check')||args.length>1) fail('usage','node scripts/compile-editorial.mjs [--check]');
  try{
    const {rows,metadata,pending}=await runEditorialCompiler(undefined,{check:args.includes('--check')});
    console.log('Editorial packs: '+rows.length+' new playable senses, '+Object.keys(metadata).length+' legacy overlays, '+pending.length+' incomplete senses.');
  }catch(error){
    console.error(error.message);
    process.exitCode=1;
  }
}
