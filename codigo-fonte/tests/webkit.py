"""Teste rápido no WebKit, o motor do Safari. Linux: apt install webkit2gtk-driver; pip install selenium; xvfb-run python3 tests/webkit.py"""
import functools, http.server, pathlib, threading, time, sys
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
R=pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(R/'dist'))); threading.Thread(target=S.serve_forever,daemon=True).start()
o=Options(); o.binary_location='/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser'; o.add_argument('--automation'); d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver')); d.set_window_size(1280,900); bad=[]; n=0
def check(c,m):
    global n
    n+=1
    if not c: bad.append(m); print('FALHA',m)
print(d.execute_script('return navigator.userAgent'))
for tag,u in (('host',f'http://localhost:{S.server_port}/'),('file',(R/'dist-standalone/DigiDuck-EduLab.html').as_uri())):
    d.get(u); time.sleep(1.5); d.execute_script("window.__e=[];addEventListener('error',e=>__e.push(e.message));addEventListener('unhandledrejection',e=>__e.push(String(e.reason)))")
    check(d.execute_script("return document.querySelector('#hoje')?.textContent"),f'{tag} data'); print(tag,d.execute_script("return document.querySelector('header.sticky').innerText.replace(/\\n/g,' | ')"))
    for r in 'inicio radar ai lab academy/a1 challenge toolbox prompts tv 5min 5min/ensaio estudio weekly passport connect ask favoritos sobre definicoes admin guia/vids-documentos-em-video'.split():
        d.execute_script(f"location.hash='/{r}'"); time.sleep(.35); check(d.execute_script("return !!document.querySelector('main h1, main h2')"),f'{tag} {r}'); check(d.execute_script("return document.documentElement.scrollWidth<=innerWidth"),f'{tag} {r} transborda')
    d.execute_script("location.hash='/radar'"); time.sleep(.4); check(d.execute_script("return document.querySelectorAll('article.brick').length")==24,f'{tag} 24 novidades')
    d.execute_script("document.querySelector('[data-update] h3 a').click()"); time.sleep(.5); check(d.execute_script("return location.hash").startswith('#/novidade/'),f'{tag} página do anúncio')
    d.execute_script("location.hash='/ai'"); time.sleep(.4); d.execute_script("const t=document.querySelector('main textarea');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(t,'A aluna Maria Costa tem dislexia');t.dispatchEvent(new Event('input',{bubbles:true}))"); time.sleep(.3); check('rever: 2' in d.execute_script("return document.querySelector('main').innerText"),f'{tag} Safe')
    d.execute_script("document.querySelector('[lang=en-GB]').click()"); time.sleep(.3); check(d.execute_script("return document.documentElement.lang")=='en-GB',f'{tag} idioma'); d.execute_script("location.hash='/guia/meet-pagina-inicial'"); time.sleep(.4); d.execute_script("[...document.querySelectorAll('button')].find(b=>/Generate QR/.test(b.textContent)).click()"); time.sleep(1); check(d.execute_script("return !!document.querySelector('dialog[open] img')"),f'{tag} QR'); d.save_screenshot(f'/tmp/webkit-{tag}.png')
    J=lambda x: d.execute_script(x); J("document.querySelector('dialog[open] button')?.click();document.querySelector('[lang=pt-PT]').click();location.hash='/estudio'"); time.sleep(.5); J("[...document.querySelectorAll('main button')].find(b=>/^Imagens/.test(b.textContent)).click()"); time.sleep(4); check(J("return [...document.querySelectorAll('main canvas')].filter(c=>{const p=c.getContext('2d').getImageData(c.width>>1,40,1,1).data;return p[3]===255}).length")==11,f'{tag} cartões desenhados'); d.save_screenshot(f'/tmp/webkit-cards-{tag}.png')
    J("location.hash='/5min/ensaio'"); time.sleep(.5); J("[...document.querySelectorAll('button')].find(b=>/Abrir teleponto/.test(b.textContent)).click()"); time.sleep(.4); J("[...document.querySelectorAll('dialog[open] button')].find(b=>b.textContent==='Começar').click()"); time.sleep(2.2); check(J("return document.querySelector('dialog[open] [role=timer]').textContent") in ('04:58','04:57'),f'{tag} teleponto')
    e=d.execute_script('return window.__e'); check(not e,f'{tag} erros: {e}')
d.quit(); S.shutdown(); print(f'WebKit: {n-len(bad)} certas, {len(bad)} problemas'); sys.exit(bool(bad))
