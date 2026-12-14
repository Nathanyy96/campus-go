import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {verifyCueTopicEntry} from '../scripts/verify-approved-englishcue.mjs';
const bytes=Buffer.from('topic,level,word,part_of_speech,meaning,example,url\nReading,B2,skim,verb,"note, only","An example.",https://example.org/reading\n');
const h=createHash('sha256').update(bytes).digest('hex');
const entry={id:'skim:surface',word:'skim',provenance:{headwordSource:'EnglishCue · CC BY 4.0',author:'EnglishCue',sourceVersion:'topic.csv exact verified dataset',selection:'Exact written form, file line 2 counting the header',sourceUrl:'https://englishcue.app/datasets/english-vocabulary-by-topic.csv',entryUrl:'https://example.org/reading',sourceSha256:h,license:'https://creativecommons.org/licenses/by/4.0/',changes:'Only the headword was selected; teaching text is new.'}};
test('accepts exact topic headword, quoted columns and documented row locator',()=>assert.deepEqual(verifyCueTopicEntry(entry,bytes,h),{id:'skim:surface',line:2,word:'skim'}));
test('rejects missing or byte-changed sources, unsupported labels and provenance hash',()=>{
 assert.throws(()=>verifyCueTopicEntry(entry,null,h),/absent/);
 assert.throws(()=>verifyCueTopicEntry(entry,Buffer.concat([bytes,Buffer.from('changed')]),h),/bytes/);
 assert.throws(()=>verifyCueTopicEntry({...entry,provenance:{...entry.provenance,sourceSha256:'x'}},bytes,h),/hash/);
 assert.throws(()=>verifyCueTopicEntry({...entry,provenance:{...entry.provenance,headwordSource:'other'}},bytes,h),/label/);
});
test('rejects an off-row lemma, missing row and changed publisher attribution',()=>{
 assert.throws(()=>verifyCueTopicEntry({...entry,word:'skimming'},bytes,h),/headword/);
 for(const [k,v] of Object.entries({author:'other',sourceUrl:'https://example.com',license:'other',selection:'unlocated',entryUrl:'other',sourceVersion:'other',changes:''}))
  assert.throws(()=>verifyCueTopicEntry({...entry,provenance:{...entry.provenance,[k]:v}},bytes,h));
});
