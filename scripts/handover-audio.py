import numpy as np, scipy.signal as sg, subprocess, wave, tempfile, os
from pathlib import Path
R=32000; rng=np.random.default_rng(20261222)
out=Path('public/handover/audio');out.mkdir(parents=True,exist_ok=True)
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
d=20;tt=t(d)
for n,low,high,f in [('station',80,950,59),('corridor',32,520,44),('room',65,340,71),('breakroom',100,1300,83),('archive',45,620,48),('office',90,850,97),('wind',90,3700,31)]:
 x=noise(d,low,high)*(.12+.035*np.sin(2*np.pi*tt/6.7))+tone(d,f)*.018
 if n=='wind':x*=.65+.3*np.sin(2*np.pi*tt/8.9)
 save(n,x,True,.27 if n!='wind' else .42)
for n,freqs in [('opening',[55,82.41,110,138.6]),('dread',[38,51,77,103]),('closing',[146.83,220,293.66,369.99])]:
 d=30;tt=t(d);x=np.zeros_like(tt)
 for i,f in enumerate(freqs):x+=tone(d,f)*(.03/(i+1))*(.35+.65*np.sin(np.pi*tt/(d-i))**2)
 if n=='closing':
  for a,f in [(2,440),(8,369.99),(15,293.66),(22,220)]:event(x,a,tone(5,f,.65)*np.minimum(1,t(5)/.1),.035)
 save(n,x,True,.28)
def fx(n,x,p=.4):save(n,reverb(x,[.035,.097,.19],[.14,.08,.04]),False,p)
def pulses(n,seq,peak=.4,old=False):
 x=np.zeros_like(t(seq[-1][0]+1.3))
 for a,f in seq:
  y=(tone(.67,f,3)+tone(.67,f*1.98,5)*(.46 if old else .12))*np.minimum(1,t(.67)/.018)
  event(x,a,y,.6)
 fx(n,x,peak)
pulses('call-old',[(.01,733),(.83,719)],.46,True)
pulses('call-faint',[(.02,721),(1.02,704)],.24,True)
pulses('call-double',[(.02,1046),(.23,1397)],.38)
pulses('phone',[(.03,880),(.27,990),(.85,880),(1.09,990)],.31)
for n,lo,hi,num,dur,peak in [('paper',850,5800,3,.28,.29),('keyboard',700,4900,5,.12,.25),('tap',450,2900,1,.12,.22),('metal',900,6300,2,.32,.34),('handle',350,3700,2,.3,.33)]:
 x=np.zeros_like(t(.15+num*dur))
 for a in np.arange(num)*dur:event(x,a,noise(dur,lo,hi)*env(dur,.015,.075),.5)
 fx(n,x,peak)
x=np.zeros_like(t(2.3))
for a in [.07,.62,1.19,1.78]:event(x,a,thud(.42),.65)
fx('steps',x,.35)
x=noise(2.6,95,920)*(.6+.2*np.sin(2*np.pi*t(2.6)*8))*env(2.6,.25,.85)+tone(2.6,167,1.3)*.08;fx('wheel',x,.33)
x=np.zeros_like(t(1.5));event(x,.1,noise(.72,110,1000)*env(.72,.1,.26),.3);event(x,.89,thud(.45),.55);fx('door',x,.36)
