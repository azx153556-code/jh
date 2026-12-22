import numpy as np, scipy.signal as sg, subprocess, wave, tempfile, os
from pathlib import Path
R=32000; rng=np.random.default_rng(20261016)
out=Path('public/myeongseong/audio');out.mkdir(parents=True,exist_ok=True)
def t(d):return np.arange(round(R*d))/R
def noise(d,lo=0,hi=0):
 n=rng.normal(0,1,len(t(d)))
 if lo and hi:sos=sg.butter(3,[lo,hi],fs=R,btype='bandpass',output='sos')
 elif lo:sos=sg.butter(3,lo,fs=R,btype='highpass',output='sos')
 elif hi:sos=sg.butter(3,hi,fs=R,btype='lowpass',output='sos')
 else:return n
 n=sg.sosfilt(sos,n);return n/(np.std(n)+1e-9)
def tone(d,f,decay=0):
 tt=t(d);return np.sin(2*np.pi*f*tt)*np.exp(-tt*decay)
def env(d,attack=.008,decay=.12):
 tt=t(d);return np.minimum(1,tt/attack)*np.exp(-tt/decay)
def event(x,at,y,amp=1):
 j=int(at*R); k=min(len(y),len(x)-j)
 if k>0:x[j:j+k]+=amp*y[:k]
def reverb(x,delays=[.07,.13,.22,.37],amps=[.25,.16,.09,.05]):
 y=x.copy()
 for dt,a in zip(delays,amps):
  j=int(dt*R);y[j:]+=x[:-j]*a
 return y
def drip(d=.7):
 tt=t(d);f=1200*np.exp(-tt*19)+320
 return (np.sin(2*np.pi*np.cumsum(f)/R)*.7+noise(d,800,4800)*.08)*env(d,.004,.09)
def thud(d=.5):
 return (noise(d,35,180)*.6+tone(d,57,13)*.5+noise(d,160,950)*.16)*env(d,.008,.11)
def bell(d=3):
 return sum(tone(d,f,decay)*a for f,decay,a in [(615,1.6,.6),(1217,2.5,.28),(1841,3.3,.17),(2420,4,.07)])*np.minimum(1,t(d)/.012)
def save(n,x,loop=False,peak=.65):
 x=np.nan_to_num(x);d=len(x)/R
 # soften loop seam, no hard edges; short ramps on one-shots
 fade=int(R*(.15 if loop else .025))
 x[:fade]*=np.linspace(0,1,fade);x[-fade:]*=np.linspace(1,0,fade)
 x=x/(np.max(np.abs(x))+1e-9)*peak
 # subtle stereo diffusion
 right=np.r_[np.zeros(101),x[:-101]]*.88+x*.12
 stereo=np.column_stack([x,right]);pcm=(np.clip(stereo,-1,1)*32767).astype('<i2')
 with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
  with wave.open(tmp.name,'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes(pcm.tobytes())
  subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp.name,'-codec:a','libmp3lame','-b:a','96k',str(out/(n+'.mp3'))],check=True)
# ambience loops. All deliberately distinct.
d=24;tt=t(d)
rain=noise(d,140,6500)*.22+noise(d,30,260)*.07
rain*=.8+.16*np.sin(2*np.pi*tt/9)+.06*np.sin(2*np.pi*tt/2.7)
for at in rng.uniform(.1,d-.5,100):event(rain,at,drip(.25),rng.uniform(.025,.11))
event(rain,14,noise(4,25,130)*env(4,.5,1.8),.16);save('rain',rain,True,.58)
hall=noise(d,30,380)*.035+noise(d,240,1300)*.012
for at in [2.3,6.9,11.85,18.4,22.6]:event(hall,at,reverb(drip()),.22)
hall+=tone(d,57)*.009;save('hall',hall,True,.36)
classroom=noise(d,35,310)*.025
for at in [3.3,11,18.2]:event(classroom,at,noise(1.9,90,720)*env(1.9,.12,.64),.10)
save('classroom',classroom,True,.34)
office=noise(d,110,1500)*.016
for at in [1.5,7.4,18.6,22.1]:event(office,at,noise(.91,330,3700)*env(.91,.05,.18),.059)
save('office',office,True,.29)
electric=noise(d,40,210)*.023+tone(d,60)*.023+tone(d,120)*.01
electric*=.88+.12*np.sin(2*np.pi*tt/3.9);save('electric',electric,True,.30)
tape=noise(d,400,5100)*.027+tone(d,94)*.013
for at in [4.5,16,20.8]:event(tape,at,noise(.4,900,5400)*env(.4,.01,.13),.095)
save('tape-room',tape,True,.29)
storage=noise(d,30,190)*.024
for at in [5,13.2,20.4]:event(storage,at,reverb(noise(1.4,90,900)*env(1.4,.22,.45)),.08)
save('storage',storage,True,.30)
exit=noise(d,100,2000)*(.032+.011*np.sin(2*np.pi*tt/7))
save('exit',exit,True,.25)
# original underscore, sparse dissonant textures
for n,tones,d in [('opening',[43.65,65.4,87.3,130.81],34),('unease',[49,73.4,104,147.8],29),('climax',[41.2,58.2,82.4,92.5],24),('end',[110,164.81,220,261.63],32)]:
 tt=t(d);x=np.zeros_like(tt)
 for i,f in enumerate(tones):
  freq=f+(i*.35);phase=.008*np.sin(2*np.pi*tt/(6+i))
  x+=np.sin(2*np.pi*freq*tt+phase)*(.04/(i+1))*(.34+.66*np.sin(np.pi*tt/d)**2)
 if n=='climax':
  for at in np.arange(1,d-1,1.8):event(x,at,thud(),.035)
 if n=='end':
  for at,f in [(3,330),(9,293.66),(16,261.63),(23,220)]:event(x,at,tone(5,f,.8)*np.minimum(1,t(5)/.11),.025)
 save(n,x,True,.34)
def fx(n,x,peak=.63):save(n,reverb(x),False,peak)
x=np.zeros_like(t(1.2))
for a in [.05,.21,.42]:event(x,a,noise(.25,750,6600)*env(.25,.014,.09),.35)
fx('paper',x,.32)
fx('metal',(noise(.52,400,6100)*.22+tone(.52,1390,14)*.12)*env(.52,.006,.12),.38)
fx('radio',noise(.85,700,4500)*env(.85,.019,.25),.35)
fx('gate',noise(1.9,90,1800)*env(1.9,.18,.75)+tone(1.9,126,2)*.11,.46)
fx('bell',bell(3.6),.48)
fx('quiet-bell',bell(3.4),.24)
x=np.zeros_like(t(2.8))
for a in [.05,.72,1.43,2.14]:event(x,a,thud(),.7)
fx('steps',x,.44)
fx('tap',noise(.15,600,4000)*env(.15,.004,.032),.23)
x=np.zeros_like(t(1.8));event(x,.14,noise(.7,75,900)*env(.7,.1,.34),.5);event(x,.8,thud(),.6);fx('door',x,.40)
x=np.zeros_like(t(1.3))
for a in [.12,.73]:event(x,a,noise(.11,400,3000)*env(.11,.004,.03),.2)
fx('clock',x,.23)
x=np.zeros_like(t(1.5));event(x,.04,noise(1.1,120,1400)*env(1.1,.17,.43),.4);event(x,.98,thud(),.35);fx('drawer',x,.39)
fx('chalk',noise(.62,1700,6500)*env(.62,.035,.22),.25)
fx('wood',thud(.75)+noise(.75,220,900)*env(.75,.05,.27)*.17,.37)
fx('stamp',thud(.4)*.6+noise(.4,470,1700)*env(.4,.003,.05)*.2,.35)
x=np.zeros_like(t(3));event(x,.3,noise(2.1,70,780)*env(2.1,.45,.8),.4);event(x,2,thud(),.3);fx('drag',x,.52)
x=np.zeros_like(t(.65))
for a in [.04,.22,.45]:event(x,a,noise(.13,400,4400)*env(.13,.003,.03),.3)
fx('relay',x,.35)
fx('static',noise(1.4,500,6300)*env(1.4,.02,.45),.37)
x=np.zeros_like(t(1.5));event(x,.05,noise(.25,420,4000)*env(.25,.005,.05),.3);event(x,.4,noise(.9,400,2500)*env(.9,.05,.48),.15);fx('cassette',x,.35)
x=np.zeros_like(t(2.1))
for a in [.03,.49,1.33]:event(x,a,thud(.55),.7)
fx('knock',x,.5)
x=np.zeros_like(t(2.4));event(x,.05,noise(1.9,550,4700)*env(1.9,.25,.55),.35);event(x,.65,tone(1.5,48,1.1),.3);fx('glass',x,.54)
x=np.zeros_like(t(2.4));event(x,.1,noise(.61,160,1400)*env(.61,.06,.14),.3);event(x,.9,noise(1.4,90,600)*env(1.4,.2,.5),.3);fx('release',x,.4)
fx('handle',noise(.8,250,4300)*env(.8,.1,.17)+thud(.8)*.2,.31)
x=np.zeros_like(t(4.7));event(x,.1,bell(3.5),.35);event(x,1.3,tone(3.3,220,.45)*np.minimum(1,t(3.3)/.3),.09);fx('resolve',x,.42)
print('generated',len(list(out.glob('*.mp3'))),'audio assets')
