"""Original stereo score and Foley for 월하의 붉은 비녀. No voice or reused recordings.
Reproducible acoustic synthesis: modal wood and metal, granular cloth/paper, plucked
string and breath-driven pipes. Exported assets are independent of other games.
"""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
import subprocess, wave
R=32000
rng=np.random.default_rng(1798)
OUT=Path('public/mystery/joseon');OUT.mkdir(exist_ok=True)
def time(s): return np.arange(round(s*R))/R
def noise(t,lo,hi):
    a=sosfilt(butter(2,[lo,hi],btype='bandpass',fs=R,output='sos'),rng.normal(0,1,len(t)))
    return a/(np.std(a)+1e-6)
def fade(t,attack=.02,release=.09):
    return np.minimum(1,t/attack)*np.minimum(1,(t[-1]-t)/release)
def pulse(t,a,d):return (1-np.exp(-t/a))*np.exp(-t/d)
def bank(t, f, ratios, gains, decays):
    return sum(g*np.sin(2*np.pi*f*r*t+0.17*i)*np.exp(-t/d) for i,(r,g,d) in enumerate(zip(ratios,gains,decays)))
def wood(s=.7,f=165):
    t=time(s);return (bank(t,f,[1,1.95,2.82,4.18],[.7,.4,.25,.14],[.08,.06,.035,.02])+.26*noise(t,250,3200)*np.exp(-t/.027))*fade(t,.003,.06)
def drum(s=1.3,f=87):
    t=time(s);p=2*np.pi*(f*t+9*(1-np.exp(-t*17))/17)
    return (.8*np.sin(p)*np.exp(-t/.17)+.28*np.sin(2.3*p)*np.exp(-t/.07)+.16*noise(t,140,1800)*np.exp(-t/.04))*fade(t,.004,.11)
def gong(s=5,f=178):
    t=time(s)
    return (bank(t,f,[1,1.43,2.03,2.96,3.31,4.17],[.5,.25,.22,.13,.07,.05],[1.9,1.5,1.31,.7,.55,.4])+.15*noise(t,550,2500)*np.exp(-t/.08))*fade(t,.025,.22)
def rustle(s=.6,lo=650,hi=7000):
    t=time(s); a=noise(t,lo,hi)
    grains=np.zeros(len(t))
    for k in range(rng.integers(4,10)):
        center=rng.uniform(.04,s-.04);width=rng.uniform(.012,.06)
        grains+=rng.uniform(.22,.75)*np.exp(-((t-center)/width)**2)
    return .25*a*grains*fade(t,.025,.03)
def creak(s=2.0,f=258):
    t=time(s); bend=f+45*np.sin(2*np.pi*.72*t)+24*np.sin(2*np.pi*2.2*t)+6*noise(t,8,50)
    phase=2*np.pi*np.cumsum(bend)/R
    return (.6*np.sin(phase)+.22*np.sin(phase*2.02)+.11*np.sin(phase*3.14)+.1*noise(t,190,1800))*(np.maximum(0,np.sin(2*np.pi*1.7*t+.3))**1.6)*fade(t,.12,.22)
def step(s=.7,mode='dirt'):
    t=time(s);low=drum(s,80 if mode=='dirt' else 119)*.45
    if mode=='wood':return low+wood(s,138)*.43
    return low+rustle(s,350,3200)*.6
def pluck(f,s=3):
    t=time(s); phase=2*np.pi*(f*t+2.5*(1-np.exp(-t*3))/3+0.08*np.sin(2*np.pi*4*t))
    x=sum(np.sin(phase*k+0.03*k*k)*np.exp(-t/(1.5/k**.63))/k**.75 for k in range(1,10))
    return (.53*x+.12*noise(t,800,4800)*np.exp(-t/.05))*fade(t,.009,.22)
def pipe(f,s=5,rough=.1):
    t=time(s); vibrato=(1-np.exp(-t/.65))*1.65*np.sin(2*np.pi*4.4*t)
    pitch=f+vibrato+np.exp(-t/.35)*(-11)+3*np.sin(2*np.pi*.6*t)+.8*noise(t,5,24)
    phase=2*np.pi*np.cumsum(pitch)/R
    # hollow bamboo-like breath, moving upper harmonics and slow phrase envelope
    x=np.sin(phase)+.24*np.sin(2*phase)+.18*np.sin(3*phase+.2)+.08*np.sin(5*phase)
    air=noise(t,500,3500)*rough
    return (.55*x+air)*fade(t,.43,.65)*(.83+.14*np.sin(2*np.pi*.26*t))
def wind(t):
    return (.015*noise(t,65,410)+.012*noise(t,300,1750))*(.54+.16*np.sin(2*np.pi*t/13)+.22*np.sin(2*np.pi*t/24))
def night(t):
    x=wind(t).copy()
    for k in np.arange(2.4,t[-1]-1,1.8):
        if rng.random()<.68:
            tt=time(.22);a=(np.sin(2*np.pi*3400*tt+.35*np.sin(2*np.pi*38*tt))+.25*np.sin(2*np.pi*4460*tt))*np.sin(np.pi*tt/tt[-1])**2
            i=round(k*R);x[i:i+len(tt)]+=.014*a
    return x
def bed(s,outdoor=False):
    t=time(s);base=night(t) if outdoor else wind(t)*.38
    return np.stack([base+.004*noise(t,140,2200),base+.004*noise(t,140,2200)],axis=1)
def put(x,at,w,g=1,pan=0,space=.16):
    start=round(at*R); n=min(len(w),len(x)-start)
    if n<=0:return
    w=w[:n]*g
    mix=np.array([np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)])
    x[start:start+n]+=w[:,None]*mix
    # restrained reflected room tails, without metallic digital reverb
    for delay,level in [(0.073,.25),(.131,.16),(.239,.11),(.351,.07)]:
        i=start+int(delay*R);m=min(n,len(x)-i)
        if m>0:x[i:i+m]+=w[:m,None]*mix[::-1]*level*space
def save(name,x,target,peak=.63,loop=True):
    x=np.nan_to_num(x)
    # loops use a short seam blend to avoid hard onset or audible pop
    if loop:
        k=int(R*.5); blend=np.linspace(0,1,k)[:,None]
        edge=x[:k]*blend+x[-k:]*(1-blend)
        x[:k]=edge;x[-k:]=edge
        # ensure final/first sample continuity
        v=(x[0]+x[-1])/2;x[:k]=x[:k]*blend+v*(1-blend);x[-k:]=x[-k:]*(1-blend)+v*blend
    else:
        f=fade(time(len(x)/R),.008,.16);x*=f[:,None]
    rms=np.sqrt(np.mean(x*x));gain=10**(target/20)/max(rms,1e-8)
    # Soft peak limiting preserves the quiet beds between stronger acoustic impacts.
    x=peak*np.tanh(x*gain/peak)
    wav=OUT/(name+'.wav')
    with wave.open(str(wav),'wb') as f:
        f.setnchannels(2);f.setsampwidth(2);f.setframerate(R);f.writeframes((x*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','96k',str(OUT/(name+'.mp3'))],check=True);wav.unlink()
    print(name,len(x)/R,round(20*np.log10(np.sqrt(np.mean(x*x))),1),flush=True)
def fabric(s=1.2):return rustle(s,250,2800)*.55
# Exactly one environment per chapter, plus separate arrival and ending.
for name in ['arrival','wedding','papers','shrine','locked','pursuit','dawn','epilogue']:
    x=bed(48,outdoor=name in ['arrival','wedding','shrine','dawn','epilogue'])
    if name in ['arrival','wedding']:
        for k in [3.6,12.4,27.6,38.2]:put(x,k,creak(1.8),.035,-.55)
        for k in [6.4,6.98,7.51,22.1,22.78,23.24,41.6]:put(x,k,step(),.055,.6)
        # muffled festive percussion outside the gate, unsettling empty interior
        for start in [13.4,32.2]:
            for j in [0,.48,1.12,1.58,2.25]:put(x,start+j,drum(1,107),.045,.72,1)
            put(x,start+2.32,gong(3,262),.025,.68,1)
    elif name=='papers':
        for k,s in [(3.4,.8),(7.5,1.7),(19.2,1.2),(35.6,1.7),(42.2,.7)]:put(x,k,rustle(s),.16,-.38,.3)
        for start in [11.6,29.4]:
            for j in range(5):put(x,start+j*.34,rustle(.25,900,5900),.055,.65,.25)
            put(x,start+2,creak(1.4,297),.045,.6)
        put(x,25.8,fabric(),.11,.5)
    elif name=='shrine':
        for k in [6.3,20.1,37.8]:put(x,k,gong(5.5,193),.043,-.62,1.7)
        for k in [11.8,27.6,40.1]:put(x,k,pipe(218,5,.27)*.64,.028,.68,1.3)
        for k in [3.3,15.3,31.4]:put(x,k,fabric(2),.10,-.47)
    elif name=='locked':
        for k,s,pan in [(2.8,1.7,-.45),(14.1,2.8,.52),(31.8,2.4,-.2)]:put(x,k,creak(s,199),.12,pan,.7)
        put(x,7.3,wood(1.1,97)+drum(1.1,64)*.8,.24,-.52,1.2)
        for start in [19.4,38.9]:
            for j in [0,.52,1.18]:put(x,start+j,wood(.7,120),.10,.45,1)
        for k in [12.2,26.3,43.1]:put(x,k,fabric(1.5),.12,.6)
    elif name=='pursuit':
        for start,n,d,pan in [(2.1,7,.65,-.7),(16.2,9,.47,.55),(32.2,12,.46,-.15)]:
            for j in range(n):put(x,start+j*d,step(.6,'wood'),.045+.011*j,pan*(1-j/n),.85)
        for k in [9.5,29.1,43.4]:put(x,k,wood(.8,185),.12,.2,.5)
        put(x,25.6,creak(2,175),.11,-.65,.65)
    else:
        for k in [7.3,25.9,39.7]:put(x,k,gong(6,227),.026,-.25,1.25)
        for k in [4.2,18.1,30.7,42.2]:
            tt=time(.85);call=np.sin(2*np.pi*np.cumsum(2300+850*np.sin(2*np.pi*tt*2))/R)*np.sin(np.pi*tt/tt[-1])**2
            put(x,k,call,.015,.52,.3)
        if name=='dawn':
            for k in [10.2,10.78,11.5,27.0,27.75]:put(x,k,step(.7,'dirt'),.067,.55)
        else:put(x,15.5,fabric(2.5),.055,-.4)
    save(name,x,-27 if name not in ['locked','pursuit'] else -24,.61)
# Original slow, sparse, non-vocal motifs; no modern synth drone or hospital samples.
for name,root,notes,starts,percussion in [
    ('score-arrival',220,[0,3,5,10,7,3],[2,11,19,29,38,46],False),
    ('score-wedding',196,[0,5,3,10,5,0],[3,12,21,31,40,47],False),
    ('score-haunting',164.81,[0,1,6,5,1,0],[1,9,18,26,36,45],True),
    ('score-pursuit',146.83,[0,3,5,1,6,0],[1,9,17,25,34,43],True),
    ('score-dawn',220,[0,5,7,10,5,3],[3,11,20,30,40,47],False),
    ('score-epilogue',261.63,[0,3,5,7,5,0],[2,11,19,28,38,46],False)]:
    x=np.zeros((R*56,2))
    for i,(note,k) in enumerate(zip(notes,starts)):
        f=root*2**(note/12)
        put(x,k,pipe(f,5.4,.155 if 'haunting' in name else .08),.085,(-.3 if i%2 else .25),.9)
        put(x,k+1.8,pluck(f/2,3.1),.075,.45,.65)
        if i%2==0:put(x,k+6,pluck(root*.75,3.7),.045,-.45,1)
    if percussion:
        for start in [5.3,16.6,28.4,42.0]:
            for j in [0,.84,2.1]:put(x,start+j,drum(1.2,75 if name=='score-haunting' else 93),.08,-.18,1)
        if name=='score-haunting':put(x,32.3,gong(7,125),.067,.44,1.3)
    save(name,x,-25,.48)
for name in ['find-paper','find-object','find-testimony','find-field','shock','solve']:
    x=np.zeros((R*(4 if name=='shock' else 2),2))
    if name=='find-paper':put(x,.05,rustle(1),.60,-.15)
    elif name=='find-object':put(x,.05,fabric(.62),.35,-.12);put(x,.45,wood(.7,405),.28,.12)
    elif name=='find-testimony':put(x,.07,fabric(.8),.38,.2);put(x,.64,pluck(330,1.2),.24,-.18)
    elif name=='find-field':put(x,.07,step(.7,'wood'),.54,.15);put(x,.52,creak(.85,385),.22,-.22)
    elif name=='shock':put(x,.06,wood(1.1,93)+drum(1.1,68)*.8,.48,-.25,1.3);put(x,.16,pipe(360,2.6,.35),.20,.55,1.3);put(x,.5,gong(3.3,144),.24,-.1,1.1)
    else:put(x,.08,wood(.6,196),.29,-.15);put(x,.27,pluck(294,1.5),.43,.2);put(x,.63,pluck(392,1.1),.20,-.2)
    save(name,x,-20 if name!='shock' else -19,.60,False)
