import {contexts, senseKey, words} from './word-bank.js';
const normalize = (s) => s.normalize('NFKC').toLowerCase().trim();
const ids=new Set();
for(const w of words){
  if(!Number.isInteger(w.level)||w.level<1||w.level>9)throw Error('未知級別：'+w.word);
  for(const field of ['word','pos','zh','sentence','translation','reason'])
    if(typeof w[field]!=='string'||!w[field].trim())throw Error('缺少內容：'+w.word+' '+field);
  const keys=contexts(w).map(x=>x.sentence);
  if(new Set(keys).size!==keys.length)throw Error('語境重複：'+senseKey(w));
  for(const example of contexts(w)){
    if(['sentence','translation','reason'].some(k=>typeof example[k]!=='string'||!example[k].trim()) ||
      example.sentence.split('___').length!==2 || /\bundefined\b/.test(example.sentence))
      throw Error('題幹或解說不完整：'+senseKey(w));
  }
  // 與編審匯入允許的詞頭分隔符一致，保留撇號和原有義項編號。
  if(w.id!=null&&(!w.id.startsWith(w.word+':')||!/^([a-z0-9]+(?:[ '-][a-z0-9]+)*):[a-z0-9-]+$/.test(w.id)))throw Error('義項編號無效：'+w.id);
  if(ids.has(normalize(senseKey(w))))throw Error('義項重複：'+senseKey(w));
  ids.add(normalize(senseKey(w)));
  const cols=[[w.word,w.zh],...w.other];
  if(cols.length!==4||cols.some(row=>!Array.isArray(row)||row.length!==2||row.some(x=>typeof x!=='string'||!x.trim())))
    throw Error('四選一選項無效：'+w.word);
  for(let column=0;column<2;column++) if(new Set(cols.map(o=>normalize(o[column]))).size!==4)
    throw Error('選項重複：'+w.word);
}
for(let i=1;i<=9;i++)if(!words.some(w=>w.level===i))throw Error('級別沒有題目：'+i);
