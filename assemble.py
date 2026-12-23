from pathlib import Path as P
import hashlib,json,re
root=P(__file__).resolve().parent
d=root/'build'
v=root/'source/three'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
j=json.loads((v/'distribution.json').read_bytes())
assert j['files']['build/three.cjs']==sha(v/'three.cjs') and j['files']['LICENSE']==sha(v/'LICENSE')
src=(d/'index.tpl').read_text()
engine=(v/'three.cjs').read_text()
assert '*/'not in (v/'LICENSE').read_text()
imported='/*\n'+(v/'LICENSE').read_text()+'\n*/\n'+engine
pieces={p.stem.upper():p.read_text()for p in d.glob('*.js')}
assert set(pieces)=={'GAME','SCENE','COURIER','PHYSICS'}
route=json.loads((root/'qa'/'route.json').read_bytes())
assert sum(x[1]for x in route)==1536 and all(all(type(i) is int for i in q) and 0<=q[0]<16 and 1<=q[1]<=120 for q in route)
for k,code in {'THREE':imported,'ROUTE':json.dumps(route,separators=(',',':')),**pieces}.items():
 mark='/*~'+k+'~*/'
 assert src.count(mark)==1 and '</script' not in code.lower()
 src=src.replace(mark,code)
assert '/*~' not in src and 'file:///' not in src
f=root/'candidate/Lightshift-Quay.html'
f.parent.mkdir(exist_ok=True)
f.write_text(src)
print(f.name,sha(f),f.stat().st_size)
