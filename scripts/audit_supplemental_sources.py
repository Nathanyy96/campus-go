"""Verify candidate provenance against publisher-pinned CSV data. Never copies definitions or examples."""
from pathlib import Path
from hashlib import sha256
import csv, re, unicodedata

EN = 'EnglishCue · CC BY 4.0'
BSL = 'BSL 1.2 · CC BY-SA 4.0'
CHANGE = 'Source supplies the headword only; Campus English independently authored the level, sense, usage and bilingual examples.'
MANIFEST = {
 'english-vocabulary-by-topic.csv':(EN,'word','c672ec076c5aa0579f0d9ea21160d4fbf7be67dabe9c26e02d94afc73e4507f5',2525),
 'english-phrasal-verbs.csv':(EN,'phrasal_verb','90eb67a6c51004f76ec172730da3b3eab1c26b38c0f4e60a13eb8eb37a1aa393',327),
 'english-idioms.csv':(EN,'idiom','42b65cf99e232a69fd134f88b7336fbafc1638b065289e1e41ed3e0888964999',255),
 'english-collocations.csv':(EN,'collocation','ae52814f5bbf1a97a88df26bab1bd09905ef0ba4f6e54cccf4cb30a0e213c5d5',429),
 'BSL_120_lemmatized_for_teaching.csv':(BSL,'first column','0073a91b4186dc0bba0960f2ed9486bd117177403f4e0ac9f3738474f2b2a3c9',1744),
}
def normalize(s):
 return ' '.join(unicodedata.normalize('NFKC',s).replace('’',"'").casefold().split())
def require(test, reason):
 if not test: raise ValueError(reason)
def load_sources(path):
 data={}
 for file,(source,field,digest,n) in MANIFEST.items():
  f=Path(path)/file
  require(f.is_file(),f'missing pinned source: {file}')
  require(sha256(f.read_bytes()).hexdigest()==digest,f'source digest mismatch: {file}')
  with f.open(encoding='utf-8-sig',newline='') as h:
   data[file]=[r[0].strip() for r in csv.reader(h)] if source==BSL else [r[field].strip() for r in csv.DictReader(h)]
  require(len(data[file])==n,f'record count mismatch: {file}')
 return data
def expected_meta(file):
 source,field,digest,_=MANIFEST[file]
 is_bsl=source==BSL
 return dict(headwordSource=source,sourceField=field,sha256=digest,
  author='Charles Browne and Brent Culligan' if is_bsl else 'EnglishCue',
  version='BSL 1.2 teaching' if is_bsl else 'Snapshot checked 2026-12-10',
  sourceUrl=('https://www.newgeneralservicelist.com/s/' if is_bsl else 'https://englishcue.app/datasets/')+file,
  licenseUrl='https://creativecommons.org/licenses/'+('by-sa' if is_bsl else 'by')+'/4.0/',
  changes=CHANGE,examples='Campus English original')
def verify_entry(entry,data):
 p=entry.get('provenance',{}); file=p.get('dataset')
 require(file in MANIFEST and file in data,'unrecognized or unverified dataset')
 require(file!='english-collocations.csv','collocations require separate usage-note editorial approval')
 meta=expected_meta(file)
 require(all(p.get(k)==v for k,v in meta.items()),'incorrect or missing credit, license, digest, or transformation')
 rec=p.get('record')
 require(isinstance(rec,str) and re.fullmatch(r'[1-9][0-9]*',rec)!=None,'record must be a canonical 1-based string')
 i=int(rec)-1
 require(i<len(data[file]),'record index outside pinned dataset')
 form=data[file][i]
 require(p.get('sourceForm')==form and normalize(form)==normalize(entry.get('word','')),'record/headword mismatch')
 require(meta['headwordSource']!=BSL or entry.get('kind')=='word','BSL simple lemma must remain a word')
 return meta['headwordSource']

