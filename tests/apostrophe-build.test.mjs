import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const fixtureRoot = new URL('../', import.meta.url);
const fixtures = [
  {id:"ma'am:polite-form-of-address-for-woman", word:"ma'am", zh:"女士（有禮稱呼）", sentence:"Excuse me, ___; did you drop this scarf?", translation:"不好意思，女士，這條圍巾是您掉的嗎？"},
  {id:"o'clock:exact-hour-of-day", word:"o'clock", zh:"……點整", sentence:"Our class starts at nine ___ every day.", translation:"我們每天九點整開始上課。"},
];
const files = ['build-english.mjs','word-bank-check.mjs','public-english.mjs','word-bank.js','editorial-runtime.js','package.json','index.html','study-schedule.js','collection-catalog.js'];
for (const row of fixtures) test('static build preserves '+row.id, () => {
  const dir=mkdtempSync(join(tmpdir(),'campus-apostrophe-'));
  try {
    for(const name of files) writeFileSync(join(dir,name),readFileSync(new URL(name,fixtureRoot)));
    const file=join(dir,'editorial-runtime.js');
    const raw=readFileSync(file,'utf8');
    const complete={...row,pos:"慣用語",level:5,kind:"expression",reason:"依句中的語境辨識固定寫法。",other:[["today","今天"],["somehow","不知怎地"],["next","下一個"]]};
    assert.match(raw,/export const editorialRows = \[/);
    writeFileSync(file,raw.replace(/export const editorialRows = \[/,'export const editorialRows = [\n'+JSON.stringify(complete)+',\n'));
    const built=spawnSync(process.execPath,['build-english.mjs'],{cwd:dir,encoding:'utf8'});
    assert.equal(built.status,0,built.stderr);
    const verify=spawnSync(process.execPath,['--input-type=module','-e',`import {words,senseKey,choicesFor} from './dist/word-bank.js';const id=${JSON.stringify(row.id)};const w=words.find(x=>senseKey(x)===id);if(!w||w.word!==${JSON.stringify(row.word)}||choicesFor(w,'cloze')[0][0]!==w.word||w.sentence.replace('___',w.word).includes('___'))process.exit(1);`],{cwd:dir,encoding:'utf8'});
    assert.equal(verify.status,0,verify.stderr);
  } finally {rmSync(dir,{recursive:true,force:true});}
});
