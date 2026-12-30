"""Ahmz's pictures, put together again: python3 tools/draw/ahmz.py ahmz | ahmz-fin   (from the top of the repository, with all of its history)
Three things came apart on the way. c6611f6 has his head too big and too far forward, 0968065 has it set right, and bulk.py was then run on the wrong ones of the two, so 4266ad5 lost it again and swelled his face in some.
This takes the pictures of 0968065, finds his head by what was changed there, and puts the muscle on everything but that, with a softer push than bulk.py and his outline drawn again.
His four newest ways of being hit (bent, spin, chin, leg) come from clips/ahmzH.mp4: key.py it, pack.py ahmz-hits in a copy of the repository, and name that copy's art folder as the second argument."""
import zlib,subprocess,json,io,sys,os,re,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
WAS='1f38bc1'      # the version whose moves, marks and grips are kept
def g(r,f): return subprocess.run(['git','show',f'{r}:{f}'],capture_output=True,check=True).stdout
C=(1100,1500); O=(750,950)
class Set:
    def __init__(s,r,i):
        s.d=json.loads(g(r,f'art/{i}.json')); s.s=[np.asarray(Image.open(io.BytesIO(g(r,f'art/{i}-{k}.webp'))).convert('RGBA')) for k in range(s.d['sheets'])]
    def pic(s,n):
        p,x,y,w,h,ox,oy=s.d['spots'][n]; c=np.zeros((*C,4),np.float32); X,Y=round(O[0]+ox),round(O[1]+oy); im=s.s[p][y:y+h,x:x+w].astype(np.float32); c[Y:Y+h,X:X+w]=im; c[...,:3]*=c[...,3:]/255; return c
def onto(a,b):      # a moved (not turned) on to b, judged by the shorts, the lowest big black thing, and what is round them
    al=b[...,3]>200; bl=(al&(b[...,:3].max(-1)<62)).astype(np.uint8); n,lab,st,ce=cv2.connectedComponentsWithStats(cv2.morphologyEx(bl,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))); j=1+int(st[1:,4].argmax()); x,y,w,h=st[j,:4]; e=26
    G=lambda q:(q[...,:3]+np.float32([200,40,220])*(1-q[...,3:]/255)).astype(np.float32); T=G(b)[y:y+h,x:x+w]; R=G(a)[y-e:y+h+e,x-e:x+w+e]; r=cv2.matchTemplate(R,T,cv2.TM_SQDIFF); _,_,(mx,my),_=cv2.minMaxLoc(r)
    def sub(l,m,r): d=l-2*m+r; return 0 if d<=0 else .5*(l-r)/d
    fx=sub(r[my,mx-1],r[my,mx],r[my,mx+1]) if 0<mx<r.shape[1]-1 else 0; fy=sub(r[my-1,mx],r[my,mx],r[my+1,mx]) if 0<my<r.shape[0]-1 else 0; dx,dy=e-mx-fx,e-my-fy
    return cv2.warpAffine(a,np.float32([[1,0,dx],[0,1,dy]]),C[::-1],flags=cv2.INTER_CUBIC),(round(float(dx),2),round(float(dy),2))
K=768/751
def grow(a): return cv2.warpAffine(a,np.float32([[K,0,O[0]*(1-K)],[0,K,O[1]*(1-K)]]),C[::-1],flags=cv2.INTER_CUBIC)
def head(old,fix):   # the middle of what was moved
    d=cv2.GaussianBlur(np.abs(old-fix).max(-1),(0,0),2); m=cv2.morphologyEx((d>45).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); m=cv2.dilate(m,np.ones((7,7),np.uint8)); n,lab,st,ce=cv2.connectedComponentsWithStats(m); return ce[1+int(st[1:,4].argmax())] if n>1 else None
YY,XX=np.mgrid[:C[0],:C[1]].astype(np.float32)
def join(old,fix,now,R=78):
    h=head(old,fix)
    if h is None: return now,np.zeros(C,np.uint8)
    d=cv2.GaussianBlur(np.abs(old-fix).max(-1),(0,0),2); m=((d>14)&(np.hypot(XX-h[0],YY-h[1])<R)).astype(np.uint8); n,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((7,7),np.uint8))); m=(lab==1+int(st[1:,4].argmax())).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(31,31)))
    w=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.2)[...,None]; return fix*w+now*(1-w),m
def un(p): a=p[...,3:]; return np.dstack([np.where(a>0,p[...,:3]/np.maximum(a/255,1e-3),0),a]).clip(0,255).round().astype(np.uint8)
el=lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n*2+1,n*2+1))
def parts(rgb,a):
    h,s,v=cv2.split(cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV)); on=a>90
    skin=on&(h<17)&(s>55)&(s<205)&(v>85); shirt=on&(h>18)&(h<48)&(s>50)&(v>35)&(v<165); black=on&(v<62)
    cl=lambda m,o,c: cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,el(o)),cv2.MORPH_CLOSE,el(c))>0
    return cl(skin,2,4),cl(shirt,2,6),cl(black,4,3)
def field(mask,weight,k,out):
    if mask.sum()<50: return [np.zeros(C,np.float32)]*2
    m=mask.astype(np.uint8); i=cv2.distanceTransform(m,cv2.DIST_L2,5); o=cv2.distanceTransform(1-m,cv2.DIST_L2,5); s=cv2.GaussianBlur(i-o,(0,0),4)
    half=cv2.GaussianBlur(cv2.dilate(i,el(15)),(0,0),7).clip(5); f=np.where(s>0,1-s/half,1+s/out).clip(0,1)*k*weight*(half/14).clip(.35,1)
    g=[cv2.Sobel(s,cv2.CV_32F,*d,ksize=3)/8 for d in ((1,0),(0,1))]; return [cv2.GaussianBlur(q*f,(0,0),2.6) for q in g]
def bulk(p,hm,k=7.0):
    """p: picture with colour times alpha. hm: his head, which stays as it is"""
    im=un(p); rgb,a=im[...,:3].copy(),im[...,3]; skin,shirt,black=parts(rgb,a)
    keep=(cv2.distanceTransform(1-hm,cv2.DIST_L2,5)/16).clip(0,1)
    n,lab,st,_=cv2.connectedComponentsWithStats(black.astype(np.uint8))
    if n>1: j=1+int(st[1:,4].argmax()); wd=cv2.distanceTransform((lab!=j).astype(np.uint8),cv2.DIST_L2,5); taper=((wd-28)/75).clip(0,1)
    else: taper=np.ones(C,np.float32)
    if not shirt.any(): shirt[0,0]=True
    near=cv2.distanceTransform((~shirt).astype(np.uint8),cv2.DIST_L2,5); much=np.zeros(C,np.float32); n,lab,st,_=cv2.connectedComponentsWithStats((skin&(hm==0)).astype(np.uint8))
    for j in range(1,n):
        b=lab==j
        if st[j,4]>=1500: much[b]=1.15 if near[b].min()<12 else .6
    lim=much>0; much=cv2.GaussianBlur(cv2.dilate(much,el(16)),(0,0),6)
    ux,uy=field(lim,keep*much,k,k*3); vx,vy=field(shirt|lim&(taper>.4)&(near<50),keep*taper,k*1.0,k*3)
    t=cv2.GaussianBlur((np.hypot(ux,uy)>np.hypot(vx,vy)).astype(np.float32),(0,0),4); ux,uy=ux*t+vx*(1-t),uy*t+vy*(1-t)
    lb=cv2.cvtColor(rgb,cv2.COLOR_RGB2LAB).astype(np.float32); w=cv2.GaussianBlur((lim&(keep>.9)).astype(np.float32),(0,0),1.5); inn=cv2.erode(lim.astype(np.uint8),el(3)); w*=cv2.GaussianBlur(inn.astype(np.float32),(0,0),2)
    m=cv2.GaussianBlur(w,(0,0),9)+1e-3; L=lb[...,0]; d=L-cv2.GaussianBlur(L*w,(0,0),9)/m; lb[...,0]=(L+w*(d*.35).clip(-20,9)).clip(0,255); rgb=cv2.cvtColor(lb.astype(np.uint8),cv2.COLOR_LAB2RGB)
    q=np.dstack([rgb*(a[...,None]/255.),a]).astype(np.float32); X,Y=XX,YY
    for _ in range(5): X,Y=XX+cv2.remap(ux,X,Y,1),YY+cv2.remap(uy,X,Y,1)
    o=cv2.remap(q,X,Y,cv2.INTER_CUBIC); o[...,3]=o[...,3].clip(0,255); o[...,:3]=np.minimum(o[...,:3].clip(0,255),o[...,3:])
    # his outline again, where the skin or shirt that grew now meets the air
    al=o[...,3]; e=cv2.distanceTransform((al>128).astype(np.uint8),cv2.DIST_L2,5); grew=(np.hypot(ux,uy)/2.5).clip(0,1); ink=np.exp(-(((e-1.0)/1.05)**2))*(al>90)*cv2.dilate(grew,el(3))*.8
    o[...,:3]=o[...,:3]*(1-ink[...,None])+np.float32([30,16,14])*(al/255*ink)[...,None]; return o
FIN=len(sys.argv)>1 and sys.argv[1].endswith('-fin')
def make(A,B,n):
    a,b=A.pic(n),B.pic(n); a=grow(a) if FIN else onto(grow(a),b)[0]; h=head(a,b); _,m=join(a,b,b); return a,b,bulk(b,m),m,h
def crown(p):       # his head in the pictures that came out right by themselves: his hair, and a bit from there towards his shirt
    im=un(p); _,shirt,black=parts(im[...,:3].copy(),im[...,3]); n,lab,st,ce=cv2.connectedComponentsWithStats(black.astype(np.uint8)); j=min((j for j in range(1,n) if st[j,4]>450),key=lambda j:ce[j][1]); s=np.argwhere(shirt).mean(0)[::-1]; t=s-ce[j]; c=ce[j]+t/max(np.hypot(*t),1)*24
    return ((np.hypot(XX-c[0],YY-c[1])<60)|(np.hypot(XX-ce[j][0],YY-ce[j][1])<46)).astype(np.uint8)
# HOW HE CARRIES HIS HEAD. In his guard it hung out over his front fist, low and to one side (68 from the middle of his shirt, where his jabs, hooks and roar have about 40).
# where() reads that in the body's own directions, so it holds when he leans or ducks; carry() brings the head back over his shoulders with his neck, and takes each fist along whole, so none is stretched.
def where(o,m):
    _,sh,bl=parts(o[...,:3].copy(),o[...,3]); n,lab,st,ce=cv2.connectedComponentsWithStats(bl.astype(np.uint8))
    if n<2 or not sh.any() or not m.any(): return np.zeros(2)
    mid=lambda q: np.argwhere(q).mean(0)[::-1]
    s=mid(sh); u=s-ce[1+int(st[1:,4].argmax())]; u=u/max(np.hypot(*u),1); p=np.array([-u[1],u[0]]); h=mid(m)-s; tilt=np.degrees(np.arctan2(u[0],-u[1]))
    return (u*np.clip(112-h@u,0,14)*(h@p>30)-p*np.clip(h@p-45,0,25))*np.clip((60-abs(tilt))/30,0,1)
def carry(o,m,v,F=80):
    q=o.astype(np.float32); q[...,:3]*=q[...,3:]/255
    if np.hypot(*v)<.5 or not m.any(): return q
    w=(1-cv2.distanceTransform(1-cv2.dilate(m,el(4)),cv2.DIST_L2,5)/F).clip(0,1); w=cv2.GaussianBlur(w*w*(3-2*w),(0,0),4)
    hv=cv2.cvtColor(o[...,:3].copy(),cv2.COLOR_RGB2HSV); wrap=cv2.morphologyEx(((o[...,3]>200)&(hv[...,1]<38)&(hv[...,2]>100)).astype(np.uint8),cv2.MORPH_CLOSE,el(8)); wrap=cv2.morphologyEx(wrap,cv2.MORPH_OPEN,el(3)); n,lab,_,_=cv2.connectedComponentsWithStats(cv2.dilate(wrap,el(7))); lab*=wrap; top=np.zeros(C,np.float32)+1e-9; tot=w*1e-9; k=np.zeros(C,np.float32)
    for j in range(1,n):
        if (lab==j).sum()<450: continue
        far=cv2.distanceTransform((lab!=j).astype(np.uint8),cv2.DIST_L2,5); t=(far+4)**-4.; top+=t; tot+=t*w[lab==j].mean(); k=np.maximum(k,(1-(far-24).clip(0)/36).clip(0,1))
    k=k*k*(3-2*k)*(1-(w>.985)); k=cv2.GaussianBlur(k,(0,0),3); w=(w*(1-k)+tot/top*k).astype(np.float32); X,Y=XX,YY
    for _ in range(14): t=cv2.remap(w,X,Y,1); X,Y=XX-float(v[0])*t,YY-float(v[1])*t
    z=cv2.remap(q,X,Y,cv2.INTER_CUBIC); z[...,3]=z[...,3].clip(0,255); z[...,:3]=np.minimum(z[...,:3].clip(0,255),z[...,3:])
    bits=lambda a: (lambda n,lab,st,_: (lab,[j for j in range(1,n) if st[j,4]<260]))(*cv2.connectedComponentsWithStats((a>40).astype(np.uint8)))
    if not bits(q[...,3])[1]:      # a crumb between two fists that were pulled apart
        lab,l=bits(z[...,3])
        for j in l: z[cv2.dilate((lab==j).astype(np.uint8),el(3))>0]=0
    return z
def first(n):
    if n>=len(B.d['spots']): p=H.pic(n-len(B.d['spots'])); m=crown(p); o=un(bulk(p,m))
    else: _,_,o,m,_=make(A,B,n); o=un(o)
    return zlib.compress(np.dstack([o,m]).tobytes(),1),where(o,m)
def job(a):
    z,v=a; z=np.frombuffer(zlib.decompress(z),np.uint8).reshape(*C,5); o=un(carry(z[...,:4].copy(),z[...,4].copy(),v)); o[o[...,3]<8]=0; return o
def main():
    sp=N.d['spots']; nb=len(B.d['spots']); seen={}; src={}
    for n,q in enumerate(sp): src[n]=seen.setdefault(tuple(q[:3]),n)
    # a picture used twice must still be the same one in the older set
    own={}; 
    for n in range(nb): own.setdefault(tuple(B.d['spots'][n][:3]),n)
    src={n:(own[tuple(B.d['spots'][n][:3])] if n<nb else n) for n in src}; at0=lambda n: B.d['spots'][n] if n<nb else H.d['spots'][n-nb]
    todo=sorted(set(src.values())); print(who,len(sp),'pictures,',len(todo),'to do')
    with ProcessPoolExecutor(4) as ex:
        got=dict(zip(todo,ex.map(first,todo,chunksize=6))); v={n:got[n][1] for n in todo}; ease={n:[] for n in todo}
        for q in N.d['moves'].values():      # evenly from picture to picture, or his head would tremble
            f=[src[n] for n in q['f']]
            for k,n in enumerate(f): e=[f[(k+i)%len(f)] if q.get('loop') else f[min(max(k+i,0),len(f)-1)] for i in (-2,-1,0,1,2)]; ease[n].append(sum(v[x]*w for x,w in zip(e,(1,2,3,2,1)))/9)
        v={n:np.mean(ease[n],0) if ease[n] else v[n] for n in todo}; done=dict(zip(todo,ex.map(job,[(got[n][0],v[n]) for n in todo],chunksize=6)))
    im,off={},{}
    for n in set(src.values()):
        o=done[n]; ys,xs=np.nonzero(o[...,3]>10); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; im[n]=o[y0:y1,x0:x1]; ox,oy=at0(n)[5:7]; off[n]=(x0-round(O[0]+ox),y0-round(O[1]+oy))
    S,PAD=4096,2; rows,foot,atl,at=[],[],[],{}
    for n in sorted(im,key=lambda n:-im[n].shape[0]):
        h,w=im[n].shape[:2]; r=next((r for r in rows if r[2]+w<=S),None)
        if not r:
            k=next((k for k,y in enumerate(foot) if y+h<=S),None)
            if k is None: k=len(foot); foot.append(0); atl.append(np.zeros((S,S,4),np.uint8))
            r=[k,foot[k],0]; rows.append(r); foot[k]+=h+PAD
        atl[r[0]][r[1]:r[1]+h,r[2]:r[2]+w]=im[n]; at[n]=[r[0],r[2],r[1],w,h]; r[2]+=w+PAD
    spots=[]
    for n,q in enumerate(sp):
        s=src[n]; b=at0(n); spots.append([*map(int,at[s]),round(float(b[5]+off[s][0]),1),round(float(b[6]+off[s][1]),1)])
    d={**N.d,'sheets':len(atl),'spots':spots}
    for f in os.listdir('art'):
        if re.fullmatch(who+r'-\d+\.webp',f): os.remove(f'art/{f}'); 
        if re.fullmatch(who+r'-\d+\.webp',f) and os.path.exists(f'art/s/{f}'): os.remove(f'art/s/{f}')
    SM=.5625
    for k,a in enumerate(atl):
        full=foot[k]-PAD; Image.fromarray(a[:full]).save(f'art/{who}-{k}.webp',quality=88,method=4)
        w,h=S,min(S,-(-full//16)*16); P=a[:h].astype(np.float32); P[...,:3]*=P[...,3:]/255; P=np.asarray(Image.fromarray(P.round().astype(np.uint8)).resize((round(w*SM),round(h*SM)),Image.LANCZOS)).astype(np.float32); P[...,:3]=np.where(P[...,3:]>0,P[...,:3]*255/np.maximum(P[...,3:],1),0); Image.fromarray(P.clip(0,255).astype(np.uint8)).save(f'art/s/{who}-{k}.webp',quality=80,method=4)
    json.dump(d,open(f'art/{who}.json','w'),separators=(',',':')); print(len(atl),'sheets')
class Here(Set):    # a set in a folder, not in the history
    def __init__(s,art,i): s.d=json.load(open(f'{art}/{i}.json')); s.s=[np.asarray(Image.open(f'{art}/{i}-{k}.webp').convert('RGBA')) for k in range(s.d['sheets'])]
who=sys.argv[1]; cv2.setNumThreads(1); A,B,N=[Set(r,who) for r in ('c6611f6','0968065',WAS)]; H=Here(sys.argv[2],'ahmz-hits') if len(sys.argv)>2 else None
if __name__=='__main__': main()
