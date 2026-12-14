import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
export const expectedBslHash='0073a91b4186dc0bba0960f2ed9486bd117177403f4e0ac9f3738474f2b2a3c9';
export const bslLabel='BSL 1.2 · CC BY-SA 4.0';
const sourceUrl='https://www.newgeneralservicelist.com/s/BSL_120_lemmatized_for_teaching.csv';
const license='https://creativecommons.org/licenses/by-sa/4.0/';
const author='Charles Browne and Brent Culligan';
// This QA gate verifies the licensed source word only, not the independently authored teaching content.
export function verifyBslEntry(entry,bytes,trustHash=expectedBslHash){
 assert(bytes?.length,'absent verified source snapshot');
 const p=entry.provenance;assert.equal(p?.headwordSource,bslLabel,'unsupported or absent source label');
 const h=createHash('sha256').update(bytes).digest('hex');
 assert.equal(h,trustHash,'unexpected source bytes');
 assert.equal(p.sourceSha256??p.sha256,h,'provenance hash differs from source bytes');
 assert.equal(p.author,author,'source author mismatch');
 assert.equal(p.sourceUrl,sourceUrl,'incorrect publisher URL');
 assert.equal(p.license??p.licenseUrl,license,'incorrect license');
 assert((p.sourceVersion??p.version??'').startsWith('BSL 1.2'),'unknown teaching dataset version');
 assert(p.changes?.length>20,'missing modification note');
 const n=Number((p.selection??'').match(/(?:data row |row )([0-9]+)$/i)?.[1]??p.sourceRow??p.row??p.record);
 assert(Number.isInteger(n)&&n>0,'missing one-based source record');
 const lemma=bytes.toString('utf8').trimEnd().split(/\r?\n/)[n-1]?.split(',')[0];
 assert.equal(lemma,entry.word,'published first-column headword mismatch');
 return {id:entry.id,record:n,word:lemma};
}
