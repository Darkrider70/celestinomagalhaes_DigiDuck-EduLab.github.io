import sys,time
from playwright.sync_api import sync_playwright
out=sys.argv[1]; url='file:///home/claude/work/digiduck-edulab/dist-standalone/DigiDuck-EduLab.html'
S=[('inicio',1360,900,'light',True),('guia/vids-documentos-em-video',1360,900,'light',False),('inicio',390,844,'light',False),('radar',1360,900,'dark',False),('passport',1360,900,'light',False),('guia/notebook-audio-imersivo',390,844,'dark',False)]
with sync_playwright() as p:
    b=p.chromium.launch()
    for i,(r,w,h,t,full) in enumerate(S):
        c=b.new_context(viewport={'width':w,'height':h},color_scheme=t,locale='pt-PT',timezone_id='Europe/Lisbon');g=c.new_page();g.on('console',lambda m:print(m.type,m.text[:200]) if m.type in('error','warning') else None);g.on('pageerror',lambda e:print('PE',e))
        g.goto(url+'#/'+r);g.wait_for_selector('h1');time.sleep(.9);g.screenshot(path=f'{out}/s{i}.jpg',type='jpeg',quality=70,full_page=full);print(r,w,g.evaluate('document.documentElement.scrollWidth'));c.close()
    b.close()
