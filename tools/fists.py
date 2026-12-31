"""The far fist of a still, four times as large, for tools/pose-puppet.py: it comes right up to the camera.
python3 tools/fists.py <RealESRGAN_x4plus_anime_6B.pth, from the releases of github.com/xinntao/Real-ESRGAN> <folder with <id>.png> ids
FIST: the middle of it in each still. Needs torch, numpy and Pillow"""
import torch,numpy as np,sys
from PIL import Image
from torch import nn; import torch.nn.functional as F
class R(nn.Module):
    def __init__(s,n=64,g=32):
        super().__init__()
        for i in range(5): setattr(s,f'conv{i+1}',nn.Conv2d(n+i*g,g if i<4 else n,3,1,1))
    def forward(s,x):
        L=[x]
        for i in range(4): L.append(F.leaky_relu(getattr(s,f'conv{i+1}')(torch.cat(L,1)),.2))
        return s.conv5(torch.cat(L,1))*.2+x
class RR(nn.Module):
    def __init__(s): super().__init__(); s.rdb1,s.rdb2,s.rdb3=R(),R(),R()
    def forward(s,x): return s.rdb3(s.rdb2(s.rdb1(x)))*.2+x
class N(nn.Module):
    def __init__(s):
        super().__init__(); c=lambda a,b:nn.Conv2d(a,b,3,1,1); s.conv_first=c(3,64); s.body=nn.Sequential(*[RR() for _ in range(6)]); s.conv_body=c(64,64); s.conv_up1=c(64,64); s.conv_up2=c(64,64); s.conv_hr=c(64,64); s.conv_last=c(64,3)
    def forward(s,x):
        f=s.conv_first(x); f=f+s.conv_body(s.body(f)); l=lambda q:F.leaky_relu(q,.2)
        for k in (s.conv_up1,s.conv_up2): f=l(k(F.interpolate(f,scale_factor=2,mode='nearest')))
        return s.conv_last(l(s.conv_hr(f)))
torch.set_grad_enabled(False); torch.set_num_threads(2); M=N(); M.load_state_dict(torch.load(sys.argv[1],map_location='cpu',weights_only=True)['params_ema']); M.eval()
def up(im):
    h,w=im.shape[:2]; o=np.zeros((h*4,w*4,3),np.uint8); T=224; P=12
    for y in range(0,h,T):
        for x in range(0,w,T):
            a,b,c,d=max(0,y-P),min(h,y+T+P),max(0,x-P),min(w,x+T+P); q=M(torch.from_numpy(im[a:b,c:d,::-1].copy()).permute(2,0,1)[None].float()/255)[0].permute(1,2,0).numpy()[...,::-1]; ye,xe=min(h,y+T),min(w,x+T); o[y*4:ye*4,x*4:xe*4]=(q[(y-a)*4:(ye-a)*4,(x-c)*4:(xe-c)*4].clip(0,1)*255+.5).astype(np.uint8)
    return o
FIST=dict(gus=(188,202),yas=(226,305),bk=(306,195),hass=(215,302),ahmz=(265,245),mo=(285,395),wishah=(480,160),aliab=(185,215),scribz=(235,250),pun=(188,195),punx=(185,190))
if __name__=='__main__':
    for i in sys.argv[3:]:
        im=np.array(Image.open(f'{sys.argv[2]}/{i}.png').convert('RGB'))[...,::-1]; x,y=FIST[i]; a,b=max(0,x-150),max(0,y-150); q=im[b:y+150,a:x+150].copy(); Image.fromarray(up(q)[...,::-1]).save(f'{sys.argv[2]}/{i}-fist.png'); open(f'{sys.argv[2]}/{i}-fist.txt','w').write(f'{a} {b}'); print(i,flush=True)
