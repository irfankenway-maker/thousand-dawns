# Makes public/audio/dread.ogg, the loop that plays in Dread. Run from the top folder: python3 tools/dread.py
import numpy as np, subprocess
sr=44100; T=32; N=sr*T; t=np.arange(N)/sr; rg=np.random.default_rng(4); out=np.zeros((2,N)); wet=np.zeros((2,N))
q=lambda f: round(f*T)/T
def filt(x,g): return np.fft.irfft(np.fft.rfft(x)*g(np.fft.rfftfreq(N,1/sr)+1e-6),N)
lp=lambda c,n=2: (lambda f: 1/np.sqrt(1+(f/c)**(2*n))); bp=lambda c,w: (lambda f: np.exp(-((f-c)/w)**2))
saw=lambda f,ph=0: 2*((q(f)*t+ph)%1)-1
lfo=lambda k,ph=0: .5+.5*np.sin(2*np.pi*(k/T*t+ph))
def add(x,l,r,w): out[0]+=x*l; out[1]+=x*r; wet[0]+=x*l*w; wet[1]+=x*r*w
# low bowed strings: D and A, nothing that grinds
for f,a,l,r,k in [(36.71,.5,1,1,3),(55,.34,1,.5,2),(73.42,.22,.5,1,3),(73.42,.3,.9,.6,4),(110,.16,.6,.9,5),(110,.15,1,.4,3),(146.83,.09,.4,1,2)]:
    x=sum(saw(f*d,rg.random()) for d in (1,1.004,.996))/3
    dark=filt(x,lp(230)); bright=filt(x,lp(750)); m=lfo(k,rg.random()); add(a*(dark*(1-m*.5)+bright*m*.6)*(.7+.3*lfo(k+1)),l,r,.4)
def ev(at,x,l=1,r=1,w=.6):
    i=(int(at*sr)+np.arange(len(x)))%N; y=np.zeros(N); np.add.at(y,i,x); add(y,l,r,w)
# a slow drum
for b in range(12):
    for d,a in ((0,.8),(2.0,.38)):
        n=int(.9*sr); u=np.arange(n)/sr; ph=2*np.pi*np.cumsum(44+58*np.exp(-u*26))/sr
        ev(b*T/12+d,a*(.95*np.sin(ph)*np.exp(-u*5.5)+.3*np.sin(2.02*ph)*np.exp(-u*11)+.1*rg.standard_normal(n)*np.exp(-u*60)),1,1,.35)
# low horns, open fifths
for k,(f1,f2) in enumerate([(73.42,110),(87.31,130.81),(73.42,110),(65.41,98)]):
    n=int(6.4*sr); u=np.arange(n)/sr; e=np.sin(np.pi*np.minimum(u/6.4,1))**1.6
    for f,l,r in ((f1,1,.5),(f2,.5,1)):
        fr=f*np.ones(n); ph=np.cumsum(fr)/sr; x=np.zeros(n)
        for h in range(1,16): x+=np.sin(2*np.pi*h*ph+h)*np.exp(-h*(.62-.44*e))/h**.3
        ev(k*8+1.2,.24*x*e,l,r,.8)
L=int(3.6*sr); H=[np.fft.rfft(np.concatenate([rg.standard_normal(L)*np.exp(-np.arange(L)/sr*2)*.012,np.zeros(N-L)])) for _ in range(2)]
hp=lambda f: 1/np.sqrt(1+(30/f)**4)
o=np.array([filt(out[c]+np.fft.irfft(np.fft.rfft(filt(wet[c],lp(3200,1)))*H[c],N),hp) for c in range(2)]); o=np.array([filt(c,lambda f: 1+2.4*np.exp(-((np.log2(f+1)-np.log2(420))/1.15)**2)) for c in o]); o/=np.abs(o).max(); o=np.tanh(o*2.2)/np.tanh(2.2)*.8
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar','44100','-ac','2','-i','-','-c:a','libvorbis','-q:a','4','public/audio/dread.ogg'],input=o.T.astype('<f4').tobytes(),check=True)
S=np.abs(np.fft.rfft(o.mean(0)))**2; F=np.fft.rfftfreq(N,1/sr); print('share', [round(float(S[(F>=a)&(F<b)].sum()/S.sum()),3) for a,b in ((0,60),(60,120),(120,300),(300,1000),(1000,9000))], 'seam',float(np.abs(o[:,0]-o[:,-1]).max()))
