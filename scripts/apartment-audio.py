"""2시 17분 original acoustic Foley and cinematic stereo score; no reused samples or voice."""
from pathlib import Path
import numpy as np, subprocess, wave
from scipy.signal import butter,sosfilt
R=32000
rng=np.random.default_rng(217)
out=Path('public/apartment/audio');out.mkdir(parents=True,exist_ok=True)
def t(s):return np.arange(round(R*s))/R
def noise(tt,lo,hi):
 x=sosfilt(butter(2,[lo,hi],btype='bandpass',fs=R,output='sos'),rng.standard_normal(len(tt)))
 return x/(np.std(x)+1e-8)
def fade(tt,a=.03,b=.1):return np.minimum(1,tt/a)*np.minimum(1,(tt[-1]-tt)/b)
def tone(tt,f):return np.sin(2*np.pi*f*tt)
def thud(s=.9,hard=False):
 tt=t(s);return ((.7*tone(tt,57 if hard else 82)+.25*tone(tt,126))*np.exp(-tt*13)+noise(tt,120,2200)*.32*np.exp(-tt*31))*fade(tt,.004,.1)
def click(s=.3): 
 tt=t(s);return (noise(tt,500,6500)*.42+tone(tt,1030)*.1)*np.exp(-tt*24)*fade(tt,.002,.06)
def bell(s=2.8,base=554):
 tt=t(s);return (tone(tt,base)*.5*np.exp(-tt/.9)+tone(tt,base*1.498)*.23*np.exp(-tt/.6)+tone(tt,base*2.017)*.065*np.exp(-tt/.24))*fade(tt,.009,.18)
def phone(s=1.2):
 tt=t(s);g=(.5+.5*tone(tt,18))**1.8;return (tone(tt,744)+.48*tone(tt,1091))*.32*g*fade(tt,.025,.12)
def scrape(s=2.7,metal=True):
 tt=t(s);f=(260 if metal else 180)+75*np.sin(2*np.pi*.7*tt)+18*noise(tt,5,43)
 ph=2*np.pi*np.cumsum(f)/R;g=np.maximum(0,np.sin(2*np.pi*1.1*tt+.6))**1.35
 return (.26*np.sin(ph)+.1*np.sin(2.17*ph)+.20*noise(tt,200,2800))*g*fade(tt,.12,.28)
def rustle(s=1.2):
 tt=t(s);a=noise(tt,450,6500);e=sum(np.exp(-((tt-rng.uniform(.06,s-.06))/rng.uniform(.018,.09))**2) for _ in range(9))
 return .12*a*e*fade(tt,.02,.04)
def wind(tt):return (.013*noise(tt,45,420)+.008*noise(tt,300,1600))*(.65+.22*tone(tt,1/14)+.12*tone(tt,1/31))
def bed(s,kind):
 tt=t(s);w=wind(tt)*(1 if kind in ['arrival','dawn'] else .34)
 if kind in ['guard','control','hall','lift']:w+=.0035*tone(tt,59.8)*(1+.21*tone(tt,.72))+.002*noise(tt,450,4200)
 if kind=='basement':w+=.006*noise(tt,100,640)
 return np.stack([w+.0027*noise(tt,80,2000),w+.0027*noise(tt,80,2000)],axis=1)
def put(x,at,w,g=1,pan=0,space=.5):
 i=round(at*R);n=min(len(w),len(x)-i)
 if n<=0:return
 w=w[:n]*g;mix=np.array([np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)])
 x[i:i+n]+=w[:,None]*mix
 for d,l in [(0.043,.25),(0.091,.19),(.173,.13),(.297,.11),(.473,.07),(.752,.03)]:
  j=i+round(d*R);m=min(n,len(x)-j)
  if m>0:x[j:j+m]+=w[:m,None]*mix[::-1]*space*l
def save(name,x,db=-25,peak=.63,loop=True):
 if loop:
  k=R//2;g=np.linspace(0,1,k)[:,None];edge=x[:k]*g+x[-k:]*(1-g);x[:k]=edge;x[-k:]=edge;v=(x[0]+x[-1])/2;x[:k]=x[:k]*g+v*(1-g);x[-k:]=x[-k:]*(1-g)+v*g
 else:x*=fade(t(len(x)/R),.004,.18)[:,None]
 rms=np.sqrt(np.mean(x*x));x=peak*np.tanh(x*(10**(db/20)/(rms+1e-9))/peak)
 w=out/(name+'.wav')
 with wave.open(str(w),'wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(R);f.writeframes((x*32767).astype('<i2').tobytes())
 subprocess.run(['ffmpeg','-v','error','-y','-i',str(w),'-c:a','libmp3lame','-b:a','96k',str(out/(name+'.mp3'))],check=True);w.unlink();print(name,flush=True)
for kind in ['arrival','lobby','guard','control','hall','lift','basement','archive','exit','dawn']:
 x=bed(48,kind)
 if kind=='arrival':
  for k in [5.4,6.1,6.8,18.5,19.2,32.1,32.8]:put(x,k,thud(.8),.045,-.5,.45)
  for k in [9.2,29.1,41.2]:put(x,k,scrape(1.8),.055,.65,.45)
 elif kind=='lobby':
  put(x,1.3,scrape(2.7),.12,-.55,1.2)
  for k in [4.3,5,5.78,21.5,22.3,23.1,37.8]:put(x,k,thud(),.075,.4,1.2)
  for k in [11.4,34.4]:put(x,k,bell(),.085,-.45,1.3)
 elif kind=='guard':
  for k in [2.7,7.6,17.3,38.5]:put(x,k,rustle(),.16,-.25,.4)
  for k in [10.2,12.6,30.8]:put(x,k,phone(),.14,.55,.8)
  for k in [23.4,43.5]:put(x,k,click(),.12,-.5,.5)
 elif kind=='control':
  for k in [3.3,15.5,30.1,42.3]:put(x,k,click(),.12,-.55,.85)
  for k in [8.7,26.1]:put(x,k,bell(3.4,440),.068,.4,1.8)
  put(x,36.4,scrape(2.4),.07,-.35,1)
 elif kind=='hall':
  for st in [2.2,18.1,36.3]:
   for j in range(5):put(x,st+j*.75,thud(),.045+.019*j,(-.7+j*.25),1.45)
   put(x,st+4.2,thud(.8,True),.12,.55,1.25)
  put(x,26.2,scrape(3.5),.11,-.55,1.1)
 elif kind=='lift':
  # Cold opening silence, then arrival bell followed by a long metal-door scrape and hollow thump.
  x[:R*2]*=.08
  put(x,2.2,bell(3.5,554),.13,.3,1.5);put(x,4.7,scrape(4.0),.17,.15,1.3);put(x,9.1,thud(1.5,True),.22,-.35,1.4)
  for k in [15.1,15.6,23.8,39.4]:put(x,k,phone(.7),.12,-.65,1.2)
  put(x,30.2,scrape(3.6),.16,.35,1.6)
 elif kind=='basement':
  for st in [2.4,14,26.5,40.8]:
   for j in [0,.44,1.07]:put(x,st+j,thud(.85,True),.15,.55,1.65)
  for k in [7.4,19.2,35.6,45.7]:put(x,k,bell(.6,1170),.015,-.45,.6)
 elif kind=='archive':
  for k in [2.2,7.3,17.7,28.1,39.3]:put(x,k,rustle(1.5),.19,-.25,.4)
  for k in [12.3,32.7]:put(x,k,thud(),.07,.5,1)
 elif kind=='exit':
  put(x,4.5,phone(1.2),.12,-.5,1.1);put(x,7.3,click(),.1,.4,.8)
  for k in [14.1,14.75,15.4,21.1,21.8,35.9,36.6]:put(x,k,thud(),.06,.4,1.0)
 else:
  for k in [6.3,14.4,29.4,41.2]:put(x,k,rustle(1.9),.045,.6,.4)
 save(kind,x,-24 if kind in ['lift','hall','basement'] else -27)
# Original sparse film music. 56 sec stereo long-form loops; different motifs by plot.
def bowed(f,s):
 tt=t(s);ph=2*np.pi*(f*tt+.13*np.sin(2*np.pi*4.8*tt));a=fade(tt,1.8,1.8)
 return sum(np.sin(ph*j+.08*j*j)/j**1.8 for j in range(1,7))*.45*a + noise(tt,350,1200)*.014*a
for name,root,notes,drums in [('intro',65.41,[0,7,1,3,7,0],False),('dread',55,[0,1,6,1,7,0],False),('terror',49,[0,6,1,7,1,0],True),('evidence',73.42,[0,3,7,5,3,0],False),('resolve',82.41,[0,7,3,5,7,0],False),('ending',98,[0,3,7,10,7,0],False)]:
 x=np.zeros((R*56,2))
 for j,n in enumerate(notes):
  k=1+j*8.8;f=root*2**(n/12)
  put(x,k,bowed(f,10),.085,-.28,.9);put(x,k+1.1,bowed(f*1.5,7.0),.036,.48,1)
  if j%2==0:put(x,k+3.1,bell(3.1,f*4),.018,.2,.9)
 if drums:
  for k in [3.5,9.2,16.4,25.8,35.7,44.3,49.6]:put(x,k,thud(1.3,True),.07,-.2,1.4)
 save(name,x,-25,.46)
for name in ['paper','knock','wrong','solve']:
 x=np.zeros((R*(4 if name=='knock' else 2),2))
 if name=='paper':put(x,.04,rustle(1.3),.6,-.13,.45);put(x,.7,click(),.1,.2,.4)
 elif name=='knock':put(x,.1,thud(1.3,True),.46,-.55,1.6);put(x,.65,scrape(2.5),.22,.55,1.7)
 elif name=='wrong':put(x,.06,click(.4),.23,.05,.35);put(x,.18,thud(.7),.14,-.1,.55)
 else:put(x,.07,click(),.26,-.2,.45);put(x,.34,bell(1.55,392),.35,.1,.7)
 save(name,x,-20,.57,False)
