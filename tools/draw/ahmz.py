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
# HOW HIS HEAD SITS. He was drawn with next to no neck: head small, low and tilted, shoulders up to his ears. Nobody else is (put him next to Hass and Yas).
# where() reads how far off he is in the body's own directions, so it holds when he leans or ducks: along, up, turn, and how far the back shoulder comes down.
# build() takes the picture apart into body, neck, head and fists, sets the head level and a little bigger, draws the neck that shows, and puts it together again.
def where(o,m):
    _,sh,bl=parts(o[...,:3].copy(),o[...,3]); n,lab,st,ce=cv2.connectedComponentsWithStats(bl.astype(np.uint8))
    if n<2 or not sh.any() or not m.any(): return np.zeros(4)
    mid=lambda q: np.argwhere(q).mean(0)[::-1]
    s=mid(sh); u=s-ce[1+int(st[1:,4].argmax())]; u=u/max(np.hypot(*u),1); p=np.array([-u[1],u[0]]); h=mid(m)-s; tilt=np.degrees(np.arctan2(u[0],-u[1])); k=np.clip((60-abs(tilt))/30,0,1); la,up=h@p,h@u
    t=(u*np.clip((118-up)*.67,0,15)-p*np.clip((la-54)*.5,0,14))*k; g=np.clip((la-20)/40,0,1)*k; return np.array([t[0],t[1],9*g,11*g])
def over(a,b): return a+b*(1-a[...,3:]/255)
def build(o,m,v,sc=1.09,F=80,glove=.9):
    t,rot,drop=v[:2],v[2],v[3]
    q=o.astype(np.float32);q[...,:3]*=q[...,3:]/255
    hv=cv2.cvtColor(o[...,:3].copy(),cv2.COLOR_RGB2HSV);on=o[...,3]>120
    white=(on&(hv[...,1]<38)&(hv[...,2]>100)).astype(np.uint8);white=cv2.morphologyEx(cv2.morphologyEx(white,cv2.MORPH_CLOSE,el(8)),cv2.MORPH_OPEN,el(3))
    n,lab,_,_=cv2.connectedComponentsWithStats(cv2.dilate(white,el(7)));lab=lab*white;fists=[lab==j for j in range(1,n) if (lab==j).sum()>=450]
    big=np.zeros(C,np.uint8)
    for b in fists: big|=b.astype(np.uint8)
    shirt=cv2.morphologyEx((on&(hv[...,0]>20)&(hv[...,0]<48)&(hv[...,1]>55)&(hv[...,2]>35)&(hv[...,2]<165)).astype(np.uint8),cv2.MORPH_OPEN,el(3))
    # fingers of a fist that is in front of his chin
    skin=(on&(hv[...,0]<17)&(hv[...,1]>55)&(hv[...,2]>85)).astype(np.uint8)
    # head: the changed part, without fist, fingers and shirt
    g1=cv2.dilate(big,el(3))
    h=(m>0).astype(np.uint8)&on.astype(np.uint8)&(1-g1)&(1-cv2.dilate(shirt,el(1)))
    k_,l_,s_,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(h,cv2.MORPH_OPEN,el(3)));h=(l_==1+int(s_[1:,4].argmax())).astype(np.uint8);h=cv2.dilate(h,el(2))&on.astype(np.uint8)&(1-g1)
    fing=(m>0).astype(np.uint8)&on.astype(np.uint8)&(1-h)&(1-shirt);fing=cv2.morphologyEx(fing,cv2.MORPH_OPEN,el(1))
    front=cv2.GaussianBlur(cv2.dilate(big,el(2)).astype(np.float32),(0,0),.8);front=np.maximum(front,cv2.GaussianBlur(((fing>0)&(cv2.distanceTransform(1-big,cv2.DIST_L2,5)<26)).astype(np.float32),(0,0),.8))
    front=np.minimum(front,cv2.GaussianBlur(cv2.dilate(cv2.morphologyEx((front>.5).astype(np.uint8),cv2.MORPH_OPEN,el(4)),el(1)).astype(np.float32),(0,0),.7))
    ys,xs=np.nonzero(h);c=(float(xs.mean()),float(ys.mean()));r=np.radians(rot)
    M=np.float32([[np.cos(r)*sc,np.sin(r)*sc,0],[-np.sin(r)*sc,np.cos(r)*sc,0]]);M[0,2]=c[0]+t[0]-M[0,0]*c[0]-M[0,1]*c[1];M[1,2]=c[1]+t[1]-M[1,0]*c[0]-M[1,1]*c[1]
    lit=(skin&h);k2,l2,s2,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(lit,cv2.MORPH_OPEN,el(1)));out=cv2.dilate(((shirt|(skin&(1-h)))&(1-g1)).astype(np.uint8),el(4));neck=np.zeros(C,np.uint8);face=1+int(s2[1:,4].argmax())
    for j in range(1,k2):
        b=l2==j
        if j!=face and s2[j,4]>40 and (out[b]).any() and np.argwhere(b)[:,0].mean()>c[1]: neck|=b.astype(np.uint8)
    neck=cv2.dilate(neck,el(2))&skin; h0=h; h=h&(1-neck)
    h=cv2.morphologyEx(h,cv2.MORPH_OPEN,el(4)); nn,ll,ss,_=cv2.connectedComponentsWithStats(h);h=(ll==1+int(ss[1:,4].argmax())).astype(np.uint8);h=h|(cv2.dilate(h,el(7))&h0&(1-neck)&(YY<c[1]).astype(np.uint8));nn,ll,ss,_=cv2.connectedComponentsWithStats(h);h=(ll==1+int(ss[1:,4].argmax())).astype(np.uint8)
    neck=neck|(skin&(1-h0)&(cv2.distanceTransform(1-neck,cv2.DIST_L2,5)<14).astype(np.uint8)&(1-g1)&(YY<ys.max()+20).astype(np.uint8)) if neck.any() else neck
    ha=cv2.GaussianBlur(h.astype(np.float32),(0,0),.9)[...,None];head=cv2.warpAffine(q*ha,M,C[::-1],flags=cv2.INTER_CUBIC);head[...,3]=head[...,3].clip(0,255);head[...,:3]=np.minimum(head[...,:3].clip(0,255),head[...,3:])
    keep=cv2.GaussianBlur((1-(cv2.dilate(h,el(4))&(1-neck)&(1-cv2.dilate(shirt|(neck&(YY>c[1]+22).astype(np.uint8)),el(3))|h))).astype(np.float32),(0,0),.7)[...,None].astype(np.float32); body=q*keep
    w=(1-cv2.distanceTransform(1-h,cv2.DIST_L2,5)/F).clip(0,1);w=cv2.GaussianBlur(w*w*(3-2*w),(0,0),4);Dx,Dy=t[0]*w*.55,t[1]*w*.25
    if drop: s=cv2.GaussianBlur(shirt.astype(np.float32),(0,0),9);Dy=Dy+s*np.exp(-(((XX-c[0]+75)/45)**2)-(((YY-ys.max()+4)/45)**2))*drop
    for b in fists:
        far=cv2.distanceTransform((~b).astype(np.uint8),cv2.DIST_L2,5);k=(1-(far-22).clip(0)/36).clip(0,1);k=cv2.GaussianBlur((k*k*(3-2*k)).astype(np.float32),(0,0),2.5);v=w[b].mean();mx,my=t[0]*v*glove,t[1]*v*glove;Dx=Dx*(1-k)+mx*k;Dy=Dy*(1-k)+my*k
    X,Y=XX,YY;Dx,Dy=Dx.astype(np.float32),Dy.astype(np.float32)
    for _ in range(15): X,Y=XX-cv2.remap(Dx,X,Y,1),YY-cv2.remap(Dy,X,Y,1)
    rm=lambda a:(lambda z:np.dstack([np.minimum(z[...,:3].clip(0,255),z[...,3:].clip(0,255)),z[...,3].clip(0,255)]))(cv2.remap(a,X,Y,cv2.INTER_CUBIC))
    B,Fr=rm(body),rm((q*front[...,None]).astype(np.float32))
    H=head[...,3]>128
    if neck.sum()>60:
        col=np.median(o[neck>0][:,:3],0).astype(np.float32); N=cv2.remap(neck.astype(np.float32),X,Y,1)>.5; hy=np.argwhere(H); y0,y1=hy[:,0].min(),hy[:,0].max(); lowH=cv2.erode(H.astype(np.uint8),el(4))&(YY>y0+(y1-y0)*.6)
        nx=np.argwhere(N); far=nx[nx[:,1]>np.percentile(nx[:,1],35)]; P=np.vstack([far,np.argwhere(lowH)])[:,::-1].astype(np.int32); hull=np.zeros(C,np.uint8); cv2.fillConvexPoly(hull,cv2.convexHull(P),1)
        fill=hull>0; e=cv2.distanceTransform(hull,cv2.DIST_L2,5); dh=cv2.distanceTransform(1-H.astype(np.uint8),cv2.DIST_L2,5); shade=(1-(dh-9)/4).clip(0,1)*(YY>y0+(y1-y0)*.7); colr=col*(1-.24*shade[...,None]); ink=(1-(e-1.6)/1.2).clip(0,1)[...,None]; colr=colr*(1-ink)+np.float32([38,22,18])*ink
        al=cv2.GaussianBlur(hull.astype(np.float32),(0,0),.7)*255; NN=np.dstack([colr*(al[...,None]/255),al]); B=over(B,NN) ; # his own neck, shirt over the new part
        sh2=N&~H; 
        B[...,:3]*=(1-.2*(shade*(N|(cv2.erode(N.astype(np.uint8),el(1))>0))))[...,None]
    # whatever air is left between his head and him: the nearest of him, in the shade
    sm=np.argwhere(shirt>0).mean(0)[::-1] if shirt.any() else np.float32(c)+(0,90); hc=np.float32([c[0]+t[0],c[1]+t[1]]); d_=sm-hc; q_=((XX-hc[0])*d_[0]+(YY-hc[1])*d_[1])/max((d_**2).sum(),1); way=(np.hypot(XX-hc[0]-d_[0]*q_,YY-hc[1]-d_[1]*q_)<26)&(q_>.12)&(q_<1)      # only down the middle, from his head to his chest
    un_=over(Fr,B); A=(un_[...,3]>140)|H; hole=(cv2.morphologyEx(A.astype(np.uint8),cv2.MORPH_CLOSE,el(11))>0)&~A&way; solid=(un_[...,3]>230)&~H; dH=cv2.distanceTransform(1-H.astype(np.uint8),cv2.DIST_L2,5)
    if solid.any():
        inside=cv2.erode(solid.astype(np.uint8),el(4)); dB,lb=cv2.distanceTransformWithLabels(1-inside,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); hole&=(dH<24)&(dB<30); hole=(cv2.dilate(hole.astype(np.uint8),el(3))>0)&way; hole&=(B[...,3]<250)|(cv2.distanceTransform(B[...,3].clip(0,255).astype(np.uint8)//200,cv2.DIST_L2,5)<4)
        at=np.zeros(lb.max()+1,np.int64); iy,ix=np.nonzero(inside); at[lb[iy,ix]]=iy*C[1]+ix; c_=B.reshape(-1,4)[at[lb]][...,:3]*.72; ga=cv2.GaussianBlur(hole.astype(np.float32),(0,0),.8)[...,None]; B=B*(1-ga)+np.dstack([c_,np.full(C,255,np.float32)])*ga
    # ink round a jaw or a fist whose own line stayed behind
    def line(L):
        a=L[...,3]; e=cv2.distanceTransform((a>128).astype(np.uint8),cv2.DIST_L2,5); k=np.exp(-(((e-1.2)/1.0)**2))*.85*(a>90); L=L.copy(); L[...,:3]=L[...,:3]*(1-k[...,None])+np.float32([26,16,14])*(a/255*k)[...,None]; return L
    Z_=over(Fr,over(line(head),B)); lab=cv2.connectedComponentsWithStats((Z_[...,3]>40).astype(np.uint8))
    for j in range(1,lab[0]):
        if lab[2][j,4]<200: Z_[cv2.dilate((lab[1]==j).astype(np.uint8),el(3))>0]=0
    return Z_
def tangled(o,m):      # an arm across his face, or his head not found by itself: then nothing is taken apart
    hv=cv2.cvtColor(o[...,:3].copy(),cv2.COLOR_RGB2HSV); on=o[...,3]>120; hair=(on&(hv[...,2]<62)&(m>0)).astype(np.uint8); n,lab,st,ce=cv2.connectedComponentsWithStats(cv2.morphologyEx(hair,cv2.MORPH_OPEN,el(3)))
    if n<2: return True
    j=1+int(st[1:,4].argmax()); h=ce[j]; g=np.argwhere(m).mean(0)[::-1]; d=g-h; c=h+d/max(np.hypot(*d),1)*20; far=np.hypot(XX-c[0],YY-c[1])
    skin=on&(hv[...,0]<17)&(hv[...,1]>55)&(hv[...,2]>85); white=cv2.morphologyEx((on&(hv[...,1]<38)&(hv[...,2]>100)).astype(np.uint8),cv2.MORPH_OPEN,el(3))>0
    return (skin&(m>0)&(far>66)).sum()>TANGLE or (white&(far<46)).sum()>150
TANGLE=420
WHOLE={'ahmz':{*range(77,81),*range(112,115),141,142,151,198,238,239,245,246,66,67,68,104,*range(134,138),*range(144,147),*range(163,170),201,202,206,207,*range(227,231),247,*range(252,257),*range(262,271),*range(276,280),288,*range(291,297)},'ahmz-fin':set(range(1,36))}      # looked at one by one: better left in one piece
def whole(o,m,v,sc=1.09,F=85):      # the same move of his head, with everything near it going along evenly
    q=o.astype(np.float32); q[...,:3]*=q[...,3:]/255; ys,xs=np.nonzero(m); c=xs.mean(),ys.mean(); r=np.radians(v[2]); w=(1-cv2.distanceTransform(1-cv2.dilate(m,el(2)),cv2.DIST_L2,5)/F).clip(0,1); w=cv2.GaussianBlur(w*w*(3-2*w),(0,0),4); dx,dy=XX-c[0],YY-c[1]
    Dx=((np.cos(r)*sc-1)*dx+np.sin(r)*sc*dy+v[0])*w; Dy=(-np.sin(r)*sc*dx+(np.cos(r)*sc-1)*dy+v[1])*w; Dx,Dy=Dx.astype(np.float32),Dy.astype(np.float32); X,Y=XX,YY
    for _ in range(20): X,Y=XX-cv2.remap(Dx,X,Y,1),YY-cv2.remap(Dy,X,Y,1)
    z=cv2.remap(q,X,Y,cv2.INTER_CUBIC); z[...,3]=z[...,3].clip(0,255); z[...,:3]=np.minimum(z[...,:3].clip(0,255),z[...,3:]); return z
def put(o,m,v,n=None):
    if not m.any(): q=o.astype(np.float32); q[...,:3]*=q[...,3:]/255; return q
    if n in WHOLE.get(who,()) or tangled(o,m): return whole(o,m,v)
    try: return build(o,m,v)
    except (ValueError,IndexError): return whole(o,m,v)
def first(n):
    if n>=len(B.d['spots']): p=H.pic(n-len(B.d['spots'])); m=crown(p); o=un(bulk(p,m))
    else: _,_,o,m,_=make(A,B,n); o=un(o)
    return zlib.compress(np.dstack([o,m]).tobytes(),1),where(o,m)
def job(a):
    z,v,n=a; z=np.frombuffer(zlib.decompress(z),np.uint8).reshape(*C,5); o=un(put(z[...,:4].copy(),z[...,4].copy(),v,n)); o[o[...,3]<8]=0; return o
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
        v={n:np.mean(ease[n],0) if ease[n] else v[n] for n in todo}; done=dict(zip(todo,ex.map(job,[(got[n][0],v[n],n) for n in todo],chunksize=6)))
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
