"""Original procedural atmospheric scores and Foley, with existing credited ambience samples."""
from pathlib import Path
import numpy as np, subprocess, wave
from scipy.signal import butter,sosfilt
R=22050; rng=np.random.default_rng(20261220); out=Path('public/mystery'); out.mkdir(exist_ok=True)
def noise(n,lo=40,hi=1600):
 x=rng.normal(0,1,n)
 return sosfilt(butter(2,[lo,hi],btype='bandpass',fs=R,output='sos'),x)
def env(t,attack=.15,decay=3):
 return (1-np.exp(-t/attack))*np.exp(-t/decay)
def sample(file,n):
 raw=subprocess.check_output(['ffmpeg','-v','error','-i',file,'-f','f32le','-ac','1','-ar',str(R),'-'])
 a=np.frombuffer(raw,dtype=np.float32); return np.resize(a,n)
def tone(n,f,decay=.5,attack=.01):
 t=np.arange(n)/R
 return np.sin(2*np.pi*f*t)*env(t,attack,decay)
def hit(n,f):
 t=np.arange(n)/R
 return (tone(n,f,.34)+.45*tone(n,f*1.73,.48)+.25*tone(n,f*2.64,.23)+.2*noise(n,90,1300)*np.exp(-t*9))
def add(x,t,w,g=1):
 i=int(t*R); end=min(len(x),i+len(w)); x[i:end]+=w[:end-i]*g
def save(name,x,peak=.45,loop=True):
 x=np.nan_to_num(x); x=x/max(np.max(abs(x)),.0001)*peak
 n=len(x); ramp=min(n//2,int(R*.35)); x[:ramp]*=np.linspace(0,1,ramp); x[-ramp:]*=np.linspace(1,0,ramp)
 wav=out/(name+'.wav')
 with wave.open(str(wav),'wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes((x*32767).astype('<i2').tobytes())
 subprocess.run(['ffmpeg','-v','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','96k',str(out/(name+'.mp3'))],check=True);wav.unlink()
n=R*28;t=np.arange(n)/R
low=noise(n,35,400); low=low/max(np.max(abs(low)),.001)
for name,base in [('rain','public/audio/rain.mp3'),('shop',None),('bell',None),('flood','public/audio/ward/storm.mp3'),('metal',None),('final',None),('hanok','public/audio/ward/wind.mp3'),('paper',None),('wind','public/audio/ward/wind.mp3'),('knock',None),('escape',None),('resolve',None)]:
 x=.085*low*(.6+.35*np.sin(2*np.pi*t/9))
 if base: x+=sample(base,n)*(.6 if name=='rain' else .28)
 if name in ['rain','shop','flood','metal']: x+=.014*noise(n,90,2100)
 if name=='shop': 
  x+=.008*np.sin(2*np.pi*60*t)*(1+.5*np.sin(2*np.pi*.61*t))
  for k in [6.4,11,17.4,24]: add(x,k,hit(R//2,530),.018)
 if name=='bell':
  for k in [6,9,12]: add(x,k,hit(R*4,119),.10)
 if name=='flood':
  x+=.13*noise(n,80,500)*(.5+.45*np.sin(2*np.pi*t/8))
  for k in [4.1,14,22.2]: add(x,k,hit(R*2,61),.065)
 if name=='metal':
  for k in [5,10.4,13.5,21.8]: add(x,k,hit(R*2,88),.075)
 if name=='final':
  for k in [9,12,15]: add(x,k,hit(R*4,105),.085)
 if name in ['hanok','wind','resolve']:
  x+=.036*noise(n,130,1800)*(.55+.44*np.sin(2*np.pi*t/7))
  for k in [5.2,18,23.5]: add(x,k,hit(R,175),.025)
 if name=='paper':
  for k in [4.5,12.2,20]: add(x,k,noise(R//2,160,3700)*np.hanning(R//2),.09)
 if name=='knock':
  for k in [7,7.37,7.81,19,19.41,19.85]: add(x,k,hit(R//2,91),.095)
 if name=='escape':
  for k in [4,4.6,5.2,11,11.5,12.2,21.4]: add(x,k,hit(R//2,86),.085)
 save(name,x,.25 if name in ['paper','shop','resolve'] else .39)
# Distinct original atmospheric scores, no vocals; breathy reed-like tones and plucked strings are synthetic.
for name in ['muyeon-score','binyeo-score','muyeon-end','binyeo-end']:
 n=R*36;t=np.arange(n)/R;x=np.zeros(n)
 ancient='binyeo' in name; ending='end' in name
 root=146.83 if ancient else 65.41
 for f,g in [(root,.15),(root*1.5,.06),(root*2.007,.04)]:
  x+=g*np.sin(2*np.pi*f*t+.3*np.sin(2*np.pi*.17*t))*np.sin(np.pi*t/36)**1.5
 # measured melodic progression against a slow ambient drone; different palettes
 scale=[0,3,5,7,10,7] if ancient else [0,1,7,3,6,1]
 if ending: scale=[0,5,7,10,7,5]
 for k,note in enumerate(scale):
  start=2+k*5.1; tt=np.arange(R*5)/R;f=root*(2 if ancient else 4)*2**(note/12)
  if ancient:
   w=(np.sin(2*np.pi*f*tt+.65*np.sin(2*np.pi*4.7*tt))+.23*np.sin(2*np.pi*f*2*tt))*env(tt,.46,2.1)*.14
   w+=.018*noise(len(tt),450,2100)*env(tt,.42,1.6)
  else:w=(tone(len(tt),f,1.9,.25)+.42*tone(len(tt),f*1.501,2.3,.74))*.10
  add(x,start,w)
 save(name,x,.29)
for name,f,g in [('find',420,.23),('solve',330,.26),('shock',73,.36)]:
 n=int(R*1.6);x=hit(n,f);save(name,x,g,False)
