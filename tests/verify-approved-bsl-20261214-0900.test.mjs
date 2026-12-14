import {test} from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {verifyBslEntry,bslLabel} from '../scripts/verify-approved-bsl.mjs';
const bytes=Buffer.from('handful,handfuls\nscrap,scrapped\n');
const hash=createHash('sha256').update(bytes).digest('hex');
const entry={id:'handful:qualifier',word:'handful',provenance:{headwordSource:bslLabel,sourceSha256:hash,sourceVersion:'BSL 1.2 teaching CSV',sourceUrl:'https://www.newgeneralservicelist.com/s/BSL_120_lemmatized_for_teaching.csv',author:'Charles Browne and Brent Culligan',license:'https://creativecommons.org/licenses/by-sa/4.0/',selection:'First-column exact written form, data row 1',changes:'Only exact written form selected; authored all pedagogical content.'}};
test('QA provenance gate verifies exact synthetic first-column row and metadata',()=>assert.deepEqual(verifyBslEntry(entry,bytes,hash),{id:entry.id,record:1,word:'handful'}));
test('QA provenance rejects absent snapshot or unsupported label',()=>{assert.throws(()=>verifyBslEntry(entry,null,hash),/absent/);assert.throws(()=>verifyBslEntry({...entry,provenance:{...entry.provenance,headwordSource:'Unverified corpus'}},bytes,hash),/source label/);});
test('QA provenance rejects checksum, author or first-column mismatch',()=>{assert.throws(()=>verifyBslEntry(entry,Buffer.from('handful,x\n'),hash),/bytes/);assert.throws(()=>verifyBslEntry({...entry,word:'handfuls'},bytes,hash),/headword/);assert.throws(()=>verifyBslEntry({...entry,provenance:{...entry.provenance,author:'Unknown'}},bytes,hash),/author/);});
