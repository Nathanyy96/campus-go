"""Reproduce source-credit verification without importing any publisher text."""
import copy, json, re, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0,'scripts')
from audit_supplemental_sources import BSL, EN, CHANGE, expected_meta, load_sources, verify_entry

def validated(entry,data):
 p=entry.get('provenance',{})
 if p.get('headwordSource')!=EN or 'dataset' in p:
  return verify_entry(entry,data)
 # The older E1244 draft recorded a file-line number including the header.
 # Accept only this exact audited record and metadata; canonicalize for the verifier, not for publication.
 name='english-vocabulary-by-topic.csv'
 if (entry.get('id')!='block:mark-off-a-period-of-time-in-a-schedule' or
     p.get('sourceVersion')!='topic.csv exact verified dataset' or p.get('author')!='EnglishCue' or
     p.get('selection')!='Exact written form, file line 1950 counting the header' or
     p.get('sourceUrl')!='https://englishcue.app/datasets/'+name or
     p.get('entryUrl')!='https://englishcue.app/english-vocabulary/social-media-a2' or
     p.get('sourceSha256')!=expected_meta(name)['sha256'] or
     p.get('license')!='https://creativecommons.org/licenses/by/4.0/' or
     p.get('changes')!='Only the exact written form was selected; sense, gloss, pattern, and examples independently authored by Campus English.'):
  raise ValueError('Unverified historical EnglishCue credit')
 v={**entry,'provenance':{**expected_meta(name),'dataset':name,'record':'1949','sourceForm':'block'}}
 return verify_entry(v,data)

class Audit(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.data=load_sources(Path(sys.argv[1]))
  cls.pack=json.loads(Path('editorial/entries/qa-approved-20261214-1500.json').read_text())
  cls.b=[x for x in cls.pack if x['provenance'].get('headwordSource')==BSL]
  cls.c=[x for x in cls.pack if x['provenance'].get('headwordSource')==EN]
 def test_credits(self):
  self.assertEqual(len(self.pack),129)
  self.assertEqual(len(self.b),13);self.assertEqual(len(self.c),1)
  self.assertTrue(all(validated(x,self.data)==BSL for x in self.b))
  self.assertEqual(validated(self.c[0],self.data),EN)
 def test_bsl_wrong_credit(self):
  for k,v in [('author','Anonymous'),('sourceForm','not-the-word'),('record','0'),('record','99999'),('sha256','0'*64),('licenseUrl','https://example.invalid'),('changes','Original',)]:
   with self.subTest(k=k):
    e=copy.deepcopy(self.b[0]);e['provenance'][k]=v
    with self.assertRaises(ValueError):validated(e,self.data)
 def test_historical_credit_corruption(self):
  for k,v in [('author','Unknown'),('selection','Exact written form, file line 1951 counting the header'),('sourceSha256','0'*64),('license','https://example.invalid'),('entryUrl','https://example.invalid'),('changes','Republished source text')]:
   with self.subTest(k=k):
    e=copy.deepcopy(self.c[0]);e['provenance'][k]=v
    with self.assertRaises(ValueError):validated(e,self.data)
  e=copy.deepcopy(self.c[0]);e['word']='fake'
  with self.assertRaises(ValueError):validated(e,self.data)
 def test_missing_pinned_input(self):
  with tempfile.TemporaryDirectory() as d:
   with self.assertRaises(ValueError):load_sources(Path(d))
  for e in [self.b[0],self.c[0]]:
   with self.assertRaises(ValueError):validated(e,{})
if __name__=='__main__':unittest.main(argv=[sys.argv[0]],verbosity=2)
