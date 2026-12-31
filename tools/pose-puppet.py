"""The face-off's pose and everything that grows out of it (the hit, the throw, the guard, taking a punch), made out of ONE still. Nothing is generated here, it costs nothing.
python3 tools/pose-puppet.py <folder with <id>.png, the stills, and <id>-fist.png/.txt, the far fist four times as large (tools/fists.py) and where it was cut out> <isnet-anime.onnx, from the releases of github.com/danielgatis/rembg> <img/reels, or a folder to try it in> [ids]
The still is taken apart (what is behind him, him, his near arm, his far arm) and the arms are bent like a puppet's, 24 drawings a second, straight into <id>-p.reel (engine/reel.js).
WHERE: where things are in each still, in its own pixels (1344 x 756). A new still needs new ones. Needs numpy, opencv, onnxruntime and Pillow
 eyes  left, right (as seen by somebody standing the way he does)
 near  where the near arm starts to follow the hand, where it follows it altogether, the middle of the hand; NP: what belongs to it. over: his body is behind that hand, so it is filled in
 far   the far arm from the shoulder to the wrist, and the middle of the fist; FP: what belongs to it"""
import sys,json,struct,io
import cv2,numpy as np
from PIL import Image
W,H=1024,576; SW,SH=1344,756; Z=W/SW
G=[(0,0),(560,0),(560,90),(425,265),(0,330)]
WHERE=dict(
gus=dict(eyes=((638,315),(742,335)),near=((950,400),(1041,495),(1060,600)),NP=[(900,520),(1000,300),(1300,300),(1344,756),(850,756),(875,600)],far=[(510,175),(420,95),(330,115),(235,165),(188,202)],FP=G),
pun=dict(eyes=((666,290),(742,301)),near=((955,385),(1050,485),(1070,600)),NP=[(905,520),(1000,280),(1320,280),(1344,756),(850,756),(875,600)],far=[(510,175),(415,95),(320,120),(240,165),(188,198)],FP=G),
yas=dict(eyes=((619,308),(723,310)),near=((920,370),(1004,482),(1020,620)),NP=[(870,520),(960,330),(1200,330),(1250,756),(858,756),(858,600)],far=[(530,250),(430,175),(335,215),(270,262),(226,305)],FP=[(0,0),(560,0),(575,190),(440,345),(0,450)]),
bk=dict(eyes=((634,235),(706,240)),near=((885,390),(987,526),(1070,560)),NP=[(893,488),(930,290),(1250,330),(1250,756),(918,756),(918,600),(925,560)],far=[(600,205),(500,160),(400,165),(345,177),(306,195)],FP=[(0,0),(560,0),(615,140),(520,285),(0,290)]),
hass=dict(eyes=((639,242),(723,248)),near=((980,400),(985,500),(810,610)),NP=[(925,545),(880,480),(900,300),(1200,300),(1200,700),(1000,668),(935,668),(880,700),(800,712),(765,690),(760,655),(710,645),(692,610),(695,565),(735,545),(790,508),(850,515),(900,548)],far=[(510,205),(405,143),(325,190),(262,245),(215,302)],FP=[(0,0),(520,0),(555,115),(430,295),(0,400)],over=1),
ahmz=dict(eyes=((648,273),(725,276)),near=((940,330),(990,428),(985,590)),NP=[(893,455),(930,290),(1230,290),(1230,756),(740,756),(740,610),(855,588),(903,560),(897,500)],far=[(560,205),(465,112),(390,128),(320,180),(265,245)],FP=[(0,0),(560,0),(595,110),(478,240),(440,290),(0,330)],add=[(449,472),(520,440),(590,455),(620,500),(835,545),(828,660),(838,756),(462,756),(440,690),(414,606),(411,520)],cut=[(828,545),(850,490),(880,458),(897,500),(905,555),(860,590),(828,600)]),
mo=dict(eyes=((639,194),(705,194)),near=((890,370),(960,490),(1010,590)),NP=[(848,470),(940,270),(1150,330),(1180,756),(845,756),(825,640),(825,590),(865,540)],far=[(520,262),(420,240),(350,288),(312,335),(285,395)],FP=[(0,0),(520,0),(555,185),(475,335),(400,360),(365,470),(0,520)]),
wishah=dict(eyes=((635,215),(720,217)),near=((880,400),(947,500),(950,610)),NP=[(845,520),(895,360),(1100,400),(1100,756),(794,756),(788,600),(830,575)],far=[(480,335),(350,325),(240,290),(200,240),(240,195),(340,167),(440,157),(485,160)],FP=[(0,0),(515,0),(515,215),(498,280),(485,425),(0,425)]),
aliab=dict(eyes=((628,297),(720,300)),near=((940,430),(1050,512),(1130,600)),NP=[(903,500),(960,320),(1250,380),(1344,756),(965,756),(945,640)],far=[(520,195),(410,110),(320,140),(240,185),(188,222)],FP=[(0,0),(540,0),(570,110),(475,265),(0,290)]),
scribz=dict(eyes=((497,408),(497,333)),near=((720,560),(830,572),(1000,600)),NP=[(700,505),(850,530),(905,522),(912,470),(940,435),(980,432),(1003,470),(1010,505),(1040,475),(1080,480),(1095,505),(1080,545),(1125,550),(1135,580),(1128,650),(1100,715),(1060,725),(1045,705),(1085,650),(1060,660),(1000,655),(935,690),(760,680),(690,640)],far=[(590,190),(430,130),(335,150),(275,195),(235,250)],FP=[(120,190),(215,170),(262,150),(300,120),(420,88),(640,130),(525,268),(300,250),(290,312),(120,320)],over=1))
WHERE['punx']={**WHERE['pun'],'eyes':((671,293),(738,302))}
cl=lambda v,a=0.,b=1.:max(a,min(b,v)); lerp=lambda a,b,k:a+(b-a)*k; out=lambda k:1-(1-cl(k))**3; inn=lambda k:cl(k)**2.6; soft=lambda k:(lambda k:k*k*(3-2*k))(cl(k))
def poly(p,w=1.):
    m=np.zeros((SH,SW),np.uint8); cv2.fillPoly(m,[(np.array(p)*16).astype(np.int32)],255,cv2.LINE_AA,4); return cv2.GaussianBlur(m,(0,0),w)
def cut(S,im):
    q=cv2.resize(im,(1024,576),interpolation=cv2.INTER_AREA); x=np.zeros((1024,1024,3),np.float32); x[224:800]=q[...,::-1]/255.; x-=np.array([.485,.456,.406],np.float32)
    m=S.run(None,{S.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0]; m=(m-m.min())/(m.max()-m.min()); m=cv2.resize(m[224:800],(SW,SH),interpolation=cv2.INTER_CUBIC); return (((m-.25)/.6).clip(0,1)*255).astype(np.uint8)
def fill(im,hole,r=.25):
    s=cv2.resize(im,None,fx=r,fy=r,interpolation=cv2.INTER_AREA); h=cv2.resize(cv2.dilate(hole,np.ones((13,13),np.uint8)),(s.shape[1],s.shape[0])); b=cv2.resize(cv2.GaussianBlur(cv2.inpaint(s,(h>8).astype(np.uint8),5,cv2.INPAINT_TELEA),(0,0),1.5),(im.shape[1],im.shape[0])); a=cv2.GaussianBlur((cv2.dilate(hole,np.ones((9,9),np.uint8))>8).astype(np.float32),(0,0),2)[...,None]; return (b*a+im*(1-a)).astype(np.uint8)
rgba=lambda p,a:np.dstack([p,a]).astype(np.float32)/255
class Mesh:
    """a piece of him: drawn into a small texture, and moved by its corners"""
    def __init__(s,tex,box,k,step,keep,order):
        x0,y0,x1,y1=box; s.tex,s.o,s.k=tex,np.array([x0,y0],np.float32),k; xs,ys=np.arange(x0,x1+step,step),np.arange(y0,y1+step,step); X,Y=np.meshgrid(xs,ys); s.p=np.c_[X.ravel(),Y.ravel()].astype(np.float64); n=len(xs); a=np.arange((len(ys)-1)*n).reshape(-1,n)[:,:-1].ravel(); T=np.vstack([np.c_[a,a+1,a+n],np.c_[a+1,a+n+1,a+n]]); c=s.p[T].mean(1)
        al=cv2.dilate((tex[...,3]>.02).astype(np.uint8),np.ones((int(step*k*1.6),)*2,np.uint8)); u=((c-s.o)*k).astype(int); ok=al[u[:,1].clip(0,al.shape[0]-1),u[:,0].clip(0,al.shape[1]-1)]>0; T=T[ok]; s.T=T[np.argsort(order(s.p)[T].mean(1),kind='stable')]
    def draw(s,f,q):
        """q: where its corners are now, in the picture"""
        T=s.T; m=np.full((H,W),-1,np.int32); Q=q[T]; e=Q.mean(1,keepdims=True); I=((e+(Q-e)*1.03)*16).round().astype(np.int32)
        for i,t in enumerate(I): cv2.fillConvexPoly(m,t,i,cv2.LINE_8,4)
        a,b,c=Q[:,0],Q[:,1],Q[:,2]; P=s.p[T]; d=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(b[:,1]-a[:,1]); d=np.where(np.abs(d)<1e-3,1e-3,d); Y,X=np.where(m>=0); i=m[Y,X]; x,y=X-a[i,0],Y-a[i,1]; u=(x*(c[i,1]-a[i,1])-y*(c[i,0]-a[i,0]))/d[i]; v=(y*(b[i,0]-a[i,0])-x*(b[i,1]-a[i,1]))/d[i]; r=(P[i,0]+u[:,None]*(P[i,1]-P[i,0])+v[:,None]*(P[i,2]-P[i,0])-s.o)*s.k+(s.k-1)/2
        mx,my=np.full((H,W),-9,np.float32),np.full((H,W),-9,np.float32); mx[Y,X],my[Y,X]=r[:,0],r[:,1]; t=cv2.remap(s.tex,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT); a=t[...,3:]; return f*(1-a)+t[...,:3]*a
def smooth(P,n=80):
    P=np.array(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); r=[]
    for i in range(1,len(Q)-2):
        for t in np.linspace(0,1,24,endpoint=False): a,b,c,d=Q[i-1:i+3]; r.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    r=np.array(r+[P[-1]]); l=np.r_[0,np.cumsum(np.hypot(*np.diff(r,axis=0).T))]; u=np.linspace(0,l[-1],n); return np.c_[np.interp(u,l,r[:,0]),np.interp(u,l,r[:,1])]
tang=lambda C:(lambda d:d/np.hypot(d[:,0],d[:,1])[:,None].clip(1e-6))(np.gradient(C,axis=0))
def rot(a): a=np.deg2rad(a); return np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])
class Man:
    def __init__(s,k,D,S):
        s.k=k; s.only=None; w=s.w=WHERE[k]; im=cv2.imread(f'{D}/{k}.png'); m=cut(S,im)
        if 'add' in w: m=np.maximum(m,poly(w['add'],2))
        if 'cut' in w: m=(m*(1-poly(w['cut'])/255.)).astype(np.uint8)
        n,l,st,_=cv2.connectedComponentsWithStats((m>60).astype(np.uint8)); big=1+st[1:,4].argmax(); m[(l!=big)&(cv2.dilate((l==big).astype(np.uint8),np.ones((5,5),np.uint8))==0)]=0; s.bg=fill(im,m).astype(np.float32)/255; NP,FP=poly(w['NP']),poly(w['FP'],.7); near,far=np.minimum(m,NP),np.minimum(m,FP)
        # his body: the arms taken off a little way down from where they start to move
        b,e,s.hand=[np.array(q,float) for q in w['near']]; s.nw=lambda p:(lambda t:t*t*(3-2*t))((((p-b)@(e-b))/((e-b)@(e-b))).clip(0,1)); gy,gx=np.mgrid[0:SH,0:SW]; nw=((gx-b[0])*(e-b)[0]+(gy-b[1])*(e-b)[1])/((e-b)@(e-b)); s.b=b; off=(NP/255.)*(nw>.12)
        if w.get('over'): body,bm=fill(im,(np.minimum(near,NP)*(nw>.05)).astype(np.uint8),.5),np.where((off>0)&(gx>880+45*(gy>640) if k=='hass' else gx>1100),0,m).astype(np.uint8)
        else: body,bm=im,(m*(1-off)).astype(np.uint8)
        C=s.C=smooth(w['far'][:-1]); s.fist=np.array(w['far'][-1],float); u=(gx-C[0,0])*tang(C)[0,0]+(gy-C[0,1])*tang(C)[0,1]; bm=np.minimum(bm,np.where((FP>40)&((u>40)|(gx<C[:,0].min()+40)|(np.hypot(gx-s.fist[0],gy-s.fist[1])<78)),0,255)).astype(np.uint8); bm=cv2.GaussianBlur(bm,(0,0),.6); s.body=rgba(body,bm); s.whole=rgba(im,m); s.floor=(m[-3]>60).any()
        if k in('hass','scribz'): near=np.minimum(near,cv2.GaussianBlur(cv2.erode(NP,np.ones((2,2),np.uint8)),(0,0),.8))
        bx=lambda a:(lambda y,x:(max(0,x.min()-12),max(0,y.min()-12),min(SW,x.max()+12),min(SH,y.max()+12)))(*np.where(a>20))
        B=bx(near); s.near=Mesh(rgba(im,near)[B[1]:B[3],B[0]:B[2]],B,1,12,0,lambda p:s.nw(p))
        # the far arm, four times as large, with the fist drawn sharp
        B=bx(far); big=lambda q:cv2.resize(q[B[1]:B[3],B[0]:B[2]],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC); t,a=big(im),big(far); a=((a.astype(float)/255-.5)*2.2+.5).clip(0,1); F=cv2.imread(f'{D}/{k}-fist.png'); fx,fy=[int(v) for v in open(f'{D}/{k}-fist.txt').read().split()]; x,y=(fx-B[0])*4,(fy-B[1])*4; X0,Y0,X1,Y1=max(0,x),max(0,y),min(t.shape[1],x+F.shape[1]),min(t.shape[0],y+F.shape[0]); t[Y0:Y1,X0:X1]=F[Y0-y:Y1-y,X0-x:X1-x]
        T,L=tang(C),np.linspace(0,1,len(C))
        def par(p):
            d=((p[:,None]-C[None])**2).sum(2); i=d.argmin(1); q=p-C[i]; return i,q[:,0]*-T[i,1]+q[:,1]*T[i,0],q[:,0]*T[i,0]+q[:,1]*T[i,1]
        s.far=Mesh(np.dstack([t.astype(np.float32)/255,a.astype(np.float32)]),B,4,11,0,lambda p:(lambda i,n,a:L[i]*1000+a)(*par(p))); s.i,s.n,s.a=par(s.far.p); s.L=L; s.wr=C[-1]; s.wt=T[-1]; s.len=np.hypot(*np.diff(C,axis=0).T).sum(); s.g=((s.i-70)/8.).clip(0,1); s.g=s.g*s.g*(3-2*s.g)
        # the head
        l,r=[np.array(q,float) for q in w['eyes']]; s.ed=np.hypot(*(r-l)); s.ea=np.degrees(np.arctan2(*(r-l)[::-1])); s.down=np.array([-(r-l)[1],(r-l)[0]])/s.ed; s.mid=(l+r)/2; s.head=s.mid+s.down*s.ed*.3; s.neck=s.mid+s.down*s.ed*1.75; s.l,s.r=l,r
        c=np.median(s.bg[60:300,::7].reshape(-1,3),0); s.col=tuple(float(v) for v in .55+.45*c/max(c.max(),.05)); s.base=np.array([[.93,0,0],[0,.93,0]]); s.shift=np.array([600-(s.mid[0]-SW/2)*.93-SW/2,SH*.035]); s.nd=np.array([min(0,900-((s.hand[0]-SW/2)*.93+SW/2+s.shift[0])),0.])
    def far_at(s,H1,phi,sc,k,bend=1.):
        """the fist to H1, turned by phi, sc times as large; k: how far the arm has left the way it was drawn"""
        R=rot(phi)*sc; wr=np.array(H1)+R@(s.wr-s.fist); te=rot(phi)@s.wt; C=s.C; A,D=C[0],wr; d=np.hypot(*(D-A)); t0=tang(C)[0]; t=np.linspace(0,1,len(C))[:,None]; B1,B2=A+t0*max(s.len*.45,d*.42)*bend,D-te*max(s.len*.35,d*.32); Q=(1-t)**3*A+3*(1-t)**2*t*B1+3*(1-t)*t*t*B2+t**3*D; e=np.linspace(0,1,len(C))[:,None]; same=C+(wr-C[-1])*e**1.5; Q=same*(1-k)+Q*k
        T=tang(Q); w=lerp(1,sc,s.L**1.6); i=s.i; rib=Q[i]+np.c_[-T[i,1],T[i,0]]*(s.n*w[i])[:,None]+T[i]*np.where((s.i==0)|(s.i==len(C)-1),s.a,0)[:,None]*w[i][:,None]; rig=np.array(H1)+(s.far.p-s.fist)@R.T; g=s.g[:,None]; base=((s.i==0)*1.)[:,None]; rib=rib*(1-base)+s.far.p*base; return rib*(1-g)+rig*g
    def near_at(s,d,a,sc): p=s.near.p; w=s.nw(p)[:,None]; return p*(1-w)+(s.hand+np.array(d)+(p-s.hand)@(rot(a)*sc).T)*w
def shot(L,z=1.,r=0.,at=(0,0),bz=1.,br=0.,bat=(0,0),near=(0,0,0,1),far=None,order='near',zb=.03,body=None):
    """one drawing. z, r, at: he comes closer, leans, moves. bz: what is behind him. near: the hand moved by x, y, turned, how large. far: far_at's"""
    c=np.array([SW/2,SH*.5]); M=lambda z,r,at,sh:(lambda R:np.c_[R,(c+np.array(at)+sh-R@c)[:,None]]*Z)(rot(r)*z); A=M(.93*z,r,at,L.shift); f=cv2.warpAffine(L.bg,M(max(.93*bz,1.)*1.06,br,bat,L.shift*.3),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    if zb: f=zoomblur(f,zb,n=int(9+zb*90))
    t=cv2.warpAffine(body if body is not None else L.body,A,(W,H),flags=cv2.INTER_LINEAR); a=t[...,3:]; to=lambda p:p@A[:,:2].T+A[:,2]
    far_=lambda f:L.far.draw(f,to(L.far_at(*far) if far else L.far.p.copy())); near_=lambda f:L.near.draw(f,to(L.near_at((L.nd[0]/.93+near[0],near[1]),near[2],near[3]))); on=lambda f:f*(1-a)+t[...,:3]*a
    if order=='whole': return on(f),to
    if order=='near': return near_(on(far_(f))),to
    if order=='far': return far_(near_(on(f))),to
    return on(far_(f)),to
def zoomblur(f,k,c=(W/2,H*.45),n=9,r=0,dx=0):
    q=0
    for i in range(n): t=i/(n-1)-.5; M=cv2.getRotationMatrix2D(c,r*t,1+k*(t+.5)); M[0,2]+=dx*t; q=q+cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    return q/n
def rays(seed,c,n=46,r0=.42,w=1.):
    g=np.random.default_rng(seed); m=np.zeros((H,W),np.uint8)
    for a in g.uniform(0,2*np.pi,n): r=g.uniform(r0,r0+.35)*W*.6; d=np.array([np.cos(a),np.sin(a)*.8]); e=np.array([-d[1],d[0]])*g.uniform(1.5,8)*w; p=np.array(c); cv2.fillPoly(m,[((np.array([p+d*r,p+d*1500+e*3,p+d*1500-e*3]))*8).astype(np.int32)],255,cv2.LINE_AA,3)
    return m[...,None]/255.
def ring(f,c,r,t,col=(1,1,1),a=.9,seed=0):
    g=np.random.default_rng(seed); p=np.linspace(0,2*np.pi,160,endpoint=False); u=g.uniform(0,6.28,3); q=1+.02*np.sin(3*p+u[0])+.012*np.sin(7*p+u[1]); th=max(0,t)*(.55+.45*np.sin(p+u[2]))/2; m=np.zeros((H,W),np.uint8)
    for z,v in((1,255),(-1,0)): cv2.fillPoly(m,[(np.c_[c[0]+np.cos(p)*(r*q+z*th),c[1]+np.sin(p)*(r*q+z*th)*.84]*8).astype(np.int32)],v,cv2.LINE_AA,3)
    m=m[...,None]/255.*a; return f*(1-m)+np.array(col)*m
def shards(f,c,k,seed,col):
    g=np.random.default_rng(seed); f=f.copy()
    for i in range(30):
        a=g.uniform(0,2*np.pi); d=out(k)*g.uniform(140,620)+30; s=g.uniform(5,19)*(1-k*.7); p=np.array([c[0]+np.cos(a)*d,c[1]+np.sin(a)*d*.8+k*k*60]); e=np.array([np.cos(a),np.sin(a)])*s*2.2; n=np.array([-np.sin(a),np.cos(a)])*s*.45; q=((np.array([p+e,p+n,p-e,p-n]))*8).astype(np.int32); cv2.fillPoly(f,[q],col,cv2.LINE_AA,3); cv2.polylines(f,[q],True,(.05,.04,.04),2,cv2.LINE_AA,3)
    return f
shake=lambda i,a,s=0:(lambda g:np.array((g.uniform(-a,a),g.uniform(-a,a))))(np.random.default_rng(i*7+s))
def end(L):
    """where the pose has got to when something is picked"""
    return dict(z=1.10,r=-2.2,at=(0,10),bz=1.02,br=.8,near=(-18,6,-5,1.10),far=(tuple(L.fist+np.array([-26,-20])),-7,1.03,0.))
def mixed(a,b,k): return {q:(tuple(mixed({0:x},{0:y},k)[0] for x,y in zip(a[q],b[q])) if isinstance(a[q],tuple) else a[q]+(b[q]-a[q])*k) for q in a}
done=lambda f:(f.clip(0,1)*255+.5).astype(np.uint8)
def pose(L,n=60):
    """he comes, very slowly: closer and lower, the hand opens towards you, the fist goes further back"""
    s=dict(z=1.,r=0.,at=(0,0),bz=1.10,br=-.8,near=(0,0,0,1.),far=(tuple(L.fist),0.,1.,0.)); e=end(L); F=[]
    for i in range(n):
        if L.only is not None and i not in L.only: F.append(None); continue
        k=i/(n-1); q=mixed(s,e,k*(1.25-.25*k)); w=np.sin(k*9)*(1-k); q['near']=(q['near'][0],q['near'][1]+3*w,q['near'][2]+1.2*w,q['near'][3]); f,_=shot(L,**q); m=rays(300+i//3,(W*.45,H*.45),20,.62,.55)*.32; F.append(done(f*(1-m)+m*np.array(L.col)))
    return F,None
def hit(L,n=22,on=9):
    """the fist from behind him, over the top, and into you"""
    e=end(L); F=[]; big=dict(wishah=8.2,bk=6.4,mo=5.2,scribz=4.3,ahmz=5.0,punx=4.9).get(L.k,5.2); big*=.9; goal=np.array([SW/2+40,SH*.665]); goal=np.linalg.solve(rot(3.5)*.93*1.22,goal-L.shift-np.array([20,16])-np.array([SW/2,SH/2]))+np.array([SW/2,SH/2])
    for i in range(n):
        if L.only is not None and i not in L.only: F.append(None); continue
        back=out(i/3.) if i<4 else 1; k=cl((i-3)/(on-3)); q=dict(e); fist=np.array(e['far'][0]); j=shake(i,20*max(0,1-(i-on)/7) if i>=on else 0)
        if i<=3: q.update(at=tuple(np.array(e['at'])+np.array([-14,-4])*back),r=e['r']-3*back,z=e['z']-.02*back,far=(tuple(fist+np.array([-20,-14])*back),-7-8*back,1.03,0.))
        else:
            u=k**1.5; mid=np.array([fist[0]+.42*(goal[0]-fist[0]),min(fist[1],110)-60]); p=(1-u)**2*(fist+np.array([-20,-14]))+2*u*(1-u)*mid+u*u*goal; q.update(z=lerp(e['z']-.02,1.22,soft(k))+.004*max(0,i-on),r=lerp(e['r']-3,3.5,soft(k)),at=tuple(np.array([20,16])*soft(k)+j),bz=lerp(1.02,1.25,k)+.01*max(0,i-on),bat=tuple(j*.6),near=(e['near'][0]+90*soft(k),e['near'][1]+190*soft(k),lerp(-5,14,k),1.1-.1*k),far=(tuple(p),lerp(-15,-78 if L.k=='bk' else -26,k),1.03+(big-1.03)*k**2.6*(1+.012*max(0,i-on)),soft(k*2.2)))
        f,to=shot(L,order='far' if i>4 else 'near',zb=.10*k if i<=on+2 else .03,**q); c=to(np.array(q['far'][0])[None])[0]
        if 4<i<on: f=zoomblur(f,.09*k,tuple(c),13,r=2.*k)
        if i==on: g=f.mean(2,keepdims=True); f=np.where(g>.40,1.,.03)*np.ones(3); r_=rays(1,c,70,.30,1.7); f=f*(1-r_)
        elif i>on:
            v=(i-on)/(n-on); m=rays(i//2,c,48,.42+.25*v,1.2)*(1-v)*.95; f=f*(1-m)+m; f=ring(f,c,190+520*out(v*1.2),40*(1-v)+1,L.col,.95*(1-v),4); f=ring(f,c,120+360*out(v*1.2),18*(1-v)+1,(1,1,1),.9*(1-v),2); f=shards(f,c,v,8,L.col)
        F.append(done(f))
    return F,on
def guard(L,n=26,on=10):
    """the near hand comes up in front of him, open, and what comes flying stops dead in it"""
    e=end(L); F=[]; z=1.16; goal=np.linalg.solve(rot(2)*.93*z,np.array([SW*(.44 if L.k=="hass" else .615),SH*(.57 if L.k=='hass' else .635)])-L.shift-np.array([-10,0])-np.array([SW/2,SH/2]))+np.array([SW/2,SH/2]); d=goal-L.hand-np.array([L.nd[0]/.93,0]); turn=dict(aliab=-62,hass=9,scribz=-34).get(L.k,-38); big=dict(hass=1.0,scribz=1.25,aliab=1.7,wishah=1.6,mo=1.6).get(L.k,1.42)
    for i in range(n):
        if L.only is not None and i not in L.only: F.append(None); continue
        u=out(i/6.); p=0 if i<on else out((i-on+1)/2.)*(1-soft((i-on-7)/8)); j=shake(i,15*max(0,1-(i-on)/6) if i>=on else 0); q=dict(z=lerp(e['z'],z,u)-.10*p,r=lerp(e['r'],2,u)-3*p,at=tuple(np.array(e['at'])*(1-u)+np.array([-10,0])*u+j+np.array([0,14])*p),bz=1.02+.08*u+.10*p,br=.8-1.6*u,bat=tuple(j*.5),near=(lerp(e['near'][0],d[0],u),lerp(e['near'][1],d[1],u)+26*p-70*np.sin(np.pi*u)*(u<1),lerp(-5,turn,u)+5*p,lerp(1.1,big,u)-.10*p),far=(tuple(L.fist+np.array([-26,-20])+np.array([60,70])*u),-7+16*u,1.03,0.))
        f,to=shot(L,zb=.02+.12*p,**q); c=to((L.hand+np.array([L.nd[0]/.93+q['near'][0],q['near'][1]]))[None])[0]
        if 0<i<5: f=zoomblur(f,.05,(W*.55,H*.8),5)
        if i==on: r_=rays(i,c,64,.16,1.7); f=f*.22+.78; f=f*(1-r_)
        elif i>on and i<on+12: v=(i-on)/12; m=rays(i//2,c,46,.30+.3*v,1.1)*(1-v)*.95; f=f*(1-m)+m; f=ring(f,c,90+560*out(v*1.1),42*(1-v)+1,L.col,.95*(1-v*.6),1); f=ring(f,c,60+380*out(v*1.1),18*(1-v)+1,(1,1,1),.9*(1-v),2); f=shards(f,c,v,5,L.col)
        F.append(done(f))
    return F,on
def throw(L,n=30,on=9):
    """the near hand goes past the lens and has hold of you: pulled in, and over the shoulder"""
    e=end(L); F=[]
    for i in range(n):
        if L.only is not None and i not in L.only: F.append(None); continue
        g=soft(i/7.); pull=soft((i-on)/6) if i>=on else 0; w=inn((i-on-6)/(n-on-7)); j=shake(i,12*(on-1<=i<on+5),3); hx=np.linalg.solve(np.eye(2)*.93*1.12,np.array([SW*(.60 if L.k in ("hass","scribz","bk") else .70),SH*.90])-L.shift-np.array([SW/2,SH/2]))+np.array([SW/2,SH/2])-L.hand-np.array([L.nd[0]/.93,0])
        q=dict(z=lerp(e['z'],1.16,g)+.62*pull,r=lerp(e['r'],3,g)-10*pull,at=tuple(np.array(e['at'])*(1-g)+j+np.array([L.mid[0]*-0+60,40])*pull),bz=1.02+.12*g+.35*pull,br=.8-6*pull,near=(lerp(e['near'][0],hx[0],g),lerp(e['near'][1],hx[1],g)+260*pull,lerp(-5,-20,g),lerp(1.1,1.75 if L.k=='hass' else 2.7,g**1.6)+.7*pull*(L.k!='hass')),far=(tuple(L.fist+np.array([-26,-20])+np.array([70,120])*g),-7+20*g,1.03+.3*g,0.)); f,to=shot(L,zb=.05+.14*(1-abs(i-on-2)/5 if abs(i-on-2)<5 else 0),**q)
        if 1<i<7: f=zoomblur(f,.09*np.sin(np.pi*i/8),(W*.5,H*.5),7)
        if i==on: f=zoomblur(f,.14)
        if on<=i<on+6: v=(i-on)/6; m=rays(i//2,(W/2,H*.45),50,.45,1.1)*(1-v)*.85; f=f*(1-m)+m*np.array(L.col)
        if w>0: a=150*w**1.4; M=cv2.getRotationMatrix2D((W/2,H*1.25),-a,1+.35*w); f=cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101); f=zoomblur(f,.05*w,(W/2,H*1.25),15,r=30*w); f=zoomblur(f,0,n=19,dx=420*w); f=cv2.GaussianBlur(f,(0,0),.1+4*w)
        F.append(done(f))
    return F,on
def take(L,n=20,on=1):
    """a punch lands on him: the head goes round on the neck, eyes shut, and the shoulders come after"""
    F=[]; gy,gx=np.mgrid[0:SH,0:SW].astype(np.float64); P=np.stack([gx,gy],2); v=P-L.neck; ax,up=np.array([L.down[1],-L.down[0]]),-L.down; X,Y=v@ax,v@up; d=L.ed; wide=1.5 if L.k=='scribz' else 2.7; m=1/(1+np.exp(-(Y-.15*d)/(.22*d)))*np.exp(-(np.abs(X)/(wide*d))**4)*np.exp(-(np.abs(Y-2*d).clip(0)/(3.2*d))**6); m=m*(1-np.exp(-(np.hypot(gx-L.fist[0],gy-L.fist[1])/190)**4)) if L.k=='scribz' else m; q_=.62 if L.k=='hass' else 1
    for i in range(n):
        if L.only is not None and i not in L.only: F.append(None); continue
        s=out((i+1)/3.)*(1-.35*soft((i-6)/9)); a=np.deg2rad(26*s)*m; o=v+ax*(-.75*d*s*m)[...,None]*-1; ox=o@ax; oy=o@up; c,q=np.cos(a),np.sin(a); ux,uy=ox*c+oy*q,-ox*q+oy*c; U=L.neck+ux[...,None]*ax+uy[...,None]*up
        for eye in(L.l,L.r): t=U-eye; x,y=t@-ax,t@L.down; g=np.exp(-(x/(.34*d))**4-(y/(.26*d*q_))**4); U=U+L.down*(g*np.sign(y)*np.minimum(.14*d*q_,np.abs(y)*6)*np.exp(-(np.abs(y)/(.17*d*q_))**2))[...,None]
        body=cv2.remap(L.whole,U[...,0].astype(np.float32),U[...,1].astype(np.float32),cv2.INTER_LINEAR); fly=soft((i-3)/(n-4)); j=shake(i,22*max(0,1-i/7),9); z=lerp(1.40,1.32,out(i/3))*(1-fly)+(1.12 if L.floor else .80)*fly
        f,to=shot(L,z=z,r=-6*out(i/3)-14*fly,at=tuple(np.array([50*out(i/3)+90*fly,60*(1-fly)+(0 if L.floor else 30)*fly])+j),bz=lerp(1.35,1.05,out(i/n)),br=4*out(i/4),bat=tuple(j*.6),order='whole',zb=.2*(1-i/n)+.08,body=body); p=to(L.head[None])[0]
        if i==0: g=f.mean(2,keepdims=True); f=np.where(g>.42,1.,.04)*np.ones(3); f=f*(1-rays(1,p,60,.12,1.8))
        elif i<10:
            k=(i-1)/9; f=ring(f,p,40+560*out(k),34*(1-k)+1,(1,1,1),.95*(1-k*.7),4) if i>1 else f; mm=rays(i//2,p,46,.36+.2*k,1.2)*(1-k)*.9; f=f*(1-mm)+mm; f=shards(f,p,k,8,L.col) if i>2 else f
        F.append(done(f))
    return F,on
MOVES=dict(pose=pose,H=hit,G=throw,B=guard,T=take)
def pack(path,parts,q=70):
    shots,key,files={},{},[]
    for s,(F,on) in parts.items():
        shots[s]=[len(files),len(F)]
        if on is not None: key[s]=round(on/len(F),4)
        for f in F: o=io.BytesIO(); Image.fromarray(f[...,::-1]).save(o,'webp',quality=q,method=4); files.append(o.getvalue())
    head=json.dumps(dict(w=W,h=H,fps=24,shots=shots,key=key,sizes=[len(b) for b in files]),separators=(',',':')).encode(); b=struct.pack('<I',len(head))+head+b''.join(files); open(path,'wb').write(b); print(path,shots,key,len(b)//1024,'KB',flush=True)
if __name__=='__main__':
    import onnxruntime as ort
    D,NET,OUT=sys.argv[1:4]; o=ort.SessionOptions(); o.intra_op_num_threads=2; S=ort.InferenceSession(NET,o,providers=['CPUExecutionProvider']); cv2.setNumThreads(1)
    for k in sys.argv[4:] or WHERE: L=Man(k,D,S); pack(f'{OUT}/{k}-p.reel',{q:fn(L) for q,fn in MOVES.items()})
