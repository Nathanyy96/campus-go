import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
// Approved scope is the pinned topic-word CSV's exact headword, never its text.
export const cueTopicHash='c672ec076c5aa0579f0d9ea21160d4fbf7be67dabe9c26e02d94afc73e4507f5';
const csvUrl='https://englishcue.app/datasets/english-vocabulary-by-topic.csv';
function readLine(line){
 const fields=[];let value='',quoted=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){
   if(quoted&&line[i+1]==='"'){value+='"';i++;}
   else quoted=!quoted;
  }else if(!quoted&&c===','){fields.push(value);value='';}
  else value+=c;
 }
 assert(!quoted,'source row does not end on a field boundary');
 return [...fields,value];
}
export function verifyCueTopicEntry(entry,bytes,trustHash=cueTopicHash){
 const p=entry.provenance??{};
 assert(bytes?.length,'absent verified source snapshot');
 assert.equal(p.headwordSource,'EnglishCue · CC BY 4.0','source label');
 const h=createHash('sha256').update(bytes).digest('hex');
 assert.equal(h,trustHash,'unexpected source bytes');
 assert.equal(p.sourceSha256,h,'provenance hash');
 assert.equal(p.author,'EnglishCue','source author');
 assert.equal(p.sourceUrl,csvUrl,'publisher URL');
 assert.equal(p.license,'https://creativecommons.org/licenses/by/4.0/','source license');
 assert.equal(p.sourceVersion,'topic.csv exact verified dataset','source variant');
 assert(p.changes?.length>20,'missing modification note');
 const line=Number(p.selection?.match(/file line (\d+) counting the header$/)?.[1]);
 assert(Number.isInteger(line)&&line>1,'missing physical row locator');
 const rows=bytes.toString('utf8').split(/\r?\n/),columns=readLine(rows[0]),fields=readLine(rows[line-1]??'');
 assert.equal(fields.length,columns.length,'source row shape');
 assert.equal(fields[columns.indexOf('word')],entry.word,'canonical source headword');
 assert.equal(fields[columns.indexOf('url')],p.entryUrl,'entry URL');
 return {id:entry.id,line,word:entry.word};
}
