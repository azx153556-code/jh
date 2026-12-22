"""Public-domain carol melodies, original software-synthesized instrumental arrangements."""
import numpy as np, wave, subprocess, os
RATE=24000
# (MIDI, quarter beats), using common traditional melodies.
deck=[(67,1.5),(65,.5),(64,1),(62,1),(60,1),(62,1),(64,1),(60,1),(62,.5),(64,.5),(65,.5),(62,.5),(64,1.5),(62,.5),(60,2),
(67,1.5),(65,.5),(64,1),(62,1),(60,1),(62,1),(64,1),(60,1),(62,.5),(64,.5),(65,.5),(62,.5),(64,1.5),(62,.5),(60,2),
(62,1.5),(64,.5),(65,1),(62,1),(64,1.5),(65,.5),(67,1),(62,1),(64,.5),(66,.5),(68,.5),(69,.5),(71,.5),(72,.5),(74,1),(72,1),(71,1),(69,1),(67,2),
(67,1.5),(65,.5),(64,1),(62,1),(60,1),(62,1),(64,1),(60,1),(69,.5),(69,.5),(69,.5),(69,.5),(67,1.5),(65,.5),(64,1),(62,1),(60,2)]
tree=[(55,1),(60,1.5),(60,.5),(60,1),(62,1),(64,1.5),(64,.5),(64,1),(64,1),(62,.5),(64,.5),(65,1),(59,1),(62,1),(60,2),
(55,1),(60,1.5),(60,.5),(60,1),(62,1),(64,1.5),(64,.5),(64,1),(64,1),(62,.5),(64,.5),(65,1),(59,1),(62,1),(60,2),
(67,1),(67,1),(64,.5),(69,.5),(67,1),(67,1),(65,1),(65,1),(65,.5),(62,.5),(67,1),(65,1),(64,2),
(55,1),(60,1.5),(60,.5),(60,1),(62,1),(64,1.5),(64,.5),(64,1),(64,1),(62,.5),(64,.5),(65,1),(59,1),(62,1),(60,2)]
first=[(64,.5),(62,.5),(60,1.5),(62,.5),(64,.5),(65,.5),(67,2),(69,.5),(71,.5),(72,1.5),(71,.5),(69,.5),(67,.5),(69,2),(67,.5),(65,.5),(64,1.5),(65,.5),(67,.5),(69,.5),(67,1.5),(65,.5),(64,.5),(62,.5),(60,2),
(64,.5),(62,.5),(60,1.5),(62,.5),(64,.5),(65,.5),(67,2),(69,.5),(71,.5),(72,1.5),(71,.5),(69,.5),(67,.5),(69,2),(67,.5),(65,.5),(64,1.5),(65,.5),(67,.5),(69,.5),(67,1.5),(65,.5),(64,.5),(62,.5),(60,2),
(64,.5),(62,.5),(60,1.5),(62,.5),(64,.5),(65,.5),(67,2),(72,1),(71,1),(69,1),(69,1),(67,2),(72,1),(71,1),(69,1),(67,1),(69,1),(71,1),(72,2)]
chords=[(48,52,55),(48,53,57),(47,50,55),(48,52,55),(45,48,52),(41,48,53),(43,47,50),(48,52,55)]
def render(file,melody,bpm,bar):
 beat=60/bpm
 total=(sum(d for _,d in melody)+3)*3*beat+4
 out=np.zeros((int(total*RATE),2),dtype=np.float32)
 def note(t,mid,d,amp,pan,kind=0):
  n=int((d+1.6)*RATE); x=np.arange(n)/RATE; f=440*2**((mid-69)/12)
  env=np.minimum(x/.018,1)*np.exp(-x/(.58 if kind==0 else 1.05))*np.minimum(1,np.maximum(0,(d+1.6-x)/.5))
  if kind==0: w=np.sin(2*np.pi*f*x)+.32*np.sin(2*np.pi*2*f*x)*np.exp(-3*x)+.15*np.sin(2*np.pi*3.008*f*x)*np.exp(-5*x)
  else: w=np.sin(2*np.pi*f*x)+.17*np.sin(2*np.pi*2*f*x)
  a=(amp*env*w).astype(np.float32); off=int(t*RATE); n=min(n,len(out)-off)
  if n>0:out[off:off+n,0]+=a[:n]*(1-pan);out[off:off+n,1]+=a[:n]*pan
 t=1; beatpos=0
 for repeat in range(3):
  start=t
  for i,(m,d) in enumerate(melody):
   note(t,m,d*beat,.19,.53)
   if repeat==1 and i%3==0:note(t+.03,m+12,d*beat,.055,.7)
   t+=d*beat
  bars=int((t-start)/(bar*beat))+1
  for j in range(bars):
   chord=chords[j%len(chords)]; st=start+j*bar*beat
   for h in range(bar):
    note(st+h*beat,chord[h%3]+(0 if h==0 else 12),beat*.9,.064,.28,1)
  t+=3*beat
 # subtle short room reflections
 for delay,amount in [(0.11,.10),(.24,.065),(.41,.04)]:
  n=int(RATE*delay);out[n:]+=out[:-n].copy()*amount
 out*=min(.88/max(.01,float(np.max(np.abs(out)))),1.5)
 fade=int(2*RATE);out[:fade]*=np.linspace(0,1,fade)[:,None];out[-fade:]*=np.linspace(1,0,fade)[:,None]
 w='/tmp/signal-'+file+'.wav'
 with wave.open(w,'wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(RATE);f.writeframes((out*32767).astype('<i2').tobytes())
 subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-codec:a','libmp3lame','-b:a','96k','public/signal/'+file+'.mp3'],check=True)
 os.remove(w)
for file,m,bpm,bar in [('deck',deck,94,4),('tree',tree,82,3),('first',first,76,3)]:render(file,m,bpm,bar)
