"""The face-off as it was filmed for it (engine/charge.js): one pose that could be anything, and out of that very pose the hit, the throw and the guard: img/reels/<id>-p.reel, see engine/reel.js.
python3 tools/pose-film.py <vsrife folder, as in slowmo.py> <folder with ro-hit.mp4 ro-throw.mp4 ro-guard.mp4 ...> [ids]
All three clips start on the same still, so whichever is picked carries straight on from the pose. The pose is slowed down by RIFE, on the processor; what comes out of it is left as it was drawn, 24 a second.
T, if it is there: the punch landing on him, from the drawing it lands on (ro-punched.mp4).
CLIP: pose: which clip, how many of its drawings. H, G, B: the drawing it leaves the pose on, the one where it lands, the last one, and from where to where to leave some out.
The numbers are in pose-film.json."""
import sys,json,struct,io,subprocess,types
from pathlib import Path
LIB,D=sys.argv[1:3]
import numpy as np, torch
from PIL import Image
m=types.ModuleType('vsrife'); m.__path__=[LIB+'/vsrife']; sys.modules['vsrife']=m
from vsrife.RIFE_HDv3 import Model
from vsrife.warplayer import warp
torch.set_grad_enabled(False); torch.set_num_threads(4)
M=Model(torch.device('cpu')); M.load_model(LIB+'/vsrife',-1); M.eval()
W,H,Q=1024,576,68
CLIP=json.loads((Path(__file__).parent/'pose-film.json').read_text())
OUT=Path(__file__).resolve().parents[1]/'img/reels'
def frames(clip,a,b):
    r=subprocess.run(['ffmpeg','-v','error','-i',clip,'-vf',f"select='between(n,{a},{b})',scale={W}:{H}:flags=lanczos",'-vsync','0','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
    return [f.astype(np.float32)/255 for f in np.frombuffer(r,np.uint8).reshape(-1,H,W,3)]
# RIFE wants both sides in 128s
T=lambda a: torch.from_numpy(np.pad(a,((0,64),(0,0),(0,0)),'edge').transpose(2,0,1).copy())[None]
def between(a,b,n):
    A,B=T(a),T(b); r=[]
    for k in range(1,n):
        f,mk,_=M.flownet(torch.cat((A,B),1),k/n,[8,4,2,1]); f=f[3]; d=torch.device('cpu'); r.append((warp(A,f[:,:2],d)*mk+warp(B,f[:,2:4],d)*(1-mk))[0].numpy().transpose(1,2,0).clip(0,1)[:H])
    return r
NAME=dict(H='hit',G='throw',B='guard',T='punched')
for i in sys.argv[3:] or CLIP:
    c=CLIP[i]; shots,key,files={},{},[]; which,n=c['pose']
    F=frames(f'{D}/{i}-{which}.mp4',0,n-1); F=[f for j,f in enumerate(F) if not j or float(np.abs(f-F[j-1]).mean())>.003]; k=max(2,round(72/len(F))); L=[F[0]]     # a drawing held twice is only wanted once
    for a,b in zip(F,F[1:]): L+=between(a,b,k)+[b]
    parts={'pose':L}
    for q in [q for q in 'HGBT' if q in c]:
        a,hit,b,*cut=c[q]; keep=[j for j in range(a,b+1) if not cut or not cut[0]<=j<=cut[1]]; F=frames(f'{D}/{i}-{NAME[q]}.mp4',a,b); parts[q]=[F[j-a] for j in keep]; key[q]=round(keep.index(hit)/len(keep),4)
    for s,L in parts.items():
        shots[s]=[len(files),len(L)]
        for f in L: o=io.BytesIO(); Image.fromarray((f*255+.5).astype(np.uint8)).save(o,'webp',quality=Q,method=5); files.append(o.getvalue())
    head=json.dumps(dict(w=W,h=H,fps=24,shots=shots,key=key,sizes=[len(b) for b in files]),separators=(',',':')).encode(); f=OUT/f'{i}-p.reel'; f.write_bytes(struct.pack('<I',len(head))+head+b''.join(files)); print(f.name,shots,key,f.stat().st_size//1024,'KB',flush=True)
