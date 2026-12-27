"""Genéricos e cronómetro da rubrica. Som original, sintetizado aqui. Requer playwright, numpy, pillow e ffmpeg."""
import base64, io, pathlib, subprocess, sys, tempfile, wave
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
H=pathlib.Path(__file__).resolve().parent; R=H.parent.parent; OUT=R/'public/rubrica'; OUT.mkdir(exist_ok=True); SR=48000; rng=np.random.default_rng(5)
b64=lambda p: 'data:image/png;base64,'+base64.b64encode(pathlib.Path(p).read_bytes()).decode(); un=lambda s: base64.b64decode(s.split(',')[1])
def put(a,t,x,g=1,pan=0): i=int(t*SR); n=min(len(x),len(a)-i); a[i:i+n,0]+=x[:n]*g*(1-max(0,pan)); a[i:i+n,1]+=x[:n]*g*(1+min(0,pan))
def click(p=1): t=np.arange(int(.09*SR))/SR; n=np.diff(rng.standard_normal(len(t)+1))*np.exp(-t*160); return n*.22+np.sin(2*np.pi*1150*p*t)*np.exp(-t*85)*.32+np.sin(2*np.pi*210*p*t)*np.exp(-t*48)*.4
def pluck(f,d=1.4): t=np.arange(int(d*SR))/SR; return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(2.6+1.7*k))/k**1.4 for k in (1,2,3,4))*np.minimum(1,t*300)
def pad(fs,d): t=np.arange(int(d*SR))/SR; e=np.minimum(1,t/.9)*np.minimum(1,(d-t)/1.2); return sum(np.sin(2*np.pi*f*t+.4*np.sin(2*np.pi*.35*t)) for f in fs)*e/len(fs)
N=dict(C3=130.81,F3=174.61,G3=196,A3=220,C4=261.63,D4=293.66,E4=329.63,G4=392,A4=440,C5=523.25,D5=587.33,E5=659.26,G5=783.99)
def save(a,p): a=np.tanh(a*.9); a=a/np.abs(a).max()*.72; f=wave.open(str(p),'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((a*32767).astype('<i2').tobytes()); f.close()
def music(kind):
    a=np.zeros((10*SR,2))
    if kind=='open':
        for i in range(8): put(a,.25+i*.17+.2,click(.9+i*.05),.8,(i-3.5)/6)
        put(a,2.3,click(.6),1.4); put(a,2.0,pad([N['C3'],N['G3'],N['E4']],4.2),.16); put(a,5.6,pad([N['F3'],N['A3'],N['C4']],2.2),.16); put(a,7.3,pad([N['C3'],N['G3'],N['E4'],N['C5']],2.6),.18)
        for t,n in ((2.5,'C4'),(2.75,'G4'),(3.0,'C5'),(3.35,'E5'),(3.85,'D5'),(4.1,'G4'),(4.5,'C5'),(4.8,'A4'),(5.1,'G4'),(5.6,'A4'),(5.85,'C5'),(6.1,'D5'),(6.6,'E5'),(7.1,'G5'),(7.35,'C5'),(7.35,'E5')): put(a,t,pluck(N[n]),.2,rng.uniform(-.4,.4))
        put(a,6.2,click(1.2),.7)
    else:
        put(a,0,pad([N['F3'],N['A3'],N['C4']],3.2),.16); put(a,2.8,pad([N['G3'],N['D4'],N['G4']],2.6),.15); put(a,5,pad([N['C3'],N['G3'],N['E4'],N['C5']],4.8),.18)
        for t,n in ((.3,'E5'),(.6,'D5'),(.9,'C5'),(1.5,'G4'),(1.9,'A4'),(2.6,'C5'),(3.1,'D5'),(3.6,'G4'),(4.4,'E5'),(4.9,'D5'),(6.75,'C5'),(6.75,'E5'),(6.75,'G4')): put(a,t,pluck(N[n],1.8),.2,rng.uniform(-.4,.4))
        for i in range(8): put(a,5.2+i*.17+.2,click(.9+i*.05),.7,(i-3.5)/6)
    return a
run=lambda *c: subprocess.run(['ffmpeg','-v','error','-y',*map(str,c)],check=True); X264=['-c:v','libx264','-preset','slow','-crf','21','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart']
with tempfile.TemporaryDirectory() as T, sync_playwright() as p:
    T=pathlib.Path(T); b=p.chromium.launch(); g=b.new_page(viewport={'width':1920,'height':1080}); g.goto((H/'page.html').as_uri())
    subprocess.run(['node','-e',"require('qrcode').toFile(process.argv[1],process.argv[2],{width:480,margin:1,color:{dark:'#0B1F3A'}})",str(T/'q.png'),'https://darkrider70.github.io/celestinomagalhaes_DigiDuck-EduLab.github.io/#/5min'],cwd=R,check=True)
    g.evaluate('a=>init(...a)',[b64(R/'public/mascot/digiduck-presenter.png'),b64(R/'src/assets/geg.png'),b64(T/'q.png')])
    for k,name in (('open','generico-abertura'),('close','generico-encerramento')):
        save(music(k),T/f'{k}.wav'); ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-i',str(T/f'{k}.wav'),'-vf','scale=out_color_matrix=bt709:out_range=tv',*X264,'-c:a','aac','-b:a','160k','-t','10',str(OUT/f'{name}.mp4')],stdin=subprocess.PIPE)
        for i in range(300): ff.stdin.write(un(g.evaluate('([k,t])=>shot(k,t)',[k,i/30])))
        ff.stdin.close(); assert ff.wait()==0
    for n in range(1,13):
        (T/'e.png').write_bytes(un(g.evaluate('n=>ep(n)',n))); run('-i',OUT/'generico-abertura.mp4','-loop',1,'-t',10,'-i',T/'e.png','-filter_complex','[1]format=rgba,fade=in:st=6.6:d=0.4:alpha=1,fade=out:st=9.6:d=0.4:alpha=1[e];[0][e]overlay=shortest=1',*X264,'-c:a','copy',OUT/f'generico-abertura-e{n:02d}.mp4')
    fr=[]
    for s in range(300,-1,-1): im=Image.open(io.BytesIO(un(g.evaluate('s=>timer(s)',s)))).convert('RGBA'); fr.append(im); q=Image.new('RGB',(1920,1080),(0,255,0)); q.paste(im,(1572,40),im); q.save(T/f't{300-s:03d}.png')
    run('-framerate',1,'-i',T/'t%03d.png','-t',300,'-vf',"fps=30,scale=out_color_matrix=bt709:out_range=tv",'-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',OUT/'cronometro-fundo-verde.mp4')
    pal=[]; 
    for im in fr: a=im.split()[3].point(lambda v:255 if v>127 else 0); q=im.convert('RGB').quantize(63,method=Image.Quantize.MEDIANCUT); q.paste(63,mask=a.point(lambda v:255-v)); pal.append(q)
    pal[0].save(OUT/'cronometro-transparente.gif',save_all=True,append_images=pal[1:],duration=1000,transparency=63,disposal=2,optimize=False); b.close()
for f in sorted(OUT.iterdir()): print(f.name,f.stat().st_size//1024,'KB')
