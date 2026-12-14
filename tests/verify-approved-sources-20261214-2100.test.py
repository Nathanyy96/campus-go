"""Verify the three supplemental headwords actually approved at 21:00."""
import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0,'scripts')
from audit_supplemental_sources import BSL, load_sources, verify_entry

class Audit(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.data=load_sources(Path(sys.argv[1]))
  cls.pack=json.loads(Path('editorial/entries/qa-approved-20261214-2100-2000.json').read_text())
  cls.b=[x for x in cls.pack if x['provenance'].get('headwordSource')==BSL]
 def test_exact_bsl_entries(self):
  self.assertEqual({x['word']:x['provenance']['record'] for x in self.b},{'regulator':'1315','tighten':'1604','viewer':'1704'})
  self.assertTrue(all(verify_entry(x,self.data)==BSL for x in self.b))
 def test_wrong_license_credit_and_source_record(self):
  for key,value in [('licenseUrl','https://example.invalid'),('author','Anonymous'),('record','1316'),('kind','bad'),('sha256','0'*64)]:
   x=copy.deepcopy(self.b[0])
   if key=='kind':x[key]=value
   else:x['provenance'][key]=value
   with self.subTest(key=key), self.assertRaises(ValueError):verify_entry(x,self.data)
 def test_no_verified_file(self):
  with tempfile.TemporaryDirectory() as d, self.assertRaises(ValueError):load_sources(Path(d))
  with self.assertRaises(ValueError):verify_entry(self.b[0],{})
 def test_legacy_credits_are_not_in_this_batch(self):
  self.assertEqual(sum('headwordSource' in x['provenance'] for x in self.pack),3)
if __name__=='__main__':unittest.main(argv=[sys.argv[0]],verbosity=2)
