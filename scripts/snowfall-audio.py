import numpy as np, scipy.signal as sg, subprocess, wave, tempfile
from pathlib import Path
R=32000;rng=np.random.default_rng(241226)
out=Path('public/snowfall/audio');out.mkdir(parents=True,exist_ok=True)
def t(d):return np.arange(round(R*d))/R
def tone(d,f,dec=0):a=t(d);return np.sin(2*np.pi*f*a)*np.exp(-a*dec)
def noise(d,l,h):
 x=rng.normal(0,1,len(t(d)));y=sg.sosfilt(sg.butter(3,[l,h],fs=R,btype='bandpass',output='sos'),x);return y/(np.std(y)+1e-9)
def env(d,a=.015,k=6):tt=t(d);return np.minimum(1,tt/a)*np.exp(-k*tt)
def ev(x,a,y,g=1):
 i=int(a*R);n=min(len(y),len(x)-i)
 if n>0:x[i:i+n]+=g*y[:n]
def save(n,x,loop=False,peak=.45):
 x=np.nan_to_num(x);f=min(len(x)//4,int(R*(.12 if loop else .02)));x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f)
 x=x/(np.max(np.abs(x))+1e-10)*peak
 delay=113;y=np.r_[np.zeros(delay),x[:-delay]]*.16+x*.84
 with tempfile.NamedTemporaryFile(suffix='.wav') as temp:
  with wave.open(temp.name,'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.column_stack([x,y])*32767).astype('<i2').tobytes())
  subprocess.run(['ffmpeg','-y','-loglevel','error','-i',temp.name,'-c:a','libmp3lame','-b:a','96k',str(out/(n+'.mp3'))],check=True)
def crackle(d):
 x=noise(d,130,1300)*.025
 for a in rng.uniform(0,d-.1,int(d*12)):
  z=noise(.09,300,7500)*env(.09,.002,35)*rng.uniform(.04,.14);ev(x,a,z)
 return x
def kick(d=.4):return (.65*noise(d,40,220)+tone(d,75,11)*.2)*env(d,.008,9)
d=24;tt=t(d)
for name,lo,hi,f in [('wind',70,3400,39),('lobby',75,950,55),('hall',45,500,47),('utility',50,850,60),('office',90,800,87),('dining',100,1400,94),('service',60,730,46),('storage',40,410,42),('security',85,1200,63)]:
 x=noise(d,lo,hi)*(.09+.027*np.sin(tt*1.2))+tone(d,f)*.018
 if name=='wind':x=noise(d,70,2500)*(.14+.11*np.sin(tt*.67)**2)+tone(d,38)*.02
 if name=='lobby':x=x*.4+crackle(d)*.6
 if name=='dining':
  for a in [2.1,9.9,18.4]:ev(x,a,tone(.4,1820,15)*.035)
 if name=='utility':x+=tone(d,120)*.022
 if name=='security':x+=noise(d,1500,3200)*.008
 save(name,x,True,.28 if name!='wind' else .47)
def freq(m):return 440*2**((m-69)/12)
def piano(d,m):
 f=freq(m);return sum(tone(d,f*h,1.8*h)*a for h,a in [(1,.7),(2,.19),(3,.07),(4,.04)])*env(d,.015,.3)
# public-domain carol, gentle original arrangement of Silent Night and Jingle Bells
melody=[(67,1.5),(69,.5),(67,1),(64,3),(67,1.5),(69,.5),(67,1),(64,3),(74,2),(74,1),(71,3),(72,2),(72,1),(67,3),(69,2),(69,1),(72,1.5),(71,.5),(69,1),(67,1.5),(69,.5),(67,1),(64,3),
(64,1),(64,1),(64,2),(64,1),(64,1),(64,2),(64,1),(67,1),(60,1),(62,1),(64,3),(65,1),(65,1),(65,1),(65,1),(65,1),(64,1),(64,1),(64,1),(64,1),(62,1),(62,1),(64,1),(62,2),(67,2)]
beat=.66;length=sum(v for _,v in melody)*beat+3;x=np.zeros_like(t(length));a=0
for i,(m,v) in enumerate(melody):
 ev(x,a,piano(min(3,v*beat+1.4),m),.26)
 if i%3==0:ev(x,a,piano(2,48+(i//6%3)*5),.11);ev(x,a,piano(2,55+(i//6%3)*5),.05)
 a+=v*beat
save('carol',x,True,.35)
for name,notes in [('piano',[57,60,64,59,55,62]),('closing',[60,64,67,65,62,60]),('tension',[45,48,50,43,46,41])]:
 d=32;x=np.zeros_like(t(d));tt=t(d)
 for j,m in enumerate(notes):ev(x,1+j*4.9,piano(4.6,m),.09 if name!='tension' else .028)
 if name=='tension':
  for m in [33,40,45]:x+=(tone(d,freq(m))+.12*tone(d,freq(m)*2.01))*.012*(.2+.8*np.sin(tt*.19)**2)
 save(name,x,True,.31)
def rustle(d,l,h):return noise(d,l,h)*env(d,.03,4)
def multi(d,events):
 x=np.zeros_like(t(d))
 for a,y,g in events:ev(x,a,y,g)
 return x
fx={
'paper':multi(1.2,[(.02,rustle(.45,700,5600),.7),(.48,rustle(.58,500,4000),.4)]),
'key':multi(1.0,[(.1,tone(.38,2180,18)+tone(.38,3301,23)*.4,.45),(.38,kick(.3),.35)]),
'bell':sum(tone(2.2,f,dec)*g for f,dec,g in [(1046,2,.5),(2103,3,.24),(3170,5,.1)]),
'phone':multi(1.8,[(.06,tone(.2,520,3)+tone(.2,660,3),.3),(.32,tone(.2,520,3)+tone(.2,660,3),.3),(.9,rustle(.45,600,3400),.37)]),
'linecut':multi(.9,[(0,noise(.26,1500,5000)*env(.26,.004,2),.4),(.28,kick(.2),.2)]),
'windgust':noise(3,110,3600)*np.sin(np.pi*t(3)/3)**2,
'fire':crackle(1.5),
'door':multi(1.8,[(.04,noise(.8,110,1200)*env(.8,.09,2),.5),(.91,kick(.5),.8)]),
'knock':multi(1.65,[(a,kick(.28),.7) for a in [.07,.46,.94]]),
'footstep':multi(2.1,[(a,kick(.36)+rustle(.36,200,950)*.16,.8) for a in [.12,.58,1.08,1.63]]),
'static':noise(.9,1400,6500)*env(.9,.006,5),
'radio':multi(1.0,[(.04,tone(.17,1200,3),.3),(.22,noise(.3,600,3500)*env(.3,.01,6),.36),(.65,tone(.12,900,5),.3)]),
'keyboard':multi(1.1,[(a,rustle(.09,900,6300),.36) for a in [.03,.16,.25,.41,.62,.81]]),
'chair':noise(1.3,120,1100)*env(1.3,.11,2),
'cutlery':multi(1.2,[(a,tone(.4,f,11)+tone(.4,f*1.74,15)*.6,.3) for a,f in [(.04,1600),(.3,2300),(.65,1900)]]),
'cart':noise(2.2,110,920)*(.35+.3*np.sin(t(2.2)*21)**2)*env(2.2,.18,.7),
'drawer':multi(1.5,[(.1,noise(.7,90,1200)*env(.7,.06,2),.6),(.8,kick(.36),.6)]),
'camera':multi(.6,[(.01,rustle(.1,800,6500),.8),(.14,kick(.28),.36)]),
'hum':tone(1.6,60)*env(1.6,.18,1)+tone(1.6,120)*.3*env(1.6,.18,1),
'tick':multi(1.2,[(.03,rustle(.06,1200,5500),.65),(.68,rustle(.06,1200,5500),.55)]),
'cloth':noise(1.4,350,2600)*env(1.4,.2,2),
'clatter':multi(1.5,[(.04,kick(.45),.7),(.19,tone(.8,1580,9),.3),(.36,kick(.3),.45)])
}
for n,x in fx.items(): save(n,x,False,.43)
print('Generated',len(fx)+13,'distinct hotel audio cues')
