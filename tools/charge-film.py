"""The run and the wind-up of the face-off (engine/charge.js), out of the filmed clips and slowed down for real: img/reels/<id>-c.reel, see engine/reel.js.
python3 tools/charge-film.py <vsrife folder, as in slowmo.py> <folder with ro.mp4 ...> [ids]
Every drawing of the clip is cropped to about half a screen, and the ones that lie between are made by RIFE, on the processor. No credits.
CLIP: for run and wind each: first drawing (24 a second), how many of them, how many to make of each gap, and the crop: how high (of the whole), and where its middle is, across and down."""
import sys,json,math,struct,io,subprocess,types
from pathlib import Path
LIB,D=sys.argv[1:3]
import numpy as np, torch
from PIL import Image
m=types.ModuleType('vsrife'); m.__path__=[LIB+'/vsrife']; sys.modules['vsrife']=m
from vsrife.RIFE_HDv3 import Model
from vsrife.warplayer import warp
torch.set_grad_enabled(False); torch.set_num_threads(4)
M=Model(torch.device('cpu')); M.load_model(LIB+'/vsrife',-1); M.eval()
W,H,FPS,Q=768,640,30,66
CLIP=dict(
 ahmz=((2.42,11,3,.78,.5,.47),(16.4,5,8,.74,.5,.53)),
 aram=((2.5,11,3,.82,.5,.57),(4.05,9,4,1,.52,.5)),
 bk=((2.9,11,3,.72,.5,.45),(4.245,4,11,1,.48,.5)),
 gus=((2.72,11,3,1,.49,.5),(3.137,5,8,.64,.5,.32)),
 hass=((2.68,11,3,.86,.5,.52),(4.39,8,4,1,.56,.5)),
 pun=((2.76,10,3,1,.5,.5),(4.36,6,6,1,.52,.5)),
 ro=((2.7,11,3,.92,.5,.52),(4.25,4,11,.8,.47,.38)),
 scribz=((3.4,11,3,.74,.47,.47),(5.275,7,5,.84,.47,.52)),
 yas=((3.05,11,3,.92,.5,.5),(4.34,4,11,1,.5,.5)))
OUT=Path(__file__).resolve().parents[1]/'img/reels'
def frames(clip,t,n,h,cx,cy):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(max(0,t+.01)),'-i',clip,'-frames:v',str(n),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
    F=np.frombuffer(r,np.uint8).reshape(-1,1080,1920,3); ch=1080*h; cw=ch*W/H; x=min(max(0,cx*1920-cw/2),1920-cw); y=min(max(0,cy*1080-ch/2),1080-ch)
    F=[np.asarray(Image.fromarray(f).resize((W,H),Image.LANCZOS,box=(x,y,x+cw,y+ch))).astype(np.float32)/255 for f in F]
    # too dark to read on a phone is lifted, as reel.py does it
    l=max(.02,float(np.mean(F))); g=min(1.9,math.log(l)/math.log(.26)) if l<.26 else 1
    return [f**(1/g) for f in F]
T=lambda a: torch.from_numpy(a.transpose(2,0,1).copy())[None]
# RIFE wants both sides in 128s
def between(a,b,n):
    A,B=T(a),T(b); s=.5; r=[]
    for k in range(1,n):
        f,mk,_=M.flownet(torch.cat((A,B),1),k/n,[8/s,4/s,2/s,1/s]); f=f[3]; d=torch.device('cpu'); r.append((warp(A,f[:,:2],d)*mk+warp(B,f[:,2:4],d)*(1-mk))[0].numpy().transpose(1,2,0).clip(0,1))
    return r
for i in sys.argv[3:] or CLIP:
    shots,files={},[]
    for name,(t,n,k,*crop) in zip(('run','wind'),CLIP[i]):
        F=frames(f'{D}/{i}.mp4',t,n,*crop); L=[F[0]]
        for a,b in zip(F,F[1:]):
            still=float(np.abs(a-b).mean())<.004   # the same drawing held twice
            L+=([a]*(k-1) if still else between(a,b,k))+[b]
        shots[name]=[len(files),len(L)]
        for f in L: o=io.BytesIO(); Image.fromarray((f*255+.5).astype(np.uint8)).save(o,'webp',quality=Q,method=5); files.append(o.getvalue())
    head=json.dumps(dict(w=W,h=H,fps=FPS,shots=shots,sizes=[len(b) for b in files]),separators=(',',':')).encode(); f=OUT/f'{i}-c.reel'; f.write_bytes(struct.pack('<I',len(head))+head+b''.join(files)); print(f.name,shots,f.stat().st_size//1024,'KB',flush=True)
