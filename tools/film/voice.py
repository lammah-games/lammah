import sys,os,glob,re,json,difflib,numpy as np,soundfile as sf,time
sys.path[:0]=[os.path.dirname(p) for p in glob.glob('/root/.claude/plugins/synced/*/ween-hatetah-studio/skills/*/scripts/voice.py')]+[os.getcwd()]
import importlib.util as u;v=sys.path[0]+'/voice.py';sp=u.spec_from_file_location('V',v);V=u.module_from_spec(sp);sp.loader.exec_module(V)
from say import G
gen,hear=V.engines();os.makedirs('wav',exist_ok=True)
for g in sys.argv[1].split(','):
  for i,t in enumerate(G[g]):
    f=f'wav/{g}_{i}.wav'
    if os.path.exists(f):continue
    best=None
    for k in range(5):
      x,sr=gen(t,8,[1.05,1.05,1,1.1,1][k]);h=hear(np.concatenate([x,np.zeros(sr//3,'float32')]),sr);q=difflib.SequenceMatcher(None,V.norm(t),V.norm(h)).ratio()
      if best is None or q>best[0]:best=(q,x,h)
      if q>.93:break
    q,x,h=best;j=np.where(np.abs(x)>.01)[0];x=x[max(0,j[0]-800):j[-1]+2500];sf.write(f,x/np.abs(x).max()*.85,sr);print(g,i,round(len(x)/sr,2),round(q,2),'' if q>.85 else h,flush=True)
