"""The pictures of the charge (engine/charge.js): python3 tools/slowmo.py <folder with vsrife 2.0.0 unpacked> [ids]
Between two pictures he already has it works out the ones that lie between them, with RIFE (the weights are in the vsrife 2.0.0 wheel on PyPI), on the processor. No credits. Needs torch, numpy and Pillow.
It writes art/charge/<id>.json and <id>-N.webp, and the phone's in art/s/charge. SEQ: the run-up. REACH: the picture of his launcher (tossu) where his hands are on the other one. VIA: pictures on the way out of it, for whoever would have to pull a leg through. One fighter at a time takes about 4 GB.
Run it again for a fighter when his lunge, upper, cross, block, run or tossu has been drawn again."""
import os,sys,json,torch,numpy as np
from PIL import Image
from pathlib import Path
LIB=sys.argv[1]
import types; m=types.ModuleType('vsrife'); m.__path__=[LIB+'/vsrife']; sys.modules['vsrife']=m
from vsrife.RIFE_HDv3 import Model
torch.set_grad_enabled(False); torch.set_num_threads(4)
M=Model(torch.device('cpu')); M.load_model(LIB+'/vsrife',-1); M.eval()
R=str(Path(__file__).resolve().parents[1]/'art')+'/'; W,H,OX,OY=1024,896,460,820
_s={}
def sheet(i,a):
    k=f'{i}-{a}'
    if k not in _s: _s[k]=np.asarray(Image.open(f'{R}{k}.webp').convert('RGBA')).astype(np.float32)/255
    return _s[k]
def art(i): return json.load(open(f'{R}{i}.json'))
def pic(d,i,n,dx=0):
    "premultiplied, on a canvas with his feet at OX,OY, at 360 pixels a metre"
    a,x,y,w,h,ox,oy=d['spots'][n]; q=sheet(i,a)[int(y):int(y+h),int(x):int(x+w)].copy(); q[...,:3]*=q[...,3:]
    k=360/d['ppm']
    if abs(k-1)>.001: q=np.stack([np.asarray(Image.fromarray(q[...,c]).resize((round(w*k),round(h*k)),Image.LANCZOS)) for c in range(4)],-1).clip(0,1); ox*=k; oy*=k
    C=np.zeros((H,W,4),np.float32); X,Y=round(OX+ox+dx),round(OY+oy); h,w=q.shape[:2]; x0,y0,x1,y1=max(0,X),max(0,Y),min(W,X+w),min(H,Y+h); C[y0:y1,x0:x1]=q[y0-Y:y1-Y,x0-X:x1-X]; return C
def T(a): return torch.from_numpy(a.transpose(2,0,1))[None]
BG=.62
def between(a,b,ts,scale=.5):
    """a, b premultiplied RGBA. The way each point goes is found on a grey ground, and then the RGBA goes that way"""
    A,B=T(a),T(b); a3=A[:,:3]+BG*(1-A[:,3:]); b3=B[:,:3]+BG*(1-B[:,3:]); out=[]
    from vsrife.warplayer import warp
    for t in ts:
        fl,mk,_=M.flownet(torch.cat((a3,b3),1),t,[8/scale,4/scale,2/scale,1/scale]); f=fl[3]; d=torch.device('cpu')
        o=warp(A,f[:,:2],d)*mk+warp(B,f[:,2:4],d)*(1-mk); out.append(o[0].numpy().transpose(1,2,0).clip(0,1))
    return out
SEQ=dict(ro=('run',[3,4,5,6]),aram=('lunge',[7,8,9,10]),gus=('lunge',[0,1,2,3]),pun=('lunge',[0,1,2,3]),yas=('lunge',[0,1,2,5]),bk=[('lunge',0),('upper',0),('upper',1)],hass=('lunge',[1,2,4,5,6]),ahmz=[('walk',6),('upper',0),('upper',1),('upper',2)],scribz=('upper',[1,3,4,5]),mo=[('upper',2),('lunge',0),('lunge',1),('lunge',2)],wishah=('lunge',[0,1,2,3]),aliab=('upper',[1,2,3,4]))
N=32
def mid(q):
    "where his body is, from side to side: the middle of what is above his hips"
    a=q[...,3]; ys=np.where(a.sum(1)>3)[0]; t,b=ys[0],ys[-1]; p=a[t:t+int((b-t)*.55)].sum(0); return (p*np.arange(W)).sum()/p.sum()-OX
def make(i):
    d=art(i); S=SEQ[i]; M=d['moves']; K=[M[m]['f'][k] for m,k in ([(S[0],k) for k in S[1]] if isinstance(S,tuple) else S)]
    P=[pic(d,i,n) for n in K]; dx=[-mid(p) for p in P]; P=[pic(d,i,n,x) for n,x in zip(K,dx)]
    # as many between two as they are far apart
    far=[float(np.abs(a-b).mean()) for a,b in zip(P,P[1:])]; n=[max(3,round((N-1)*(f**.6)/sum(g**.6 for g in far))) for f in far]
    L=[P[0]]
    for a,b,c in zip(P,P[1:],n): L+=between(a,b,[k/c for k in range(1,c)])+[b]
    return L
REACH=dict(ro=3,aram=3,gus=1,pun=2,yas=4,bk=0,hass=3,ahmz=0,scribz=2,mo=3,wishah=2,aliab=2)
VIA=dict(ro=('run',[8,9]),yas=('lunge',[6]))
E=17; OUT=R+'charge/'; SM=R+'s/charge/'
for q in (OUT,SM): os.makedirs(q,exist_ok=True)
def build(i):
    d=art(i); M=d['moves']; L=make(i); end=L[-1]; F=list(L); mv={'charge':list(range(len(L)))}
    T=dict(H=M['cross']['f'][M['cross']['hit'][0]-1],G=M['tossu' if 'tossu' in M else 'toss']['f'][REACH[i]],B=M['block']['f'][M['block']['hold']])
    for k,t in T.items():
        via=VIA.get(i) if not(i=='yas' and k=='G') else None; keys=[end]
        for v in (via[1] if via else []): n=M[via[0]]['f'][v]; keys.append(pic(d,i,n,-mid(pic(d,i,n))))
        b=pic(d,i,t); keys.append(b); g=len(keys)-1; r=[]
        for j,(a,c) in enumerate(zip(keys,keys[1:])):
            m=max(1,(E*(j+1))//g-(E*j)//g); r+=between(a,c,[q/m for q in range(1,m)])+[c]
        mv[k]=list(range(len(F),len(F)+len(r))); F+=r
    crops=[]
    for q in F:
        a=q[...,3]; q=q.copy(); q[a<.03]=0; a=q[...,3]; ys=np.where(a.max(1)>.05)[0]; xs=np.where(a.max(0)>.05)[0]; x0,x1,y0,y1=max(0,xs[0]-2),min(W,xs[-1]+3),max(0,ys[0]-2),min(H,ys[-1]+3); c=q[y0:y1,x0:x1]; rgb=np.where(c[...,3:]>0,c[...,:3]/np.maximum(c[...,3:],1e-3),0).clip(0,1); crops.append((np.concatenate([rgb,c[...,3:]],-1),x0-OX,y0-OY))
    # shelves
    order=sorted(range(len(crops)),key=lambda n:-crops[n][0].shape[0]); SW=4096; x=y=h=0; pos={}; sh=0; tall=[0]
    for n in order:
        q=crops[n][0]; hh,ww=(q.shape[0]+7)//8*8+8,(q.shape[1]+7)//8*8+8
        if x+ww>SW: x=0; y+=h; h=0
        if y+hh>4096: sh+=1; tall.append(0); x=y=h=0
        pos[n]=(sh,x,y); x+=ww; h=max(h,hh); tall[sh]=max(tall[sh],y+hh)
    size=[0,0]
    for k,t in enumerate(tall):
        S=np.zeros(((t+15)//16*16,SW,4),np.uint8)
        for n,(q,_,_) in enumerate(crops):
            g,x,y=pos[n]
            if g==k: S[y:y+q.shape[0],x:x+q.shape[1]]=(q*255+.5).astype(np.uint8)
        im=Image.fromarray(S); f=f'{OUT}{i}-{k}.webp'; im.save(f,quality=76,method=6,alpha_quality=85); g=SM+f'{i}-{k}.webp'; im.resize((int(SW*.5625),int(S.shape[0]*.5625)),Image.LANCZOS).save(g,quality=76,method=6,alpha_quality=85); size[0]+=os.path.getsize(f)//1000; size[1]+=os.path.getsize(g)//1000
    j=dict(ppm=360,tall=d['tall'],sheets=len(tall),side=d['side'],spots=[[*pos[n],crops[n][0].shape[1],crops[n][0].shape[0],crops[n][1],crops[n][2]] for n in range(len(crops))],moves=mv,reach=REACH[i]); json.dump(j,open(f'{OUT}{i}.json','w'),default=int,separators=(',',':'))
    print(i,len(F),tall,size,flush=True)
for i in sys.argv[2:] or SEQ: build(i)
