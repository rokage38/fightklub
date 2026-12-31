"""Brings every voice line to the same tone and loudness (-20 LUFS), so one level in engine/audio.js suits them all. Needs ffmpeg and numpy.
The recordings are thin (nothing above 7 kHz) with some hiss, so go easy: a lot of EQ, squeezing and limiting brings the hiss and the fizz up with the voice, which is what was wrong with the first set"""
import subprocess,numpy as np,re
SRC=dict(gomad0=0,gomad1=1,cheeky0=2,cheeky1=3,tosser0=4,gotyou0=5,getover0=6)
B=[(0,120),(120,300),(300,800),(800,2500),(2500,6000)];T=[-20,-7.5,-4,-4.5,-10.5]   # the balance every line is brought to
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout,np.float32)
def bands(x):
    S=np.abs(np.fft.rfft(x))**2;q=np.fft.rfftfreq(len(x),1/44100);t=S.sum();return [10*np.log10(S[(q>=a)&(q<b)].sum()/t+1e-9) for a,b in B]
def lufs(f):
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','apad=pad_dur=1,ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
for n,i in SRC.items():
    src=f'/mnt/project-files/friends-fighter/voices/escape-the-house-pun-{i}.mp3';g=[max(-5,min(4,(t-b)*.6)) for b,t in zip(bands(rd(src)),T)]
    eq=f"highpass=f=95,afftdn=nr=9:nf=-38:tn=1,equalizer=f=200:t=o:w=1.3:g={g[1]:.1f},equalizer=f=500:t=o:w=1.4:g={g[2]:.1f},equalizer=f=1500:t=o:w=1.6:g={g[3]:.1f},equalizer=f=3600:t=o:w=1.3:g={min(g[4],1.5):.1f},equalizer=f=3100:t=o:w=.7:g=-1.5,lowpass=f=7200"
    cut="silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,afade=d=0.09,areverse,afade=d=0.012"
    chain=f"{cut},{eq},acompressor=threshold=-20dB:ratio=2:attack=12:release=160:knee=6"
    subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-af',chain,'-ar','44100','/tmp/vx-a.wav'],check=True)
    gain=0
    for _ in range(4):
        subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/vx-a.wav','-af',f'volume={gain:.2f}dB,alimiter=limit=.84:attack=2:release=60:level=0','-ar','44100','/tmp/vx-b.wav'],check=True); gain+=-20-lufs('/tmp/vx-b.wav')
    out=f'snd/pun-{n}.mp3';subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/vx-b.wav','-ac','1','-b:a','160k',out],check=True)
    print(n,[round(v,1) for v in g],'->',lufs(out),[round(v,1) for v in bands(rd(out))])
