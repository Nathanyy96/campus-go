"""Negative provenance validation and positive checks against the frozen public source assets."""
import copy, json, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0,'scripts')
from audit_supplemental_sources import BSL, EN, load_sources, verify_entry
class SupplementalSourceTest(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.sources=load_sources(Path(sys.argv[1]))
  cls.rows=[x for x in json.loads(Path(sys.argv[2]).read_text()) if x['provenance'].get('headwordSource') in (EN,BSL)]
 def test_credits_positive(self):
  self.assertEqual(len(self.rows),24)
  self.assertEqual(sum(verify_entry(x,self.sources)==EN for x in self.rows),17)
  self.assertEqual(sum(verify_entry(x,self.sources)==BSL for x in self.rows),7)
 def test_modified_metadata_and_record_rejected(self):
  for k,v in [('record','0'),('record','99999'),('licenseUrl','https://example.invalid'),('sourceForm','wrong'),('sha256','0'*64),('author','Anonymous'),('version','old'),('sourceField','example'),('dataset','untrusted.csv'),('changes','Reproduced source definitions')]:
   with self.subTest(key=k):
    x=copy.deepcopy(self.rows[0]);x['provenance'][k]=v
    with self.assertRaises(ValueError):verify_entry(x,self.sources)
 def test_missing_source_rejected(self):
  with self.assertRaises(ValueError):verify_entry(self.rows[0],{})
  with tempfile.TemporaryDirectory() as d:
   with self.assertRaises(ValueError):load_sources(d)
 def test_wrong_headword_rejected(self):
  x=copy.deepcopy(self.rows[-1]);x['word']+=' fake'
  with self.assertRaises(ValueError):verify_entry(x,self.sources)
if __name__=='__main__':unittest.main(argv=[sys.argv[0]],verbosity=2)
