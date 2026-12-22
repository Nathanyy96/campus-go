import {words as currentWords, senseKey, contexts, questionCount as currentQuestionCount, choicesFor} from './word-bank.js';
import './word-bank-check.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {collectionCatalog} from './collection-catalog.js';
import {restoreReview, recordReview, dueWords} from './study-schedule.js';
import {server} from './server.mjs';
const qa1300Manifest=JSON.parse(await readFile(new URL('./editorial/reviews/20261221-1300.json',import.meta.url)));
const qa1300Ids=new Set(qa1300Manifest.decisions.filter(row=>row.status!=='hold').map(row=>row.senseId));
const qa1500Manifest=JSON.parse(await readFile(new URL('./editorial/reviews/20261221-1500.json',import.meta.url)));
const qa1500Ids=new Set(qa1500Manifest.decisions.filter(row=>row.status!=='hold').map(row=>row.senseId));
const qa1700Manifest=JSON.parse(await readFile(new URL('./editorial/reviews/20261221-1700.json',import.meta.url)));
const qa1700Ids=new Set(qa1700Manifest.decisions.filter(row=>row.status!=='hold').map(row=>row.senseId));
const qa1900Manifest=JSON.parse(await readFile(new URL('./editorial/reviews/20261221-1900.json',import.meta.url)));
const qa1900Ids=new Set(qa1900Manifest.decisions.filter(row=>row.status!=='hold').map(row=>row.senseId));
const qa2100Manifest=JSON.parse(await readFile(new URL('./editorial/reviews/20261221-2100.json',import.meta.url)));
const qa2100Ids=new Set(qa2100Manifest.decisions.filter(row=>row.status!=='hold').map(row=>row.senseId));
const qa0100Manifest=JSON.parse(await readFile(new URL('./editorial/reviews/20261222-0100.json',import.meta.url)));
const qa0100Ids=new Set(qa0100Manifest.decisions.filter(row=>row.status!=='hold').map(row=>row.senseId));
const wordsBeforeQA0100=currentWords.filter(row=>!qa0100Ids.has(senseKey(row)));
const beforeQA0100Count=wordsBeforeQA0100.reduce((n,row)=>n+2*contexts(row).length,0);
const qa2300Manifest=JSON.parse(await readFile(new URL('./editorial/reviews/20261221-2300.json',import.meta.url)));
const qa2300Ids=new Set(qa2300Manifest.decisions.filter(row=>row.status!=='hold').map(row=>row.senseId));
const wordsBeforeQA2300=wordsBeforeQA0100.filter(row=>!qa2300Ids.has(senseKey(row)));
const beforeQA2300Count=wordsBeforeQA2300.reduce((n,row)=>n+2*contexts(row).length,0);
const wordsBeforeQA2100=wordsBeforeQA2300.filter(row=>!qa2100Ids.has(senseKey(row)));
const beforeQA2100Count=wordsBeforeQA2100.reduce((n,row)=>n+2*contexts(row).length,0);
const wordsBeforeQA1900=wordsBeforeQA2100.filter(row=>!qa1900Ids.has(senseKey(row)));
const beforeQA1900Count=wordsBeforeQA1900.reduce((n,row)=>n+2*contexts(row).length,0);
const wordsBeforeQA1700=wordsBeforeQA1900.filter(row=>!qa1700Ids.has(senseKey(row)));
const beforeQA1700Count=wordsBeforeQA1700.reduce((n,row)=>n+2*contexts(row).length,0);
const wordsBeforeQA1500=wordsBeforeQA1700.filter(row=>!qa1500Ids.has(senseKey(row)));
const beforeQA1500Count=wordsBeforeQA1500.reduce((n,row)=>n+2*contexts(row).length,0);
const wordsBeforeQA1300=wordsBeforeQA1500.filter(row=>!qa1300Ids.has(senseKey(row)));
const beforeQA1300Count=wordsBeforeQA1300.reduce((n,row)=>n+2*contexts(row).length,0);
test('QA1300 的 32 義與 64 題只新增、不變更既有邊界',async ()=>{
  assert.equal(beforeQA1300Count,54032); assert.equal(beforeQA1500Count,54096);
  assert.equal(qa1300Ids.size,32);
  const b=new Map(currentWords.map(w=>[senseKey(w),w]));
  const ids=new Set();
  for(const batch of qa1300Manifest.counts){
    const e=JSON.parse(await readFile(new URL('./'+batch.files[0],import.meta.url)));
    const q=JSON.parse(await readFile(new URL('./'+batch.files[1],import.meta.url)));
    assert.equal(e.length,batch.accepted);assert.equal(q.length,batch.accepted);
    const entries=new Map(e.map(v=>[v.id,v]));
    for(const pair of q){
      const w=b.get(pair.senseId); assert.ok(w); assert(!ids.has(senseKey(w)));ids.add(senseKey(w));
      assert.equal(contexts(w).length,1);assert.deepEqual(w.studyExamples,entries.get(pair.senseId).studyExamples);
      assert.equal(w.studyExamples.length,2);
      for(const mode of ['meaning','cloze']){
        assert.deepEqual(w.quiz[mode],pair[mode]);
        const options=choicesFor(w,mode,w);
        assert.deepEqual(options,[[w.word,w.zh],...pair.other]);
        assert(pair.other.every(([en,zh])=>pair[mode].reason.includes(en+'（'+zh+'）：')));
      }
    }
  }
  assert.deepEqual(ids,qa1300Ids);
});

// Historical regression fixtures retain their certified QA0500 boundaries.
const qa1100Manifest=JSON.parse(await readFile(new URL('./editorial/reviews/20261221-1100.json',import.meta.url)));
const qa1100Ids=new Set(qa1100Manifest.decisions.filter(row=>row.status!=='held').map(row=>row.senseId));
const wordsBeforeQA1100=wordsBeforeQA1300.filter(row=>!qa1100Ids.has(senseKey(row)));
const beforeQA1100Count=wordsBeforeQA1100.reduce((n,row)=>n+2*contexts(row).length,0);
test('QA1100 adds only the audited modes while historical fixtures retain their boundary',async ()=>{
  assert.equal(beforeQA1100Count,54004);
  assert.equal(beforeQA1300Count,54032);
  assert.equal(qa1100Ids.size,14);
  for (const batch of qa1100Manifest.counts) {
    const pairs=JSON.parse(await readFile(new URL('./'+batch.files[1],import.meta.url)));
    assert.equal(pairs.length,batch.accepted);
    for (const pair of pairs) {
      const record=currentWords.find(row=>senseKey(row)===pair.senseId);
      assert.ok(record,pair.id);
      assert.equal(contexts(record).length,1);
      for (const mode of ['meaning','cloze']) {
        const options=choicesFor(record,mode,record);
        assert.equal(new Set(options.map(item=>item[mode==='meaning'?1:0])).size,4);
        assert.deepEqual(options.slice(1),pair.other);
        assert.ok(pair.other.every(([en,zh])=>pair[mode].reason.includes(en+'（'+zh+'）：')));
      }
    }
  }
});

// Historical regression fixtures retain their certified QA0500 boundaries.
const qa0900Manifest=JSON.parse(await readFile(new URL('./editorial/reviews/20261221-0900.json',import.meta.url)));
const qa0900Ids=new Set(qa0900Manifest.decisions.filter(row=>row.status!=='held').map(row=>row.senseId));
const wordsBeforeQA0900=wordsBeforeQA1100.filter(row=>!qa0900Ids.has(senseKey(row)));
const beforeQA0900Count=wordsBeforeQA0900.reduce((n,row)=>n+2*contexts(row).length,0);
test('QA0900 adds only the audited modes while historical fixtures retain their boundary',async ()=>{
  assert.equal(beforeQA0900Count,53980);
  assert.equal(beforeQA1100Count,54004);
  assert.equal(qa0900Ids.size,12);
  for (const batch of qa0900Manifest.counts) {
    const pairs=JSON.parse(await readFile(new URL('./'+batch.files[1],import.meta.url)));
    assert.equal(pairs.length,batch.accepted);
    for (const pair of pairs) {
      const record=currentWords.find(row=>senseKey(row)===pair.senseId);
      assert.ok(record,pair.id);
      assert.equal(contexts(record).length,1);
      for (const mode of ['meaning','cloze']) {
        const options=choicesFor(record,mode,record);
        assert.equal(new Set(options.map(item=>item[mode==='meaning'?1:0])).size,4);
        assert.deepEqual(options.slice(1),pair.other);
        assert.ok(pair.other.every(([en,zh])=>pair[mode].reason.includes(en+'（'+zh+'）：')));
      }
    }
  }
});

// Historical regression fixtures retain their certified QA0500 boundaries.
const qa0700Manifest=JSON.parse(await readFile(new URL('./editorial/reviews/20261221-0700.json',import.meta.url)));
const qa0700Ids=new Set(qa0700Manifest.decisions.filter(row=>row.status!=='held').map(row=>row.senseId));
const words=wordsBeforeQA0900.filter(row=>!qa0700Ids.has(senseKey(row)));
const questionCount=words.reduce((n,row)=>n+2*contexts(row).length,0);
test('QA0700 adds only the audited modes while historical fixtures retain their boundary',async ()=>{
  assert.equal(questionCount,53962);
  assert.equal(beforeQA0900Count,53980);
  assert.equal(qa0700Ids.size,9);
  for (const batch of qa0700Manifest.counts) {
    const pairs=JSON.parse(await readFile(new URL('./'+batch.files[1],import.meta.url)));
    assert.equal(pairs.length,batch.accepted);
    for (const pair of pairs) {
      const record=currentWords.find(row=>senseKey(row)===pair.senseId);
      assert.ok(record,pair.id);
      assert.equal(contexts(record).length,1);
      for (const mode of ['meaning','cloze']) {
        const options=choicesFor(record,mode,record);
        assert.equal(new Set(options.map(item=>item[mode==='meaning'?1:0])).size,4);
        assert.deepEqual(options.slice(1),pair.other);
        assert.ok(pair.other.every(([en,zh])=>pair[mode].reason.includes(en+'（'+zh+'）：')));
      }
    }
  }
});
const html=await readFile(new URL('./index.html',import.meta.url),'utf8');
const qaDec14=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-0100.json',import.meta.url)));
const qaDec14Accepted=qaDec14.filter(x=>x.status!=='held').length;
const qaDec14Second=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-0300.json',import.meta.url)));
const qaDec14SecondAccepted=qaDec14Second.filter(x=>x.status!=='held').length;
const qaDec14Third=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-0500.json',import.meta.url)));
const qaDec14ThirdApproved=qaDec14Third.filter(r=>r.status!=='held');
const qaDec14ThirdNew=qaDec14ThirdApproved.filter(r=>!r.legacyAdditive).length;
const qaDec14ThirdModes=2*qaDec14ThirdApproved.length;
const qaDec14Fourth=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-0700.json',import.meta.url)));
const qaDec14FourthApproved=qaDec14Fourth.filter(r=>r.status!=='held');
const qaDec14FourthNew=qaDec14FourthApproved.filter(r=>!r.legacyAdditive).length;
const qaDec14FourthModes=2*qaDec14FourthApproved.length;
const qaDec14Fifth = JSON.parse(await readFile(new URL('./editorial/reviews/20261214-0900.json',import.meta.url)));
const qaDec14FifthNew=qaDec14Fifth.newSenses;
const qaDec14FifthModes=2*qaDec14Fifth.accepted;
const qaDec14Sixth=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-1100.json',import.meta.url)));
const qaDec14SixthNew=qaDec14Sixth.counts.reduce((n,x)=>n+x.approved,0);
const qaDec14SixthModes=2*qaDec14SixthNew;
const qaDec14Seventh=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-1300.json',import.meta.url)));
const qaDec14SeventhNew=qaDec14Seventh.accepted;
const qaDec14SeventhModes=2*qaDec14SeventhNew;
const qaDec14Eighth=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-1500.json',import.meta.url)));
const qaDec14EighthModes=2*qaDec14Eighth.accepted;
const qaDec14EighthNew=qaDec14Eighth.accepted;
const qaDec14Ninth=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-1700.json',import.meta.url)));
const qaDec14NinthNew=qaDec14Ninth.accepted;
const qaDec14NinthModes=2*qaDec14NinthNew;
const qaDec14NinthHeads=qaDec14Ninth.totals.heads;
const qaDec14Tenth=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-1900.json',import.meta.url)));
const qaDec14TenthNew=qaDec14Tenth.accepted;
const qaDec14TenthModes=qaDec14TenthNew*2;
const qaDec14TenthHeads=qaDec14Tenth.totals.heads;
const qaDec14Eleventh=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-2100.json',import.meta.url)));
const qaDec14EleventhNew=qaDec14Eleventh.accepted;
const qaDec14EleventhModes=qaDec14EleventhNew*2;
const qaDec14Twelfth=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-2300.json',import.meta.url)));
const qaDec14TwelfthNew=qaDec14Twelfth.accepted;
const qaDec14TwelfthModes=qaDec14TwelfthNew*2;
const qaDec14TwelfthIds=new Set(qaDec14Twelfth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const qaDec15First=JSON.parse(await readFile(new URL('./editorial/reviews/20261215-0100.json',import.meta.url)));
const qaDec15FirstNew=qaDec15First.accepted;
const qaDec15FirstModes=2*qaDec15FirstNew;
const qaDec15Second=JSON.parse(await readFile(new URL('./editorial/reviews/20261215-0300.json',import.meta.url)));
const qaDec15SecondNew=qaDec15Second.accepted;
const qaDec15SecondModes=2*qaDec15SecondNew;
const qaDec15SecondIds=new Set(qaDec15Second.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const qaDec15Third=JSON.parse(await readFile(new URL('./editorial/reviews/20261215-0500.json',import.meta.url)));
const qaDec15ThirdNew=qaDec15Third.accepted;
const qaDec15ThirdModes=qaDec15ThirdNew*2;
const qaDec15Seventh=JSON.parse(await readFile(new URL('./editorial/reviews/20261215-1300.json',import.meta.url)));
const qaDec15SeventhNew=qaDec15Seventh.accepted;
const qaDec15SeventhModes=2*qaDec15SeventhNew;
const qaDec15SeventhIds=new Set(qaDec15Seventh.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const qaDec15Eighth=JSON.parse(await readFile(new URL('./editorial/reviews/20261215-1500.json',import.meta.url)));
const qaDec15EighthNew=qaDec15Eighth.accepted;
const qaDec15EighthModes=2*qaDec15EighthNew;
const qaDec15EighthIds=new Set(qaDec15Eighth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const qaDec15Ninth=JSON.parse(await readFile(new URL('./editorial/reviews/20261215-1700.json',import.meta.url)));
const qaDec15NinthNew=qaDec15Ninth.accepted, qaDec15NinthModes=qaDec15NinthNew*2;
const qaDec15NinthIds=new Set(qaDec15Ninth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const qaDec15Sixth=JSON.parse(await readFile(new URL('./editorial/reviews/20261215-1100.json',import.meta.url)));
const qaDec15SixthNew=qaDec15Sixth.accepted;
const qaDec15SixthModes=2*qaDec15SixthNew;
const qaDec15SixthIds=new Set(qaDec15Sixth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const qaDec15Fifth=JSON.parse(await readFile(new URL('./editorial/reviews/20261215-0900.json',import.meta.url)));
const qaDec15FifthNew=qaDec15Fifth.accepted;
const qaDec15FifthModes=2*qaDec15FifthNew;
const qaDec15FifthIds=new Set(qaDec15Fifth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const qaDec15Fourth=JSON.parse(await readFile(new URL('./editorial/reviews/20261215-0700.json',import.meta.url)));
const qaDec15FourthNew=qaDec15Fourth.accepted;
const qaDec15FourthModes=2*qaDec15FourthNew;
const qaDec15FourthIds=new Set(qaDec15Fourth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const qaDec15ThirdIds=new Set(qaDec15Third.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const qaDec15FirstIds=new Set(qaDec15First.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));




const qaDec15Tenth=JSON.parse(await readFile(new URL('./editorial/reviews/20261215-1900.json',import.meta.url)));
const qaDec15TenthNew=qaDec15Tenth.newSenses,qaDec15TenthModes=qaDec15Tenth.questionModesAdded;
const qaDec15TenthIds=new Set(qaDec15Tenth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const review2300=JSON.parse(await readFile(new URL('./editorial/reviews/20261215-2300.json',import.meta.url)));
const review2300Ids=new Set(review2300.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const review2300Modes=review2300.accepted*2;
const review0100=JSON.parse(await readFile(new URL('./editorial/reviews/20261216-0100.json',import.meta.url)));
const review0100Ids=new Set(review0100.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const review0100Modes=review0100.accepted*2;
const review0300=JSON.parse(await readFile(new URL('./editorial/reviews/20261216-0300.json',import.meta.url)));
const review0300Ids=new Set(review0300.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const review0300Modes=2*review0300.accepted;
const review0500=JSON.parse(await readFile(new URL('./editorial/reviews/20261216-0500.json',import.meta.url)));
const review0500Ids=new Set(review0500.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const review0500Modes=2*review0500.accepted;
const review0700=JSON.parse(await readFile(new URL('./editorial/reviews/20261216-0700.json',import.meta.url)));
const review0700Ids=new Set(review0700.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const review0700Modes=2*review0700.accepted;
const review0900=JSON.parse(await readFile(new URL('./editorial/reviews/20261216-0900.json',import.meta.url)));
const review0900Ids=new Set(review0900.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const review0900Modes=2*review0900.accepted;
const review1100=JSON.parse(await readFile(new URL('./editorial/reviews/20261216-1100.json',import.meta.url)));
const review1100Ids=new Set(review1100.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const review1100Modes=2*review1100.accepted;
const review1300=JSON.parse(await readFile(new URL('./editorial/reviews/20261216-1300.json',import.meta.url)));
const review1300Ids=new Set(review1300.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const review1300Modes=2*review1300.accepted;
const review1500=JSON.parse(await readFile(new URL('./editorial/reviews/20261216-1500.json',import.meta.url)));
const review1500Ids=new Set(review1500.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const review1500Modes=2*review1500.accepted;
const review1700=JSON.parse(await readFile(new URL('./editorial/reviews/20261216-1700.json',import.meta.url)));
const review1700Ids=new Set(review1700.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const review1700Modes=2*review1700.accepted;
const review1900=JSON.parse(await readFile(new URL('./editorial/reviews/20261216-1900.json',import.meta.url)));
const review1900Ids=new Set(review1900.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const review1900Modes=2*review1900.accepted;
const review2100=JSON.parse(await readFile(new URL('./editorial/reviews/20261216-2100.json',import.meta.url)));
const review2100Ids=new Set(review2100.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const review2100Modes=2*review2100.accepted;
const reviewDec16Late=JSON.parse(await readFile(new URL('./editorial/reviews/20261216-2300.json',import.meta.url)));
const reviewDec16LateIds=new Set(reviewDec16Late.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec16LateModes=2*reviewDec16Late.accepted;
const reviewDec17First=JSON.parse(await readFile(new URL('./editorial/reviews/20261217-0100.json',import.meta.url)));
const reviewDec17FirstIds=new Set(reviewDec17First.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec17FirstModes=2*reviewDec17First.accepted;
const reviewDec17Second=JSON.parse(await readFile(new URL('./editorial/reviews/20261217-0300.json',import.meta.url)));
const reviewDec17SecondIds=new Set(reviewDec17Second.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec17SecondModes=2*reviewDec17Second.accepted;
const reviewDec17Third=JSON.parse(await readFile(new URL('./editorial/reviews/20261217-0500.json',import.meta.url)));
const reviewDec17ThirdIds=new Set(reviewDec17Third.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec17ThirdModes=2*reviewDec17Third.accepted;
const reviewDec17Fourth=JSON.parse(await readFile(new URL('./editorial/reviews/20261217-0700.json',import.meta.url)));
const reviewDec17FourthIds=new Set(reviewDec17Fourth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec17FourthModes=2*reviewDec17Fourth.accepted;
const reviewDec17Fifth=JSON.parse(await readFile(new URL('./editorial/reviews/20261217-0900.json',import.meta.url)));
const reviewDec17FifthIds=new Set(reviewDec17Fifth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec17FifthModes=2*reviewDec17Fifth.accepted;
const reviewDec17Sixth=JSON.parse(await readFile(new URL('./editorial/reviews/20261217-1100.json',import.meta.url)));
const reviewDec17SixthIds=new Set(reviewDec17Sixth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec17SixthModes=2*reviewDec17Sixth.accepted;
const reviewDec17Seventh=JSON.parse(await readFile(new URL('./editorial/reviews/20261217-1300.json',import.meta.url)));
const reviewDec17SeventhIds=new Set(reviewDec17Seventh.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec17SeventhModes=2*reviewDec17Seventh.accepted;
const reviewDec17Eighth=JSON.parse(await readFile(new URL('./editorial/reviews/20261217-1500.json',import.meta.url)));
const reviewDec17EighthIds=new Set(reviewDec17Eighth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec17EighthModes=2*reviewDec17Eighth.accepted;
const reviewDec17Ninth=JSON.parse(await readFile(new URL('./editorial/reviews/20261217-1700.json',import.meta.url)));
const reviewDec17NinthIds=new Set(reviewDec17Ninth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec17NinthModes=2*reviewDec17Ninth.accepted;
const reviewDec17Tenth=JSON.parse(await readFile(new URL('./editorial/reviews/20261217-1900.json',import.meta.url)));
const reviewDec17TenthIds=new Set(reviewDec17Tenth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec17TenthModes=2*reviewDec17Tenth.accepted;
const reviewDec17Eleventh=JSON.parse(await readFile(new URL('./editorial/reviews/20261217-2100.json',import.meta.url)));
const reviewDec17EleventhIds=new Set(reviewDec17Eleventh.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec17EleventhModes=2*reviewDec17Eleventh.accepted;
const reviewDec17Twelfth=JSON.parse(await readFile(new URL('./editorial/reviews/20261217-2300.json',import.meta.url)));
const reviewDec17TwelfthIds=new Set(reviewDec17Twelfth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec17TwelfthModes=2*reviewDec17Twelfth.accepted;
const reviewDec18First=JSON.parse(await readFile(new URL('./editorial/reviews/20261218-0100.json',import.meta.url)));
const reviewDec18FirstIds=new Set(reviewDec18First.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec18FirstModes=2*reviewDec18First.accepted;
const reviewDec18Second=JSON.parse(await readFile(new URL('./editorial/reviews/20261218-0300.json',import.meta.url)));
const reviewDec18SecondIds=new Set(reviewDec18Second.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec18SecondModes=2*reviewDec18Second.accepted;
const reviewDec18Third=JSON.parse(await readFile(new URL('./editorial/reviews/20261218-0500.json',import.meta.url)));
const reviewDec18ThirdIds=new Set(reviewDec18Third.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec18ThirdModes=2*reviewDec18Third.accepted;
const reviewDec18Fourth=JSON.parse(await readFile(new URL('./editorial/reviews/20261218-0700.json',import.meta.url)));
const reviewDec18FourthIds=new Set(reviewDec18Fourth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec18FourthModes=2*reviewDec18Fourth.accepted;
const reviewDec18Fifth=JSON.parse(await readFile(new URL('./editorial/reviews/20261218-0900.json',import.meta.url)));
const reviewDec18FifthIds=new Set(reviewDec18Fifth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec18FifthModes=2*reviewDec18Fifth.accepted;
const reviewDec18Sixth=JSON.parse(await readFile(new URL('./editorial/reviews/20261218-1100.json',import.meta.url)));
const reviewDec18SixthIds=new Set(reviewDec18Sixth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec18SixthModes=2*reviewDec18Sixth.accepted;
const reviewDec18Seventh=JSON.parse(await readFile(new URL('./editorial/reviews/20261218-1300.json',import.meta.url)));
const reviewDec18SeventhIds=new Set(reviewDec18Seventh.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec18SeventhModes=2*reviewDec18Seventh.accepted;
const reviewDec18Eighth=JSON.parse(await readFile(new URL('./editorial/reviews/20261218-1500.json',import.meta.url)));
const reviewDec18EighthIds=new Set(reviewDec18Eighth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec18EighthModes=2*reviewDec18Eighth.accepted;
const reviewDec18Ninth=JSON.parse(await readFile(new URL('./editorial/reviews/20261218-1700.json',import.meta.url)));
const reviewDec18NinthIds=new Set(reviewDec18Ninth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec18NinthModes=2*reviewDec18Ninth.accepted;
const reviewDec18Tenth=JSON.parse(await readFile(new URL('./editorial/reviews/20261218-1900.json',import.meta.url)));
const reviewDec18TenthIds=new Set(reviewDec18Tenth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec18TenthModes=2*reviewDec18Tenth.accepted;
const reviewDec18Eleventh=JSON.parse(await readFile(new URL('./editorial/reviews/20261218-2100.json',import.meta.url)));
const reviewDec18EleventhIds=new Set(reviewDec18Eleventh.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec18EleventhModes=2*reviewDec18Eleventh.accepted;
const reviewDec18Twelfth=JSON.parse(await readFile(new URL('./editorial/reviews/20261218-2300.json',import.meta.url)));
const reviewDec18TwelfthIds=new Set(reviewDec18Twelfth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec18TwelfthModes=2*reviewDec18Twelfth.accepted;
const reviewDec19First=JSON.parse(await readFile(new URL('./editorial/reviews/20261219-0100.json',import.meta.url)));
const reviewDec19FirstIds=new Set(reviewDec19First.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec19FirstModes=2*reviewDec19First.accepted;
const reviewDec19Second=JSON.parse(await readFile(new URL('./editorial/reviews/20261219-0300.json',import.meta.url)));
const reviewDec19SecondIds=new Set(reviewDec19Second.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec19SecondModes=2*reviewDec19Second.accepted;
const reviewDec19Third=JSON.parse(await readFile(new URL('./editorial/reviews/20261219-0500.json',import.meta.url)));
const reviewDec19ThirdIds=new Set(reviewDec19Third.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec19ThirdModes=2*reviewDec19Third.accepted;
const reviewDec19Fourth=JSON.parse(await readFile(new URL('./editorial/reviews/20261219-0700.json',import.meta.url)));
const reviewDec19FourthIds=new Set(reviewDec19Fourth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec19FourthModes=2*reviewDec19Fourth.accepted;
const reviewDec19Fifth=JSON.parse(await readFile(new URL('./editorial/reviews/20261219-0900.json',import.meta.url)));
const reviewDec19FifthIds=new Set(reviewDec19Fifth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec19FifthModes=2*reviewDec19Fifth.accepted;
const reviewDec19Sixth=JSON.parse(await readFile(new URL('./editorial/reviews/20261219-1100.json',import.meta.url)));
const reviewDec19SixthIds=new Set(reviewDec19Sixth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec19SixthModes=2*reviewDec19Sixth.accepted;
const reviewDec19Seventh=JSON.parse(await readFile(new URL('./editorial/reviews/20261219-1300.json',import.meta.url)));
const reviewDec19SeventhIds=new Set(reviewDec19Seventh.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec19SeventhModes=2*reviewDec19Seventh.accepted;
const reviewDec19Eighth=JSON.parse(await readFile(new URL('./editorial/reviews/20261219-1500.json',import.meta.url)));
const reviewDec19EighthIds=new Set(reviewDec19Eighth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec19EighthModes=2*reviewDec19Eighth.accepted;
const reviewDec19Ninth=JSON.parse(await readFile(new URL('./editorial/reviews/20261219-1700.json',import.meta.url)));
const reviewDec19NinthIds=new Set(reviewDec19Ninth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec19NinthModes=2*reviewDec19Ninth.accepted;
const reviewDec19Tenth=JSON.parse(await readFile(new URL('./editorial/reviews/20261219-1900.json',import.meta.url)));
const reviewDec19TenthIds=new Set(reviewDec19Tenth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec19TenthModes=2*reviewDec19Tenth.accepted;
const reviewDec19Eleventh=JSON.parse(await readFile(new URL('./editorial/reviews/20261219-2100.json',import.meta.url)));
const reviewDec19EleventhIds=new Set(reviewDec19Eleventh.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec19EleventhModes=2*reviewDec19Eleventh.accepted;
const reviewDec19Twelfth=JSON.parse(await readFile(new URL('./editorial/reviews/20261219-2300.json',import.meta.url)));
const reviewDec19TwelfthIds=new Set(reviewDec19Twelfth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec19TwelfthModes=2*reviewDec19Twelfth.accepted;
const reviewDec20First=JSON.parse(await readFile(new URL('./editorial/reviews/20261220-0100.json',import.meta.url)));
const reviewDec20FirstIds=new Set(reviewDec20First.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec20FirstModes=2*reviewDec20First.accepted;
const reviewDec20Second=JSON.parse(await readFile(new URL('./editorial/reviews/20261220-0300.json',import.meta.url)));
const reviewDec20SecondIds=new Set(reviewDec20Second.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec20SecondModes=2*reviewDec20Second.accepted;
const reviewDec20Third=JSON.parse(await readFile(new URL('./editorial/reviews/20261220-0500.json',import.meta.url)));
const reviewDec20ThirdIds=new Set(reviewDec20Third.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec20ThirdModes=2*reviewDec20Third.accepted;
const reviewDec20Fourth=JSON.parse(await readFile(new URL('./editorial/reviews/20261220-0700.json',import.meta.url)));
const reviewDec20FourthIds=new Set(reviewDec20Fourth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec20FourthModes=2*reviewDec20Fourth.accepted;
const reviewDec20Fifth=JSON.parse(await readFile(new URL('./editorial/reviews/20261220-0900.json',import.meta.url)));
const reviewDec20FifthIds=new Set(reviewDec20Fifth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec20FifthModes=2*reviewDec20Fifth.accepted;
const reviewDec20Sixth=JSON.parse(await readFile(new URL('./editorial/reviews/20261220-1100.json',import.meta.url)));
const reviewDec20SixthIds=new Set(reviewDec20Sixth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec20SixthModes=2*reviewDec20Sixth.accepted;
const reviewDec20Seventh=JSON.parse(await readFile(new URL('./editorial/reviews/20261220-1300.json',import.meta.url)));
const reviewDec20SeventhIds=new Set(reviewDec20Seventh.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec20SeventhModes=2*reviewDec20Seventh.accepted;
const reviewDec20Eighth=JSON.parse(await readFile(new URL('./editorial/reviews/20261220-1500.json',import.meta.url)));
const reviewDec20EighthIds=new Set(reviewDec20Eighth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec20EighthModes=2*reviewDec20Eighth.accepted;
const reviewDec20Ninth=JSON.parse(await readFile(new URL('./editorial/reviews/20261220-1700.json',import.meta.url)));
const reviewDec20NinthIds=new Set(reviewDec20Ninth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec20NinthModes=2*reviewDec20Ninth.accepted;
const reviewDec20Tenth=JSON.parse(await readFile(new URL('./editorial/reviews/20261220-1900.json',import.meta.url)));
const reviewDec20TenthIds=new Set(reviewDec20Tenth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec20TenthModes=2*reviewDec20Tenth.accepted;
const reviewDec20Eleventh=JSON.parse(await readFile(new URL('./editorial/reviews/20261220-2100.json',import.meta.url)));
const reviewDec20EleventhIds=new Set(reviewDec20Eleventh.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec20EleventhModes=2*reviewDec20Eleventh.accepted;
const reviewDec20Twelfth=JSON.parse(await readFile(new URL('./editorial/reviews/20261220-2300.json',import.meta.url)));
const reviewDec20TwelfthIds=new Set(reviewDec20Twelfth.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec20TwelfthModes=2*reviewDec20Twelfth.accepted;
const reviewDec21First=JSON.parse(await readFile(new URL('./editorial/reviews/20261221-0100.json',import.meta.url)));
const reviewDec21FirstIds=new Set(reviewDec21First.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec21FirstModes=2*reviewDec21First.accepted;
const reviewDec21Second=JSON.parse(await readFile(new URL('./editorial/reviews/20261221-0300.json',import.meta.url)));
const reviewDec21SecondIds=new Set(reviewDec21Second.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec21SecondModes=2*reviewDec21Second.accepted;
const reviewDec21Third=JSON.parse(await readFile(new URL('./editorial/reviews/20261221-0500.json',import.meta.url)));
const reviewDec21ThirdIds=new Set(reviewDec21Third.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));
const reviewDec21ThirdModes=2*reviewDec21ThirdIds.size;
const wordsBeforeDec21Third=words.filter(w=>!reviewDec21ThirdIds.has(senseKey(w)));
const wordsBeforeDec21Second=wordsBeforeDec21Third.filter(w=>!reviewDec21SecondIds.has(senseKey(w)));
const wordsBeforeDec21First=wordsBeforeDec21Second.filter(w=>!reviewDec21FirstIds.has(senseKey(w)));
const wordsBeforeDec20Twelfth=wordsBeforeDec21First.filter(w=>!reviewDec20TwelfthIds.has(senseKey(w)));
const wordsBeforeDec20Eleventh=wordsBeforeDec20Twelfth.filter(w=>!reviewDec20EleventhIds.has(senseKey(w)));
const wordsBeforeDec20Tenth=wordsBeforeDec20Eleventh.filter(w=>!reviewDec20TenthIds.has(senseKey(w)));
const wordsBeforeDec20Ninth=wordsBeforeDec20Tenth.filter(w=>!reviewDec20NinthIds.has(senseKey(w)));
const wordsBeforeDec20Eighth=wordsBeforeDec20Ninth.filter(w=>!reviewDec20EighthIds.has(senseKey(w)));
const wordsBeforeDec20Seventh=wordsBeforeDec20Eighth.filter(w=>!reviewDec20SeventhIds.has(senseKey(w)));
const wordsBeforeDec20Sixth=wordsBeforeDec20Seventh.filter(w=>!reviewDec20SixthIds.has(senseKey(w)));
const wordsBeforeDec20Fifth=wordsBeforeDec20Sixth.filter(w=>!reviewDec20FifthIds.has(senseKey(w)));
const wordsBeforeDec20Fourth=wordsBeforeDec20Fifth.filter(w=>!reviewDec20FourthIds.has(senseKey(w)));
const wordsBeforeDec20Third=wordsBeforeDec20Fourth.filter(w=>!reviewDec20ThirdIds.has(senseKey(w)));
const wordsBeforeDec20Second=wordsBeforeDec20Third.filter(w=>!reviewDec20SecondIds.has(senseKey(w)));
const wordsBeforeDec20First=wordsBeforeDec20Second.filter(w=>!reviewDec20FirstIds.has(senseKey(w)));
const wordsBeforeDec19Twelfth=wordsBeforeDec20First.filter(w=>!reviewDec19TwelfthIds.has(senseKey(w)));
const wordsBeforeDec19Eleventh=wordsBeforeDec19Twelfth.filter(w=>!reviewDec19EleventhIds.has(senseKey(w)));
const wordsBeforeDec19Tenth=wordsBeforeDec19Eleventh.filter(w=>!reviewDec19TenthIds.has(senseKey(w)));
const wordsBeforeDec19Ninth=wordsBeforeDec19Tenth.filter(w=>!reviewDec19NinthIds.has(senseKey(w)));
const wordsBeforeDec19Eighth=wordsBeforeDec19Ninth.filter(w=>!reviewDec19EighthIds.has(senseKey(w)));
const wordsBeforeDec19Seventh=wordsBeforeDec19Eighth.filter(w=>!reviewDec19SeventhIds.has(senseKey(w)));
const wordsBeforeDec19Sixth=wordsBeforeDec19Seventh.filter(w=>!reviewDec19SixthIds.has(senseKey(w)));
const wordsBeforeDec19Fifth=wordsBeforeDec19Sixth.filter(w=>!reviewDec19FifthIds.has(senseKey(w)));
const wordsBeforeDec19Fourth=wordsBeforeDec19Fifth.filter(w=>!reviewDec19FourthIds.has(senseKey(w)));
const wordsBeforeDec19Third=wordsBeforeDec19Fourth.filter(w=>!reviewDec19ThirdIds.has(senseKey(w)));
const wordsBeforeDec19Second=wordsBeforeDec19Third.filter(w=>!reviewDec19SecondIds.has(senseKey(w)));
const wordsBeforeDec19First=wordsBeforeDec19Second.filter(w=>!reviewDec19FirstIds.has(senseKey(w)));
const wordsBeforeDec18Twelfth=wordsBeforeDec19First.filter(w=>!reviewDec18TwelfthIds.has(senseKey(w)));
const wordsBeforeDec18Eleventh=wordsBeforeDec18Twelfth.filter(w=>!reviewDec18EleventhIds.has(senseKey(w)));
const wordsBeforeDec18Tenth=wordsBeforeDec18Eleventh.filter(w=>!reviewDec18TenthIds.has(senseKey(w)));
const wordsBeforeDec18Ninth=wordsBeforeDec18Tenth.filter(w=>!reviewDec18NinthIds.has(senseKey(w)));
const wordsBeforeDec18Eighth=wordsBeforeDec18Ninth.filter(w=>!reviewDec18EighthIds.has(senseKey(w)));
const wordsBeforeDec18Seventh=wordsBeforeDec18Eighth.filter(w=>!reviewDec18SeventhIds.has(senseKey(w)));
const wordsBeforeDec18Sixth=wordsBeforeDec18Seventh.filter(w=>!reviewDec18SixthIds.has(senseKey(w)));
const wordsBeforeDec18Fifth=wordsBeforeDec18Sixth.filter(w=>!reviewDec18FifthIds.has(senseKey(w)));
const wordsBeforeDec18Fourth=wordsBeforeDec18Fifth.filter(w=>!reviewDec18FourthIds.has(senseKey(w)));
const wordsBeforeDec18Third=wordsBeforeDec18Fourth.filter(w=>!reviewDec18ThirdIds.has(senseKey(w)));
const wordsBeforeDec18Second=wordsBeforeDec18Third.filter(w=>!reviewDec18SecondIds.has(senseKey(w)));
const wordsBeforeDec18First=wordsBeforeDec18Second.filter(w=>!reviewDec18FirstIds.has(senseKey(w)));
const wordsBeforeDec17Twelfth=wordsBeforeDec18First.filter(w=>!reviewDec17TwelfthIds.has(senseKey(w)));
const wordsBeforeDec17Eleventh=wordsBeforeDec17Twelfth.filter(w=>!reviewDec17EleventhIds.has(senseKey(w)));
const wordsBeforeDec17Tenth=wordsBeforeDec17Eleventh.filter(w=>!reviewDec17TenthIds.has(senseKey(w)));
const wordsBeforeDec17Ninth=wordsBeforeDec17Tenth.filter(w=>!reviewDec17NinthIds.has(senseKey(w)));
const wordsBeforeDec17Eighth=wordsBeforeDec17Ninth.filter(w=>!reviewDec17EighthIds.has(senseKey(w)));
const wordsBeforeDec17Seventh=wordsBeforeDec17Eighth.filter(w=>!reviewDec17SeventhIds.has(senseKey(w)));
const wordsBeforeDec17Sixth=wordsBeforeDec17Seventh.filter(w=>!reviewDec17SixthIds.has(senseKey(w)));
const wordsBeforeDec17Fifth=wordsBeforeDec17Sixth.filter(w=>!reviewDec17FifthIds.has(senseKey(w)));
const wordsBeforeDec17Fourth=wordsBeforeDec17Fifth.filter(w=>!reviewDec17FourthIds.has(senseKey(w)));
const wordsBeforeDec17Third=wordsBeforeDec17Fourth.filter(w=>!reviewDec17ThirdIds.has(senseKey(w)));
const wordsBeforeDec17Second=wordsBeforeDec17Third.filter(w=>!reviewDec17SecondIds.has(senseKey(w)));
const wordsBeforeDec17First=wordsBeforeDec17Second.filter(w=>!reviewDec17FirstIds.has(senseKey(w)));
const wordsBeforeDec16Late=wordsBeforeDec17First.filter(w=>!reviewDec16LateIds.has(senseKey(w)));
const wordsBefore2100=wordsBeforeDec16Late.filter(w=>!review2100Ids.has(senseKey(w)));
const wordsBefore1900=wordsBefore2100.filter(w=>!review1900Ids.has(senseKey(w)));
const wordsBefore1700=wordsBefore1900.filter(w=>!review1700Ids.has(senseKey(w)));
const wordsBefore1500=wordsBefore1700.filter(w=>!review1500Ids.has(senseKey(w)));
const wordsBefore1300=wordsBefore1500.filter(w=>!review1300Ids.has(senseKey(w)));
const wordsBefore1100=wordsBefore1300.filter(w=>!review1100Ids.has(senseKey(w)));
const wordsBefore0900=wordsBefore1100.filter(w=>!review0900Ids.has(senseKey(w)));
const wordsBefore0700=wordsBefore0900.filter(w=>!review0700Ids.has(senseKey(w)));
const wordsBefore0500=wordsBefore0700.filter(w=>!review0500Ids.has(senseKey(w)));
const wordsBefore0300=wordsBefore0500.filter(w=>!review0300Ids.has(senseKey(w)));
const wordsBefore0100=wordsBefore0300.filter(w=>!review0100Ids.has(senseKey(w)));
const wordsBefore2300=wordsBefore0100.filter(w=>!review2300Ids.has(senseKey(w)));
const qaDec15Eleventh=JSON.parse(await readFile(new URL('./editorial/reviews/20261215-2100.json',import.meta.url)));
const qaDec15EleventhNew=qaDec15Eleventh.newSenses,qaDec15EleventhModes=qaDec15Eleventh.questionModesAdded;
const qaDec15EleventhIds=new Set(qaDec15Eleventh.decisions.filter(d=>d.status==='accept').map(d=>d.senseId));


const script=html.split('<script type="module">')[1].split('</script>')[0].replace(/^import .*;$/gm,'');
function run(extra, prior=null, scopedMath=Math, scopedWords=words, scopedCount=questionCount){
  const nodes={app:{innerHTML:''},nav:{innerHTML:''}},handlers={};
  const doc={querySelector:s=>nodes[s.slice(1)],addEventListener:(k,v)=>handlers[k]=v};
  let saved=prior;
  const storage={getItem:()=>saved,setItem:(_k,v)=>{saved=v;}};
  return new Function('words','senseKey','contexts','questionCount','choicesFor','collectionCatalog','restoreReview','recordReview','dueWords','document','localStorage','handlers','saved','Math',script+'\n'+extra)
    (scopedWords,senseKey,contexts,scopedCount,choicesFor,collectionCatalog,restoreReview,recordReview,dueWords,doc,storage,handlers,()=>saved,scopedMath);
}
test('nine levels and four distinct options',()=>assert.equal(run(`return words.length===${21260+qaDec14Accepted+qaDec14SecondAccepted+qaDec14ThirdNew+qaDec14FourthNew+qaDec14FifthNew+qaDec14SixthNew+qaDec14SeventhNew+qaDec14EighthNew+qaDec14NinthNew+qaDec14TenthNew+qaDec14EleventhNew+qaDec14TwelfthNew+qaDec15FirstNew+qaDec15SecondNew+qaDec15ThirdNew+qaDec15FourthNew+qaDec15FifthNew+qaDec15SixthNew+qaDec15SeventhNew+qaDec15EighthNew+qaDec15NinthNew+qaDec15TenthNew+qaDec15EleventhNew+review2300Ids.size+review0100Ids.size+review0300Ids.size+review0500Ids.size+review0700Ids.size+review0900Ids.size+review1100Ids.size+review1300Ids.size+review1500Ids.size+review1700Ids.size+review1900Ids.size+review2100Ids.size+reviewDec16LateIds.size+reviewDec17FirstIds.size+reviewDec17SecondIds.size+reviewDec17ThirdIds.size+reviewDec17FourthIds.size+reviewDec17FifthIds.size+reviewDec17SixthIds.size+reviewDec17SeventhIds.size+reviewDec17EighthIds.size+reviewDec17NinthIds.size+reviewDec17TenthIds.size+reviewDec17EleventhIds.size+reviewDec17TwelfthIds.size+reviewDec18FirstIds.size+reviewDec18SecondIds.size+reviewDec18ThirdIds.size+reviewDec18FourthIds.size+reviewDec18FifthIds.size+reviewDec18SixthIds.size+reviewDec18SeventhIds.size+reviewDec18EighthIds.size+reviewDec18NinthIds.size+reviewDec18TenthIds.size+reviewDec18EleventhIds.size+reviewDec18TwelfthIds.size+reviewDec19FirstIds.size+reviewDec19SecondIds.size+reviewDec19ThirdIds.size+reviewDec19FourthIds.size+reviewDec19FifthIds.size+reviewDec19SixthIds.size+reviewDec19SeventhIds.size+reviewDec19EighthIds.size+reviewDec19NinthIds.size+reviewDec19TenthIds.size+reviewDec19EleventhIds.size+reviewDec19TwelfthIds.size+reviewDec20FirstIds.size+reviewDec20SecondIds.size+reviewDec20ThirdIds.size+reviewDec20FourthIds.size+reviewDec20FifthIds.size+reviewDec20SixthIds.size+reviewDec20SeventhIds.size+reviewDec20EighthIds.size+reviewDec20NinthIds.size+reviewDec20TenthIds.size+reviewDec20EleventhIds.size+reviewDec20TwelfthIds.size+reviewDec21FirstIds.size+reviewDec21SecondIds.size+reviewDec21ThirdIds.size}&&groups.size===${reviewDec21Third.totals.heads}&&levels.every((l,i)=>words.filter(w=>w.level===i+1&&!w.kind).length===[25,25,25,10,730,728,729,730,727][i])&&words.every(w=>new Set([w.word,...w.other.map(o=>o[0])]).size===4&&new Set([w.zh,...w.other.map(o=>o[1])]).size===4);`),true));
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
  await new Promise(resolve=>server.listen(Number(process.env.EDITORIAL_PUBLIC_TEST_PORT)||0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();}));
  const base='http://127.0.0.1:'+server.address().port;
  for(const p of ['/','/study-schedule.js','/collection-catalog.js','/word-bank.js','/editorial-runtime.js']) {const r=await fetch(base+p);assert.equal(r.status,200,p);await r.arrayBuffer();}
  for(const p of ['/character-art-anime.js','/assets/characters/anime-v035/S002-W01-anime.png','/.vocabulary-work/candidates/manifest.json','/api/save']) {const r=await fetch(base+p);assert.equal(r.status,404,p);await r.arrayBuffer();}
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
test('all audited questions render and grade both incorrect and correct selections',()=>{
  const start=Number(process.env.EDITORIAL_GRADE_START??0);
  const end=Number(process.env.EDITORIAL_GRADE_END??questionCount);
  assert(Number.isInteger(start)&&Number.isInteger(end)&&start>=0&&start<end&&end<=questionCount);
  const n=run(`
    let count=0,idx=0;
    const start=${start},end=${end};
    const click=i=>handlers.click({target:{closest:()=>({dataset:{answer:String(i)}})}});
    for(const w of words)for(const mode of ['meaning','cloze'])for(let e=0;e<contexts(w).length;e++){
      const thisIndex=idx++;if(thisIndex<start||thisIndex>=end)continue;
      state=initial();state.startLevel=w.level;
      // Inject the selected question; selection and queue behavior are covered separately.
      // This exercises the same render/click/save logic without serializing every other sense as skipped.
      page='practice';type=mode;answered=false;
      const context=contexts(w)[e], opts=choicesFor(w,mode,context);
      q={w,t:mode,e,opts,chosen:null};render();
      if(q?.w!==w||q.t!==mode||(app.innerHTML.match(/data-answer=/g)||[]).length!==4)throw Error(w.word+' '+mode);
      click(q.opts.findIndex(o=>o[0]!==w.word));
      if(state.correct!==0||state.attempts!==1||!state.wrong.includes(senseKey(w))||!app.innerHTML.includes('解題線索'))throw Error('wrong '+w.word);
      answered=false;q={w,t:mode,e,opts,chosen:null};
      click(q.opts.findIndex(o=>o[0]===w.word));
      if(state.correct!==1||state.attempts!==2||state.wrong.includes(senseKey(w))||!app.innerHTML.includes(esc((context.quiz?.[mode]??context).reason)))throw Error('correct '+w.word);
      count++;
    }
    return count;
  `);
  assert.equal(questionCount,42830+(qaDec14Accepted+qaDec14SecondAccepted)*2+qaDec14ThirdModes+qaDec14FourthModes+qaDec14FifthModes+qaDec14SixthModes+qaDec14SeventhModes+qaDec14EighthModes+qaDec14NinthModes+qaDec14TenthModes+qaDec14EleventhModes+qaDec14TwelfthModes+qaDec15FirstModes+qaDec15SecondModes+qaDec15ThirdModes+qaDec15FourthModes+qaDec15FifthModes+qaDec15SixthModes+qaDec15SeventhModes+qaDec15EighthModes+qaDec15NinthModes+qaDec15TenthModes+qaDec15EleventhModes+review2300Modes+review0100Modes+review0300Modes+review0500Modes+review0700Modes+review0900Modes+review1100Modes+review1300Modes+review1500Modes+review1700Modes+review1900Modes+review2100Modes+reviewDec16LateModes+reviewDec17FirstModes+reviewDec17SecondModes+reviewDec17ThirdModes+reviewDec17FourthModes+reviewDec17FifthModes+reviewDec17SixthModes+reviewDec17SeventhModes+reviewDec17EighthModes+reviewDec17NinthModes+reviewDec17TenthModes+reviewDec17EleventhModes+reviewDec17TwelfthModes+reviewDec18FirstModes+reviewDec18SecondModes+reviewDec18ThirdModes+reviewDec18FourthModes+reviewDec18FifthModes+reviewDec18SixthModes+reviewDec18SeventhModes+reviewDec18EighthModes+reviewDec18NinthModes+reviewDec18TenthModes+reviewDec18EleventhModes+reviewDec18TwelfthModes+reviewDec19FirstModes+reviewDec19SecondModes+reviewDec19ThirdModes+reviewDec19FourthModes+reviewDec19FifthModes+reviewDec19SixthModes+reviewDec19SeventhModes+reviewDec19EighthModes+reviewDec19NinthModes+reviewDec19TenthModes+reviewDec19EleventhModes+reviewDec19TwelfthModes+reviewDec20FirstModes+reviewDec20SecondModes+reviewDec20ThirdModes+reviewDec20FourthModes+reviewDec20FifthModes+reviewDec20SixthModes+reviewDec20SeventhModes+reviewDec20EighthModes+reviewDec20NinthModes+reviewDec20TenthModes+reviewDec20EleventhModes+reviewDec20TwelfthModes+reviewDec21FirstModes+reviewDec21SecondModes+reviewDec21ThirdModes);
  assert.equal(n,end-start);
  console.log(`Checked grading modes [${start}, ${end}): ${n}`);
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
    const ids=new Set(groups.get('commission').map(senseKey));
    if(ids.size<3)throw Error('expected three distinct commission senses');
    const first=senseKey(q.w);
    newQuestion();
    if(q?.w.word!=='commission'||senseKey(q.w)===first)throw Error('immediate repeat or unrelated headword');
    click({known:first});
    const allowed=new Set([...ids].filter(id=>id!==first)), remaining=new Set();
    // Enumerate every random bucket, rather than hoping a short random run visits each eligible sense.
    for(let i=0;i<allowed.size;i++){
      Math.random=()=>(i+.5)/allowed.size;q=null;newQuestion();
      const id=senseKey(q.w);if(!allowed.has(id))throw Error('included skipped or unrelated sense');remaining.add(id);
    }
    if(remaining.size!==allowed.size)throw Error('missed an eligible sense');
    for(const id of allowed)click({known:id});
    if(q!==null||!app.innerHTML.includes('目前沒有符合範圍'))throw Error('leaked outside word');
    click({page:'practice'});
    return q!==null&&focusWord===null&&q.w.word!=='commission';
  `,null,Object.assign(Object.create(Math),{random:()=>0})),true);
});

test('homepage path cards start and remember the selected advanced group',()=>{
  const result=run(`
    if(!app.innerHTML.includes('從你會的地方開始')||!app.innerHTML.includes('data-start-path="9"'))throw Error('missing home group choices');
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
test('vocabulary renders at most forty senses and searches the full bank after paging',()=>{
  const result=run(`
    const click=d=>handlers.click({target:{closest:()=>({dataset:d})}});
    const count=()=>app.innerHTML.split('class="word"').length-1;
    go('vocab');
    const first=count();
    click({vocabPage:'1'});
    if(vocabPage!==1||!app.innerHTML.includes('第 41–80 個義項'))throw Error('page did not advance');
    const word=entries.get("buyer's remorse:regret-experienced-after-a-purchase")??words.at(-1);
    handlers.input({target:{id:'search',value:word.word}});
    if(vocabPage!==0||!app.innerHTML.includes('data-sense="'+esc(senseKey(word))+'"'))throw Error('full search did not reset');
    handlers.change({target:{id:'level',value:'1'}});
    if(vocabPage!==0||!app.innerHTML.includes('沒有符合的義項'))throw Error('level filter failed');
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
    return firstExpression>0&&words.slice(firstExpression).every(isExpression)&&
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

test('11:00 editorial pack preserves the prior catalog and supplies two choicesets for each accepted sense',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261209-1100.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261209-1100.json',import.meta.url),'utf8'));
  const review=JSON.parse(await readFile(new URL('./editorial/reviews/20261209-1100.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=10498);
  assert.equal(es.length,442);
  assert.equal(qs.length,es.length);
  const keep=new Set(es.map(e=>e.id));
  assert.equal(keep.size,es.length);
  assert.ok(!keep.has('fast:abstain-from-food'));
  assert.ok(emitted.has('fast:go-without-food'));
  for(const q of qs){
    assert.ok(keep.has(q.senseId));
    const w=emitted.get(q.senseId);
    for(const mode of ['meaning','cloze']){
      const variant=contexts(w).find(c=>c.quiz?.[mode]?.sentence===q[mode].sentence);
      assert.ok(variant,q.senseId);
      const opts=choicesFor(w,mode,variant);
      const i=mode==='meaning'?1:0;
      assert.equal(new Set(opts.map(o=>o[i])).size,4,q.senseId);
      assert.equal(opts.filter(o=>o[0]===w.word).length,1,q.senseId);
    }
  }
  assert.equal(review.rows.filter(r=>r.status==='held').length,37);
});

test('13:00 editorial pack adds complete pairs without changing previous stable IDs',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261209-1300.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261209-1300.json',import.meta.url),'utf8'));
  const manifest=JSON.parse(await readFile(new URL('./editorial/reviews/20261209-1300.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount >= 12068);
  assert.equal(es.length, 785);
  assert.equal(qs.length, es.length);
  assert.equal(manifest.rows.filter(r=>r.status!=='held').length,es.length);
  const accepted=new Set(es.map(e=>e.id));
  assert.equal(accepted.size,es.length);
  for(const q of qs){
    assert.ok(accepted.has(q.senseId));
    const w=emitted.get(q.senseId);
    assert.ok(w);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0, target=i?w.zh:w.word;
      const opts=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(opts).size,4,q.senseId);
      assert.equal(opts.filter(o=>o===target).length,1,q.senseId);
    }
  }
});

test('15:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261209-1500.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261209-1500.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261209-1500.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount >= report.stats.siteQuestions);
  assert.equal(es.length, 843);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('17:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261209-1700.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261209-1700.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261209-1700.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(es.length, 838);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('19:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261209-1900.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261209-1900.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261209-1900.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(es.length, 886);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('21:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261209-2100.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261209-2100.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261209-2100.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(es.length, 866);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('23:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261209-2300.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261209-2300.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261209-2300.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(es.length, 816);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('01:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261210-0100.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261210-0100.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261210-0100.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.equal(report.stats.siteQuestions,21980);
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(es.length, 707);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('03:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261210-0300.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261210-0300.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261210-0300.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(es.length, 619);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('05:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261210-0500.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261210-0500.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261210-0500.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(es.length, 518);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('07:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261210-0700.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261210-0700.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261210-0700.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(es.length, 290);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('09:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261210-0900.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261210-0900.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261210-0900.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(es.length, 302);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('11:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261210-1100.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261210-1100.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261210-1100.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(es.length, 326);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('13:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261210-1300.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261210-1300.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261210-1300.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(es.length, 349);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('15:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261210-1500.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261210-1500.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261210-1500.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(es.length, 357);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('17:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261210-1700.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261210-1700.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261210-1700.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.equal(report.stats.siteQuestions,28230);
  assert.equal(es.length, 364);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('19:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261210-1900.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261210-1900.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261210-1900.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(report.rows.length,325);
  assert.equal(report.rows.filter(row=>row.status==='held').length,report.stats.heldSenses);
  assert.equal(es.length, 319);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('21:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261210-2100.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261210-2100.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261210-2100.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(report.rows.length,305);
  assert.equal(report.rows.filter(row=>row.status==='held').length,report.stats.heldSenses);
  assert.equal(es.length, 298);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('23:00 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261210-2300.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261210-2300.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261210-2300.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(report.rows.length,324);
  assert.equal(report.rows.filter(row=>row.status==='held').length,report.stats.heldSenses);
  assert.equal(es.length, 319);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('01:00 2026-12-11 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261211-0100.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261211-0100.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261211-0100.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(report.rows.length,361);
  assert.equal(report.rows.filter(row=>row.status==='held').length,report.stats.heldSenses);
  assert.equal(es.length, 356);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('03:00 2026-12-11 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261211-0300.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261211-0300.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261211-0300.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(report.rows.length,318);
  assert.equal(report.rows.filter(row=>row.status==='held').length,report.stats.heldSenses);
  assert.equal(es.length, 311);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});

test('05:00 2026-12-11 editorial pack adds complete first pairs with stable senses',async()=>{
  const es=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261211-0500.json',import.meta.url),'utf8'));
  const qs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261211-0500.json',import.meta.url),'utf8'));
  const report=JSON.parse(await readFile(new URL('./editorial/reviews/20261211-0500.json',import.meta.url),'utf8'));
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(questionCount>=report.stats.siteQuestions);
  assert.equal(report.rows.length,360);
  assert.equal(report.rows.filter(row=>row.status==='held').length,report.stats.heldSenses);
  assert.equal(es.length, 351);
  assert.equal(qs.length, es.length);
  assert.equal(new Set(es.map(e=>e.id)).size,es.length);
  assert.equal(report.rows.filter(r=>r.status!=='held').length,es.length);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const i=m==='meaning'?1:0,target=i?w.zh:w.word;
      const o=choicesFor(w,m,c).map(o=>o[i]);
      assert.equal(new Set(o).size,4,q.senseId);
      assert.equal(o.filter(x=>x===target).length,1,q.senseId);
    }
  }
});
test('07:00 UTC first review slice adds 100 complete stable pairs and leaves three frozen slices pending',async()=>{
  const read=async part=>JSON.parse(await readFile(new URL('./editorial/'+part,import.meta.url),'utf8'));
  const es=await read('entries/qa-approved-20261211-0700.json'),qs=await read('questions/qa-approved-20261211-0700.json'),review=await read('reviews/20261211-0700.json');
  const emitted=new Map(words.map(w=>[senseKey(w),w]));
  assert.deepEqual([review.status,es.length,qs.length,review.rows.length,review.pending.reduce((n,r)=>n+r.senses,0)],['partial',100,100,100,288]);
  assert.deepEqual(es.map(w=>w.id),qs.map(q=>q.senseId));
  assert.equal(new Set(es.map(w=>w.id)).size,100);
  for(const q of qs){
    const w=emitted.get(q.senseId);
    assert.ok(w,q.senseId);
    assert.equal(w.studyExamples.length,2);
    for(const m of ['meaning','cloze']){
      const c=contexts(w).find(v=>v.quiz?.[m]?.sentence===q[m].sentence);
      assert.ok(c,q.senseId);
      const options=choicesFor(w,m,c);
      for(const i of [0,1])assert.equal(new Set(options.map(o=>o[i])).size,4,q.senseId+' '+m);
    }
  }
});
test('09:00 UTC aquatic review keeps one near duplicate out and fixes creature-specific feedback',async()=>{
  const read=async part=>JSON.parse(await readFile(new URL('./editorial/'+part,import.meta.url),'utf8'));
  const es=await read('entries/qa-approved-20261211-0900.json'),qs=await read('questions/qa-approved-20261211-0900.json'),r=await read('reviews/20261211-0900.json');
  assert.deepEqual([es.length,qs.length,r.rows.length,r.summary.questions,r.pending.reduce((n,x)=>n+x.senses,0)],[95,95,96,190,192]);
  assert.equal(r.rows.find(x=>x.senseId==='wash up on the beach:main').status,'held');
  const byId=new Map(words.map(w=>[senseKey(w),w]));
  assert.ok(!byId.has('wash up on the beach:main'));
  assert.ok(byId.has('wash up:be-carried-ashore-by-water'));
  assert.match(byId.get('chromatophore:main').zh,/色素囊及周邊肌肉/);
  assert.match(qs.find(x=>x.senseId==='surface for air:main').meaning.reason,/用鼻子呼吸/);
  assert.match(qs.find(x=>x.senseId==='surface for air:main').cloze.reason,/呼吸孔/);
  assert.deepEqual(es.map(e=>e.id),qs.map(q=>q.senseId));
  for(const q of qs){
    const w=byId.get(q.senseId), c=contexts(w).find(v=>v.quiz?.meaning?.sentence===q.meaning.sentence);
    assert.ok(c);assert.equal(w.studyExamples.length,2);
    for(const mode of ['meaning','cloze'])for(const i of [0,1])assert.equal(new Set(choicesFor(w,mode,c).map(a=>a[i])).size,4);
  }
});

test('11:00 UTC pottery and games audit preserves separate senses and holds redundant forms',async()=>{
 const read=async p=>JSON.parse(await readFile(new URL('./editorial/'+p,import.meta.url),'utf8'));
 const es=await read('entries/qa-approved-20261211-1100.json'),qs=await read('questions/qa-approved-20261211-1100.json'), r=await read('reviews/20261211-1100.json');
 assert.deepEqual([es.length,qs.length,r.rows.length,r.summary.reviewedQuestions,r.summary.questions],[190,190,192,384,380]);
 assert.deepEqual(r.summary.counts,{corrected:102,approved:88,held:2});
 const wById=new Map(words.map(w=>[senseKey(w),w]));
 for(const id of ['trim:remove-excess-clay','turn upside down:main']){
  assert.equal(r.rows.find(x=>x.senseId===id).status,'held');
  assert.equal(wById.has(id),false);
 }
 for(const id of ['slip:liquid-clay-mixture','slip:small-piece-of-paper','dealer:card-distributor','dealer','discard:card-put-aside','discard'])assert.ok(wById.has(id),id);
 assert.match(qs.find(q=>q.senseId==='best of three:main').meaning.sentence,/two wins.*no fourth game/);
 assert.match(qs.find(q=>q.senseId==='bisque:main').meaning.sentence,/first firing/);
 assert.match(qs.find(q=>q.senseId==='flip a coin:main').meaning.sentence,/heads.*tails/);
 assert.match(qs.find(q=>q.senseId==='stalemate:chess-draw-no-legal-move').meaning.sentence,/no legal move.*not put the king in check/);
 assert.deepEqual(es.map(e=>e.id),qs.map(q=>q.senseId));
 for(const q of qs){
  const w=wById.get(q.senseId),context=contexts(w).find(c=>c.quiz?.meaning?.sentence===q.meaning.sentence);
  assert.ok(context,q.senseId);
  assert.equal(w.studyExamples.length,2);
  for(const m of ['meaning','cloze']){
   const o=choicesFor(w,m,context);
   assert.equal(o.length,4);
   assert.equal(new Set(o.map(p=>p[1])).size,4,q.senseId);
   assert.equal(new Set(o.map(p=>p[0])).size,4,q.senseId);
   assert.deepEqual(o[0],[w.word,w.zh]);
  }
 }
});

test('candidate review keeps the coin impression, garment examples and lighting terms distinct',()=>{
  const find=id=>words.find(w=>senseKey(w)===id);
  const dateStamp=find('date stamp:main'), cash=find('exact fare:main');
  assert.match(dateStamp.zh,/日期印記/);
  assert.match(dateStamp.quiz.cloze.sentence,/ink/);
  assert.ok(!choicesFor(cash,'cloze').some(([a])=>a==='round-trip fare'));
  const light=find('surface luminance:main');
  assert.match(light.zh,/單位投影面積/);
  const peg=find('clothes peg:main');
  assert.match(peg.pattern,/clothespin/);
  for(const w of [dateStamp,cash,light,peg]){
    assert.equal(w.studyExamples.length,2);
    assert.notEqual(w.quiz.meaning.sentence,w.quiz.cloze.sentence);
    for(const mode of ['meaning','cloze']){
      const opts=choicesFor(w,mode);
      assert.equal(new Set(opts.map(([en])=>en)).size,4);
      assert.equal(opts.filter(([en])=>en===w.word).length,1);
    }
  }
});

test('2026-12-13 11:00 audit adds exact only-approved stable identities and complete modes',async()=>{
  const reviewed=JSON.parse(await readFile(new URL('./editorial/reviews/20261213-1100.json',import.meta.url),'utf8'));
  const bank=new Map(words.map(w=>[senseKey(w),w]));
  let count=0;
  for(const raw of reviewed){
    if(raw.status==='held'){
      assert.ok(!bank.has(raw.senseId),raw.senseId);
      continue;
    }
    const w=bank.get(raw.senseId);assert.ok(w,raw.senseId);
    const context=contexts(w).find(c=>c.pairId===raw.qid);assert.ok(context,raw.qid);
    assert.equal(w.studyExamples.length,2,raw.senseId);
    assert.notEqual(context.quiz.meaning.sentence,context.quiz.cloze.sentence,raw.qid);
    for(const mode of ['meaning','cloze']){
      const col=mode==='meaning'?1:0, options=choicesFor(w,mode,context);
      assert.equal(context.quiz[mode].sentence.split('___').length,2,raw.qid);
      assert.equal(new Set(options.map(x=>x[col])).size,4,raw.qid);
      assert.deepEqual(options.filter(x=>x[0]===w.word),[[w.word,w.zh]],raw.qid);
    }
    count++;
  }
  assert.equal(reviewed.length,294);
  assert.equal(count,280);
  assert.ok(questionCount>=40696);
});

test('2026-12-13 13:00 exact editorial candidate preserves existing IDs and admits only complete approved pairs',async()=>{
  const decisions=JSON.parse(await readFile(new URL('./editorial/reviews/20261213-1300.json',import.meta.url),'utf8'));
  const lookup=new Map(words.map(w=>[senseKey(w),w]));
  let accepted=0;
  for(const row of decisions){
    if(row.status==='held'){assert.ok(!lookup.has(row.senseId),row.senseId);continue;}
    const w=lookup.get(row.senseId);assert.ok(w,row.senseId);
    assert.equal(w.studyExamples.length,2,row.senseId);
    const c=contexts(w).find(x=>x.pairId===row.qid);assert.ok(c,row.qid);
    assert.notEqual(c.quiz.meaning.sentence,c.quiz.cloze.sentence,row.qid);
    for(const m of ['meaning','cloze']){
      assert.equal(c.quiz[m].sentence.split('___').length,2,row.qid);
      const opts=choicesFor(w,m,c),col=m==='meaning'?1:0;
      assert.equal(new Set(opts.map(x=>x[col])).size,4,row.qid);
      assert.deepEqual(opts.filter(x=>x[0]===w.word),[[w.word,w.zh]],row.qid);
    }
    accepted++;
  }
  assert.equal(decisions.length,286);assert.equal(accepted,258);assert.ok(questionCount>=41212);
});

test('2026-12-13 15:00 audit adds all approved stable question pairs and checks visible sibling feedback',async()=>{
  const decisions=JSON.parse(await readFile(new URL('./editorial/reviews/20261213-1500.json',import.meta.url),'utf8'));
  const live=new Map(words.map(w=>[senseKey(w),w]));
  let count=0;
  for(const r of decisions){
    if(r.status==='held'){assert.ok(!live.has(r.senseId),r.senseId);continue;}
    const w=live.get(r.senseId);assert.ok(w,r.senseId);
    assert.equal(w.studyExamples.length,2,r.senseId);
    const c=contexts(w).find(x=>x.pairId===r.qid);assert.ok(c,r.qid);
    assert.notEqual(c.quiz.meaning.sentence,c.quiz.cloze.sentence,r.qid);
    for(const mode of ['meaning','cloze']){
      const opts=choicesFor(w,mode,c),col=mode==='meaning'?1:0;
      assert.equal(c.quiz[mode].sentence.split('___').length,2,r.qid);
      assert.equal(new Set(opts.map(o=>o[col])).size,4,r.qid);
      assert.deepEqual(opts.filter(o=>o[0]===w.word),[[w.word,w.zh]],r.qid);
      if(r.batch>='1200'){
        for(let j=0;j<3;j++){
          if(mode==='meaning'&&j===2&&opts[j+1][1]!==c.other[j][1]){
            assert.ok(c.quiz[mode].reason.includes('同詞另一義（'+opts[j+1][1]+'）：'),r.qid);
            assert.ok(!c.quiz[mode].reason.includes(c.other[j][0]+'：'),r.qid);
          }else{
            assert.ok(c.quiz[mode].reason.includes(c.other[j][0]+'：'),r.qid);
          }
        }
      }
    }
    count++;
  }
  assert.equal(decisions.length,300);assert.equal(count,287);assert.ok(questionCount>=41786);
});

test('2026-12-13 17:00 audit preserves grading and explains every actually visible new option',async()=>{
  const rows=JSON.parse(await readFile(new URL('./editorial/reviews/20261213-1700.json',import.meta.url),'utf8'));
  const all=new Map(words.map(w=>[senseKey(w),w]));
  let n=0;
  for(const r of rows){
    if(r.status==='held'){assert.equal(all.has(r.senseId),false,r.senseId);continue;}
    const w=all.get(r.senseId);assert.ok(w,r.senseId);
    const c=contexts(w).find(x=>x.pairId===r.qid);assert.ok(c,r.qid);
    assert.equal(w.studyExamples.length,2,r.qid);
    for(const mode of ['meaning','cloze']){
      const choices=choicesFor(w,mode,c),col=mode==='meaning'?1:0;
      const item=c.quiz[mode];
      assert.equal(item.sentence.split('___').length,2,r.qid);
      assert.equal(new Set(choices.map(o=>o[col])).size,4,r.qid);
      assert.deepEqual(choices.filter(o=>o[0]===w.word),[[w.word,w.zh]],r.qid);
      for(let j=0;j<3;j++){
        const swapped=mode==='meaning'&&choices[j+1][1]!==c.other[j][1];
        assert.ok(item.reason.includes(swapped?'同詞另一義（'+choices[j+1][1]+'）：':c.other[j][0]+'：'),r.qid);
      }
    }
    n++;
  }
  assert.equal(rows.length,302);assert.equal(n,284);assert.ok(questionCount>=42354);
});

test('2026-12-13 19:00 audit preserves grading and explains every actually visible new option',async()=>{
  const rows=JSON.parse(await readFile(new URL('./editorial/reviews/20261213-1900.json',import.meta.url),'utf8'));
  const all=new Map(words.map(w=>[senseKey(w),w]));
  let n=0;
  for(const r of rows){
    if(r.status==='held'){assert.equal(all.has(r.senseId),false,r.senseId);continue;}
    const w=all.get(r.senseId);assert.ok(w,r.senseId);
    const c=contexts(w).find(x=>x.pairId===r.qid);assert.ok(c,r.qid);
    assert.equal(w.studyExamples.length,2,r.qid);
    for(const mode of ['meaning','cloze']){
      const choices=choicesFor(w,mode,c),col=mode==='meaning'?1:0;
      const item=c.quiz[mode];
      assert.equal(item.sentence.split('___').length,2,r.qid);
      assert.equal(new Set(choices.map(o=>o[col])).size,4,r.qid);
      assert.deepEqual(choices.filter(o=>o[0]===w.word),[[w.word,w.zh]],r.qid);
      for(let j=0;j<3;j++){
        const swapped=mode==='meaning'&&choices[j+1][1]!==c.other[j][1];
        assert.ok(item.reason.includes(swapped?'同詞另一義（'+choices[j+1][1]+'）：':c.other[j][0]+'：'),r.qid);
      }
    }
    n++;
  }
  const visual=all.get('a crisp edge:main'), culinary=all.get('a crisp edge:crunchy-baked-rim');
  assert.notEqual(senseKey(visual),senseKey(culinary));
  for(const [w,sibling] of [[visual,culinary],[culinary,visual]]){
    const c=contexts(w)[0], choices=choicesFor(w,'meaning',c);
    assert.equal(choices[3][1],sibling.zh);
    assert.notEqual(choices[3][0],w.word);
    assert.ok(c.quiz.meaning.reason.includes('同詞另一義（'+sibling.zh+'）：'));
  }
  assert.equal(rows.length,157);assert.equal(n,130);assert.ok(questionCount>=42614);
});

test('2026-12-13 21:00 approved pairs explain the three visible distractors and preserve previous answers',async()=>{
  const rows=JSON.parse(await readFile(new URL('./editorial/reviews/20261213-2100.json',import.meta.url),'utf8'));
  const all=new Map(words.map(w=>[senseKey(w),w]));
  for(const r of rows){
    if(r.status==='held'){assert.equal(all.has(r.senseId),false,r.senseId);continue;}
    const w=all.get(r.senseId);assert.ok(w,r.senseId);
    const c=contexts(w).find(x=>x.pairId===r.qid);assert.ok(c,r.qid);
    assert.equal(w.studyExamples.length,2,r.qid);
    for(const mode of ['meaning','cloze']){
      const options=choicesFor(w,mode,c),col=mode==='meaning'?1:0,item=c.quiz[mode];
      assert.equal(item.sentence.split('___').length,2,r.qid);
      assert.equal(new Set(options.map(o=>o[col])).size,4,r.qid);
      assert.deepEqual(options.filter(o=>o[0]===w.word),[[w.word,w.zh]],r.qid);
      for(let j=0;j<3;j++){
        const swap=mode==='meaning'&&options[j+1][1]!==c.other[j][1];
        assert.ok(item.reason.includes(swap?'同詞另一義（'+options[j+1][1]+'）：':c.other[j][0]+'：'),r.qid);
      }
    }
  }
  for(const oldID of ['reach:arrive-at-or-extend-to','burn out:become-exhausted-after-prolonged-overwork','come on:urge-someone-to-hurry-or-make-an-effort']){
    const w=all.get(oldID),c=contexts(w)[0],opts=choicesFor(w,'meaning',c);
    assert.ok(c.quiz.meaning.reason.includes('同詞另一義（'+opts[3][1]+'）：'),oldID);
    assert.deepEqual(opts[0],[w.word,w.zh],oldID);
  }
  assert.equal(rows.length,60);
  assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes-qaDec14TwelfthModes-qaDec14EleventhModes-qaDec14TenthModes-qaDec14NinthModes-qaDec14EighthModes-qaDec14SeventhModes-qaDec14SixthModes-qaDec14FifthModes-qaDec14FourthModes-qaDec14ThirdModes-2*(49+qaDec14Accepted+qaDec14SecondAccepted),42614+2*rows.filter(r=>r.status!=='held').length);
});

test('2026-12-13 23:00 every approved new mode has a unique answer and reasons for the visible options',async()=>{
  const decisions=JSON.parse(await readFile(new URL('./editorial/reviews/20261213-2300.json',import.meta.url)));
  const all=new Map(words.map(w=>[senseKey(w),w]));
  assert.equal(decisions.length,49);
  assert.equal(new Set(decisions.map(r=>r.qid)).size,49);
  for(const d of decisions){
    const w=all.get(d.senseId); assert.ok(w,d.senseId);
    const c=contexts(w).find(c=>c.pairId===d.qid);assert.ok(c,d.qid);
    assert.equal(w.studyExamples.length,2,d.qid);
    for(const mode of ['meaning','cloze']){
      const o=choicesFor(w,mode,c), it=c.quiz[mode], col=mode==='meaning'?1:0;
      assert.equal(it.sentence.split('___').length,2,d.qid);
      assert.equal(new Set(o.map(x=>x[col])).size,4,d.qid);
      assert.deepEqual(o.filter(x=>x[0]===w.word),[[w.word,w.zh]],d.qid);
      for(let j=0;j<3;j++){
        const sibling=(mode==='meaning'&&o[j+1][1]!==c.other[j][1]);
        assert.ok(it.reason.includes(sibling?'同詞另一義（'+o[j+1][1]+'）：':c.other[j][0]+'：'),d.qid+' '+mode+' '+j);
      }
      assert.doesNotMatch(it.reason,/若顯示|如果保留/,d.qid);
    }
  }
  for(const id of ['shed:outbuilding','fog:main','sun:star-at-centre-of-solar-system','scratch:scrape-surface-with-claws-or-sharp-point','breeze:light-movement-of-air','steep:main','stall:main']){
    const w=all.get(id),c=contexts(w)[0],opts=choicesFor(w,'meaning',c);
    assert.ok(c.quiz.meaning.reason.includes('同詞另一義（'+opts[3][1]+'）：'),id);
  }
  assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes-qaDec14TwelfthModes-qaDec14EleventhModes-qaDec14TenthModes-qaDec14NinthModes-qaDec14EighthModes-qaDec14SeventhModes-qaDec14SixthModes-qaDec14FifthModes-qaDec14FourthModes-qaDec14ThirdModes-2*qaDec14SecondAccepted,42732+2*(decisions.length+qaDec14Accepted));
});

test('2026-12-14 01:00 audit adds only independently reviewed pairs and explains displayed choices',()=>{
  assert.equal(qaDec14.length,207);
  assert.equal(new Set(qaDec14.map(r=>r.qid)).size,207);
  const all=new Map(words.map(w=>[senseKey(w),w]));
  for(const r of qaDec14){
    if(r.status==='held'){assert.equal(all.has(r.senseId),false,r.qid);continue;}
    const w=all.get(r.senseId),c=w&&contexts(w).find(x=>x.pairId===r.qid);
    assert.ok(c,r.qid);assert.equal(w.studyExamples.length,2,r.qid);
    for(const mode of ['meaning','cloze']){
      const opts=choicesFor(w,mode,c),type=mode==='meaning'?1:0,feedback=c.quiz[mode].reason;
      assert.equal(new Set(opts.map(o=>o[type])).size,4,r.qid+' '+mode);
      assert.deepEqual(opts.filter(o=>o[0]===w.word),[[w.word,w.zh]],r.qid+' '+mode);
      for(let j=0;j<3;j++){
        const swapped=mode==='meaning'&&opts[j+1][1]!==c.other[j][1];
        assert.ok(feedback.includes(swapped?'同詞另一義（'+opts[j+1][1]+'）：':c.other[j][0]),r.qid+' '+mode);
      }
      assert.doesNotMatch(feedback,/若顯示|如果保留/,r.qid+' '+mode);
    }
  }
  assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes-qaDec14TwelfthModes-qaDec14EleventhModes-qaDec14TenthModes-qaDec14NinthModes-qaDec14EighthModes-qaDec14SeventhModes-qaDec14SixthModes-qaDec14FifthModes-qaDec14FourthModes-qaDec14ThirdModes-2*qaDec14SecondAccepted,42830+2*qaDec14Accepted);
});

test('2026-12-14 03:00 review admits only vetted pairs and explains displayed distractors',async()=>{
  const all=new Map(words.map(w=>[senseKey(w),w]));
  assert.equal(qaDec14Second.length,84);
  assert.equal(qaDec14SecondAccepted,83);
  assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes-qaDec14TwelfthModes-qaDec14EleventhModes-qaDec14TenthModes-qaDec14NinthModes-qaDec14EighthModes-qaDec14SeventhModes-qaDec14SixthModes-qaDec14FifthModes-qaDec14FourthModes-qaDec14ThirdModes,43410);
  for(const r of qaDec14Second){
    if(r.status==='held'){assert.ok(!all.has(r.senseId),r.senseId);continue;}
    const w=all.get(r.senseId),c=w&&contexts(w).find(x=>x.pairId===r.qid);
    assert.ok(c,r.qid);assert.equal(w.studyExamples.length,2,r.qid);
    for(const mode of ['meaning','cloze']){
      const o=choicesFor(w,mode,c), col=mode==='meaning'?1:0, item=c.quiz[mode];
      assert.equal(item.sentence.split('___').length,2,r.qid);
      assert.equal(new Set(o.map(x=>x[col])).size,4,r.qid);
      assert.deepEqual(o.filter(x=>x[0]===w.word),[[w.word,w.zh]],r.qid);
      for(let i=1;i<4;i++){
        const replacement=mode==='meaning'&&o[i][1]!==c.other[i-1][1];
        const label=replacement?'同詞另一義（'+o[i][1]+'）：':c.other[i-1][0]+'：';
        assert.ok(item.reason.includes(label),r.qid+' '+mode+' '+label);
      }
    }
  }
  const guarded=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-0300-older-visible-feedback.json',import.meta.url)));
  assert.equal(guarded.length,7);
  const expected=new Map(guarded.map(x=>[x.pairId,x.reason]));
  for(const w of words)for(const c of contexts(w))if(expected.has(c.pairId)){
    const opts=choicesFor(w,'meaning',c);
    assert.equal(c.quiz.meaning.reason,expected.get(c.pairId));
    assert.ok(c.quiz.meaning.reason.includes('同詞另一義（'+opts[3][1]+'）：'));
    expected.delete(c.pairId);
  }
  assert.equal(expected.size,0);
});

test('2026-12-14 05:00 reviewed first questions and additive legacy contexts preserve grading and old identities',async()=>{
  const bySense=new Map(words.map(w=>[senseKey(w),w]));
  assert.equal(qaDec14Third.length,96);
  assert.equal(qaDec14ThirdApproved.length,96);
  assert.equal(qaDec14ThirdNew,67);
  assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes-qaDec14TwelfthModes-qaDec14EleventhModes-qaDec14TenthModes-qaDec14NinthModes-qaDec14EighthModes-qaDec14SeventhModes-qaDec14SixthModes-qaDec14FifthModes-qaDec14FourthModes,43602);
  for(const r of qaDec14ThirdApproved){
    const w=bySense.get(r.senseId), cs=contexts(w), c=cs.find(x=>x.pairId===r.qid);
    assert.ok(c,r.qid);
    if(r.legacyAdditive){
      assert.equal(w.baseContextCount,1,r.qid);
      assert.equal(cs.length,2,r.qid);
      assert.notEqual(cs[0].sentence,c.sentence,r.qid);
      assert.equal(cs[1],c,r.qid);
    }else assert.equal(w.studyExamples.length,2,r.qid);
    for(const mode of ['meaning','cloze']){
      const choices=choicesFor(w,mode,c), field=mode==='meaning'?1:0;
      assert.deepEqual(choices.filter(o=>o[0]===w.word),[[w.word,w.zh]]);
      assert.equal(new Set(choices.map(o=>o[field])).size,4,r.qid);
      for(let i=1;i<4;i++){
        const label=mode==='meaning'&&choices[i][1]!==c.other[i-1][1]?'同詞另一義（'+choices[i][1]+'）：':c.other[i-1][0]+'：';
        assert.ok(c.quiz[mode].reason.includes(label),r.qid+' '+mode+' '+label);
      }
    }
  }
  const overlay=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-0500-older-visible-feedback.json',import.meta.url)));
  assert.equal(overlay.length,3);
  for(const r of overlay){
    const w=words.find(w=>contexts(w).some(x=>x.pairId===r.pairId));
    const c=contexts(w).find(x=>x.pairId===r.pairId);
    const visible=choicesFor(w,'meaning',c)[3][1];
    assert.equal(c.quiz.meaning.reason,r.reason);
    assert.ok(r.reason.includes('同詞另一義（'+visible+'）：'));
  }
});

test('2026-12-14 07:00 review preserves old question IDs and checks all new displayed options',async()=>{
  assert.equal(qaDec14Fourth.length,61);
  assert.equal(qaDec14FourthApproved.length,61);
  assert.equal(qaDec14FourthNew,20);
  assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes-qaDec14TwelfthModes-qaDec14EleventhModes-qaDec14TenthModes-qaDec14NinthModes-qaDec14EighthModes-qaDec14SeventhModes-qaDec14SixthModes-qaDec14FifthModes,43724);
  const senses=new Map(words.map(w=>[senseKey(w),w]));
  for(const record of qaDec14FourthApproved){
    const w=senses.get(record.senseId), questions=contexts(w), item=questions.find(x=>x.pairId===record.qid);
    assert.ok(item,record.qid);
    if(record.legacyAdditive){
      assert.equal(w.baseContextCount,1,record.qid);
      assert.equal(questions.length,2,record.qid);
      assert.equal(questions[1],item,record.qid);
      assert.notEqual(questions[0].sentence,item.sentence,record.qid);
    }else assert.equal(w.studyExamples.length,2,record.qid);
    for(const mode of ['meaning','cloze']){
      const opt=choicesFor(w,mode,item),col=mode==='meaning'?1:0;
      assert.equal(new Set(opt.map(x=>x[col])).size,4,record.qid);
      assert.deepEqual(opt.filter(x=>x[0]===w.word),[[w.word,w.zh]],record.qid);
      for(let i=1;i<4;i++){
        const label=mode==='meaning'&&opt[i][1]!==item.other[i-1][1]?'同詞另一義（'+opt[i][1]+'）：':item.other[i-1][0]+'：';
        assert(item.quiz[mode].reason.includes(label),record.qid+' '+mode+' '+label);
      }
    }
  }
  const changed=JSON.parse(await readFile(new URL('./editorial/reviews/20261214-0700-older-visible-feedback.json',import.meta.url)));
  assert.equal(changed.length,3);
  for(const patch of changed){
    const w=words.find(w=>contexts(w).some(c=>c.pairId===patch.pairId));
    const item=contexts(w).find(c=>c.pairId===patch.pairId), alternatives=choicesFor(w,'meaning',item);
    assert.equal(item.quiz.meaning.reason,patch.reason,patch.pairId);
    assert(patch.reason.includes('同詞另一義（'+alternatives[3][1]+'）：'),patch.pairId);
  }
});

test('2026-12-14 09:00 accepted pairs and integrity of held senses',async()=>{
  assert.equal(qaDec14Fifth.decisions.length,75);
  assert.equal(qaDec14Fifth.held,18);
  assert.equal(qaDec14Fifth.accepted,57);
  assert.equal(qaDec14FifthNew,38);
  assert.equal(qaDec14Fifth.sourceChecks.length,7);
  assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes-qaDec14TwelfthModes-qaDec14EleventhModes-qaDec14TenthModes-qaDec14NinthModes-qaDec14EighthModes-qaDec14SeventhModes-qaDec14SixthModes,43838);
  const senses=new Map(words.map(w=>[senseKey(w),w]));
  const approved=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261214-0900.json',import.meta.url)));
  assert.equal(approved.length,57);
  const keys=new Set(approved.map(q=>q.senseId));
  for(const d of qaDec14Fifth.decisions)assert.equal(keys.has(d.id),d.decision!=='held',d.id);
  for(const q of approved){
    const w=senses.get(q.senseId),c=contexts(w).find(x=>x.pairId===q.id);assert(c,q.id);
    for(const m of ['meaning','cloze']){
      assert.deepEqual(c.quiz[m],q[m],q.id);
      const opts=choicesFor(w,m,c);assert.equal(new Set(opts.map(x=>x[m==='meaning'?1:0])).size,4,q.id);
      assert.deepEqual(opts[0],[w.word,w.zh]);
      for(let i=1;i<4;i++){const label=m==='meaning'&&opts[i][1]!==c.other[i-1][1]?'同詞另一義（'+opts[i][1]+'）：':c.other[i-1][0]+'：';assert(c.quiz[m].reason.includes(label),q.id+' '+label);}
    }
  }
});

test('2026-12-14 11:00 integrates only accepted reviewed senses and both locked answer modes', async()=>{
  assert.equal(qaDec14Sixth.decisions.length,117);
  assert.equal(qaDec14Sixth.decisions.filter(x=>x.status==='hold').length,9);
  assert.equal(qaDec14SixthNew,108);
  assert.equal(qaDec14Sixth.sourceProof.length,28);
  assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes-qaDec14TwelfthModes-qaDec14EleventhModes-qaDec14TenthModes-qaDec14NinthModes-qaDec14EighthModes-qaDec14SeventhModes,44054);
  const approved=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261214-1100.json',import.meta.url)));
  const keys=new Set(approved.map(q=>q.senseId)), map=new Map(words.map(w=>[senseKey(w),w]));
  assert.equal(approved.length,108);
  for(const d of qaDec14Sixth.decisions)assert.equal(keys.has(d.senseId),d.status==='accept',d.senseId);
  for(const q of approved){
    const w=map.get(q.senseId), c=contexts(w).find(c=>c.pairId===q.id);
    assert(c,q.id);
    for(const mode of ['meaning','cloze']){
      const options=choicesFor(w,mode,c);
      assert.deepEqual(c.quiz[mode],q[mode],q.id);
      assert.equal(new Set(options.map(o=>o[mode==='meaning'?1:0])).size,4,q.id);
      assert.deepEqual(options[0],[w.word,w.zh],q.id);
      for(let i=1;i<4;i++){
        const tag=mode==='meaning'&&options[i][1]!==q.other[i-1][1]?'同詞另一義（'+options[i][1]+'）：':q.other[i-1][0]+'：';
        assert(c.quiz[mode].reason.includes(tag),q.id+' '+tag);
      }
    }
  }
});

test('2026-12-14 13:00 audits four immutable producer batches with stable keys and contextual feedback', async()=>{
  const r=qaDec14Seventh, contents=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261214-1300.json',import.meta.url)));
  const e=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261214-1300.json',import.meta.url)));
  const byId=new Map(words.map(w=>[senseKey(w),w])), included=new Set(contents.map(q=>q.senseId));
  assert.equal(r.decisions.length,108);
  assert.equal(e.length,r.accepted);
  assert.equal(contents.length,r.accepted);
  assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes-qaDec14TwelfthModes-qaDec14EleventhModes-qaDec14TenthModes-qaDec14NinthModes-qaDec14EighthModes,44054+2*r.accepted);
  assert.equal(wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew-qaDec15EighthNew-qaDec15SeventhNew-qaDec15SixthNew-qaDec15FifthNew-qaDec15FourthNew-qaDec15ThirdNew-qaDec15SecondNew-qaDec15FirstNew-qaDec14TwelfthNew-qaDec14EleventhNew-qaDec14TenthNew-qaDec14NinthNew-qaDec14EighthNew,21783+r.accepted);
  assert.equal(r.sourceProof.length,24);
  for(const x of r.decisions) assert.equal(included.has(x.senseId),x.status==='accept',x.senseId);
  for(const q of contents){
    const w=byId.get(q.senseId);
    const c=contexts(w).find(y=>y.pairId===q.id);assert(c,q.id);
    for(const mode of ['meaning','cloze']){
      const options=choicesFor(w,mode,c);
      assert.deepEqual(c.quiz[mode],q[mode],q.id);
      assert.deepEqual(options[0],[w.word,w.zh],q.id);
      assert.equal(new Set(options.map(o=>o[mode==='meaning'?1:0])).size,4);
      for(let i=1;i<4;i++){
        const lab=mode==='meaning'&&options[i][1]!==q.other[i-1][1]?'同詞另一義（'+options[i][1]+'）：':q.other[i-1][0]+'：';
        assert(q[mode].reason.includes(lab),q.id+' '+lab);
      }
    }
  }
});

test('2026-12-14 15:00 QA four frozen scopes, preserve IDs and reviewed option alignment', async()=>{
 const report=qaDec14Eighth;
 const data=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261214-1500.json',import.meta.url)));
 const study=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261214-1500.json',import.meta.url)));
 assert.equal(report.decisions.length,130);
 assert.equal(report.accepted,129);
 assert.equal(report.held,1);
 assert.equal(data.length,129);
 assert.equal(study.length,129);
 assert.equal(report.sourceProof.length,14);
 assert.equal(wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew-qaDec15EighthNew-qaDec15SeventhNew-qaDec15SixthNew-qaDec15FifthNew-qaDec15FourthNew-qaDec15ThirdNew-qaDec15SecondNew-qaDec15FirstNew-qaDec14TwelfthNew-qaDec14EleventhNew-qaDec14TenthNew-qaDec14NinthNew,21891+report.accepted);
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes-qaDec14TwelfthModes-qaDec14EleventhModes-qaDec14TenthModes-qaDec14NinthModes,44270+2*report.accepted);
 const included=new Set(data.map(q=>q.senseId)),keys=new Map(words.map(w=>[senseKey(w),w]));
 for(const d of report.decisions)assert.equal(included.has(d.senseId),d.status==='accept',d.senseId);
 assert.equal(included.has('ceramic glaze:coating-applied-to-ceramic-ware-and-hardened-by-firing'),false);
 assert(keys.has('glaze:glasslike-pottery-coating'));
 for(const q of data){
  const w=keys.get(q.senseId),c=contexts(w).find(y=>y.pairId===q.id);assert(c,q.id);
  assert.equal(w.studyExamples.length,2,q.id);
  for(const mode of ['meaning','cloze']){
   assert.deepEqual(c.quiz[mode],q[mode],q.id);
   const opts=choicesFor(w,mode,c);
   assert.deepEqual(opts[0],[w.word,w.zh]);
   assert.equal(new Set(opts.map(y=>y[mode==='meaning'?1:0])).size,4);
   for(let i=1;i<4;i++){
    const label=mode==='meaning'&&opts[i][1]!==q.other[i-1][1]?'同詞另一義（'+opts[i][1]+'）：':q.other[i-1][0]+'：';
    assert(q[mode].reason.includes(label),q.id+' '+label);
   }
  }
 }
});

test('2026-12-14 17:00 四批審核僅收錄合格義項，維持答題與詳解對位', async()=>{
 const report=qaDec14Ninth;
 const study=JSON.parse(await readFile(new URL('./editorial/entries/qa-approved-20261214-1700.json',import.meta.url)));
 const pairs=JSON.parse(await readFile(new URL('./editorial/questions/qa-approved-20261214-1700.json',import.meta.url)));
 assert.equal(report.decisions.length,134);
 assert.equal(report.counts.length,4);
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes-qaDec14TwelfthModes-qaDec14EleventhModes-qaDec14TenthModes,44528+2*report.accepted);
 assert.equal(wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew-qaDec15EighthNew-qaDec15SeventhNew-qaDec15SixthNew-qaDec15FifthNew-qaDec15FourthNew-qaDec15ThirdNew-qaDec15SecondNew-qaDec15FirstNew-qaDec14TwelfthNew-qaDec14EleventhNew-qaDec14TenthNew,22020+report.accepted);
 assert.equal(qaDec14NinthHeads,report.totals.heads);
 assert.equal(study.length,report.accepted);
 assert.equal(pairs.length,report.accepted);
 const included=new Set(pairs.map(x=>x.senseId)),by=new Map(words.map(w=>[senseKey(w),w]));
 for(const d of report.decisions)assert.equal(included.has(d.senseId),d.status==='accept',d.senseId);
 for(const x of pairs){const w=by.get(x.senseId),z=contexts(w).find(y=>y.pairId===x.id);assert(z,x.id);assert.equal(w.studyExamples.length,2);
  for(const mode of ['meaning','cloze']){
   assert.deepEqual(z.quiz[mode],x[mode]);const o=choicesFor(w,mode,z);assert.deepEqual(o[0],[w.word,w.zh]);assert.equal(new Set(o.map(y=>y[mode==='meaning'?1:0])).size,4,x.id);
   for(let i=1;i<4;i++){const label=mode==='meaning'&&o[i][1]!==x.other[i-1][1]?'同詞另一義（'+o[i][1]+'）：':x.other[i-1][0]+'：';assert(x[mode].reason.includes(label),x.id+' '+label);}
  }
 }
});

test('2026-12-14 19:00 四個題包逐筆編審、保留原題及精確錯項解說', async()=>{
 const newHeads=new Set([...qaDec14TwelfthIds,...qaDec15FirstIds,...qaDec15SecondIds,...qaDec15ThirdIds,...qaDec15FourthIds,...qaDec15FifthIds,...qaDec15SixthIds,...qaDec15SeventhIds,...qaDec15EighthIds,...qaDec15NinthIds,...qaDec15TenthIds,...qaDec15EleventhIds]);
 for(const pack of qaDec14Eleventh.counts){
  const study=JSON.parse(await readFile(new URL('./'+pack.files[0],import.meta.url)));
  for(const e of study)newHeads.add(e.id);
 }
 const r=qaDec14Tenth, admitted=new Set(), a=new Map(words.map(w=>[senseKey(w),w]));
 assert.equal(r.intake,138);assert.equal(r.counts.length,4);
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes-qaDec14TwelfthModes-qaDec14EleventhModes,44788+2*r.accepted);
 assert.equal(wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew-qaDec15EighthNew-qaDec15SeventhNew-qaDec15SixthNew-qaDec15FifthNew-qaDec15FourthNew-qaDec15ThirdNew-qaDec15SecondNew-qaDec15FirstNew-qaDec14TwelfthNew-qaDec14EleventhNew,22150+r.accepted);
 assert.equal(new Set(wordsBefore2300.filter(w=>!newHeads.has(senseKey(w))).map(w=>w.word)).size,r.totals.heads);
 for(const pack of r.counts){
  const study=JSON.parse(await readFile(new URL('./'+pack.files[0],import.meta.url)));
  const pairs=JSON.parse(await readFile(new URL('./'+pack.files[1],import.meta.url)));
  assert.equal(study.length,pack.accepted); assert.equal(pairs.length,pack.accepted);
  const inPack=new Set(pairs.map(q=>q.senseId));
  for(const d of pack.review)assert.equal(inPack.has(d.id),d.action==='accept',d.id);
  for(const q of pairs){
   assert(!admitted.has(q.senseId));admitted.add(q.senseId);
   const w=a.get(q.senseId),ctx=contexts(w).find(c=>c.pairId===q.id);
   assert(ctx,q.id);assert.equal(w.studyExamples.length,2);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(ctx.quiz[mode],q[mode]);const o=choicesFor(w,mode,ctx);
    assert.deepEqual(o[0],[w.word,w.zh]);assert.equal(new Set(o.map(x=>x[mode==='meaning'?1:0])).size,4);
    for(let i=1;i<4;i++){const k=o[i][1]!==q.other[i-1][1]?'同詞另一義（'+o[i][1]+'）：':o[i][0]+'：';assert(q[mode].reason.includes(k),q.id+'/'+k);}
   }
  }
 }
 assert.equal(admitted.size,r.accepted);
});

test('2026-12-14 21:00 四批逐題驗證，暫緩詞義不加入可練清單', async()=>{
 const r=qaDec14Eleventh, by=new Map(words.map(w=>[senseKey(w),w])),seen=new Set();
 assert.equal(r.intake,175);assert.equal(r.counts.length,4);
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes-qaDec14TwelfthModes,45050+2*r.accepted); assert.equal(wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew-qaDec15EighthNew-qaDec15SeventhNew-qaDec15SixthNew-qaDec15FifthNew-qaDec15FourthNew-qaDec15ThirdNew-qaDec15SecondNew-qaDec15FirstNew-qaDec14TwelfthNew,22281+r.accepted);
 assert.equal(new Set(wordsBefore2300.filter(w=>!qaDec14TwelfthIds.has(senseKey(w))&&!qaDec15FirstIds.has(senseKey(w))&&!qaDec15SecondIds.has(senseKey(w))&&!qaDec15ThirdIds.has(senseKey(w))&&!qaDec15FourthIds.has(senseKey(w))&&!qaDec15FifthIds.has(senseKey(w))&&!qaDec15SixthIds.has(senseKey(w))&&!qaDec15SeventhIds.has(senseKey(w))&&!qaDec15EighthIds.has(senseKey(w))&&!qaDec15NinthIds.has(senseKey(w))&&!qaDec15EleventhIds.has(senseKey(w))&&!qaDec15TenthIds.has(senseKey(w))).map(w=>w.word)).size,r.totals.heads);
 for(const pack of r.counts){
  const study=JSON.parse(await readFile(new URL('./'+pack.files[0],import.meta.url)));
  const pair=JSON.parse(await readFile(new URL('./'+pack.files[1],import.meta.url)));
  assert.equal(study.length,pack.accepted);assert.equal(pair.length,pack.accepted);
  const x=new Set(pair.map(q=>q.senseId));
  for(const d of pack.review)assert.equal(x.has(d.id),d.action==='accept');
  for(const q of pair){
   assert(!seen.has(q.senseId));seen.add(q.senseId);
   const w=by.get(q.senseId),c=contexts(w).find(y=>y.pairId===q.id);assert(c,q.id);
   assert.equal(w.studyExamples.length,2);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(c.quiz[mode],q[mode]);const o=choicesFor(w,mode,c);
    assert.deepEqual(o[0],[w.word,w.zh]);assert.equal(new Set(o.map(y=>y[mode==='meaning'?1:0])).size,4);
    for(let i=1;i<4;i++){const label=mode==='meaning'&&o[i][1]!==q.other[i-1][1]?'同詞另一義（'+o[i][1]+'）：':o[i][0]+'：';assert(q[mode].reason.includes(label),q.id+label);}
   }
  }
 }
 assert.equal(seen.size,r.accepted);
});

test('2026-12-14 23:00 四批逐題審核，不放入語意重複或答案模糊的題', async()=>{
 const r=qaDec14Twelfth, keyed=new Map(words.map(w=>[senseKey(w),w]));
 assert.equal(r.decisions.length,89); assert.equal(r.accepted,87); assert.equal(r.held,2);
 assert.deepEqual(r.totals,{senses:wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew-qaDec15EighthNew-qaDec15SeventhNew-qaDec15SixthNew-qaDec15FifthNew-qaDec15FourthNew-qaDec15ThirdNew-qaDec15SecondNew-qaDec15FirstNew,heads:new Set(wordsBefore2300.filter(w=>!qaDec15FirstIds.has(senseKey(w))&&!qaDec15SecondIds.has(senseKey(w))&&!qaDec15ThirdIds.has(senseKey(w))&&!qaDec15FourthIds.has(senseKey(w))&&!qaDec15FifthIds.has(senseKey(w))&&!qaDec15SixthIds.has(senseKey(w))&&!qaDec15SeventhIds.has(senseKey(w))&&!qaDec15EighthIds.has(senseKey(w))&&!qaDec15NinthIds.has(senseKey(w))&&!qaDec15EleventhIds.has(senseKey(w))&&!qaDec15TenthIds.has(senseKey(w))).map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes-qaDec15FirstModes});
 const included=new Set();
 for(const pack of r.counts){
  const file='qa-approved-20261214-2300-'+pack.batch+'.json';
  const e=JSON.parse(await readFile(new URL('./editorial/entries/'+file,import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./editorial/questions/'+file,import.meta.url)));
  assert.equal(e.length,pack.approved); assert.equal(q.length,pack.approved);
  for(const [i,p] of q.entries()){
   const w=keyed.get(p.senseId); assert.equal(p.senseId,e[i].id); assert(w); assert(!included.has(p.senseId)); included.add(p.senseId);
   assert.equal(w.studyExamples.length,2); assert.equal(contexts(w).length,1);
   for(const m of ['meaning','cloze']){
    assert.deepEqual(choicesFor(w,m,w),[[w.word,w.zh],...p.other]);
    assert.deepEqual(w.quiz[m],p[m]);
    assert(p.other.every(o=>p[m].reason.includes(o[0]+'：')));
   }
  }
 }
 assert.equal(included.size,r.accepted);
 for(const x of r.decisions)assert.equal(included.has(x.senseId),x.status==='accept');
});


test('2026-12-15 01:00 四批逐義審核，新詞依原題號與選項驗收',async()=>{
 const r=qaDec15First,wMap=new Map(words.map(w=>[senseKey(w),w])),seen=new Set();
 assert.equal(r.intake,93);assert.equal(r.counts.length,4);assert.equal(r.accepted+r.held,r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew-qaDec15EighthNew-qaDec15SeventhNew-qaDec15SixthNew-qaDec15FifthNew-qaDec15FourthNew-qaDec15ThirdNew-qaDec15SecondNew,heads:new Set(wordsBefore2300.filter(w=>!qaDec15SecondIds.has(senseKey(w))&&!qaDec15ThirdIds.has(senseKey(w))&&!qaDec15FourthIds.has(senseKey(w))&&!qaDec15FifthIds.has(senseKey(w))&&!qaDec15SixthIds.has(senseKey(w))&&!qaDec15SeventhIds.has(senseKey(w))&&!qaDec15EighthIds.has(senseKey(w))&&!qaDec15NinthIds.has(senseKey(w))&&!qaDec15EleventhIds.has(senseKey(w))&&!qaDec15TenthIds.has(senseKey(w))).map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes-qaDec15SecondModes});
 for(const p of r.counts){
   const entries=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
   const questions=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
   assert.equal(entries.length,p.approved);assert.equal(questions.length,p.approved);
   for(const [i,q] of questions.entries()){
    assert.equal(entries[i].id,q.senseId);assert(!seen.has(q.senseId));seen.add(q.senseId);
    const w=wMap.get(q.senseId);assert(w);assert.equal(w.pairId,q.id);assert.equal(w.studyExamples.length,2);
    for(const m of ['meaning','cloze']){
     assert.deepEqual(w.quiz[m],q[m]);assert.deepEqual(choicesFor(w,m,w),[[w.word,w.zh],...q.other]);
     assert.equal(new Set(choicesFor(w,m,w).map(o=>o[m==='meaning'?1:0])).size,4);
     assert(q.other.every(o=>q[m].reason.includes(o[0]+'：')));
    }
   }
 }
 assert.equal(seen.size,r.accepted);
 for(const l of r.decisions) assert.equal(seen.has(l.senseId),l.status==='accept');
});


test('2026-12-15 03:00 四個候選包逐義審核，保留舊題與實際四選項',async()=>{
 const r=qaDec15Second,wMap=new Map(words.map(w=>[senseKey(w),w])),seen=new Set();
 assert.equal(r.intake,96);assert.equal(r.counts.length,4);assert.equal(r.accepted+r.hold,r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew-qaDec15EighthNew-qaDec15SeventhNew-qaDec15SixthNew-qaDec15FifthNew-qaDec15FourthNew-qaDec15ThirdNew,heads:new Set(wordsBefore2300.filter(w=>!qaDec15ThirdIds.has(senseKey(w))&&!qaDec15FourthIds.has(senseKey(w))&&!qaDec15FifthIds.has(senseKey(w))&&!qaDec15SixthIds.has(senseKey(w))&&!qaDec15SeventhIds.has(senseKey(w))&&!qaDec15EighthIds.has(senseKey(w))&&!qaDec15NinthIds.has(senseKey(w))&&!qaDec15EleventhIds.has(senseKey(w))&&!qaDec15TenthIds.has(senseKey(w))).map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes});
 for(const p of r.counts){
   const entries=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
   const questions=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
   assert.equal(entries.length,p.accepted);assert.equal(questions.length,p.accepted);
   for(const [i,q] of questions.entries()){
    assert.equal(entries[i].id,q.senseId);assert(!seen.has(q.senseId));seen.add(q.senseId);
    const w=wMap.get(q.senseId);assert(w);assert.equal(w.pairId,q.id);assert.equal(w.studyExamples.length,2);
    for(const m of ['meaning','cloze']){
     assert.deepEqual(w.quiz[m],q[m]);assert.deepEqual(choicesFor(w,m,w),[[w.word,w.zh],...q.other]);
     assert.equal(new Set(choicesFor(w,m,w).map(o=>o[m==='meaning'?1:0])).size,4);
     assert(q.other.every(o=>q[m].reason.includes(o[0]+'：')));
    }
   }
 }
 assert.equal(seen.size,r.accepted);
 for(const l of r.decisions) assert.equal(seen.has(l.senseId),l.status==='accept');
 assert.ok(!seen.has('redeem:restore-ones-reputation-after-a-mistake'));
});


test('2026-12-15 05:00 四批逐題審核只納入合格詞義，驗證四個可見選項',async()=>{
 const r=qaDec15Third, by=new Map(words.map(w=>[senseKey(w),w])),seen=new Set();
 assert.equal(r.intake,87);assert.equal(r.counts.length,4);assert.equal(r.accepted+r.hold,r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew-qaDec15EighthNew-qaDec15SeventhNew-qaDec15SixthNew-qaDec15FifthNew-qaDec15FourthNew,heads:new Set(wordsBefore2300.filter(w=>!qaDec15FourthIds.has(senseKey(w))&&!qaDec15FifthIds.has(senseKey(w))&&!qaDec15SixthIds.has(senseKey(w))&&!qaDec15SeventhIds.has(senseKey(w))&&!qaDec15EighthIds.has(senseKey(w))&&!qaDec15NinthIds.has(senseKey(w))&&!qaDec15EleventhIds.has(senseKey(w))&&!qaDec15TenthIds.has(senseKey(w))).map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes-qaDec15ThirdModes,45914);
 for(const p of r.counts){
  const entries=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const pairs=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(entries.length,p.accepted);assert.equal(pairs.length,p.accepted);
  for(const [i,q] of pairs.entries()){
   assert.equal(entries[i].id,q.senseId);assert(!seen.has(q.senseId));seen.add(q.senseId);
   const w=by.get(q.senseId);assert(w);assert.equal(w.pairId,q.id);assert.equal(w.studyExamples.length,2);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],q[mode]);const opts=choicesFor(w,mode,w);
    assert.deepEqual(opts,[[w.word,w.zh],...q.other]);
    assert.equal(new Set(opts.map(o=>o[mode==='meaning'?1:0])).size,4);
    assert(q.other.every(o=>q[mode].reason.includes(o[0]+'：')));
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const d of r.decisions)assert.equal(seen.has(d.senseId),d.status==='accept',d.senseId);
 assert.ok(!seen.has('appointment slot:specific-time-available-for-a-booking'));
});

test('2026-12-15 07:00 四批編審保留原題號並解析實際四個選項',async()=>{
 const r=qaDec15Fourth, by=new Map(words.map(w=>[senseKey(w),w])),seen=new Set();
 assert.equal(r.intake,62);assert.equal(r.counts.length,4);assert.equal(r.accepted+r.hold,r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew-qaDec15EighthNew-qaDec15SeventhNew-qaDec15SixthNew-qaDec15FifthNew,heads:new Set(wordsBefore2300.filter(w=>!qaDec15FifthIds.has(senseKey(w))&&!qaDec15SixthIds.has(senseKey(w))&&!qaDec15SeventhIds.has(senseKey(w))&&!qaDec15EighthIds.has(senseKey(w))&&!qaDec15NinthIds.has(senseKey(w))&&!qaDec15EleventhIds.has(senseKey(w))&&!qaDec15TenthIds.has(senseKey(w))).map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes-qaDec15FourthModes,46082);
 for(const p of r.counts){
  const study=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const pairs=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(study.length,p.accepted);assert.equal(pairs.length,p.accepted);
  for(const [i,q] of pairs.entries()){
   assert.equal(study[i].id,q.senseId);assert(!seen.has(q.senseId));seen.add(q.senseId);
   const w=by.get(q.senseId);assert.equal(w.pairId,q.id);assert.equal(w.studyExamples.length,2);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],q[mode]);const opts=choicesFor(w,mode,w);
    assert.equal(new Set(opts.map(o=>o[mode==='meaning'?1:0])).size,4);
    assert.equal(opts.filter(o=>o[0]===w.word).length,1);
    opts.slice(1).forEach((o,index)=>{
     const label=mode==='meaning'&&o[1]!==q.other[index][1]?'同詞另一義（'+o[1]+'）':o[0];
     assert(q[mode].reason.includes(label+'：'),q.id+'/'+mode+' '+label);
    });
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const d of r.decisions)assert.equal(seen.has(d.senseId),d.status==='accept',d.senseId);
 for(const id of r.unpairedFrom0444)assert(!seen.has(id));
});

test('2026-12-15 09:00 四批編審保留原題號並解析實際四個選項',async()=>{
 const r=qaDec15Fifth, by=new Map(words.map(w=>[senseKey(w),w])),seen=new Set();
 assert.equal(r.intake,63);assert.equal(r.counts.length,4);assert.equal(r.accepted+r.hold,r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew-qaDec15EighthNew-qaDec15SeventhNew-qaDec15SixthNew,heads:new Set(wordsBefore2300.filter(w=>!qaDec15SixthIds.has(senseKey(w))&&!qaDec15SeventhIds.has(senseKey(w))&&!qaDec15EighthIds.has(senseKey(w))&&!qaDec15NinthIds.has(senseKey(w))&&!qaDec15EleventhIds.has(senseKey(w))&&!qaDec15TenthIds.has(senseKey(w))).map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes-qaDec15FifthModes,46206);
 for(const p of r.counts){
  const study=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const pairs=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(study.length,p.accepted);assert.equal(pairs.length,p.accepted);
  for(const [i,q] of pairs.entries()){
   assert.equal(study[i].id,q.senseId);assert(!seen.has(q.senseId));seen.add(q.senseId);
   const w=by.get(q.senseId);assert.equal(w.pairId,q.id);assert.equal(w.studyExamples.length,2);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],q[mode]);const opts=choicesFor(w,mode,w);
    assert.equal(new Set(opts.map(o=>o[mode==='meaning'?1:0])).size,4);
    assert.equal(opts.filter(o=>o[0]===w.word).length,1);
    opts.slice(1).forEach((o,index)=>{
     const label=mode==='meaning'&&o[1]!==q.other[index][1]?'同詞另一義（'+o[1]+'）':o[0];
     assert(q[mode].reason.includes(label+'：'),q.id+'/'+mode+' '+label);
    });
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const d of r.decisions)assert.equal(seen.has(d.senseId),d.status==='accept',d.senseId);
 for(const x of r.unpairedUpstream)assert(!seen.has(x.id));
});

test('2026-12-15 11:00 四批編審保留原題號並解析實際四個選項',async()=>{
 const r=qaDec15Sixth, by=new Map(words.map(w=>[senseKey(w),w])),seen=new Set();
 assert.equal(r.intake,98);assert.equal(r.counts.length,4);assert.equal(r.accepted+r.hold,r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew-qaDec15EighthNew-qaDec15SeventhNew,heads:new Set(wordsBefore2300.filter(w=>!qaDec15SeventhIds.has(senseKey(w))&&!qaDec15EighthIds.has(senseKey(w))&&!qaDec15NinthIds.has(senseKey(w))&&!qaDec15EleventhIds.has(senseKey(w))&&!qaDec15TenthIds.has(senseKey(w))).map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes-qaDec15SixthModes,46328);
 for(const p of r.counts){
  const study=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const pairs=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(study.length,p.accepted);assert.equal(pairs.length,p.accepted);
  for(const [i,q] of pairs.entries()){
   assert.equal(study[i].id,q.senseId);assert(!seen.has(q.senseId));seen.add(q.senseId);
   const w=by.get(q.senseId);assert.equal(w.pairId,q.id);assert.equal(w.studyExamples.length,2);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],q[mode]);const opts=choicesFor(w,mode,w);
    assert.equal(new Set(opts.map(o=>o[mode==='meaning'?1:0])).size,4);
    assert.equal(opts.filter(o=>o[0]===w.word).length,1);
    opts.slice(1).forEach((o,index)=>{
     const label=mode==='meaning'&&o[1]!==q.other[index][1]?'同詞另一義（'+o[1]+'）':o[0];
     assert(q[mode].reason.includes(label+'：'),q.id+'/'+mode+' '+label);
    });
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const d of r.decisions)assert.equal(seen.has(d.senseId),d.status==='accept',d.senseId);
 for(const x of r.unpairedUpstream)assert(!seen.has(x.id));
});

test('2026-12-15 13:00 五批編審保留原題號並解析實際四個選項',async()=>{
 const r=qaDec15Seventh, by=new Map(words.map(w=>[senseKey(w),w])),seen=new Set();
 assert.equal(r.intake,104);assert.equal(r.counts.length,5);assert.equal(r.accepted+r.hold,r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew-qaDec15EighthNew,heads:new Set(wordsBefore2300.filter(w=>!qaDec15EighthIds.has(senseKey(w))&&!qaDec15NinthIds.has(senseKey(w))&&!qaDec15EleventhIds.has(senseKey(w))&&!qaDec15TenthIds.has(senseKey(w))).map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes-qaDec15SeventhModes,46508);
 for(const p of r.counts){
  const study=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const pairs=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(study.length,p.accepted);assert.equal(pairs.length,p.accepted);
  for(const [i,q] of pairs.entries()){
   assert.equal(study[i].id,q.senseId);assert(!seen.has(q.senseId));seen.add(q.senseId);
   const w=by.get(q.senseId);assert.equal(w.pairId,q.id);assert.equal(w.studyExamples.length,2);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],q[mode]);const opts=choicesFor(w,mode,w);
    assert.equal(new Set(opts.map(o=>o[mode==='meaning'?1:0])).size,4);
    assert.equal(opts.filter(o=>o[0]===w.word).length,1);
    opts.slice(1).forEach((o,index)=>{
     const label=mode==='meaning'&&o[1]!==q.other[index][1]?'同詞另一義（'+o[1]+'）':o[0];
     assert(q[mode].reason.includes(label+'：'),q.id+'/'+mode+' '+label);
    });
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const d of r.decisions)assert.equal(seen.has(d.senseId),d.status==='accept',d.senseId);
 for(const x of r.unpairedUpstream)assert(!seen.has(x.id));
});


test('2026-12-15 15:00 四批編審保留原題號並解析實際四個選項',async()=>{
 const r=qaDec15Eighth, by=new Map(words.map(w=>[senseKey(w),w])),seen=new Set();
 assert.equal(r.intake,93);assert.equal(r.counts.length,4);assert.equal(r.accepted+r.hold,r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew-qaDec15NinthNew,heads:new Set(wordsBefore2300.filter(w=>!qaDec15NinthIds.has(senseKey(w))&&!qaDec15EleventhIds.has(senseKey(w))&&!qaDec15TenthIds.has(senseKey(w))).map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes-qaDec15EighthModes,46710);
 for(const p of r.counts){
  const study=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const pairs=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(study.length,p.accepted);assert.equal(pairs.length,p.accepted);
  for(const [i,q] of pairs.entries()){
   assert.equal(study[i].id,q.senseId);assert(!seen.has(q.senseId));seen.add(q.senseId);
   const w=by.get(q.senseId);assert.equal(w.pairId,q.id);assert.equal(w.studyExamples.length,2);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],q[mode]);const opts=choicesFor(w,mode,w);
    assert.equal(new Set(opts.map(o=>o[mode==='meaning'?1:0])).size,4);
    assert.equal(opts.filter(o=>o[0]===w.word).length,1);
    opts.slice(1).forEach((o,index)=>{
     const label=mode==='meaning'&&o[1]!==q.other[index][1]?'同詞另一義（'+o[1]+'）':o[0];
     assert(q[mode].reason.includes(label+'：'),q.id+'/'+mode+' '+label);
    });
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const d of r.decisions)assert.equal(seen.has(d.senseId),d.status==='accept',d.senseId);
 for(const x of r.unpairedUpstream)assert(!seen.has(x.id));
});

test('2026-12-15 17:00 四批編審保留原題號並解析實際四個選項',async()=>{
 const r=qaDec15Ninth, by=new Map(words.map(w=>[senseKey(w),w])),seen=new Set();
 assert.equal(r.intake,r.decisions.length);assert.equal(r.counts.reduce((n,p)=>n+p.intake,0),r.intake);assert.equal(r.accepted+r.hold,r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore2300.length-qaDec15EleventhNew-qaDec15TenthNew,heads:new Set(wordsBefore2300.filter(w=>!qaDec15EleventhIds.has(senseKey(w))&&!qaDec15TenthIds.has(senseKey(w))).map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes-qaDec15NinthModes,46888);
 for(const p of r.counts.filter(p=>p.accepted)){
  const study=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const pairs=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(study.length,p.accepted);assert.equal(pairs.length,p.accepted);
  for(const [i,q] of pairs.entries()){
   assert.equal(study[i].id,q.senseId);assert(!seen.has(q.senseId));seen.add(q.senseId);
   const w=by.get(q.senseId);assert.equal(w.pairId,q.id);assert.equal(w.studyExamples.length,2);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],q[mode]);const opts=choicesFor(w,mode,w);
    assert.equal(new Set(opts.map(o=>o[mode==='meaning'?1:0])).size,4);
    assert.equal(opts.filter(o=>o[0]===w.word).length,1);
    opts.slice(1).forEach((o,index)=>{
     const label=mode==='meaning'&&o[1]!==q.other[index][1]?'同詞另一義（'+o[1]+'）':o[0];
     assert(q[mode].reason.includes(label+'：'),q.id+'/'+mode+' '+label);
    });
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const d of r.decisions)assert.equal(seen.has(d.senseId),d.status==='accept',d.senseId);
 for(const x of r.unpairedUpstream)assert(!seen.has(x.id));
});

test('2026-12-15 19:00 多批編審保留原題號並解析實際四個選項',async()=>{
 const r=qaDec15Tenth, by=new Map(words.map(w=>[senseKey(w),w])),seen=new Set();
 assert.equal(r.intake,r.decisions.length);assert.equal(r.counts.reduce((n,p)=>n+p.intake,0),r.intake);assert.equal(r.accepted+r.hold,r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore2300.length-qaDec15EleventhNew,heads:new Set(wordsBefore2300.filter(w=>!qaDec15EleventhIds.has(senseKey(w))).map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes-qaDec15TenthModes,47024);
 for(const p of r.counts.filter(p=>p.accepted)){
  const study=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const pairs=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(study.length,p.accepted);assert.equal(pairs.length,p.accepted);
  for(const [i,q] of pairs.entries()){
   assert.equal(study[i].id,q.senseId);assert(!seen.has(q.senseId));seen.add(q.senseId);
   const w=by.get(q.senseId);assert.equal(w.pairId,q.id);assert.equal(w.studyExamples.length,2);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],q[mode]);const opts=choicesFor(w,mode,w);
    assert.equal(new Set(opts.map(o=>o[mode==='meaning'?1:0])).size,4);
    assert.equal(opts.filter(o=>o[0]===w.word).length,1);
    opts.slice(1).forEach((o,index)=>{
     const label=mode==='meaning'&&o[1]!==q.other[index][1]?'同詞另一義（'+o[1]+'）':o[0];
     assert(q[mode].reason.includes(label+'：'),q.id+'/'+mode+' '+label);
    });
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const d of r.decisions)assert.equal(seen.has(d.senseId),d.status==='accept',d.senseId);
 for(const x of r.unpairedUpstream)assert(!seen.has(x.id));
});

test('2026-12-15 21:00 多批編審保留原題號並解析實際四個選項',async()=>{
 const r=qaDec15Eleventh, by=new Map(words.map(w=>[senseKey(w),w])),seen=new Set();
 assert.equal(r.intake,r.decisions.length);assert.equal(r.counts.reduce((n,p)=>n+p.intake,0),r.intake);assert.equal(r.accepted+r.hold,r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore2300.length,heads:new Set(wordsBefore2300.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes-qaDec15EleventhModes,47134);
 for(const p of r.counts.filter(p=>p.accepted)){
  const study=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const pairs=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(study.length,p.accepted);assert.equal(pairs.length,p.accepted);
  for(const [i,q] of pairs.entries()){
   assert.equal(study[i].id,q.senseId);assert(!seen.has(q.senseId));seen.add(q.senseId);
   const w=by.get(q.senseId);assert.equal(w.pairId,q.id);assert.equal(w.studyExamples.length,2);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],q[mode]);const opts=choicesFor(w,mode,w);
    assert.equal(new Set(opts.map(o=>o[mode==='meaning'?1:0])).size,4);
    assert.equal(opts.filter(o=>o[0]===w.word).length,1);
    opts.slice(1).forEach((o,index)=>{
     const label=mode==='meaning'&&o[1]!==q.other[index][1]?'同詞另一義（'+o[1]+'）':o[0];
     assert(q[mode].reason.includes(label+'：'),q.id+'/'+mode+' '+label);
    });
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const d of r.decisions)assert.equal(seen.has(d.senseId),d.status==='accept',d.senseId);
 for(const x of r.unpairedUpstream)assert(!seen.has(x.id));
});

test('2026-12-15 23:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=review2300, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore0100.length,heads:new Set(wordsBefore0100.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes-review2300Modes,47248);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.unpairedUpstream)assert(!seen.has(v.id));
});

test('2026-12-16 01:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=review0100, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore0300.length,heads:new Set(wordsBefore0300.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes,47340);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-16 03:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=review0300, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore0500.length,heads:new Set(wordsBefore0500.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes-review0300Modes-review0100Modes,47340);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-16 05:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=review0500, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore0700.length,heads:new Set(wordsBefore0700.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes-review0500Modes,47630);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-16 07:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=review0700, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore0900.length,heads:new Set(wordsBefore0900.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes-review0700Modes,47776);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-16 09:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=review0900, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore1100.length,heads:new Set(wordsBefore1100.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes-review0900Modes,47938);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-16 11:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=review1100, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore1300.length,heads:new Set(wordsBefore1300.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes-review1100Modes,48074);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-16 13:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=review1300, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore1500.length,heads:new Set(wordsBefore1500.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes-review1300Modes,48204);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-16 15:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=review1500, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore1700.length,heads:new Set(wordsBefore1700.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes-review1500Modes,48366);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-16 17:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=review1700, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore1900.length,heads:new Set(wordsBefore1900.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes-review1700Modes,48534);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-16 19:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=review1900, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBefore2100.length,heads:new Set(wordsBefore2100.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes-review1900Modes,48706);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-16 21:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=review2100, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec16Late.length,heads:new Set(wordsBeforeDec16Late.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes-review2100Modes,49012);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-16 23:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec16Late, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec17First.length,heads:new Set(wordsBeforeDec17First.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes-reviewDec16LateModes,49218);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-17 01:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec17First, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec17Second.length,heads:new Set(wordsBeforeDec17Second.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes-reviewDec17FirstModes,49308);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-17 03:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec17Second, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec17Third.length,heads:new Set(wordsBeforeDec17Third.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes-reviewDec17SecondModes,49412);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-17 05:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec17Third, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec17Fourth.length,heads:new Set(wordsBeforeDec17Fourth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes-reviewDec17ThirdModes,49562);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-17 07:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec17Fourth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec17Fifth.length,heads:new Set(wordsBeforeDec17Fifth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes-reviewDec17FourthModes,49606);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-17 09:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec17Fifth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec17Sixth.length,heads:new Set(wordsBeforeDec17Sixth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes-reviewDec17FifthModes,49666);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-17 11:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec17Sixth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec17Seventh.length,heads:new Set(wordsBeforeDec17Seventh.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes-reviewDec17SixthModes,49746);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-17 13:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec17Seventh, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec17Eighth.length,heads:new Set(wordsBeforeDec17Eighth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes-reviewDec17SeventhModes,50110);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-17 15:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec17Eighth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec17Ninth.length,heads:new Set(wordsBeforeDec17Ninth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes-reviewDec17EighthModes,50546);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-17 17:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec17Ninth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec17Tenth.length,heads:new Set(wordsBeforeDec17Tenth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes-reviewDec17NinthModes,50948);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-17 19:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec17Tenth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec17Eleventh.length,heads:new Set(wordsBeforeDec17Eleventh.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes-reviewDec17TenthModes,51406);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-17 21:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec17Eleventh, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec17Twelfth.length,heads:new Set(wordsBeforeDec17Twelfth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes-reviewDec17EleventhModes,51682);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-17 23:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec17Twelfth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec18First.length,heads:new Set(wordsBeforeDec18First.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes-reviewDec17TwelfthModes,51806);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-18 01:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec18First, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec18Second.length,heads:new Set(wordsBeforeDec18Second.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes-reviewDec18FirstModes,51948);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-18 03:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec18Second, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec18Third.length,heads:new Set(wordsBeforeDec18Third.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes-reviewDec18SecondModes,52044);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-18 05:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec18Third, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec18Fourth.length,heads:new Set(wordsBeforeDec18Fourth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes-reviewDec18ThirdModes,52150);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-18 07:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec18Fourth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec18Fifth.length,heads:new Set(wordsBeforeDec18Fifth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes-reviewDec18FourthModes,52254);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-18 09:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec18Fifth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec18Sixth.length,heads:new Set(wordsBeforeDec18Sixth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes-reviewDec18FifthModes,52378);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-18 11:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec18Sixth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec18Seventh.length,heads:new Set(wordsBeforeDec18Seventh.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes-reviewDec18SixthModes,52426);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-18 13:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec18Seventh, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec18Eighth.length,heads:new Set(wordsBeforeDec18Eighth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes-reviewDec18SeventhModes,52546);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-18 15:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec18Eighth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec18Ninth.length,heads:new Set(wordsBeforeDec18Ninth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes-reviewDec18EighthModes,52626);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-18 17:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec18Ninth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec18Tenth.length,heads:new Set(wordsBeforeDec18Tenth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes-reviewDec18NinthModes,52704);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-18 19:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec18Tenth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec18Eleventh.length,heads:new Set(wordsBeforeDec18Eleventh.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes-reviewDec18TenthModes,52804);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-18 21:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec18Eleventh, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec18Twelfth.length,heads:new Set(wordsBeforeDec18Twelfth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes-reviewDec18EleventhModes,52868);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-18 23:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec18Twelfth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec19First.length,heads:new Set(wordsBeforeDec19First.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes-reviewDec18TwelfthModes,52936);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-19 01:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec19First, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec19Second.length,heads:new Set(wordsBeforeDec19Second.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes-reviewDec19FirstModes,53006);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-19 03:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec19Second, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec19Third.length,heads:new Set(wordsBeforeDec19Third.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes-reviewDec19SecondModes,53080);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-19 05:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec19Third, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec19Fourth.length,heads:new Set(wordsBeforeDec19Fourth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes-reviewDec19ThirdModes,53146);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：'),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-19 07:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec19Fourth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec19Fifth.length,heads:new Set(wordsBeforeDec19Fifth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes-reviewDec19FourthModes,53186);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-19 09:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec19Fifth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec19Sixth.length,heads:new Set(wordsBeforeDec19Sixth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes-reviewDec19FifthModes,53220);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-19 11:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec19Sixth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec19Seventh.length,heads:new Set(wordsBeforeDec19Seventh.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes-reviewDec19SixthModes,53256);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-19 13:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec19Seventh, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec19Eighth.length,heads:new Set(wordsBeforeDec19Eighth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes-reviewDec19SeventhModes,53292);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-19 15:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec19Eighth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec19Ninth.length,heads:new Set(wordsBeforeDec19Ninth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes-reviewDec19EighthModes,53316);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-19 17:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec19Ninth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec19Tenth.length,heads:new Set(wordsBeforeDec19Tenth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes-reviewDec19NinthModes,53336);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-19 19:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec19Tenth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec19Eleventh.length,heads:new Set(wordsBeforeDec19Eleventh.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes-reviewDec19TenthModes,53354);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-19 21:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec19Eleventh, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec19Twelfth.length,heads:new Set(wordsBeforeDec19Twelfth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes-reviewDec19EleventhModes,53374);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-19 23:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec19Twelfth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec20First.length,heads:new Set(wordsBeforeDec20First.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes-reviewDec19TwelfthModes,53394);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-20 01:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec20First, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec20Second.length,heads:new Set(wordsBeforeDec20Second.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes-reviewDec20FirstModes,53426);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-20 03:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec20Second, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec20Third.length,heads:new Set(wordsBeforeDec20Third.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes-reviewDec20SecondModes,53446);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-20 05:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec20Third, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec20Fourth.length,heads:new Set(wordsBeforeDec20Fourth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes-reviewDec20ThirdModes,53462);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   assert(e[i].studyExamples.every(([en,zh])=>[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '].some(t=>lex(en).includes(t))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-20 07:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec20Fourth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec20Fifth.length,heads:new Set(wordsBeforeDec20Fifth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes-reviewDec20FourthModes,53484);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   const direct=[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '];
   // A second-person object is a realization of the displayed "someone" slot, not a missing phrase.
   const objectSlot=w.word==='catch someone at a bad time' ? / catch (?:someone|you|me|him|her|us|them) at a bad time / : null;
   if(objectSlot){assert(objectSlot.test(lex("Did I catch you at a bad time?")));assert(!objectSlot.test(lex("Did I catch you at a good time?")));assert(!objectSlot.test(lex("Did I email you at a bad time?")));}
   assert(e[i].studyExamples.every(([en,zh])=>(direct.some(t=>lex(en).includes(t))||objectSlot?.test(lex(en)))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-20 09:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec20Fifth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec20Sixth.length,heads:new Set(wordsBeforeDec20Sixth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes-reviewDec20FifthModes,53528);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   const direct=[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '];
   // A second-person object is a realization of the displayed "someone" slot, not a missing phrase.
   const objectSlot=w.word==='catch someone at a bad time' ? / catch (?:someone|you|me|him|her|us|them) at a bad time / : null;
   if(objectSlot){assert(objectSlot.test(lex("Did I catch you at a bad time?")));assert(!objectSlot.test(lex("Did I catch you at a good time?")));assert(!objectSlot.test(lex("Did I email you at a bad time?")));}
   assert(e[i].studyExamples.every(([en,zh])=>(direct.some(t=>lex(en).includes(t))||objectSlot?.test(lex(en)))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-20 11:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec20Sixth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec20Seventh.length,heads:new Set(wordsBeforeDec20Seventh.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes-reviewDec20SixthModes,53618);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   const direct=[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '];
   // A second-person object is a realization of the displayed "someone" slot, not a missing phrase.
   const objectSlot=w.word==='catch someone at a bad time' ? / catch (?:someone|you|me|him|her|us|them) at a bad time / : null;
   if(objectSlot){assert(objectSlot.test(lex("Did I catch you at a bad time?")));assert(!objectSlot.test(lex("Did I catch you at a good time?")));assert(!objectSlot.test(lex("Did I email you at a bad time?")));}
   // 敘事或動作片語可使用有界的人稱、所有格與實際動詞變化；不接受更換動作或受詞部位。
   const gestureSlots={
    'wag a finger':/ wagg?(?:s|ed|ing)? (?:a|his|her|their|my|your|one) finger /,
    'look someone up and down':/ look(?:s|ed|ing)? (?:someone|somebody|you|me|him|her|us|them|(?:the )?[a-z]+) up and down /,
    'glance sideways':/ glanc(?:e|es|ed|ing) sideways /,
    'curl your lip':/ curl(?:s|ed|ing)? (?:your|my|his|her|our|their) (?:upper )?lip /,
    'flare your nostrils':/ flar(?:e|es|ed|ing) (?:your|my|his|her|its|our|their) nostrils /,
    'draw up your knees':/ (?:draw|draws|drawing|drew|drawn) (?:up (?:your|my|his|her|our|their) knees|(?:your|my|his|her|our|their) knees up) /,
    'tuck your chin':/ tuck(?:s|ed|ing)? (?:your|my|his|her|our|their) chin /,
    'put a finger to your lips':/ (?:put|puts|putting) (?:a|one|my|your|his|her|their) finger to (?:your|my|his|her|our|their) lips /,
    'make air quotes':/ (?:make|makes|making|made) air quotes /,
    'bounce light off':/ bounc(?:e|es|ed|ing) light off /,
   };
   assert(gestureSlots['flare your nostrils'].test(lex("She flared her nostrils.")));
   assert(!gestureSlots['flare your nostrils'].test(lex("She wrinkled her nose.")));
   assert(!gestureSlots['curl your lip'].test(lex("She pursed her lips.")));
   assert(gestureSlots['bounce light off'].test(lex("We bounced light off the wall.")));
   assert(!gestureSlots['bounce light off'].test(lex("A ball bounced off the light.")));
   assert(e[i].studyExamples.every(([en,zh])=>(direct.some(t=>lex(en).includes(t))||objectSlot?.test(lex(en))||gestureSlots[w.word]?.test(lex(en)))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-20 13:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec20Seventh, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec20Eighth.length,heads:new Set(wordsBeforeDec20Eighth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes-reviewDec20SeventhModes,53666);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   const direct=[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '];
   // A second-person object is a realization of the displayed "someone" slot, not a missing phrase.
   const objectSlot=w.word==='catch someone at a bad time' ? / catch (?:someone|you|me|him|her|us|them) at a bad time / : null;
   if(objectSlot){assert(objectSlot.test(lex("Did I catch you at a bad time?")));assert(!objectSlot.test(lex("Did I catch you at a good time?")));assert(!objectSlot.test(lex("Did I email you at a bad time?")));}
   // 敘事或動作片語可使用有界的人稱、所有格與實際動詞變化；不接受更換動作或受詞部位。
   const gestureSlots={
    'wag a finger':/ wagg?(?:s|ed|ing)? (?:a|his|her|their|my|your|one) finger /,
    'look someone up and down':/ look(?:s|ed|ing)? (?:someone|somebody|you|me|him|her|us|them|(?:the )?[a-z]+) up and down /,
    'glance sideways':/ glanc(?:e|es|ed|ing) sideways /,
    'curl your lip':/ curl(?:s|ed|ing)? (?:your|my|his|her|our|their) (?:upper )?lip /,
    'flare your nostrils':/ flar(?:e|es|ed|ing) (?:your|my|his|her|its|our|their) nostrils /,
    'draw up your knees':/ (?:draw|draws|drawing|drew|drawn) (?:up (?:your|my|his|her|our|their) knees|(?:your|my|his|her|our|their) knees up) /,
    'tuck your chin':/ tuck(?:s|ed|ing)? (?:your|my|his|her|our|their) chin /,
    'put a finger to your lips':/ (?:put|puts|putting) (?:a|one|my|your|his|her|their) finger to (?:your|my|his|her|our|their) lips /,
    'make air quotes':/ (?:make|makes|making|made) air quotes /,
    'bounce light off':/ bounc(?:e|es|ed|ing) light off /,
    'trail off':/ trail(?:s|ed|ing)? off /,
    'swish it around':/ swish(?:es|ed|ing)? it around /,
    'snooze notifications':/ snooz(?:e|es|ed|ing) notifications /,
    'back it off a turn':/ back(?:s|ed|ing)? it off a turn /,
    'take a cancellation slot':/ (?:take|takes|taking|took|taken) (?:a|the) cancellation slot /,
    'do a sanity check':/ (?:do|does|doing|did|done) a sanity check /,
    'work backward from':/ work(?:s|ed|ing)? backward from /,
    'close out an issue':/ clos(?:e|es|ed|ing) out (?:an|the) issue /,
    'review with fresh eyes':/ review(?:s|ed|ing)? (?:it |the instructions )?with fresh eyes /,
   };
   assert(gestureSlots['flare your nostrils'].test(lex("She flared her nostrils.")));
   assert(!gestureSlots['flare your nostrils'].test(lex("She wrinkled her nose.")));
   assert(!gestureSlots['curl your lip'].test(lex("She pursed her lips.")));
   assert(gestureSlots['bounce light off'].test(lex("We bounced light off the wall.")));
   assert(!gestureSlots['bounce light off'].test(lex("A ball bounced off the light.")));
   assert(gestureSlots['trail off'].test(lex("He trailed off mid-sentence.")));
   assert(!gestureSlots['trail off'].test(lex("He went off on a tangent.")));
   assert(gestureSlots['swish it around'].test(lex("I swished it around in my mouth.")));
   assert(!gestureSlots['swish it around'].test(lex("I swallowed it.")));
   assert(gestureSlots['take a cancellation slot'].test(lex("I took the cancellation slot yesterday.")));
   assert(!gestureSlots['take a cancellation slot'].test(lex("I joined the cancellation list.")));
   assert(gestureSlots['do a sanity check'].test(lex("She did a sanity check.")));
   assert(!gestureSlots['do a sanity check'].test(lex("She completed the full audit.")));
   assert(gestureSlots['review with fresh eyes'].test(lex("She reviewed the instructions with fresh eyes.")));
   assert(!gestureSlots['review with fresh eyes'].test(lex("She kept her original assumptions.")));
   assert(e[i].studyExamples.every(([en,zh])=>(direct.some(t=>lex(en).includes(t))||objectSlot?.test(lex(en))||gestureSlots[w.word]?.test(lex(en)))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-20 15:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec20Eighth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec20Ninth.length,heads:new Set(wordsBeforeDec20Ninth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes-reviewDec20EighthModes,53716);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   const direct=[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '];
   // A second-person object is a realization of the displayed "someone" slot, not a missing phrase.
   const objectSlot=w.word==='catch someone at a bad time' ? / catch (?:someone|you|me|him|her|us|them) at a bad time / : null;
   if(objectSlot){assert(objectSlot.test(lex("Did I catch you at a bad time?")));assert(!objectSlot.test(lex("Did I catch you at a good time?")));assert(!objectSlot.test(lex("Did I email you at a bad time?")));}
   // 敘事或動作片語可使用有界的人稱、所有格與實際動詞變化；不接受更換動作或受詞部位。
   const gestureSlots={
    'wag a finger':/ wagg?(?:s|ed|ing)? (?:a|his|her|their|my|your|one) finger /,
    'look someone up and down':/ look(?:s|ed|ing)? (?:someone|somebody|you|me|him|her|us|them|(?:the )?[a-z]+) up and down /,
    'glance sideways':/ glanc(?:e|es|ed|ing) sideways /,
    'curl your lip':/ curl(?:s|ed|ing)? (?:your|my|his|her|our|their) (?:upper )?lip /,
    'flare your nostrils':/ flar(?:e|es|ed|ing) (?:your|my|his|her|its|our|their) nostrils /,
    'draw up your knees':/ (?:draw|draws|drawing|drew|drawn) (?:up (?:your|my|his|her|our|their) knees|(?:your|my|his|her|our|their) knees up) /,
    'tuck your chin':/ tuck(?:s|ed|ing)? (?:your|my|his|her|our|their) chin /,
    'put a finger to your lips':/ (?:put|puts|putting) (?:a|one|my|your|his|her|their) finger to (?:your|my|his|her|our|their) lips /,
    'make air quotes':/ (?:make|makes|making|made) air quotes /,
    'bounce light off':/ bounc(?:e|es|ed|ing) light off /,
    'trail off':/ trail(?:s|ed|ing)? off /,
    'swish it around':/ swish(?:es|ed|ing)? it around /,
    'snooze notifications':/ snooz(?:e|es|ed|ing) notifications /,
    'back it off a turn':/ back(?:s|ed|ing)? it off a turn /,
    'take a cancellation slot':/ (?:take|takes|taking|took|taken) (?:a|the) cancellation slot /,
    'do a sanity check':/ (?:do|does|doing|did|done) a sanity check /,
    'work backward from':/ work(?:s|ed|ing)? backward from /,
    'close out an issue':/ clos(?:e|es|ed|ing) out (?:an|the) issue /,
    'review with fresh eyes':/ review(?:s|ed|ing)? (?:it |the instructions )?with fresh eyes /,
    'send someone my love':/ (?:send|sends|sending|sent) (?:someone|your mother|them) my love /,
    'press while damp':/ press(?:es|ed|ing)? (?:(?:it|the sample) )?while (?:it was still )?damp /,
    'bag out at the knees':/ bag(?:s|ged|ging)? out at the knees /,
    'use every last drop':/ us(?:e|es|ed|ing) every last drop /,
    'have some give':/ (?:have|has|had|having) some give /,
    'stand on your mark':/ (?:stand|stands|standing|stood) on (?:your|my|their|his|her) mark /,
    'bring up the lights':/ (?:bring|brings|bringing|brought) (?:up the (?:stage )?lights|the (?:stage )?lights up) /,
    'ease an edge':/ eas(?:e|es|ed|ing) (?:an|the front) edge /,
    'stand proud of':/ (?:stand|stands|standing|stood) proud of /,
    'take a straw poll':/ (?:take|takes|taking|took|taken) a straw poll /,
    'cross against the light':/ cross(?:es|ed|ing)? against the light /,
   };
   assert(gestureSlots['flare your nostrils'].test(lex("She flared her nostrils.")));
   assert(!gestureSlots['flare your nostrils'].test(lex("She wrinkled her nose.")));
   assert(!gestureSlots['curl your lip'].test(lex("She pursed her lips.")));
   assert(gestureSlots['bounce light off'].test(lex("We bounced light off the wall.")));
   assert(!gestureSlots['bounce light off'].test(lex("A ball bounced off the light.")));
   assert(gestureSlots['trail off'].test(lex("He trailed off mid-sentence.")));
   assert(!gestureSlots['trail off'].test(lex("He went off on a tangent.")));
   assert(gestureSlots['swish it around'].test(lex("I swished it around in my mouth.")));
   assert(!gestureSlots['swish it around'].test(lex("I swallowed it.")));
   assert(gestureSlots['take a cancellation slot'].test(lex("I took the cancellation slot yesterday.")));
   assert(!gestureSlots['take a cancellation slot'].test(lex("I joined the cancellation list.")));
   assert(gestureSlots['do a sanity check'].test(lex("She did a sanity check.")));
   assert(!gestureSlots['do a sanity check'].test(lex("She completed the full audit.")));
   assert(gestureSlots['review with fresh eyes'].test(lex("She reviewed the instructions with fresh eyes.")));
   assert(!gestureSlots['review with fresh eyes'].test(lex("She kept her original assumptions.")));
   assert(gestureSlots['bag out at the knees'].test(lex("The trousers bagged out at the knees.")));
   assert(!gestureSlots['bag out at the knees'].test(lex("The trouser cuffs shrank.")));
   assert(gestureSlots['use every last drop'].test(lex("I used every last drop of paint.")));
   assert(!gestureSlots['use every last drop'].test(lex("I left a little in the bottle.")));
   assert(gestureSlots['stand on your mark'].test(lex("Each actor stood on their mark.")));
   assert(!gestureSlots['stand on your mark'].test(lex("The team hit the sales target.")));
   assert(gestureSlots['take a straw poll'].test(lex("We took a straw poll.")));
   assert(!gestureSlots['take a straw poll'].test(lex("We voted to approve the motion.")));
   assert(gestureSlots['cross against the light'].test(lex("She crossed against the light.")));
   assert(!gestureSlots['cross against the light'].test(lex("She waited for the light before crossing.")));
   assert(e[i].studyExamples.every(([en,zh])=>(direct.some(t=>lex(en).includes(t))||objectSlot?.test(lex(en))||gestureSlots[w.word]?.test(lex(en)))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-20 17:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec20Ninth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec20Tenth.length,heads:new Set(wordsBeforeDec20Tenth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes-reviewDec20NinthModes,53750);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   const direct=[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '];
   // A second-person object is a realization of the displayed "someone" slot, not a missing phrase.
   const objectSlot=w.word==='catch someone at a bad time' ? / catch (?:someone|you|me|him|her|us|them) at a bad time / : null;
   if(objectSlot){assert(objectSlot.test(lex("Did I catch you at a bad time?")));assert(!objectSlot.test(lex("Did I catch you at a good time?")));assert(!objectSlot.test(lex("Did I email you at a bad time?")));}
   // 敘事或動作片語可使用有界的人稱、所有格與實際動詞變化；不接受更換動作或受詞部位。
   const gestureSlots={
    'wag a finger':/ wagg?(?:s|ed|ing)? (?:a|his|her|their|my|your|one) finger /,
    'look someone up and down':/ look(?:s|ed|ing)? (?:someone|somebody|you|me|him|her|us|them|(?:the )?[a-z]+) up and down /,
    'glance sideways':/ glanc(?:e|es|ed|ing) sideways /,
    'curl your lip':/ curl(?:s|ed|ing)? (?:your|my|his|her|our|their) (?:upper )?lip /,
    'flare your nostrils':/ flar(?:e|es|ed|ing) (?:your|my|his|her|its|our|their) nostrils /,
    'draw up your knees':/ (?:draw|draws|drawing|drew|drawn) (?:up (?:your|my|his|her|our|their) knees|(?:your|my|his|her|our|their) knees up) /,
    'tuck your chin':/ tuck(?:s|ed|ing)? (?:your|my|his|her|our|their) chin /,
    'put a finger to your lips':/ (?:put|puts|putting) (?:a|one|my|your|his|her|their) finger to (?:your|my|his|her|our|their) lips /,
    'make air quotes':/ (?:make|makes|making|made) air quotes /,
    'bounce light off':/ bounc(?:e|es|ed|ing) light off /,
    'trail off':/ trail(?:s|ed|ing)? off /,
    'swish it around':/ swish(?:es|ed|ing)? it around /,
    'snooze notifications':/ snooz(?:e|es|ed|ing) notifications /,
    'back it off a turn':/ back(?:s|ed|ing)? it off a turn /,
    'take a cancellation slot':/ (?:take|takes|taking|took|taken) (?:a|the) cancellation slot /,
    'do a sanity check':/ (?:do|does|doing|did|done) a sanity check /,
    'work backward from':/ work(?:s|ed|ing)? backward from /,
    'close out an issue':/ clos(?:e|es|ed|ing) out (?:an|the) issue /,
    'review with fresh eyes':/ review(?:s|ed|ing)? (?:it |the instructions )?with fresh eyes /,
    'send someone my love':/ (?:send|sends|sending|sent) (?:someone|your mother|them) my love /,
    'press while damp':/ press(?:es|ed|ing)? (?:(?:it|the sample) )?while (?:it was still )?damp /,
    'bag out at the knees':/ bag(?:s|ged|ging)? out at the knees /,
    'use every last drop':/ us(?:e|es|ed|ing) every last drop /,
    'have some give':/ (?:have|has|had|having) some give /,
    'stand on your mark':/ (?:stand|stands|standing|stood) on (?:your|my|their|his|her) mark /,
    'bring up the lights':/ (?:bring|brings|bringing|brought) (?:up the (?:stage )?lights|the (?:stage )?lights up) /,
    'ease an edge':/ eas(?:e|es|ed|ing) (?:an|the front) edge /,
    'stand proud of':/ (?:stand|stands|standing|stood) proud of /,
    'let a habit slip':/ (?:let|lets|letting) (?:a|the|his|her|their|our|my|your) (?:[a-z]+ ){0,3}habit (?:of (?:[a-z]+ ){1,5})?slip /,
    'come off mute':/ (?:come|comes|coming|came) off mute /,
    'spotlight a participant':/ spotlight(?:s|ed|ing)? (?:a participant|the guest|both presenters) /,
    'tease out the roots':/ teas(?:e|es|ed|ing) out the roots /,
    'take a straw poll':/ (?:take|takes|taking|took|taken) a straw poll /,
    'cross against the light':/ cross(?:es|ed|ing)? against the light /,
   };
   assert(gestureSlots['flare your nostrils'].test(lex("She flared her nostrils.")));
   assert(!gestureSlots['flare your nostrils'].test(lex("She wrinkled her nose.")));
   assert(!gestureSlots['curl your lip'].test(lex("She pursed her lips.")));
   assert(gestureSlots['bounce light off'].test(lex("We bounced light off the wall.")));
   assert(!gestureSlots['bounce light off'].test(lex("A ball bounced off the light.")));
   assert(gestureSlots['trail off'].test(lex("He trailed off mid-sentence.")));
   assert(!gestureSlots['trail off'].test(lex("He went off on a tangent.")));
   assert(gestureSlots['swish it around'].test(lex("I swished it around in my mouth.")));
   assert(!gestureSlots['swish it around'].test(lex("I swallowed it.")));
   assert(gestureSlots['take a cancellation slot'].test(lex("I took the cancellation slot yesterday.")));
   assert(!gestureSlots['take a cancellation slot'].test(lex("I joined the cancellation list.")));
   assert(gestureSlots['do a sanity check'].test(lex("She did a sanity check.")));
   assert(!gestureSlots['do a sanity check'].test(lex("She completed the full audit.")));
   assert(gestureSlots['review with fresh eyes'].test(lex("She reviewed the instructions with fresh eyes.")));
   assert(!gestureSlots['review with fresh eyes'].test(lex("She kept her original assumptions.")));
   assert(gestureSlots['bag out at the knees'].test(lex("The trousers bagged out at the knees.")));
   assert(!gestureSlots['bag out at the knees'].test(lex("The trouser cuffs shrank.")));
   assert(gestureSlots['use every last drop'].test(lex("I used every last drop of paint.")));
   assert(!gestureSlots['use every last drop'].test(lex("I left a little in the bottle.")));
   assert(gestureSlots['let a habit slip'].test(lex("I let my reading habit slip.")));
   assert(gestureSlots['let a habit slip'].test(lex("We let the habit of eating together slip.")));
   assert(!gestureSlots['let a habit slip'].test(lex("I noticed the habit start to slip.")));
   assert(!gestureSlots['let a habit slip'].test(lex("I let the habit of walking develop.")));
   assert(gestureSlots['come off mute'].test(lex("Jun came off mute after the host called on him.")));
   assert(!gestureSlots['come off mute'].test(lex("Jun stayed on mute.")));
   assert(gestureSlots['spotlight a participant'].test(lex("The host spotlighted both presenters.")));
   assert(!gestureSlots['spotlight a participant'].test(lex("The host pinned both presenters on her own screen.")));
   assert(gestureSlots['tease out the roots'].test(lex("I teased out the roots with my fingers.")));
   assert(!gestureSlots['tease out the roots'].test(lex("I cut the roots with scissors.")));
   assert(gestureSlots['stand on your mark'].test(lex("Each actor stood on their mark.")));
   assert(!gestureSlots['stand on your mark'].test(lex("The team hit the sales target.")));
   assert(gestureSlots['take a straw poll'].test(lex("We took a straw poll.")));
   assert(!gestureSlots['take a straw poll'].test(lex("We voted to approve the motion.")));
   assert(gestureSlots['cross against the light'].test(lex("She crossed against the light.")));
   assert(!gestureSlots['cross against the light'].test(lex("She waited for the light before crossing.")));
   assert(e[i].studyExamples.every(([en,zh])=>(direct.some(t=>lex(en).includes(t))||objectSlot?.test(lex(en))||gestureSlots[w.word]?.test(lex(en)))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-20 19:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec20Tenth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec20Eleventh.length,heads:new Set(wordsBeforeDec20Eleventh.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes-reviewDec20TenthModes,53794);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   const direct=[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '];
   // A second-person object is a realization of the displayed "someone" slot, not a missing phrase.
   const objectSlot=w.word==='catch someone at a bad time' ? / catch (?:someone|you|me|him|her|us|them) at a bad time / : null;
   if(objectSlot){assert(objectSlot.test(lex("Did I catch you at a bad time?")));assert(!objectSlot.test(lex("Did I catch you at a good time?")));assert(!objectSlot.test(lex("Did I email you at a bad time?")));}
   // 敘事或動作片語可使用有界的人稱、所有格與實際動詞變化；不接受更換動作或受詞部位。
   const gestureSlots={
    'fall in behind':/ (?:fall|falls|falling|fell|fallen) in behind /,
    'crack a smile':/ crack(?:s|ed|ing)? a smile /,
    'wag a finger':/ wagg?(?:s|ed|ing)? (?:a|his|her|their|my|your|one) finger /,
    'look someone up and down':/ look(?:s|ed|ing)? (?:someone|somebody|you|me|him|her|us|them|(?:the )?[a-z]+) up and down /,
    'glance sideways':/ glanc(?:e|es|ed|ing) sideways /,
    'curl your lip':/ curl(?:s|ed|ing)? (?:your|my|his|her|our|their) (?:upper )?lip /,
    'flare your nostrils':/ flar(?:e|es|ed|ing) (?:your|my|his|her|its|our|their) nostrils /,
    'draw up your knees':/ (?:draw|draws|drawing|drew|drawn) (?:up (?:your|my|his|her|our|their) knees|(?:your|my|his|her|our|their) knees up) /,
    'tuck your chin':/ tuck(?:s|ed|ing)? (?:your|my|his|her|our|their) chin /,
    'put a finger to your lips':/ (?:put|puts|putting) (?:a|one|my|your|his|her|their) finger to (?:your|my|his|her|our|their) lips /,
    'make air quotes':/ (?:make|makes|making|made) air quotes /,
    'bounce light off':/ bounc(?:e|es|ed|ing) light off /,
    'trail off':/ trail(?:s|ed|ing)? off /,
    'swish it around':/ swish(?:es|ed|ing)? it around /,
    'snooze notifications':/ snooz(?:e|es|ed|ing) notifications /,
    'back it off a turn':/ back(?:s|ed|ing)? it off a turn /,
    'take a cancellation slot':/ (?:take|takes|taking|took|taken) (?:a|the) cancellation slot /,
    'do a sanity check':/ (?:do|does|doing|did|done) a sanity check /,
    'work backward from':/ work(?:s|ed|ing)? backward from /,
    'close out an issue':/ clos(?:e|es|ed|ing) out (?:an|the) issue /,
    'review with fresh eyes':/ review(?:s|ed|ing)? (?:it |the instructions )?with fresh eyes /,
    'send someone my love':/ (?:send|sends|sending|sent) (?:someone|your mother|them) my love /,
    'press while damp':/ press(?:es|ed|ing)? (?:(?:it|the sample) )?while (?:it was still )?damp /,
    'bag out at the knees':/ bag(?:s|ged|ging)? out at the knees /,
    'use every last drop':/ us(?:e|es|ed|ing) every last drop /,
    'have some give':/ (?:have|has|had|having) some give /,
    'stand on your mark':/ (?:stand|stands|standing|stood) on (?:your|my|their|his|her) mark /,
    'bring up the lights':/ (?:bring|brings|bringing|brought) (?:up the (?:stage )?lights|the (?:stage )?lights up) /,
    'ease an edge':/ eas(?:e|es|ed|ing) (?:an|the front) edge /,
    'stand proud of':/ (?:stand|stands|standing|stood) proud of /,
    'let a habit slip':/ (?:let|lets|letting) (?:a|the|his|her|their|our|my|your) (?:[a-z]+ ){0,3}habit (?:of (?:[a-z]+ ){1,5})?slip /,
    'come off mute':/ (?:come|comes|coming|came) off mute /,
    'spotlight a participant':/ spotlight(?:s|ed|ing)? (?:a participant|the guest|both presenters) /,
    'tease out the roots':/ teas(?:e|es|ed|ing) out the roots /,
    'take a straw poll':/ (?:take|takes|taking|took|taken) a straw poll /,
    'cross against the light':/ cross(?:es|ed|ing)? against the light /,
   };
   assert(gestureSlots['fall in behind'].test(lex("They fell in behind the guide.")));
   assert(!gestureSlots['fall in behind'].test(lex("They fell behind the guide.")));
   assert(gestureSlots['crack a smile'].test(lex("Nora cracked a smile.")));
   assert(!gestureSlots['crack a smile'].test(lex("Nora forced a broad smile.")));
   assert(gestureSlots['flare your nostrils'].test(lex("She flared her nostrils.")));
   assert(!gestureSlots['flare your nostrils'].test(lex("She wrinkled her nose.")));
   assert(!gestureSlots['curl your lip'].test(lex("She pursed her lips.")));
   assert(gestureSlots['bounce light off'].test(lex("We bounced light off the wall.")));
   assert(!gestureSlots['bounce light off'].test(lex("A ball bounced off the light.")));
   assert(gestureSlots['trail off'].test(lex("He trailed off mid-sentence.")));
   assert(!gestureSlots['trail off'].test(lex("He went off on a tangent.")));
   assert(gestureSlots['swish it around'].test(lex("I swished it around in my mouth.")));
   assert(!gestureSlots['swish it around'].test(lex("I swallowed it.")));
   assert(gestureSlots['take a cancellation slot'].test(lex("I took the cancellation slot yesterday.")));
   assert(!gestureSlots['take a cancellation slot'].test(lex("I joined the cancellation list.")));
   assert(gestureSlots['do a sanity check'].test(lex("She did a sanity check.")));
   assert(!gestureSlots['do a sanity check'].test(lex("She completed the full audit.")));
   assert(gestureSlots['review with fresh eyes'].test(lex("She reviewed the instructions with fresh eyes.")));
   assert(!gestureSlots['review with fresh eyes'].test(lex("She kept her original assumptions.")));
   assert(gestureSlots['bag out at the knees'].test(lex("The trousers bagged out at the knees.")));
   assert(!gestureSlots['bag out at the knees'].test(lex("The trouser cuffs shrank.")));
   assert(gestureSlots['use every last drop'].test(lex("I used every last drop of paint.")));
   assert(!gestureSlots['use every last drop'].test(lex("I left a little in the bottle.")));
   assert(gestureSlots['let a habit slip'].test(lex("I let my reading habit slip.")));
   assert(gestureSlots['let a habit slip'].test(lex("We let the habit of eating together slip.")));
   assert(!gestureSlots['let a habit slip'].test(lex("I noticed the habit start to slip.")));
   assert(!gestureSlots['let a habit slip'].test(lex("I let the habit of walking develop.")));
   assert(gestureSlots['come off mute'].test(lex("Jun came off mute after the host called on him.")));
   assert(!gestureSlots['come off mute'].test(lex("Jun stayed on mute.")));
   assert(gestureSlots['spotlight a participant'].test(lex("The host spotlighted both presenters.")));
   assert(!gestureSlots['spotlight a participant'].test(lex("The host pinned both presenters on her own screen.")));
   assert(gestureSlots['tease out the roots'].test(lex("I teased out the roots with my fingers.")));
   assert(!gestureSlots['tease out the roots'].test(lex("I cut the roots with scissors.")));
   assert(gestureSlots['stand on your mark'].test(lex("Each actor stood on their mark.")));
   assert(!gestureSlots['stand on your mark'].test(lex("The team hit the sales target.")));
   assert(gestureSlots['take a straw poll'].test(lex("We took a straw poll.")));
   assert(!gestureSlots['take a straw poll'].test(lex("We voted to approve the motion.")));
   assert(gestureSlots['cross against the light'].test(lex("She crossed against the light.")));
   assert(!gestureSlots['cross against the light'].test(lex("She waited for the light before crossing.")));
   assert(e[i].studyExamples.every(([en,zh])=>(direct.some(t=>lex(en).includes(t))||objectSlot?.test(lex(en))||gestureSlots[w.word]?.test(lex(en)))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-20 21:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec20Eleventh, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec20Twelfth.length,heads:new Set(wordsBeforeDec20Twelfth.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes-reviewDec20EleventhModes,53840);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   const direct=[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '];
   // A second-person object is a realization of the displayed "someone" slot, not a missing phrase.
   const objectSlot=w.word==='catch someone at a bad time' ? / catch (?:someone|you|me|him|her|us|them) at a bad time / : null;
   if(objectSlot){assert(objectSlot.test(lex("Did I catch you at a bad time?")));assert(!objectSlot.test(lex("Did I catch you at a good time?")));assert(!objectSlot.test(lex("Did I email you at a bad time?")));}
   // 敘事或動作片語可使用有界的人稱、所有格與實際動詞變化；不接受更換動作或受詞部位。
   const gestureSlots={
    'wave on':/ wav(?:e|es|ed|ing) (?:(?:the|a|your|our) (?:[a-z]+ ){1,3}on|(?:them|us|him|her|me|you) on|on (?:the|a|your|our) (?:[a-z]+ ){0,2}[a-z]+) /,
    'fall in behind':/ (?:fall|falls|falling|fell|fallen) in behind /,
    'crack a smile':/ crack(?:s|ed|ing)? a smile /,
    'wag a finger':/ wagg?(?:s|ed|ing)? (?:a|his|her|their|my|your|one) finger /,
    'look someone up and down':/ look(?:s|ed|ing)? (?:someone|somebody|you|me|him|her|us|them|(?:the )?[a-z]+) up and down /,
    'glance sideways':/ glanc(?:e|es|ed|ing) sideways /,
    'curl your lip':/ curl(?:s|ed|ing)? (?:your|my|his|her|our|their) (?:upper )?lip /,
    'flare your nostrils':/ flar(?:e|es|ed|ing) (?:your|my|his|her|its|our|their) nostrils /,
    'draw up your knees':/ (?:draw|draws|drawing|drew|drawn) (?:up (?:your|my|his|her|our|their) knees|(?:your|my|his|her|our|their) knees up) /,
    'tuck your chin':/ tuck(?:s|ed|ing)? (?:your|my|his|her|our|their) chin /,
    'put a finger to your lips':/ (?:put|puts|putting) (?:a|one|my|your|his|her|their) finger to (?:your|my|his|her|our|their) lips /,
    'make air quotes':/ (?:make|makes|making|made) air quotes /,
    'bounce light off':/ bounc(?:e|es|ed|ing) light off /,
    'trail off':/ trail(?:s|ed|ing)? off /,
    'swish it around':/ swish(?:es|ed|ing)? it around /,
    'snooze notifications':/ snooz(?:e|es|ed|ing) notifications /,
    'back it off a turn':/ back(?:s|ed|ing)? it off a turn /,
    'take a cancellation slot':/ (?:take|takes|taking|took|taken) (?:a|the) cancellation slot /,
    'do a sanity check':/ (?:do|does|doing|did|done) a sanity check /,
    'work backward from':/ work(?:s|ed|ing)? backward from /,
    'close out an issue':/ clos(?:e|es|ed|ing) out (?:an|the) issue /,
    'review with fresh eyes':/ review(?:s|ed|ing)? (?:it |the instructions )?with fresh eyes /,
    'send someone my love':/ (?:send|sends|sending|sent) (?:someone|your mother|them) my love /,
    'press while damp':/ press(?:es|ed|ing)? (?:(?:it|the sample) )?while (?:it was still )?damp /,
    'bag out at the knees':/ bag(?:s|ged|ging)? out at the knees /,
    'use every last drop':/ us(?:e|es|ed|ing) every last drop /,
    'have some give':/ (?:have|has|had|having) some give /,
    'stand on your mark':/ (?:stand|stands|standing|stood) on (?:your|my|their|his|her) mark /,
    'bring up the lights':/ (?:bring|brings|bringing|brought) (?:up the (?:stage )?lights|the (?:stage )?lights up) /,
    'ease an edge':/ eas(?:e|es|ed|ing) (?:an|the front) edge /,
    'stand proud of':/ (?:stand|stands|standing|stood) proud of /,
    'let a habit slip':/ (?:let|lets|letting) (?:a|the|his|her|their|our|my|your) (?:[a-z]+ ){0,3}habit (?:of (?:[a-z]+ ){1,5})?slip /,
    'come off mute':/ (?:come|comes|coming|came) off mute /,
    'spotlight a participant':/ spotlight(?:s|ed|ing)? (?:a participant|the guest|both presenters) /,
    'tease out the roots':/ teas(?:e|es|ed|ing) out the roots /,
    'take a straw poll':/ (?:take|takes|taking|took|taken) a straw poll /,
    'cross against the light':/ cross(?:es|ed|ing)? against the light /,
   };
   assert(gestureSlots['fall in behind'].test(lex("They fell in behind the guide.")));
   assert(!gestureSlots['fall in behind'].test(lex("They fell behind the guide.")));
   assert(gestureSlots['crack a smile'].test(lex("Nora cracked a smile.")));
   assert(!gestureSlots['crack a smile'].test(lex("Nora forced a broad smile.")));
   assert(gestureSlots['wave on'].test(lex("The marshal waved the cyclist on.")));
   assert(gestureSlots['wave on'].test(lex("The marshal waved on the last runners.")));
   assert(!gestureSlots['wave on'].test(lex("The marshal waved the cyclist over.")));
   assert(gestureSlots['flare your nostrils'].test(lex("She flared her nostrils.")));
   assert(!gestureSlots['flare your nostrils'].test(lex("She wrinkled her nose.")));
   assert(!gestureSlots['curl your lip'].test(lex("She pursed her lips.")));
   assert(gestureSlots['bounce light off'].test(lex("We bounced light off the wall.")));
   assert(!gestureSlots['bounce light off'].test(lex("A ball bounced off the light.")));
   assert(gestureSlots['trail off'].test(lex("He trailed off mid-sentence.")));
   assert(!gestureSlots['trail off'].test(lex("He went off on a tangent.")));
   assert(gestureSlots['swish it around'].test(lex("I swished it around in my mouth.")));
   assert(!gestureSlots['swish it around'].test(lex("I swallowed it.")));
   assert(gestureSlots['take a cancellation slot'].test(lex("I took the cancellation slot yesterday.")));
   assert(!gestureSlots['take a cancellation slot'].test(lex("I joined the cancellation list.")));
   assert(gestureSlots['do a sanity check'].test(lex("She did a sanity check.")));
   assert(!gestureSlots['do a sanity check'].test(lex("She completed the full audit.")));
   assert(gestureSlots['review with fresh eyes'].test(lex("She reviewed the instructions with fresh eyes.")));
   assert(!gestureSlots['review with fresh eyes'].test(lex("She kept her original assumptions.")));
   assert(gestureSlots['bag out at the knees'].test(lex("The trousers bagged out at the knees.")));
   assert(!gestureSlots['bag out at the knees'].test(lex("The trouser cuffs shrank.")));
   assert(gestureSlots['use every last drop'].test(lex("I used every last drop of paint.")));
   assert(!gestureSlots['use every last drop'].test(lex("I left a little in the bottle.")));
   assert(gestureSlots['let a habit slip'].test(lex("I let my reading habit slip.")));
   assert(gestureSlots['let a habit slip'].test(lex("We let the habit of eating together slip.")));
   assert(!gestureSlots['let a habit slip'].test(lex("I noticed the habit start to slip.")));
   assert(!gestureSlots['let a habit slip'].test(lex("I let the habit of walking develop.")));
   assert(gestureSlots['come off mute'].test(lex("Jun came off mute after the host called on him.")));
   assert(!gestureSlots['come off mute'].test(lex("Jun stayed on mute.")));
   assert(gestureSlots['spotlight a participant'].test(lex("The host spotlighted both presenters.")));
   assert(!gestureSlots['spotlight a participant'].test(lex("The host pinned both presenters on her own screen.")));
   assert(gestureSlots['tease out the roots'].test(lex("I teased out the roots with my fingers.")));
   assert(!gestureSlots['tease out the roots'].test(lex("I cut the roots with scissors.")));
   assert(gestureSlots['stand on your mark'].test(lex("Each actor stood on their mark.")));
   assert(!gestureSlots['stand on your mark'].test(lex("The team hit the sales target.")));
   assert(gestureSlots['take a straw poll'].test(lex("We took a straw poll.")));
   assert(!gestureSlots['take a straw poll'].test(lex("We voted to approve the motion.")));
   assert(gestureSlots['cross against the light'].test(lex("She crossed against the light.")));
   assert(!gestureSlots['cross against the light'].test(lex("She waited for the light before crossing.")));
   assert(e[i].studyExamples.every(([en,zh])=>(direct.some(t=>lex(en).includes(t))||objectSlot?.test(lex(en))||gestureSlots[w.word]?.test(lex(en)))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-20 23:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec20Twelfth, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec21First.length,heads:new Set(wordsBeforeDec21First.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes-reviewDec20TwelfthModes,53874);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   const direct=[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '];
   // A second-person object is a realization of the displayed "someone" slot, not a missing phrase.
   const objectSlot=w.word==='catch someone at a bad time' ? / catch (?:someone|you|me|him|her|us|them) at a bad time / : null;
   if(objectSlot){assert(objectSlot.test(lex("Did I catch you at a bad time?")));assert(!objectSlot.test(lex("Did I catch you at a good time?")));assert(!objectSlot.test(lex("Did I email you at a bad time?")));}
   // 敘事或動作片語可使用有界的人稱、所有格與實際動詞變化；不接受更換動作或受詞部位。
   const gestureSlots={
    'sand back':/(?:(?:^ | (?:to|can|could|should|must|will|would|did|do|we|they|you|i) )sand| sand(?:s|ed|ing)) (?:back|(?:the|a|an|my|your|his|her|our|their) (?:[a-z]+ ){1,4}back) /,
    'spit with rain':/ (?:spit|spits|spitting|spat) with rain /,
    'run warm':/ (?:run|runs|ran|running) warm (?!up(?: |$))/,
    'wave on':/ wav(?:e|es|ed|ing) (?:(?:the|a|your|our) (?:[a-z]+ ){1,3}on|(?:them|us|him|her|me|you) on|on (?:the|a|your|our) (?:[a-z]+ ){0,2}[a-z]+) /,
    'fall in behind':/ (?:fall|falls|falling|fell|fallen) in behind /,
    'crack a smile':/ crack(?:s|ed|ing)? a smile /,
    'wag a finger':/ wagg?(?:s|ed|ing)? (?:a|his|her|their|my|your|one) finger /,
    'look someone up and down':/ look(?:s|ed|ing)? (?:someone|somebody|you|me|him|her|us|them|(?:the )?[a-z]+) up and down /,
    'glance sideways':/ glanc(?:e|es|ed|ing) sideways /,
    'curl your lip':/ curl(?:s|ed|ing)? (?:your|my|his|her|our|their) (?:upper )?lip /,
    'flare your nostrils':/ flar(?:e|es|ed|ing) (?:your|my|his|her|its|our|their) nostrils /,
    'draw up your knees':/ (?:draw|draws|drawing|drew|drawn) (?:up (?:your|my|his|her|our|their) knees|(?:your|my|his|her|our|their) knees up) /,
    'tuck your chin':/ tuck(?:s|ed|ing)? (?:your|my|his|her|our|their) chin /,
    'put a finger to your lips':/ (?:put|puts|putting) (?:a|one|my|your|his|her|their) finger to (?:your|my|his|her|our|their) lips /,
    'make air quotes':/ (?:make|makes|making|made) air quotes /,
    'bounce light off':/ bounc(?:e|es|ed|ing) light off /,
    'trail off':/ trail(?:s|ed|ing)? off /,
    'swish it around':/ swish(?:es|ed|ing)? it around /,
    'snooze notifications':/ snooz(?:e|es|ed|ing) notifications /,
    'back it off a turn':/ back(?:s|ed|ing)? it off a turn /,
    'take a cancellation slot':/ (?:take|takes|taking|took|taken) (?:a|the) cancellation slot /,
    'do a sanity check':/ (?:do|does|doing|did|done) a sanity check /,
    'work backward from':/ work(?:s|ed|ing)? backward from /,
    'close out an issue':/ clos(?:e|es|ed|ing) out (?:an|the) issue /,
    'review with fresh eyes':/ review(?:s|ed|ing)? (?:it |the instructions )?with fresh eyes /,
    'send someone my love':/ (?:send|sends|sending|sent) (?:someone|your mother|them) my love /,
    'press while damp':/ press(?:es|ed|ing)? (?:(?:it|the sample) )?while (?:it was still )?damp /,
    'bag out at the knees':/ bag(?:s|ged|ging)? out at the knees /,
    'use every last drop':/ us(?:e|es|ed|ing) every last drop /,
    'have some give':/ (?:have|has|had|having) some give /,
    'stand on your mark':/ (?:stand|stands|standing|stood) on (?:your|my|their|his|her) mark /,
    'bring up the lights':/ (?:bring|brings|bringing|brought) (?:up the (?:stage )?lights|the (?:stage )?lights up) /,
    'ease an edge':/ eas(?:e|es|ed|ing) (?:an|the front) edge /,
    'stand proud of':/ (?:stand|stands|standing|stood) proud of /,
    'let a habit slip':/ (?:let|lets|letting) (?:a|the|his|her|their|our|my|your) (?:[a-z]+ ){0,3}habit (?:of (?:[a-z]+ ){1,5})?slip /,
    'come off mute':/ (?:come|comes|coming|came) off mute /,
    'spotlight a participant':/ spotlight(?:s|ed|ing)? (?:a participant|the guest|both presenters) /,
    'tease out the roots':/ teas(?:e|es|ed|ing) out the roots /,
    'take a straw poll':/ (?:take|takes|taking|took|taken) a straw poll /,
    'cross against the light':/ cross(?:es|ed|ing)? against the light /,
   };
   assert(gestureSlots['sand back'].test(lex("She sanded the old finish back to bare wood.")));
   assert(gestureSlots['sand back'].test(lex("Sand back to bare wood.")));
   assert(gestureSlots['sand back'].test(lex("We should sand the old finish back.")));
   assert(!gestureSlots['sand back'].test(lex("He carried a scoop of sand back to the trench.")));
   assert(gestureSlots['run warm'].test(lex("This little projector runs warm.")));
   assert(!gestureSlots['run warm'].test(lex("The projector can warm up before class.")));
   assert(gestureSlots['spit with rain'].test(lex("It was spitting with rain.")));
   assert(!gestureSlots['spit with rain'].test(lex("She spat out rainwater.")));
   assert(gestureSlots['fall in behind'].test(lex("They fell in behind the guide.")));
   assert(!gestureSlots['fall in behind'].test(lex("They fell behind the guide.")));
   assert(gestureSlots['crack a smile'].test(lex("Nora cracked a smile.")));
   assert(!gestureSlots['crack a smile'].test(lex("Nora forced a broad smile.")));
   assert(gestureSlots['wave on'].test(lex("The marshal waved the cyclist on.")));
   assert(gestureSlots['wave on'].test(lex("The marshal waved on the last runners.")));
   assert(!gestureSlots['wave on'].test(lex("The marshal waved the cyclist over.")));
   assert(gestureSlots['flare your nostrils'].test(lex("She flared her nostrils.")));
   assert(!gestureSlots['flare your nostrils'].test(lex("She wrinkled her nose.")));
   assert(!gestureSlots['curl your lip'].test(lex("She pursed her lips.")));
   assert(gestureSlots['bounce light off'].test(lex("We bounced light off the wall.")));
   assert(!gestureSlots['bounce light off'].test(lex("A ball bounced off the light.")));
   assert(gestureSlots['trail off'].test(lex("He trailed off mid-sentence.")));
   assert(!gestureSlots['trail off'].test(lex("He went off on a tangent.")));
   assert(gestureSlots['swish it around'].test(lex("I swished it around in my mouth.")));
   assert(!gestureSlots['swish it around'].test(lex("I swallowed it.")));
   assert(gestureSlots['take a cancellation slot'].test(lex("I took the cancellation slot yesterday.")));
   assert(!gestureSlots['take a cancellation slot'].test(lex("I joined the cancellation list.")));
   assert(gestureSlots['do a sanity check'].test(lex("She did a sanity check.")));
   assert(!gestureSlots['do a sanity check'].test(lex("She completed the full audit.")));
   assert(gestureSlots['review with fresh eyes'].test(lex("She reviewed the instructions with fresh eyes.")));
   assert(!gestureSlots['review with fresh eyes'].test(lex("She kept her original assumptions.")));
   assert(gestureSlots['bag out at the knees'].test(lex("The trousers bagged out at the knees.")));
   assert(!gestureSlots['bag out at the knees'].test(lex("The trouser cuffs shrank.")));
   assert(gestureSlots['use every last drop'].test(lex("I used every last drop of paint.")));
   assert(!gestureSlots['use every last drop'].test(lex("I left a little in the bottle.")));
   assert(gestureSlots['let a habit slip'].test(lex("I let my reading habit slip.")));
   assert(gestureSlots['let a habit slip'].test(lex("We let the habit of eating together slip.")));
   assert(!gestureSlots['let a habit slip'].test(lex("I noticed the habit start to slip.")));
   assert(!gestureSlots['let a habit slip'].test(lex("I let the habit of walking develop.")));
   assert(gestureSlots['come off mute'].test(lex("Jun came off mute after the host called on him.")));
   assert(!gestureSlots['come off mute'].test(lex("Jun stayed on mute.")));
   assert(gestureSlots['spotlight a participant'].test(lex("The host spotlighted both presenters.")));
   assert(!gestureSlots['spotlight a participant'].test(lex("The host pinned both presenters on her own screen.")));
   assert(gestureSlots['tease out the roots'].test(lex("I teased out the roots with my fingers.")));
   assert(!gestureSlots['tease out the roots'].test(lex("I cut the roots with scissors.")));
   assert(gestureSlots['stand on your mark'].test(lex("Each actor stood on their mark.")));
   assert(!gestureSlots['stand on your mark'].test(lex("The team hit the sales target.")));
   assert(gestureSlots['take a straw poll'].test(lex("We took a straw poll.")));
   assert(!gestureSlots['take a straw poll'].test(lex("We voted to approve the motion.")));
   assert(gestureSlots['cross against the light'].test(lex("She crossed against the light.")));
   assert(!gestureSlots['cross against the light'].test(lex("She waited for the light before crossing.")));
   assert(e[i].studyExamples.every(([en,zh])=>(direct.some(t=>lex(en).includes(t))||objectSlot?.test(lex(en))||gestureSlots[w.word]?.test(lex(en)))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-21 01:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec21First, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec21Second.length,heads:new Set(wordsBeforeDec21Second.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes-reviewDec21SecondModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes-reviewDec21FirstModes,53894);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   const direct=[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '];
   // A second-person object is a realization of the displayed "someone" slot, not a missing phrase.
   const objectSlot=w.word==='catch someone at a bad time' ? / catch (?:someone|you|me|him|her|us|them) at a bad time / : null;
   if(objectSlot){assert(objectSlot.test(lex("Did I catch you at a bad time?")));assert(!objectSlot.test(lex("Did I catch you at a good time?")));assert(!objectSlot.test(lex("Did I email you at a bad time?")));}
   // 敘事或動作片語可使用有界的人稱、所有格與實際動詞變化；不接受更換動作或受詞部位。
   const gestureSlots={
    'take the chill off':/ (?:take|takes|taking|took|taken) the chill off /,
    'steam dry':/ steam(?:s|ed|ing)? dry /,
    'open off':/ (?:open|opens|opened|opening) off (?:of )?(?:(?:the|a|an) )?(?:[a-z]+ ){0,3}(?:area|room|lobby|landing|hall|hallway|corridor|foyer|vestibule) /,
    'sand back':/(?:(?:^ | (?:to|can|could|should|must|will|would|did|do|we|they|you|i) )sand| sand(?:s|ed|ing)) (?:back|(?:the|a|an|my|your|his|her|our|their) (?:[a-z]+ ){1,4}back) /,
    'spit with rain':/ (?:spit|spits|spitting|spat) with rain /,
    'run warm':/ (?:run|runs|ran|running) warm (?!up(?: |$))/,
    'wave on':/ wav(?:e|es|ed|ing) (?:(?:the|a|your|our) (?:[a-z]+ ){1,3}on|(?:them|us|him|her|me|you) on|on (?:the|a|your|our) (?:[a-z]+ ){0,2}[a-z]+) /,
    'fall in behind':/ (?:fall|falls|falling|fell|fallen) in behind /,
    'crack a smile':/ crack(?:s|ed|ing)? a smile /,
    'wag a finger':/ wagg?(?:s|ed|ing)? (?:a|his|her|their|my|your|one) finger /,
    'look someone up and down':/ look(?:s|ed|ing)? (?:someone|somebody|you|me|him|her|us|them|(?:the )?[a-z]+) up and down /,
    'glance sideways':/ glanc(?:e|es|ed|ing) sideways /,
    'curl your lip':/ curl(?:s|ed|ing)? (?:your|my|his|her|our|their) (?:upper )?lip /,
    'flare your nostrils':/ flar(?:e|es|ed|ing) (?:your|my|his|her|its|our|their) nostrils /,
    'draw up your knees':/ (?:draw|draws|drawing|drew|drawn) (?:up (?:your|my|his|her|our|their) knees|(?:your|my|his|her|our|their) knees up) /,
    'tuck your chin':/ tuck(?:s|ed|ing)? (?:your|my|his|her|our|their) chin /,
    'put a finger to your lips':/ (?:put|puts|putting) (?:a|one|my|your|his|her|their) finger to (?:your|my|his|her|our|their) lips /,
    'make air quotes':/ (?:make|makes|making|made) air quotes /,
    'bounce light off':/ bounc(?:e|es|ed|ing) light off /,
    'trail off':/ trail(?:s|ed|ing)? off /,
    'swish it around':/ swish(?:es|ed|ing)? it around /,
    'snooze notifications':/ snooz(?:e|es|ed|ing) notifications /,
    'back it off a turn':/ back(?:s|ed|ing)? it off a turn /,
    'take a cancellation slot':/ (?:take|takes|taking|took|taken) (?:a|the) cancellation slot /,
    'do a sanity check':/ (?:do|does|doing|did|done) a sanity check /,
    'work backward from':/ work(?:s|ed|ing)? backward from /,
    'close out an issue':/ clos(?:e|es|ed|ing) out (?:an|the) issue /,
    'review with fresh eyes':/ review(?:s|ed|ing)? (?:it |the instructions )?with fresh eyes /,
    'send someone my love':/ (?:send|sends|sending|sent) (?:someone|your mother|them) my love /,
    'press while damp':/ press(?:es|ed|ing)? (?:(?:it|the sample) )?while (?:it was still )?damp /,
    'bag out at the knees':/ bag(?:s|ged|ging)? out at the knees /,
    'use every last drop':/ us(?:e|es|ed|ing) every last drop /,
    'have some give':/ (?:have|has|had|having) some give /,
    'stand on your mark':/ (?:stand|stands|standing|stood) on (?:your|my|their|his|her) mark /,
    'bring up the lights':/ (?:bring|brings|bringing|brought) (?:up the (?:stage )?lights|the (?:stage )?lights up) /,
    'ease an edge':/ eas(?:e|es|ed|ing) (?:an|the front) edge /,
    'stand proud of':/ (?:stand|stands|standing|stood) proud of /,
    'let a habit slip':/ (?:let|lets|letting) (?:a|the|his|her|their|our|my|your) (?:[a-z]+ ){0,3}habit (?:of (?:[a-z]+ ){1,5})?slip /,
    'come off mute':/ (?:come|comes|coming|came) off mute /,
    'spotlight a participant':/ spotlight(?:s|ed|ing)? (?:a participant|the guest|both presenters) /,
    'tease out the roots':/ teas(?:e|es|ed|ing) out the roots /,
    'take a straw poll':/ (?:take|takes|taking|took|taken) a straw poll /,
    'cross against the light':/ cross(?:es|ed|ing)? against the light /,
   };
   assert(gestureSlots['take the chill off'].test(lex("The lamp took the chill off.")));
   assert(!gestureSlots['take the chill off'].test(lex("The room took a while to warm up.")));
   assert(gestureSlots['steam dry'].test(lex("The carrots steamed dry.")));
   assert(!gestureSlots['steam dry'].test(lex("The carrots steamed until tender.")));
   assert(gestureSlots['open off'].test(lex("The offices open off the reception area.")));
   assert(gestureSlots['open off'].test(lex("The craft room opens off the main reading room.")));
   assert(!gestureSlots['open off'].test(lex("She opened the carton off the floor.")));
   assert(!gestureSlots['open off'].test(lex("Each suite looks out over the lobby.")));
   assert(gestureSlots['sand back'].test(lex("She sanded the old finish back to bare wood.")));
   assert(gestureSlots['sand back'].test(lex("Sand back to bare wood.")));
   assert(gestureSlots['sand back'].test(lex("We should sand the old finish back.")));
   assert(!gestureSlots['sand back'].test(lex("He carried a scoop of sand back to the trench.")));
   assert(gestureSlots['run warm'].test(lex("This little projector runs warm.")));
   assert(!gestureSlots['run warm'].test(lex("The projector can warm up before class.")));
   assert(gestureSlots['spit with rain'].test(lex("It was spitting with rain.")));
   assert(!gestureSlots['spit with rain'].test(lex("She spat out rainwater.")));
   assert(gestureSlots['fall in behind'].test(lex("They fell in behind the guide.")));
   assert(!gestureSlots['fall in behind'].test(lex("They fell behind the guide.")));
   assert(gestureSlots['crack a smile'].test(lex("Nora cracked a smile.")));
   assert(!gestureSlots['crack a smile'].test(lex("Nora forced a broad smile.")));
   assert(gestureSlots['wave on'].test(lex("The marshal waved the cyclist on.")));
   assert(gestureSlots['wave on'].test(lex("The marshal waved on the last runners.")));
   assert(!gestureSlots['wave on'].test(lex("The marshal waved the cyclist over.")));
   assert(gestureSlots['flare your nostrils'].test(lex("She flared her nostrils.")));
   assert(!gestureSlots['flare your nostrils'].test(lex("She wrinkled her nose.")));
   assert(!gestureSlots['curl your lip'].test(lex("She pursed her lips.")));
   assert(gestureSlots['bounce light off'].test(lex("We bounced light off the wall.")));
   assert(!gestureSlots['bounce light off'].test(lex("A ball bounced off the light.")));
   assert(gestureSlots['trail off'].test(lex("He trailed off mid-sentence.")));
   assert(!gestureSlots['trail off'].test(lex("He went off on a tangent.")));
   assert(gestureSlots['swish it around'].test(lex("I swished it around in my mouth.")));
   assert(!gestureSlots['swish it around'].test(lex("I swallowed it.")));
   assert(gestureSlots['take a cancellation slot'].test(lex("I took the cancellation slot yesterday.")));
   assert(!gestureSlots['take a cancellation slot'].test(lex("I joined the cancellation list.")));
   assert(gestureSlots['do a sanity check'].test(lex("She did a sanity check.")));
   assert(!gestureSlots['do a sanity check'].test(lex("She completed the full audit.")));
   assert(gestureSlots['review with fresh eyes'].test(lex("She reviewed the instructions with fresh eyes.")));
   assert(!gestureSlots['review with fresh eyes'].test(lex("She kept her original assumptions.")));
   assert(gestureSlots['bag out at the knees'].test(lex("The trousers bagged out at the knees.")));
   assert(!gestureSlots['bag out at the knees'].test(lex("The trouser cuffs shrank.")));
   assert(gestureSlots['use every last drop'].test(lex("I used every last drop of paint.")));
   assert(!gestureSlots['use every last drop'].test(lex("I left a little in the bottle.")));
   assert(gestureSlots['let a habit slip'].test(lex("I let my reading habit slip.")));
   assert(gestureSlots['let a habit slip'].test(lex("We let the habit of eating together slip.")));
   assert(!gestureSlots['let a habit slip'].test(lex("I noticed the habit start to slip.")));
   assert(!gestureSlots['let a habit slip'].test(lex("I let the habit of walking develop.")));
   assert(gestureSlots['come off mute'].test(lex("Jun came off mute after the host called on him.")));
   assert(!gestureSlots['come off mute'].test(lex("Jun stayed on mute.")));
   assert(gestureSlots['spotlight a participant'].test(lex("The host spotlighted both presenters.")));
   assert(!gestureSlots['spotlight a participant'].test(lex("The host pinned both presenters on her own screen.")));
   assert(gestureSlots['tease out the roots'].test(lex("I teased out the roots with my fingers.")));
   assert(!gestureSlots['tease out the roots'].test(lex("I cut the roots with scissors.")));
   assert(gestureSlots['stand on your mark'].test(lex("Each actor stood on their mark.")));
   assert(!gestureSlots['stand on your mark'].test(lex("The team hit the sales target.")));
   assert(gestureSlots['take a straw poll'].test(lex("We took a straw poll.")));
   assert(!gestureSlots['take a straw poll'].test(lex("We voted to approve the motion.")));
   assert(gestureSlots['cross against the light'].test(lex("She crossed against the light.")));
   assert(!gestureSlots['cross against the light'].test(lex("She waited for the light before crossing.")));
   assert(e[i].studyExamples.every(([en,zh])=>(direct.some(t=>lex(en).includes(t))||objectSlot?.test(lex(en))||gestureSlots[w.word]?.test(lex(en)))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-21 03:00 逐包確認詞義、題號和實際呈現的四個選項', async()=>{
 const r=reviewDec21Second, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length); assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.deepEqual(r.totals,{senses:wordsBeforeDec21Third.length,heads:new Set(wordsBeforeDec21Third.map(w=>w.word)).size,questions:questionCount-reviewDec21ThirdModes});
 assert.equal(questionCount-reviewDec21ThirdModes-reviewDec21SecondModes,53918);
 for(const p of r.counts){
  const e=JSON.parse(await readFile(new URL('./'+p.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+p.files[1],import.meta.url)));
  assert.equal(e.length,p.accepted);assert.equal(q.length,p.accepted);
  for(const [i,pair] of q.entries()){
   assert.equal(e[i].id,pair.senseId);assert(!seen.has(pair.senseId));seen.add(pair.senseId);
   const w=by.get(pair.senseId);assert.equal(w.pairId,pair.id);assert.deepEqual(w.studyExamples,e[i].studyExamples);
   const lex=t=>(' '+t.normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ');
   const direct=[lex(w.word),lex(w.word).trimEnd()+'s ',lex(w.word).trimEnd()+'es '];
   // A second-person object is a realization of the displayed "someone" slot, not a missing phrase.
   const objectSlot=w.word==='catch someone at a bad time' ? / catch (?:someone|you|me|him|her|us|them) at a bad time / : null;
   if(objectSlot){assert(objectSlot.test(lex("Did I catch you at a bad time?")));assert(!objectSlot.test(lex("Did I catch you at a good time?")));assert(!objectSlot.test(lex("Did I email you at a bad time?")));}
   // 敘事或動作片語可使用有界的人稱、所有格與實際動詞變化；不接受更換動作或受詞部位。
   const gestureSlots={
    'go mealy':/ (?:go|goes|gone|going|went) mealy /,
    'have a bite to it':/ (?:have|has|had|having) a bite to (?:it|them) /,
    'turn to mush':/ turn(?:s|ed|ing)? to mush /,
    'come unstitched':/ (?:come|comes|coming|came) unstitched /,
    'work in with someone':/ (?:work|works|worked|working) in with (?:someone|you|him|her|them|us|[a-z]+) /,
    'shoot around':/ (?:shoot|shoots|shooting|shot) around /,
    'call a let':/ (?:call|calls|calling|called) a let /,
    'leave something in the tank':/ (?:leave|leaves|leaving|left) something in the tank /,
    'make a move':/ (?:make|makes|making|made) a move /,
    'take the chill off':/ (?:take|takes|taking|took|taken) the chill off /,
    'steam dry':/ steam(?:s|ed|ing)? dry /,
    'open off':/ (?:open|opens|opened|opening) off (?:of )?(?:(?:the|a|an) )?(?:[a-z]+ ){0,3}(?:area|room|lobby|landing|hall|hallway|corridor|foyer|vestibule) /,
    'sand back':/(?:(?:^ | (?:to|can|could|should|must|will|would|did|do|we|they|you|i) )sand| sand(?:s|ed|ing)) (?:back|(?:the|a|an|my|your|his|her|our|their) (?:[a-z]+ ){1,4}back) /,
    'spit with rain':/ (?:spit|spits|spitting|spat) with rain /,
    'run warm':/ (?:run|runs|ran|running) warm (?!up(?: |$))/,
    'wave on':/ wav(?:e|es|ed|ing) (?:(?:the|a|your|our) (?:[a-z]+ ){1,3}on|(?:them|us|him|her|me|you) on|on (?:the|a|your|our) (?:[a-z]+ ){0,2}[a-z]+) /,
    'fall in behind':/ (?:fall|falls|falling|fell|fallen) in behind /,
    'crack a smile':/ crack(?:s|ed|ing)? a smile /,
    'wag a finger':/ wagg?(?:s|ed|ing)? (?:a|his|her|their|my|your|one) finger /,
    'look someone up and down':/ look(?:s|ed|ing)? (?:someone|somebody|you|me|him|her|us|them|(?:the )?[a-z]+) up and down /,
    'glance sideways':/ glanc(?:e|es|ed|ing) sideways /,
    'curl your lip':/ curl(?:s|ed|ing)? (?:your|my|his|her|our|their) (?:upper )?lip /,
    'flare your nostrils':/ flar(?:e|es|ed|ing) (?:your|my|his|her|its|our|their) nostrils /,
    'draw up your knees':/ (?:draw|draws|drawing|drew|drawn) (?:up (?:your|my|his|her|our|their) knees|(?:your|my|his|her|our|their) knees up) /,
    'tuck your chin':/ tuck(?:s|ed|ing)? (?:your|my|his|her|our|their) chin /,
    'put a finger to your lips':/ (?:put|puts|putting) (?:a|one|my|your|his|her|their) finger to (?:your|my|his|her|our|their) lips /,
    'make air quotes':/ (?:make|makes|making|made) air quotes /,
    'bounce light off':/ bounc(?:e|es|ed|ing) light off /,
    'trail off':/ trail(?:s|ed|ing)? off /,
    'swish it around':/ swish(?:es|ed|ing)? it around /,
    'snooze notifications':/ snooz(?:e|es|ed|ing) notifications /,
    'back it off a turn':/ back(?:s|ed|ing)? it off a turn /,
    'take a cancellation slot':/ (?:take|takes|taking|took|taken) (?:a|the) cancellation slot /,
    'do a sanity check':/ (?:do|does|doing|did|done) a sanity check /,
    'work backward from':/ work(?:s|ed|ing)? backward from /,
    'close out an issue':/ clos(?:e|es|ed|ing) out (?:an|the) issue /,
    'review with fresh eyes':/ review(?:s|ed|ing)? (?:it |the instructions )?with fresh eyes /,
    'send someone my love':/ (?:send|sends|sending|sent) (?:someone|your mother|them) my love /,
    'press while damp':/ press(?:es|ed|ing)? (?:(?:it|the sample) )?while (?:it was still )?damp /,
    'bag out at the knees':/ bag(?:s|ged|ging)? out at the knees /,
    'use every last drop':/ us(?:e|es|ed|ing) every last drop /,
    'have some give':/ (?:have|has|had|having) some give /,
    'stand on your mark':/ (?:stand|stands|standing|stood) on (?:your|my|their|his|her) mark /,
    'bring up the lights':/ (?:bring|brings|bringing|brought) (?:up the (?:stage )?lights|the (?:stage )?lights up) /,
    'ease an edge':/ eas(?:e|es|ed|ing) (?:an|the front) edge /,
    'stand proud of':/ (?:stand|stands|standing|stood) proud of /,
    'let a habit slip':/ (?:let|lets|letting) (?:a|the|his|her|their|our|my|your) (?:[a-z]+ ){0,3}habit (?:of (?:[a-z]+ ){1,5})?slip /,
    'come off mute':/ (?:come|comes|coming|came) off mute /,
    'spotlight a participant':/ spotlight(?:s|ed|ing)? (?:a participant|the guest|both presenters) /,
    'tease out the roots':/ teas(?:e|es|ed|ing) out the roots /,
    'take a straw poll':/ (?:take|takes|taking|took|taken) a straw poll /,
    'cross against the light':/ cross(?:es|ed|ing)? against the light /,
   };
   assert(gestureSlots['go mealy'].test(lex("The fruit had gone mealy.")));
   assert(!gestureSlots['go mealy'].test(lex("The fruit dried out completely.")));
   assert(gestureSlots['have a bite to it'].test(lex("The beans had a bite to them.")));
   assert(!gestureSlots['have a bite to it'].test(lex("They had a bite to eat.")));
   assert(gestureSlots['turn to mush'].test(lex("The leaves turned to mush.")));
   assert(!gestureSlots['turn to mush'].test(lex("The leaves stayed firm.")));
   assert(gestureSlots['come unstitched'].test(lex("The side pocket came unstitched.")));
   assert(!gestureSlots['come unstitched'].test(lex("The cloth began to fray.")));
   assert(gestureSlots['work in with someone'].test(lex("May I work in with you?")));
   assert(!gestureSlots['work in with someone'].test(lex("We worked with the new coach.")));
   assert(gestureSlots['shoot around'].test(lex("They shot around before the match.")));
   assert(!gestureSlots['shoot around'].test(lex("They shot past the parked bus.")));
   assert(gestureSlots['call a let'].test(lex("The chair umpire called a let.")));
   assert(!gestureSlots['call a let'].test(lex("The umpire called the match.")));
   assert(gestureSlots['leave something in the tank'].test(lex("Jo left something in the tank for the hill.")));
   assert(!gestureSlots['leave something in the tank'].test(lex("Jo emptied the tank.")));
   assert(gestureSlots['make a move'].test(lex("We should make a move now.")));
   assert(!gestureSlots['make a move'].test(lex("We should make that change now.")));
   assert(gestureSlots['take the chill off'].test(lex("The lamp took the chill off.")));
   assert(!gestureSlots['take the chill off'].test(lex("The room took a while to warm up.")));
   assert(gestureSlots['steam dry'].test(lex("The carrots steamed dry.")));
   assert(!gestureSlots['steam dry'].test(lex("The carrots steamed until tender.")));
   assert(gestureSlots['open off'].test(lex("The offices open off the reception area.")));
   assert(gestureSlots['open off'].test(lex("The craft room opens off the main reading room.")));
   assert(!gestureSlots['open off'].test(lex("She opened the carton off the floor.")));
   assert(!gestureSlots['open off'].test(lex("Each suite looks out over the lobby.")));
   assert(gestureSlots['sand back'].test(lex("She sanded the old finish back to bare wood.")));
   assert(gestureSlots['sand back'].test(lex("Sand back to bare wood.")));
   assert(gestureSlots['sand back'].test(lex("We should sand the old finish back.")));
   assert(!gestureSlots['sand back'].test(lex("He carried a scoop of sand back to the trench.")));
   assert(gestureSlots['run warm'].test(lex("This little projector runs warm.")));
   assert(!gestureSlots['run warm'].test(lex("The projector can warm up before class.")));
   assert(gestureSlots['spit with rain'].test(lex("It was spitting with rain.")));
   assert(!gestureSlots['spit with rain'].test(lex("She spat out rainwater.")));
   assert(gestureSlots['fall in behind'].test(lex("They fell in behind the guide.")));
   assert(!gestureSlots['fall in behind'].test(lex("They fell behind the guide.")));
   assert(gestureSlots['crack a smile'].test(lex("Nora cracked a smile.")));
   assert(!gestureSlots['crack a smile'].test(lex("Nora forced a broad smile.")));
   assert(gestureSlots['wave on'].test(lex("The marshal waved the cyclist on.")));
   assert(gestureSlots['wave on'].test(lex("The marshal waved on the last runners.")));
   assert(!gestureSlots['wave on'].test(lex("The marshal waved the cyclist over.")));
   assert(gestureSlots['flare your nostrils'].test(lex("She flared her nostrils.")));
   assert(!gestureSlots['flare your nostrils'].test(lex("She wrinkled her nose.")));
   assert(!gestureSlots['curl your lip'].test(lex("She pursed her lips.")));
   assert(gestureSlots['bounce light off'].test(lex("We bounced light off the wall.")));
   assert(!gestureSlots['bounce light off'].test(lex("A ball bounced off the light.")));
   assert(gestureSlots['trail off'].test(lex("He trailed off mid-sentence.")));
   assert(!gestureSlots['trail off'].test(lex("He went off on a tangent.")));
   assert(gestureSlots['swish it around'].test(lex("I swished it around in my mouth.")));
   assert(!gestureSlots['swish it around'].test(lex("I swallowed it.")));
   assert(gestureSlots['take a cancellation slot'].test(lex("I took the cancellation slot yesterday.")));
   assert(!gestureSlots['take a cancellation slot'].test(lex("I joined the cancellation list.")));
   assert(gestureSlots['do a sanity check'].test(lex("She did a sanity check.")));
   assert(!gestureSlots['do a sanity check'].test(lex("She completed the full audit.")));
   assert(gestureSlots['review with fresh eyes'].test(lex("She reviewed the instructions with fresh eyes.")));
   assert(!gestureSlots['review with fresh eyes'].test(lex("She kept her original assumptions.")));
   assert(gestureSlots['bag out at the knees'].test(lex("The trousers bagged out at the knees.")));
   assert(!gestureSlots['bag out at the knees'].test(lex("The trouser cuffs shrank.")));
   assert(gestureSlots['use every last drop'].test(lex("I used every last drop of paint.")));
   assert(!gestureSlots['use every last drop'].test(lex("I left a little in the bottle.")));
   assert(gestureSlots['let a habit slip'].test(lex("I let my reading habit slip.")));
   assert(gestureSlots['let a habit slip'].test(lex("We let the habit of eating together slip.")));
   assert(!gestureSlots['let a habit slip'].test(lex("I noticed the habit start to slip.")));
   assert(!gestureSlots['let a habit slip'].test(lex("I let the habit of walking develop.")));
   assert(gestureSlots['come off mute'].test(lex("Jun came off mute after the host called on him.")));
   assert(!gestureSlots['come off mute'].test(lex("Jun stayed on mute.")));
   assert(gestureSlots['spotlight a participant'].test(lex("The host spotlighted both presenters.")));
   assert(!gestureSlots['spotlight a participant'].test(lex("The host pinned both presenters on her own screen.")));
   assert(gestureSlots['tease out the roots'].test(lex("I teased out the roots with my fingers.")));
   assert(!gestureSlots['tease out the roots'].test(lex("I cut the roots with scissors.")));
   assert(gestureSlots['stand on your mark'].test(lex("Each actor stood on their mark.")));
   assert(!gestureSlots['stand on your mark'].test(lex("The team hit the sales target.")));
   assert(gestureSlots['take a straw poll'].test(lex("We took a straw poll.")));
   assert(!gestureSlots['take a straw poll'].test(lex("We voted to approve the motion.")));
   assert(gestureSlots['cross against the light'].test(lex("She crossed against the light.")));
   assert(!gestureSlots['cross against the light'].test(lex("She waited for the light before crossing.")));
   assert(e[i].studyExamples.every(([en,zh])=>(direct.some(t=>lex(en).includes(t))||objectSlot?.test(lex(en))||gestureSlots[w.word]?.test(lex(en)))&&zh.trim()),pair.senseId);
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const o=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(o.map(v=>v[col])).size,4);assert.equal(o.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of o.slice(1).entries()){
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});

test('2026-12-21 05:00 逐義核對題目、例句、選項與暫留項目', async()=>{
 const r=reviewDec21Third, by=new Map(words.map(w=>[senseKey(w),w])), seen=new Set();
 assert.equal(r.intake,r.decisions.length);assert.equal(r.accepted+r.hold,r.intake);
 assert.equal(r.counts.reduce((n,b)=>n+b.intake,0),r.intake);
 assert.equal(questionCount-reviewDec21ThirdModes,53950);
 assert.deepEqual(r.totals,{senses:words.length,heads:new Set(words.map(w=>w.word)).size,questions:questionCount});
 for(const b of r.counts){
  if(!b.accepted){assert.deepEqual(b.files,[]);continue;}
  const e=JSON.parse(await readFile(new URL('./'+b.files[0],import.meta.url)));
  const q=JSON.parse(await readFile(new URL('./'+b.files[1],import.meta.url)));
  assert.equal(e.length,b.accepted);assert.equal(q.length,b.accepted);
  for(const [i,pair] of q.entries()){
   const ent=e[i], w=by.get(pair.senseId);
   assert.equal(ent.id,pair.senseId); assert(!seen.has(w.id)); seen.add(w.id);
   assert.equal(w.pairId,pair.id);assert.equal(w.level,ent.level);assert.deepEqual(w.studyExamples,ent.studyExamples);
   assert.equal(w.studyExamples.length,2);assert(w.studyExamples.every(([en,zh])=>en.trim()&&zh.trim()));
   for(const mode of ['meaning','cloze']){
    assert.deepEqual(w.quiz[mode],pair[mode]);
    const actual=choicesFor(w,mode,w), col=mode==='meaning'?1:0;
    assert.equal(new Set(actual.map(v=>v[col])).size,4);
    assert.equal(actual.filter(v=>v[0]===w.word).length,1);
    for(const [k,v] of actual.slice(1).entries()){
     assert.equal(v[0],pair.other[k][0]);
     const label=mode==='meaning'&&v[1]!==pair.other[k][1]?'同詞另一義（'+v[1]+'）':v[0];
     assert(w.quiz[mode].reason.includes(label+'：') || (label===v[0] && w.quiz[mode].reason.includes(v[0]+'（'+v[1]+'）：')),pair.id+'/'+mode+'/'+label);
    }
   }
  }
 }
 assert.equal(seen.size,r.accepted);
 for(const v of r.decisions)assert.equal(seen.has(v.senseId),v.status==='accept',v.senseId);
 for(const v of r.upstreamDeferred)assert(!seen.has(v.senseId));
});


test('QA1500 實際判分涵蓋近五輪全部選項',()=>{
  const ids=new Set([...qa0700Ids,...qa0900Ids,...qa1100Ids,...qa1300Ids,...qa1500Ids]);
  const recent=currentWords.filter(w=>ids.has(senseKey(w)));
  assert.equal(recent.length,116);
  const graded=run(`
    let graded=0;
    for (const w of words) for (const mode of ['meaning','cloze']) {
      const c=contexts(w)[0],opts=choicesFor(w,mode,c);
      for(let i=0;i<opts.length;i++){
        state=initial();page='practice';type=mode;answered=false;
        q={w,t:mode,e:0,opts,chosen:null};render();
        if((app.innerHTML.match(/data-answer=/g)||[]).length!==4) throw Error('missing options '+w.word);
        handlers.click({target:{closest:()=>({dataset:{answer:String(i)}})}});
        if(state.attempts!==1 || state.correct!==Number(i===0) || state.wrong.includes(senseKey(w))!==(i!==0))throw Error('grade '+w.word+' '+mode);
        if(!app.innerHTML.includes(esc((c.quiz?.[mode]??c).reason)))throw Error('feedback '+w.word+' '+mode);
        graded++;
      }
    }
    return graded;
  `,null,Math,recent,232);
  assert.equal(graded,928);
});
test('QA1500 的 49 義與 98 題只新增、不變更既有邊界',async ()=>{
  assert.equal(beforeQA1500Count,54096); assert.equal(beforeQA1700Count,54194);
  assert.equal(qa1500Ids.size,49);
  const b=new Map(currentWords.map(w=>[senseKey(w),w]));
  const ids=new Set();
  for(const batch of qa1500Manifest.counts){
    const e=JSON.parse(await readFile(new URL('./'+batch.files[0],import.meta.url)));
    const q=JSON.parse(await readFile(new URL('./'+batch.files[1],import.meta.url)));
    assert.equal(e.length,batch.accepted);assert.equal(q.length,batch.accepted);
    const entries=new Map(e.map(v=>[v.id,v]));
    for(const pair of q){
      const w=b.get(pair.senseId); assert.ok(w); assert(!ids.has(senseKey(w)));ids.add(senseKey(w));
      assert.equal(contexts(w).length,1);assert.deepEqual(w.studyExamples,entries.get(pair.senseId).studyExamples);
      assert.equal(w.studyExamples.length,2);
      for(const mode of ['meaning','cloze']){
        assert.deepEqual(w.quiz[mode],pair[mode]);
        const options=choicesFor(w,mode,w);
        assert.deepEqual(options,[[w.word,w.zh],...pair.other]);
        assert(pair.other.every(([en,zh])=>pair[mode].reason.includes(en+'（'+zh+'）：')));
      }
    }
  }
  assert.deepEqual(ids,qa1500Ids);
});

test('QA1700 新增 40 義 80 題，保留舊題並隔離 lay out 音樂義',async()=>{
  assert.equal(beforeQA1700Count,54194);
  assert.equal(beforeQA1900Count,54274);
  assert.equal(qa1700Ids.size,40);
  const all=new Map(currentWords.map(w=>[senseKey(w),w]));
  const seen=new Set();
  for(const batch of qa1700Manifest.counts){
    const [entries,questions]=await Promise.all(batch.files.map(async path=>JSON.parse(await readFile(new URL('./'+path,import.meta.url)))));
    assert.equal(entries.length,batch.accepted);assert.equal(questions.length,batch.accepted);
    const e=new Map(entries.map(w=>[w.id,w]));
    for(const q of questions){
      const w=all.get(q.senseId);
      assert.ok(w);assert(!seen.has(q.senseId));seen.add(q.senseId);
      assert.deepEqual(w.studyExamples,e.get(q.senseId).studyExamples);
      assert.equal(w.studyExamples.length,2);
      assert.equal(contexts(w).length,1);
      for(const mode of ['meaning','cloze']){
        assert.deepEqual(w.quiz[mode],q[mode]);
        assert.deepEqual(choicesFor(w,mode,w),[[w.word,w.zh],...q.other]);
        for(const [en,zh] of q.other)assert(q[mode].reason.includes(en+'（'+zh+'）：'));
      }
    }
  }
  assert.deepEqual(seen,qa1700Ids);
  for(const id of qa1700Manifest.upstreamDeferred)assert(!all.has(id));
  assert(all.has('lay out:explain-in-organized-way'));
});

test('QA1900 新增 23 義 46 題，保留既有內容並隔離四個重疊片語',async()=>{
  assert.equal(beforeQA2100Count,54320);
  assert.equal(beforeQA1900Count,54274);
  assert.equal(qa1900Ids.size,23);
  const all=new Map(currentWords.map(w=>[senseKey(w),w]));
  const seen=new Set();
  for(const batch of qa1900Manifest.counts){
    const [entries,questions]=await Promise.all(batch.files.map(async path=>JSON.parse(await readFile(new URL('./'+path,import.meta.url)))));
    assert.equal(entries.length,batch.accepted);assert.equal(questions.length,batch.accepted);
    const e=new Map(entries.map(w=>[w.id,w]));
    for(const q of questions){
      const w=all.get(q.senseId);
      assert.ok(w);assert(!seen.has(q.senseId));seen.add(q.senseId);
      assert.deepEqual(w.studyExamples,e.get(q.senseId).studyExamples);
      assert.equal(w.studyExamples.length,2);
      assert.equal(contexts(w).length,1);
      for(const mode of ['meaning','cloze']){
        assert.deepEqual(w.quiz[mode],q[mode]);
        assert.deepEqual(choicesFor(w,mode,w),[[w.word,w.zh],...q.other]);
        for(const [en,zh] of q.other)assert(q[mode].reason.includes(en+'（'+zh+'）：'));
      }
    }
  }
  assert.deepEqual(seen,qa1900Ids);
  for(const id of qa1900Manifest.upstreamDeferred)assert(!all.has(id));
  assert(all.has('is this seat taken:ask-seat-availability'));
});

test('QA2100 保留 54,320 題，只新增個別審核通過的詞義與雙題型',()=>{
  assert.equal(beforeQA2100Count,54320);
  assert.equal(qa2100Manifest.decisions.length,50);
  assert.equal(qa2100Ids.size,34);
  assert.equal(beforeQA2300Count,54388);
  const lookup=new Map(currentWords.map(row=>[senseKey(row),row]));
  for(const d of qa2100Manifest.decisions){
    const row=lookup.get(d.senseId);
    if(d.status==='hold'){assert.equal(row,undefined,d.senseId);continue;}
    assert.ok(row,d.senseId);
    assert.equal(row.studyExamples.length,2,d.senseId);
    assert.equal(contexts(row).length,1,d.senseId);
    for(const mode of ['meaning','cloze']){
      const quiz=contexts(row)[0].quiz[mode];
      const choices=choicesFor(row,mode,contexts(row)[0]);
      assert.equal(choices.length,4,d.senseId);
      assert.equal(new Set(choices.map(x=>x[mode==='meaning'?1:0])).size,4,d.senseId);
      assert.equal(choices.filter(x=>x[0]===row.word).length,1,d.senseId);
      assert.equal(quiz.sentence.split('___').length,2,d.senseId);
      const wrong=choices.filter(x=>x[0]!==row.word);
      assert.equal(wrong.length,3,d.senseId);
      for(const [en,zh] of wrong) assert.equal(quiz.reason.split(en+'（'+zh+'）：').length,2,d.senseId);
    }
  }
});

test('QA2300 保留 54,388 題，只新增個別審核通過的詞義與雙題型',()=>{
  assert.equal(beforeQA2300Count,54388);
  assert.equal(qa2300Manifest.decisions.length,67);
  assert.equal(qa2300Ids.size,57);
  assert.equal(beforeQA0100Count,54502);
  const lookup=new Map(currentWords.map(row=>[senseKey(row),row]));
  for(const d of qa2300Manifest.decisions){
    const row=lookup.get(d.senseId);
    if(d.status==='hold'){assert.equal(row,undefined,d.senseId);continue;}
    assert.ok(row,d.senseId);
    assert.equal(row.studyExamples.length,2,d.senseId);
    assert.equal(contexts(row).length,1,d.senseId);
    for(const mode of ['meaning','cloze']){
      const quiz=contexts(row)[0].quiz[mode];
      const choices=choicesFor(row,mode,contexts(row)[0]);
      assert.equal(choices.length,4,d.senseId);
      assert.equal(new Set(choices.map(x=>x[mode==='meaning'?1:0])).size,4,d.senseId);
      assert.equal(choices.filter(x=>x[0]===row.word).length,1,d.senseId);
      assert.equal(quiz.sentence.split('___').length,2,d.senseId);
      const wrong=choices.filter(x=>x[0]!==row.word);
      assert.equal(wrong.length,3,d.senseId);
      for(const [en,zh] of wrong) assert.equal(quiz.reason.split(en+'（'+zh+'）：').length,2,d.senseId);
    }
  }
});

test('QA0100 保留 54,502 題，只新增個別審核通過的詞義與雙題型',()=>{
  assert.equal(beforeQA0100Count,54502);
  assert.equal(qa0100Manifest.decisions.length,72);
  assert.equal(qa0100Ids.size,qa0100Manifest.acceptedSenses);
  assert.equal(currentQuestionCount,54502+2*qa0100Ids.size);
  const lookup=new Map(currentWords.map(row=>[senseKey(row),row]));
  for(const d of qa0100Manifest.decisions){
    const row=lookup.get(d.senseId);
    if(d.status==='hold'){assert.equal(row,undefined,d.senseId);continue;}
    assert.ok(row,d.senseId);
    assert.equal(row.studyExamples.length,2,d.senseId);
    assert.equal(contexts(row).length,1,d.senseId);
    for(const mode of ['meaning','cloze']){
      const quiz=contexts(row)[0].quiz[mode];
      const choices=choicesFor(row,mode,contexts(row)[0]);
      assert.equal(choices.length,4,d.senseId);
      assert.equal(new Set(choices.map(x=>x[mode==='meaning'?1:0])).size,4,d.senseId);
      assert.equal(choices.filter(x=>x[0]===row.word).length,1,d.senseId);
      assert.equal(quiz.sentence.split('___').length,2,d.senseId);
      const wrong=choices.filter(x=>x[0]!==row.word);
      assert.equal(wrong.length,3,d.senseId);
      for(const [en,zh] of wrong) assert.equal(quiz.reason.split(en+'（'+zh+'）：').length,2,d.senseId);
    }
  }
});
