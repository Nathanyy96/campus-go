import {words} from './word-bank.js';
const normalize = (s) => s.normalize('NFKC').toLowerCase().trim();
const ids=new Set();
for(const w of words){
  if(!Number.isInteger(w.level)||w.level<1||w.level>9)throw Error('未知級別：'+w.word);
  for(const field of ['word','pos','zh','sentence','translation','reason'])
    if(typeof w[field]!=='string'||!w[field].trim())throw Error('缺少內容：'+w.word+' '+field);
  if(w.sentence.split('___').length!==2 || /\bundefined\b/.test(w.sentence))
    throw Error('每個題幹須有一個空格：'+w.word);
  if(ids.has(normalize(w.word)))throw Error('詞頭重複：'+w.word);
  ids.add(normalize(w.word));
  const cols=[[w.word,w.zh],...w.other];
  if(cols.length!==4||cols.some(row=>!Array.isArray(row)||row.length!==2||row.some(x=>typeof x!=='string'||!x.trim())))
    throw Error('四選一選項無效：'+w.word);
  for(let column=0;column<2;column++) if(new Set(cols.map(o=>normalize(o[column]))).size!==4)
    throw Error('選項重複：'+w.word);
}
for(let i=1;i<=9;i++)if(!words.some(w=>w.level===i))throw Error('級別沒有題目：'+i);
