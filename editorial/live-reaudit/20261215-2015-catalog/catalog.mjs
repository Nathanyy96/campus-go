// Rebuild the audited canonical digest catalog from an exact local public snapshot.
// Usage: node catalog.mjs /absolute/path/to/verified/formal-assets > audit.ndjson
import {createHash} from 'node:crypto';
import{resolve}from'node:path';import{pathToFileURL}from'node:url';
import fs from'node:fs';import a from'node:assert/strict';
const d=resolve(process.argv[2]??'formal'),digest=x=>createHash('sha256').update(x).digest('hex'),sha=x=>digest(JSON.stringify(x));
const expected={'index.html':'ff5057424c840cd54585dd7e517fe698d6763c4c37e7d2f76de01a6a89287f4d','word-bank.js':'c279a803a481e2fe5048db169c67c1c3b59216675e0bf88425ae2adfd4217720','editorial-runtime.js':'18114b9c4b06ce493ed5c3cc9b183955efbbafb9158f7e58739d9582bd9548a2','legacy-study-examples.js':'195d2d7f6b3b0d8d1f843b5949d98aaec83d36aa2694d4fb79a8e8d1d50fd30d','study-schedule.js':'7d3ccee9f9b68401f001f4650c69d997a3a11db567aaf8c0912492cb25207a93'};
for(const [f,h] of Object.entries(expected))a.equal(digest(fs.readFileSync(resolve(d,f))),h,f);
const {words,questionCount,senseKey,contexts,choicesFor}=await import(pathToFileURL(resolve(d,'word-bank.js')));
const senses=[],modes=[];
for(const w of words){const id=senseKey(w),ms=[];for(const [i,c]of contexts(w).entries())for(const mode of ['meaning','cloze']){
 const q=c.quiz?.[mode]??c;
 const m={context:i,mode,questionId:id+'/'+i+'/'+mode,sentence:q.sentence,translation:q.translation,reason:q.reason,optionFeedback:q.optionFeedback??null,options:choicesFor(w,mode,c)};
 modes.push([m.questionId,sha(m)]);ms.push(m);
}
senses.push([id,sha({id,word:w.word,level:w.level,pos:w.pos,zh:w.zh,pattern:w.pattern??null,register:w.register??null,examples:w.studyExamples??[],provenance:w.provenance??null,kind:w.kind??null,modes:ms})]);}
a.equal(senses.length,14287);a.equal(modes.length,28862);a.equal(questionCount,28862);
const encode=rows=>rows.map(r=>JSON.stringify(r)).join('\n')+'\n';
process.stdout.write(encode(process.argv[3]==='modes'?modes:senses));

