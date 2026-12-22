# Builds the samurai game's two music files from the Suno master "Ten Thousand Sails".
# python3 tools/song.py master.wav public/audio
import subprocess,sys,wave,numpy as np
w=wave.open(sys.argv[1]);sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).astype(float)/32768;out=sys.argv[2]
def ogg(y,name,af,br):
    subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(sr),'-ac','2','-i','-','-af',af,'-c:a','libopus','-b:a',br,f'{out}/{name}'],input=(np.clip(y,-1,1)*32767).astype('<i2').tobytes(),check=True)
# song: drop the silent tail; it dies away and the opening fades up, so it breathes once as it goes round
s=x[:int(328.4*sr)].copy();m=int(.5*sr);s[-m:]*=np.linspace(1,0,m)[:,None]
ogg(s,'sails.ogg','volume=3dB,alimiter=limit=0.74:attack=4:release=150:level=false:latency=1','112k')
# menu: three quiet stretches in the same scale, each faded over the next, and the last over the first
P=[(.6,25),(249.2,269.3),(305.2,318.6)];F=int(2.5*sr);k=np.linspace(0,np.pi/2,F)[:,None]
seg=[x[int(a*sr):int(b*sr)].copy() for a,b in P];rms=[np.sqrt((g**2).mean()) for g in seg];seg=[g*(rms[0]/r) for g,r in zip(seg,rms)]
y=np.zeros((sum(len(g)-F for g in seg),2));p=0
for g in seg:
    g[:F]*=np.sin(k);g[-F:]*=np.cos(k);i=(p+np.arange(len(g)))%len(y);y[i]+=g;p+=len(g)-F
ogg(y,'menu.ogg','volume=-1dB','96k')
