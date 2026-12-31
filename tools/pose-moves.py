"""The face-off: the guard, the throw and taking a punch made out of one still, for whoever only had the hit filmed. Nothing is generated here, it costs nothing.
python3 tools/pose-moves.py <folder with <id>.png, the stills> <isnet-anime.onnx, from the releases of github.com/danielgatis/rembg> <folder for the clips> [ids]
The still is taken apart (him, the near forearm, what is behind him) and put together again, 24 drawings a second: <id>-guard.mp4, -throw.mp4, -punched.mp4, which pose-film.py then takes like filmed ones.
ARM, HAND, CHIN, EYE, EDGE, FILL: where these are in each still, in its own pixels (1344 x 756). A new still needs new ones. Needs numpy, opencv, onnxruntime and ffmpeg"""
import sys,subprocess
import cv2,numpy as np,onnxruntime as ort
D,NET,OUT=sys.argv[1:4]; S=ort.InferenceSession(NET,providers=['CPUExecutionProvider']); NAME=dict(B='guard',G='throw',T='punched')
def cut(im):
    """him, without what is behind him"""
    h,w=im.shape[:2]; r=1024/max(h,w); q=cv2.resize(im,None,fx=r,fy=r,interpolation=cv2.INTER_AREA); H,W=q.shape[:2]; x=np.zeros((1024,1024,3),np.float32); y=(1024-H)//2; x[y:y+H,:W]=q[...,::-1]/255.; x-=np.array([.485,.456,.406],np.float32)
    m=S.run(None,{S.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0]; m=(m-m.min())/(m.max()-m.min()); return (cv2.resize(m[y:y+H,:W],(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)*255).astype(np.uint8)
ARM=dict(
pun=[(800,430),(850,463),(885,461),(920,443),(950,434),(975,434),(1000,442),(1022,448),(1033,470),(1043,500),(1038,532),(1000,551),(960,569),(930,569),(890,559),(850,547),(830,549),(800,532)],
gus=[(822,482),(837,503),(865,528),(880,525),(900,528),(960,528),(985,513),(1015,508),(1045,518),(1062,528),(1078,555),(1081,592),(1060,609),(1010,621),(960,615),(910,606),(900,608),(870,605),(840,603),(820,592)],
yas=[(800,488),(820,503),(865,505),(900,490),(925,485),(950,490),(968,498),(982,528),(988,555),(977,574),(915,590),(880,583),(840,571),(800,573)],
bk=[(855,440),(880,436),(910,430),(950,433),(985,446),(1008,458),(1013,470),(1025,500),(1015,530),(987,550),(950,557),(910,553),(880,543),(858,523),(833,507),(870,500),(882,470)],
hass=[(820,518),(845,540),(880,538),(900,533),(935,506),(970,501),(1010,510),(1030,518),(1048,555),(1053,580),(1037,602),(1000,615),(960,627),(900,618),(860,615),(820,620),(800,613)],
ahmz=[(765,440),(790,443),(815,463),(838,483),(870,491),(900,498),(930,483),(965,478),(990,481),(1017,488),(1032,530),(1033,555),(1012,582),(960,596),(920,588),(890,577),(850,568),(820,568),(800,560),(785,543),(778,500),(768,470)],
scribz=[(812,452),(835,453),(870,456),(900,458),(935,448),(960,450),(1000,462),(1010,480),(1018,510),(1012,537),(990,557),(950,575),(900,573),(860,568),(835,561),(810,532),(835,522),(838,490)],
mo=[(820,443),(840,460),(870,460),(890,456),(905,440),(925,433),(960,436),(1000,443),(1015,490),(1010,522),(990,547),(960,553),(950,562),(935,563),(915,553),(880,543),(850,530),(830,528),(830,500)],
wishah=[(790,498),(805,518),(850,523),(870,518),(900,506),(930,504),(950,512),(962,518),(975,560),(967,582),(930,593),(900,596),(860,590),(830,578),(800,576),(780,572)],
aliab=[(816,502),(835,501),(880,496),(930,488),(967,488),(978,520),(972,562),(940,578),(900,593),(855,603),(838,595),(820,582),(812,567)])
HAND=dict(pun=(690,408,810,548),gus=(668,448,832,612),yas=(675,440,812,582),bk=(728,378,884,508),hass=(672,494,832,628),ahmz=(688,420,792,560),scribz=(680,408,842,530),mo=(686,402,838,530),wishah=(662,456,802,580),aliab=(682,458,832,588))
CHIN=dict(pun=322,gus=378,yas=322,bk=338,hass=370,ahmz=362,scribz=338,mo=372 if 0 else 318,wishah=352,aliab=322)
EDGE=dict(pun=935,gus=845,yas=835,bk=880,hass=835,ahmz=835,scribz=935,mo=840,wishah=800,aliab=900)     # where the torso ends behind the forearm
EYE=dict(pun=(640,706,205,24,9),gus=(653,741,224,26,12),yas=(642,714,240,24,10),bk=(645,709,203,24,8),hass=(645,718,211,24,9),ahmz=(648,716,225,24,9),scribz=(644,712,208,24,9),mo=(640,704,196,24,8),wishah=(645,712,214,26,11),aliab=(642,706,196,24,9))     # left x, right x, y, half as wide, half as high
FILL=dict(bk=[(300,285),(291,310),(280,335),(281,348),(252,378),(247,400),(262,432),(272,444),(292,443),(300,446),(318,433),(325,408),(323,380),(334,376),(342,365),(370,350),(382,332),(420,312),(420,285)],mo=[(320,280),(280,330),(243,380),(243,398),(256,424),(274,435),(292,433),(300,434),(314,428),(324,390),(319,362),(345,341),(380,330),(398,322),(420,318),(420,280)])
def poly(sh,p):
    m=np.zeros(sh[:2],np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)*16],255,cv2.LINE_AA,4); return m
def arm(k,im):
    x0,y0,x1,y1=HAND[k]; f=im.astype(int); b,g,r=f[...,0],f[...,1],f[...,2]
    s=((r-b>42)&(r>120)&(g>75)&(r-g<110)&(r>g)).astype(np.uint8); s[:y0]=0;s[y1:]=0;s[:,:x0]=0;s[:,x1:]=0
    s=cv2.morphologyEx(s,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); a=(poly(im.shape,ARM[k])>127).astype(np.uint8)
    n,l=cv2.connectedComponents(cv2.dilate(s,np.ones((5,5),np.uint8))|a); s&=(l==np.bincount(l[a>0]).argmax()).astype(np.uint8)
    s=cv2.morphologyEx(s,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))     # lines inside the hand
    s=cv2.dilate(s,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))|a; return cv2.GaussianBlur(s*255,(3,3),0)
def layers(k):
    im=cv2.imread(f'{D}/{k}.png'); m=cut(im); m=np.where(m>40,m,0).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats((m>60).astype(np.uint8)); m[l!=1+st[1:,4].argmax()]=0; m=np.maximum(m,poly(im.shape,FILL[k])) if k in FILL else m; h,w=m.shape
    hole=cv2.dilate((m>10).astype(np.uint8),np.ones((13,13),np.uint8)); sm=cv2.resize(im,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); bg=cv2.inpaint(sm,cv2.resize(hole,(sm.shape[1],sm.shape[0])),6,cv2.INPAINT_TELEA); bg=cv2.resize(cv2.GaussianBlur(bg,(0,0),2),(w,h)); H=cv2.GaussianBlur(hole.astype(np.float32),(0,0),4)[...,None]; bg=np.where(hole[...,None]>0,bg,im); bg=(bg*H+im*(1-H)).astype(np.uint8)
    A=arm(k,im); A=np.minimum(A,m)
    # the body without that forearm: torso drawn on behind it
    q=cv2.resize(im,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); hh=cv2.resize(cv2.dilate(A,np.ones((7,7),np.uint8)),(q.shape[1],q.shape[0])); body=cv2.resize(cv2.inpaint(q,(hh>8).astype(np.uint8),5,cv2.INPAINT_TELEA),(w,h)); a=cv2.dilate(A,np.ones((5,5),np.uint8))[...,None]/255.; body=(body*a+im*(1-a)).astype(np.uint8)
    # both sides like the near one
    c=(EYE[k][0]+EYE[k][1])//2; bm=m.copy(); cutx=EDGE[k]; far=np.zeros((h,w),np.float32); far[:,cutx:]=1; far=cv2.GaussianBlur(far,(0,0),2); bm=(bm*(1-far*cv2.dilate(A,np.ones((9,9),np.uint8))/255.)).astype(np.uint8)
    F=np.float32([[-1,0,2*c],[0,1,0]]); fl=lambda q:cv2.warpAffine(q,F,(w,h)); two,tm=body.copy(),bm.copy(); two[:,:c]=fl(body)[:,:c]; tm[:,:c]=fl(bm)[:,:c]
    # head: from the chin up, between the shoulders
    y=CHIN[k]; hm=np.zeros((h,w),np.uint8); cv2.ellipse(hm,(c,int(y*.5)),(135 if k!='wishah' else 190,int(y*.56)),0,0,360,255,-1,cv2.LINE_AA); hm=np.minimum(cv2.GaussianBlur(hm,(0,0),3),m); e=hm[...,None]/255.; two=(two*(1-e)+im*e).astype(np.uint8)
    if k!='wishah': ring=cv2.dilate(hm,np.ones((45,45),np.uint8)).astype(np.float32)/255*(1/(1+np.exp((np.arange(h)[:,None]-(y-118))/3))); tm=(np.maximum(tm*(1-ring),hm)).astype(np.uint8)
    else: tm=np.maximum(tm,hm)
    R=lambda p,a: np.dstack([p,a]).astype(np.float32)/255
    return dict(bg=bg.astype(np.float32)/255,fig=R(im,m),arm=R(im,A),two=R(two,tm),box=(lambda ys,xs:(xs.max(),xs.min(),ys.min(),ys.max()))(*np.where(A>60)),foot=(lambda x:(x.min(),x.max()))(np.where(m[-6]>60)[0]),eyes=[(x,y,EYE[k][3],EYE[k][4]) for x,y in((EYE[k][0],EYE[k][2]),(EYE[k][1],EYE[k][2]))],head=R(im,hm),elbow=(max(p[0] for p in ARM[k])-35,int(np.mean([p[1] for p in ARM[k] if p[0]>960]) if any(p[0]>960 for p in ARM[k]) else 545)),chin=y,cx=c)
W,H=1024,576; SW,SH=1344,756; C=(SW/2,300)
cl=lambda v,a=0.,b=1.:max(a,min(b,v)); lerp=lambda a,b,k:a+(b-a)*k; out=lambda k:1-(1-cl(k))**3; inn=lambda k:cl(k)**2.4; soft=lambda k:(lambda k:k*k*(3-2*k))(cl(k))
def mat(at=(0,0),rot=0,s=1,to=None,sx=1):
    to=to or at; a=np.deg2rad(rot); c,n=np.cos(a)*s,np.sin(a)*s; R=np.array([[c*sx,n],[-n*sx,c]]); return np.vstack([np.c_[R,np.array(to)-R@np.array(at)],[0,0,1]])
BASE=np.diag([W/SW,H/SH,1.]); FLIP=np.array([[-1,0,SW],[0,1,0],[0,0,1.]])
def about(L): FLIP[0,2]=2*L['cx']
def put(f,L,M):
    q=cv2.warpAffine(L*np.r_[L.shape[2]==4 and [1] or [1]][0] if 0 else L,(BASE@M)[:2],(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT if L.shape[2]==4 else cv2.BORDER_REFLECT_101)
    if L.shape[2]==3: return q
    a=q[...,3:]; return f*(1-a)+q[...,:3]*a
pre=lambda L:np.dstack([L[...,:3],L[...,3]])
def reach(f,A,e,h,we,wh,flip):
    """the forearm coming at the lens: from the elbow e, we wide, to the hand h, wh wide. Hand on the outside"""
    e,h=np.array(e,float),np.array(h,float); d=(h-e)/np.linalg.norm(h-e); n=np.array([-d[1],d[0]]); x1,x0,y0,y1=A['box']; src=np.float32([[x1,y0],[x0,y0],[x0,y1],[x1,y1]])
    if flip: n=-n
    dst=np.float32([e-n*we,h-n*wh,h+n*wh,e+n*we]); P=cv2.getPerspectiveTransform(src,dst); M=BASE@(FLIP if flip else np.eye(3))@P; q=cv2.warpPerspective(A['arm'],M,(W,H),flags=cv2.INTER_LINEAR); a=q[...,3:]; return f*(1-a)+q[...,:3]*a
def link(f,A,e,s,w,M0):
    """upper arm from the elbow e to the shoulder s, drawn with the thick end of the forearm"""
    e,s=np.array(e,float),np.array(s,float); d=(s-e)/np.linalg.norm(s-e); n=np.array([-d[1],d[0]]); x1,x0,y0,y1=A['box']; xa=x1-150; ys=np.where(A['arm'][:,xa,3]>.5)[0]; src=np.float32([[x1,y0+.35*(y1-y0)],[xa,ys.min()],[xa,ys.max()],[x1,y1]])
    dst=np.float32([e-d*w*.6-n*w*.8,s-n*w,s+n*w,e-d*w*.6+n*w*.8]); L=A['arm'].copy(); L[:,:xa]=0; q=cv2.warpPerspective(L,BASE@M0@cv2.getPerspectiveTransform(src,dst),(W,H),flags=cv2.INTER_LINEAR); a=q[...,3:]; return f*(1-a)+q[...,:3]*a
def zoomblur(f,k,c=(W/2,H*.42),n=7,rot=0,dx=0):
    if k<=0 and not rot and not dx: return f
    r=0
    for i in range(n):
        t=i/(n-1)-.5; M=cv2.getRotationMatrix2D(c,rot*t,1+k*(t+.5)); M[0,2]+=dx*t; r=r+cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    return r/n
def rays(seed,c,n=46,r0=.42,w=1.,col=(1,1,1)):
    """ink streaks out of a point, drawn afresh every other frame"""
    g=np.random.default_rng(seed); m=np.zeros((H,W),np.uint8)
    for a in g.uniform(0,2*np.pi,n):
        r=g.uniform(r0,r0+.35)*W*.6; d=np.array([np.cos(a),np.sin(a)*.8]); e=np.array([-d[1],d[0]])*g.uniform(1.5,8)*w; p=np.array(c); cv2.fillPoly(m,[((np.array([p+d*r,p+d*1500+e*3,p+d*1500-e*3]))*8).astype(np.int32)],255,cv2.LINE_AA,3)
    return m[...,None]/255.
def ring(f,c,r,t,col=(1,1,1),a=.9,seed=0):
    """a ring of air: thick on one side, gone on the other"""
    g=np.random.default_rng(seed); p=np.linspace(0,2*np.pi,160,endpoint=False); u=g.uniform(0,6.28,3); q=1+.02*np.sin(3*p+u[0])+.012*np.sin(7*p+u[1]); th=max(0,t)*(.55+.45*np.sin(p+u[2]))/2; m=np.zeros((H,W),np.uint8)
    for z,v in((1,255),(-1,0)): cv2.fillPoly(m,[(np.c_[c[0]+np.cos(p)*(r*q+z*th),c[1]+np.sin(p)*(r*q+z*th)*.84]*8).astype(np.int32)],v,cv2.LINE_AA,3)
    m=m[...,None]/255.*a; return f*(1-m)+np.array(col)*m
def shards(f,c,k,seed,col):
    g=np.random.default_rng(seed)
    for i in range(26):
        a=g.uniform(0,2*np.pi); d=out(k)*g.uniform(120,560)+20; s=g.uniform(4,17)*(1-k*.7); p=np.array([c[0]+np.cos(a)*d,c[1]+np.sin(a)*d*.8+k*k*60]); e=np.array([np.cos(a),np.sin(a)])*s*2.2; n=np.array([-np.sin(a),np.cos(a)])*s*.45
        q=((np.array([p+e,p+n,p-e,p-n]))*8).astype(np.int32); f=f.copy(); cv2.fillPoly(f,[q],col,cv2.LINE_AA,3); cv2.polylines(f,[q],True,(.05,.04,.04),2,cv2.LINE_AA,3)
    return f
shake=lambda i,a,s=0:(lambda g:(g.uniform(-a,a),g.uniform(-a,a)))(np.random.default_rng(i*7+s))
def light(L):
    c=np.median(L['bg'][60:300,::7].reshape(-1,3),0); c=c/max(c.max(),.05); return tuple(float(v) for v in .55+.45*c)
def guard(L,n=30,hit=13):
    F=[]; about(L); ex,ey=L['elbow']; col=light(L)
    for i in range(n):
        u=out((i)/6); push=0 if i<hit else out((i-hit)/3)*(1-soft((i-hit-8)/9)); op=0
        z=lerp(1.0,1.16,soft(i/9))-.13*push+.05*soft((i-20)/9); jx,jy=shake(i,13*max(0,1-(i-hit)/6) if i>=hit else 0)
        cam=mat(C,lerp(0,-2.2,soft(i/8))+2.6*push,z,(C[0]+jx,C[1]+20*soft(i/8)+16*push+jy)); far=mat(C,0,lerp(1.08,1.14,i/n)+.10*push,(C[0]+jx*.5,C[1]+jy*.5))
        f=put(None,L['bg'],far); f=zoomblur(f,n=17,k=.10*(1-abs(i-hit-1)/4) if abs(i-hit-1)<4 else .012)
        arms=[]
        for z_,L_ in ((0,FLIP),(1,np.eye(3))):      # one over the other, and at the end he throws them open
            a=lerp(0,-40+5*z_,u)+2.5*np.sin(i*.5+z_)*(i>7)+7*push-(48+5*z_)*op; s=lerp(1,1.24-.05*(1-z_),u)-.04*push; w_=(350-L['box'][0]+L['box'][1])*.6; to=(lerp(ex,790-w_+12*z_,u)+(205+w_)*op,lerp(ey,585+.95*(L['chin']-322)-20*z_,u)+14*push+45*op); A=mat((ex,ey),a,s,to)
            if i or z_: arms.append(cam@L_@A)
            if u>.5: f=link(f,L,to,(ex-72,ey-112),58,cam@L_)
        f=put(f,L['two'],cam)
        for M_ in arms: f=put(f,L['arm'],M_)
        if i in(1,2,3): f=zoomblur(f,.05,(W/2,H*.8),5)
        p=(BASE@cam@np.array([L['cx'],402,1]))[:2]
        if hit<=i<hit+9:
            k=(i-hit)/9
            if i==hit: f=f*.25+.75*np.array((1,1,1)); f=f*(1-rays(i,p,60,.10,1.6))+0
            else: m=rays(i//2,p,44,.30+.3*k,1.1)*(1-k); f=f*(1-m*.9)+m*.9
            f=ring(f,p,40+520*out(k*1.1),34*(1-k)+1,col,.95*(1-k*.6),1); f=ring(f,p,20+330*out(k*1.1),16*(1-k)+1,(1,1,1),.9*(1-k),2); f=shards(f,p,k,5,col)
        F.append(f)
    return F,hit
def throw(L,n=32,hit=10):
    F=[]; about(L); ex,ey=L['elbow']; col=light(L)
    for i in range(n):
        g=out(i/6.); pull=soft((i-hit)/6) if i>=hit else 0; w=inn((i-hit-7)/(n-hit-8)); jx,jy=shake(i,9*(hit-1<=i<hit+5),3)
        z=lerp(1,1.12,soft(i/8))+.62*pull; cam=mat((672,L['chin']-150),lerp(0,3,soft(i/8))-9*pull,z,(672+jx,lerp(L['chin']-150,300,pull)+jy)); far=mat(C,-6*pull,1.1+.35*pull)
        f=put(None,L['bg'],far); f=zoomblur(f,n=17,k=.05+.16*(1-abs(i-hit-2)/5 if abs(i-hit-2)<5 else 0)); f=put(f,L['two'],cam)
        # the hands: out past the lower corners, and there they hold on
        if i==0: f=put(f,L['arm'],mat())
        else:
            t=out(i/6.); wob=6*np.sin(i*.9); cam2=lambda p:(cam@np.array([*p,1]))[:2]; e=cam2((ex-18,ey-24))
            for fl in(1,0):
                E_=e if not fl else (2*L['cx']-cam2((2*L['cx']-ex+18,ey-24))[0],cam2((2*L['cx']-ex+18,ey-24))[1]); h=(lerp(E_[0]+60,1330+150*pull,t),lerp(E_[1]+70,880+150*pull,t)+wob); f=reach(f,L,E_,h,88*z,lerp(95,300,t),fl)
            if i<6: f=zoomblur(f,.16*(1-i/6),(W/2,H*.45),7)
        if i==hit: f=zoomblur(f,.12)
        if hit<=i<hit+6: k=(i-hit)/6; p=(W/2,H*.45); m=rays(i//2,p,50,.45,1.1)*(1-k)*.85; f=f*(1-m)+m*np.array(col)
        if w>0:     # over the shoulder: the whole world goes round
            a=150*w**1.4; M=cv2.getRotationMatrix2D((W/2,H*1.25),-a,1+.35*w); f=cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101); f=zoomblur(f,.05*w,(W/2,H*1.25),19,rot=30*w); f=zoomblur(f,0,n=25,dx=420*w); f=cv2.GaussianBlur(f,(0,0),.1+4*w)
        F.append(f)
    return F,hit
def shut(L,ux,uy):
    """eyes pressed together: the lids meet a little below the middle"""
    d=0
    for x,y,rx,ry in L['eyes']:
        g=np.exp(-(((ux-x)/rx)**4)-((uy-y)/(ry*1.9))**4); d=d+g*np.sign(uy-y)*np.minimum(ry*.95,np.abs(uy-y)*6)*np.exp(-(np.abs(uy-y)/(ry*1.1))**2)
    return uy+d
def take(L,n=20,hit=1):
    F=[]; col=light(L); y0=L['chin']; gy,gx=np.mgrid[0:SH,0:SW].astype(np.float32); m=1/(1+np.exp((gy-(y0+25))/22))*np.exp(-(np.abs(gx-L['cx'])/250)**4); 
    for i in range(n):
        s=out((i+1)/3.)*(1-.35*soft((i-6)/9)); a=-24*s; r=np.deg2rad(a); px,py=672,y0+10     # the head goes round on the neck, the shoulders come after
        X,Y=gx-px-70*s*m,gy-py+6*s*m; c,q=np.cos(r*m),np.sin(r*m); ux,uy=px+X*c-Y*q,py+X*q+Y*c; uy=shut(L,ux,uy); fig=cv2.remap(L['fig'],ux.astype(np.float32),uy.astype(np.float32),cv2.INTER_LINEAR)
        fly=soft((i-3)/(n-4)); z=lerp(1.32,1.24,out(i/3))*(1-fly)+.62*fly; jx,jy=shake(i,22*max(0,1-i/7),9)
        cam=mat((672,300),-7*out(i/3)-17*fly,z,(672+60*out(i/3)+70*fly+jx,330+jy)); low=min((cam@np.array([x,SH-4,1]))[1] for x in L['foot']); cam=mat((0,0),0,1,(0,max(0,SH+8-low)))@cam; far=mat(C,4*out(i/4),lerp(1.35,1.02,out(i/n)),(C[0]+jx*.6,C[1]+jy*.6)); f=put(None,L['bg'],far); f=zoomblur(f,n=17,k=.2*(1-i/n)+.12)
        if i<4: f=put(f,fig*np.array([1,1,1,.4],np.float32),mat((0,0),0,1,(-46+i*10,6))@cam)
        f=put(f,fig,cam); p=(BASE@cam@np.array([L['cx']-15,y0-70,1]))[:2]
        if i==0: g=f.mean(2,keepdims=True); f=np.where(g>.42,1.,.04)*np.ones(3); r_=rays(1,p,60,.12,1.8); f=f*(1-r_)+0*r_
        elif i<10: k=(i-1)/9; f=ring(f,p,30+560*out(k),30*(1-k)+1,(1,1,1),.95*(1-k*.7),4) if i>1 else f; mm=rays(i//2,p,46,.36+.2*k,1.2)*(1-k)*.9; f=f*(1-mm)+mm; f=shards(f,p,k,8,col) if i>2 else f
        F.append(f)
    return F,hit
MOVES=dict(B=guard,G=throw,T=take)
if __name__=='__main__':
    for k in sys.argv[4:] or ARM:
        L=layers(k)
        for q,fn in MOVES.items():
            F,_=fn(L); p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-crf','6','-preset','veryfast','-pix_fmt','yuv444p',f'{OUT}/{k}-{NAME[q]}.mp4'],stdin=subprocess.PIPE); p.communicate(b''.join((f.clip(0,1)*255).astype(np.uint8).tobytes() for f in F)); print(k,NAME[q],len(F),flush=True)
