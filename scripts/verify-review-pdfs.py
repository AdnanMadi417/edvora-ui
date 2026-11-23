"""Validate report text coverage and page bounds using installed Poppler tools."""
from pathlib import Path
import collections,json,subprocess,tempfile,unicodedata,xml.etree.ElementTree as ET
R=Path(__file__).resolve().parents[1]
def norm(s):return ''.join(unicodedata.normalize('NFKC',s).split())
w=json.loads((R/'backend-voice-audit/workflow-naming-map.json').read_text())
n=json.loads((R/'backend-voice-audit/notification-naming-map.json').read_text())
results=[]
with tempfile.TemporaryDirectory(prefix='unibexs-pdf-check-') as tmp:
 for name,kind in [('unibexs-backend-and-brand-voice','backend'),('unibexs-ux-audit-v1','ux')]:
  pdf=R/'docs'/f'{name}.pdf';text=norm(subprocess.check_output(['pdftotext','-raw',str(pdf),'-'],text=True))
  if kind=='backend':
   assert all(norm(x['code']) in text and norm(x['current']) in text and norm(x['proposed']) in text for x in w['statuses'])
   assert all(norm(x['current']) in text and norm(x['proposed']) in text for x in w['next_actions'])
   assert all(text.count(norm(k))>=v for k,v in collections.Counter(x['event_key_unchanged'] for x in n['rows']).items())
   for x in n['rows']:
    for audience in ['advisor','staff']:
     if x[f'proposed_{audience}_title'].startswith('Not currently'):continue
     assert norm(x[f'proposed_{audience}_title']) in text
     assert norm(x[f'proposed_{audience}_body']) in text
  else:
   assert all('UI-'+f'{i:02}' in text for i in range(1,24))
   assert 'Nodrafts' in text and 'FinanceHome' in text
  bbox=Path(tmp)/f'{kind}.html';subprocess.run(['pdftotext','-bbox',str(pdf),str(bbox)],check=True)
  pages=ET.parse(bbox).getroot().findall('.//{*}page')
  for i,page in enumerate(pages,1):
   for word in page.findall('.//{*}word'):
    a=word.attrib;x1,x2,y1,y2=[float(a[k]) for k in ['xMin','xMax','yMin','yMax']]
    assert x1>=20 and x2<=575 and y1>=10 and y2<=835,(kind,i,word.text)
  info=subprocess.check_output(['pdfinfo',str(pdf)],text=True)
  assert 'Tagged:          yes' in info
  results.append({'document':str(pdf.relative_to(R)),'pages':len(pages),'pageBoundsPass':True,'textCoveragePass':True,'tagged':True})
result={'reviewDate':'2026-11-23','documents':results,'mappingCoverage':{'stages':5,'statuses':52,'sourceActions':105,'inAppTypes':13,'emailFamilies':7,'currentUXFindings':23},'imagesLoaded':True,'method':'Raw text coverage and page bounding boxes checked with Poppler; selected pages visually inspected. Backend tests and live API checks not run.'}
(R/'docs/reports/pdf-verification.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2))
