"""Original procedural cues for window-muted snow and a distant vehicle."""
import numpy as np, scipy.signal as sg, subprocess, wave, tempfile
from pathlib import Path
R=32000; rng=np.random.default_rng(241227); out=Path('public/snowfall/audio')
def sound(d,l,h):
    t=np.arange(round(R*d))/R
    x=sg.sosfilt(sg.butter(3,[l,h],fs=R,btype='bandpass',output='sos'),rng.standard_normal(len(t)))
    return t,x/(np.std(x)+1e-9)
def write(name,x,peak):
    fade=int(R*.18);x[:fade]*=np.linspace(0,1,fade);x[-fade:]*=np.linspace(1,0,fade)
    x=x/(np.max(np.abs(x))+1e-9)*peak
    y=.88*x+.12*np.r_[np.zeros(109),x[:-109]]
    with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
        with wave.open(tmp.name,'wb') as w:
            w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.column_stack([x,y])*32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp.name,'-c:a','libmp3lame','-b:a','96k',str(out/(name+'.mp3'))],check=True)
t,n=sound(24,55,430);write('windowwind',n*(.08+.11*np.sin(np.pi*t/7.3)**2)+np.sin(2*np.pi*48*t)*.015,.22)
t,n=sound(5.8,48,360);f=47+12*np.sin(np.pi*t/5.8);phase=2*np.pi*np.cumsum(f)/R
motor=(np.sin(phase)+.26*np.sin(phase*2)+.11*np.sin(phase*3))*(.75+.25*np.sin(2*np.pi*9*t))
write('plow',(motor*.24+n*.12)*np.sin(np.pi*t/5.8)**2,.32)
