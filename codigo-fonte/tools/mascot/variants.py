"""Gera as variantes do DigiDuck: a mascote original nunca é redesenhada, só recebe acessórios vetoriais por cima."""
import base64, pathlib, io
from playwright.sync_api import sync_playwright
from PIL import Image
H=pathlib.Path(__file__).parent; R=H.parent.parent
duck='data:image/png;base64,'+base64.b64encode((H/'digiduck-cutout.png').read_bytes()).decode()
DEFS='''<defs>
<linearGradient id="dk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b4f72"/><stop offset=".5" stop-color="#16294a"/><stop offset="1" stop-color="#0b1f3a"/></linearGradient>
<linearGradient id="bl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ab8ff"/><stop offset=".45" stop-color="#4285f4"/><stop offset="1" stop-color="#1b4fbf"/></linearGradient>
<linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b8"/><stop offset=".45" stop-color="#fbbc04"/><stop offset="1" stop-color="#b97a00"/></linearGradient>
<linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#b8c4d6"/><stop offset="1" stop-color="#6b7c96"/></linearGradient>
<linearGradient id="gr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8be0a2"/><stop offset="1" stop-color="#1e8e3e"/></linearGradient>
<radialGradient id="gl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="#9ad4ff" stop-opacity=".22"/><stop offset="1" stop-color="#4285f4" stop-opacity=".42"/></radialGradient>
<radialGradient id="dg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#9ad4ff"/><stop offset=".55" stop-color="#1b4fbf"/><stop offset="1" stop-color="#071429"/></radialGradient>
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="6" dy="14" stdDeviation="12" flood-color="#3a1d00" flood-opacity=".42"/></filter>
<filter id="gw" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>'''
def ring(cx,cy,r): return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#dk)"/><circle cx="{cx}" cy="{cy}" r="{r*.8}" fill="#0b1f3a"/><circle cx="{cx}" cy="{cy}" r="{r*.7}" fill="url(#dg)"/><ellipse cx="{cx-r*.25}" cy="{cy-r*.32}" rx="{r*.24}" ry="{r*.14}" fill="#fff" opacity=".8" transform="rotate(-30 {cx-r*.25} {cy-r*.32})"/>'
V={
'radar':f'''<path d="M287 425 C300 520 340 560 385 585 M704 425 C690 520 650 560 605 585" stroke="#16294a" stroke-width="20" fill="none" stroke-linecap="round"/>
<g filter="url(#sh)"><rect x="452" y="560" width="86" height="62" rx="16" fill="url(#dk)"/><circle cx="495" cy="556" r="24" fill="url(#gd)"/>
<path d="M330 570 q50 -34 110 0 l22 150 h-160z M660 570 q-50 -34 -110 0 l-22 150 h160z" fill="url(#dk)"/>{ring(382,725,92)}{ring(608,725,92)}</g>''',
'ai':'''<g filter="url(#gw)"><circle cx="435" cy="235" r="104" fill="none" stroke="#5ee0ff" stroke-width="10" stroke-dasharray="118 28"/><path d="M539 235 H640 l30 -34 M700 160 V120" stroke="#5ee0ff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="676" cy="194" r="13" fill="#5ee0ff"/></g>
<g filter="url(#sh)"><rect x="478" y="-120" width="22" height="150" rx="10" fill="url(#st)"/><rect x="430" y="8" width="118" height="30" rx="14" fill="url(#dk)"/></g><circle cx="489" cy="-140" r="38" fill="#5ee0ff" filter="url(#gw)"/><circle cx="478" cy="-152" r="10" fill="#fff"/>
<g stroke="#2563eb" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M330 700 H440 V755 M330 815 H400 V780 H440 M880 690 H770 V735 H690 M1040 750 H690 M930 815 H770 V780 H690"/></g>
<g fill="#5ee0ff" stroke="#2563eb" stroke-width="7"><circle cx="328" cy="700" r="14"/><circle cx="328" cy="815" r="14"/><circle cx="884" cy="690" r="14"/><circle cx="1046" cy="750" r="14"/><circle cx="934" cy="815" r="14"/></g>
<g filter="url(#sh)"><rect x="452" y="662" width="226" height="180" rx="26" fill="url(#dk)"/><rect x="474" y="684" width="182" height="136" rx="16" fill="#0b1f3a" stroke="#5ee0ff" stroke-width="5"/><text x="565" y="784" font-family="Poppins" font-weight="700" font-size="92" fill="#fff" text-anchor="middle">AI</text></g>''',
'lab':'''<g filter="url(#sh)"><path d="M285 205 H330 M548 205 H708 V268 H548 M285 268 H330" stroke="none" fill="url(#dk)"/><rect x="545" y="203" width="164" height="60" fill="url(#dk)"/><rect x="284" y="203" width="50" height="60" fill="url(#dk)"/>
<rect x="312" y="126" width="250" height="218" rx="70" fill="url(#gl)" stroke="url(#bl)" stroke-width="24"/></g><path d="M352 176 q34 -26 82 -24" stroke="#fff" stroke-width="13" stroke-linecap="round" fill="none" opacity=".85"/>
<g filter="url(#sh)"><path d="M836 300 h108 v26 h-14 v92 l96 158 q18 42 -30 46 H784 q-48 -4 -30 -46 l96 -158 v-92 h-14z" fill="#eaf5ff" fill-opacity=".72" stroke="url(#st)" stroke-width="12"/><path d="M806 500 q42 -26 86 0 t84 -4 l42 78 q10 26 -20 30 H784 q-30 -4 -20 -30z" fill="url(#gr)"/><circle cx="850" cy="560" r="15" fill="#fff" opacity=".7"/><circle cx="916" cy="540" r="10" fill="#fff" opacity=".7"/></g><circle cx="880" cy="250" r="20" fill="#34a853" opacity=".85"/><circle cx="930" cy="196" r="13" fill="#34a853" opacity=".7"/>''',
'detective':'''<g filter="url(#sh)"><path d="M236 52 Q230 14 300 8 L700 8 Q770 14 762 52 Q500 96 236 52z" fill="url(#dk)"/><path d="M316 20 Q322 -148 498 -152 Q676 -148 682 20 Q500 54 316 20z" fill="url(#dk)"/><path d="M314 -26 Q500 18 684 -26 L682 20 Q500 54 316 20z" fill="url(#bl)"/></g>
<g filter="url(#sh)"><rect x="196" y="742" width="52" height="250" rx="26" fill="url(#gd)" transform="rotate(28 222 742)"/><circle cx="300" cy="610" r="150" fill="url(#gl)" stroke="url(#dk)" stroke-width="34"/><circle cx="300" cy="610" r="150" fill="none" stroke="url(#gd)" stroke-width="10"/></g><path d="M214 552 q30 -48 88 -52" stroke="#fff" stroke-width="16" stroke-linecap="round" fill="none" opacity=".9"/>''',
'academy':'''<g filter="url(#sh)"><path d="M332 -46 V38 Q500 104 664 38 V-46z" fill="url(#dk)"/><path d="M498 -190 L838 -74 L498 34 L158 -74z" fill="#1d3763"/><path d="M498 -190 L838 -74 L498 34 L158 -74z" fill="url(#dk)" opacity=".75"/><path d="M158 -74 L498 34 L838 -74 V-58 L498 52 L158 -58z" fill="#071429"/></g>
<ellipse cx="498" cy="-80" rx="26" ry="13" fill="url(#gd)"/><path d="M498 -80 L764 -36 V104" stroke="#fbbc04" stroke-width="13" fill="none" stroke-linejoin="round"/><g filter="url(#sh)"><rect x="744" y="96" width="42" height="34" rx="9" fill="url(#gd)"/><path d="M744 130 h42 l12 92 h-66z" fill="#fbbc04"/></g>''',
'explorer':'''<g fill="#fbbc04"><path d="M930 90 l14 36 36 14 -36 14 -14 36 -14 -36 -36 -14 36 -14z"/><path d="M1130 330 l9 24 24 9 -24 9 -9 24 -9 -24 -24 -9 24 -9z"/><path d="M70 60 l9 24 24 9 -24 9 -9 24 -9 -24 -24 -9 24 -9z"/></g>
<g filter="url(#sh)"><circle cx="1090" cy="170" r="74" fill="url(#bl)"/><ellipse cx="1090" cy="170" rx="128" ry="26" fill="none" stroke="url(#gd)" stroke-width="14" transform="rotate(-18 1090 170)"/><path d="M1019 150 a74 74 0 0 1 142 0" fill="url(#bl)"/></g>
<ellipse cx="430" cy="160" rx="402" ry="318" fill="url(#gl)" stroke="url(#st)" stroke-width="16"/><path d="M130 60 Q196 -88 350 -116" stroke="#fff" stroke-width="24" stroke-linecap="round" fill="none" opacity=".85"/><path d="M738 300 q36 -66 32 -140" stroke="#fff" stroke-width="13" stroke-linecap="round" fill="none" opacity=".6"/>
<g filter="url(#sh)"><rect x="262" y="424" width="466" height="60" rx="30" fill="url(#st)"/><circle cx="340" cy="454" r="15" fill="#ea4335"/><circle cx="392" cy="454" r="15" fill="#34a853"/></g>
<g filter="url(#sh)"><rect x="700" y="694" width="240" height="128" rx="22" fill="url(#st)"/><rect x="722" y="714" width="110" height="88" rx="10" fill="#0b1f3a"/><path d="M734 770 l20 -28 18 18 20 -34 26 40" stroke="#5ee0ff" stroke-width="7" fill="none"/><circle cx="872" cy="738" r="17" fill="#ea4335"/><circle cx="872" cy="784" r="17" fill="#4285f4"/></g>''',
'presenter':'''<path d="M300 150 C300 -110 694 -110 694 150" stroke="url(#dk)" stroke-width="40" fill="none" stroke-linecap="round" filter="url(#sh)"/><path d="M322 60 C372 -72 622 -72 672 60" stroke="#8ab8ff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/>
<g filter="url(#sh)"><rect x="256" y="96" width="62" height="136" rx="28" fill="url(#dk)"/><rect x="244" y="116" width="30" height="96" rx="14" fill="url(#bl)"/>
<rect x="604" y="108" width="128" height="200" rx="58" fill="url(#dk)"/><rect x="626" y="130" width="84" height="156" rx="40" fill="url(#bl)"/><rect x="640" y="146" width="56" height="124" rx="27" fill="#0b1f3a" opacity=".32"/><path d="M640 176 q4 -26 26 -30" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".85"/></g>
<g filter="url(#sh)"><rect x="452" y="612" width="76" height="40" rx="12" fill="url(#gd)"/><rect x="590" y="620" width="52" height="34" rx="12" fill="#ea4335"/><rect x="352" y="642" width="350" height="204" rx="44" fill="url(#dk)"/><rect x="352" y="642" width="350" height="204" rx="44" fill="none" stroke="url(#gd)" stroke-width="12"/><rect x="384" y="674" width="286" height="140" rx="22" fill="#061226" stroke="#24436f" stroke-width="4"/></g>
<text x="527" y="779" font-family="Poppins" font-weight="700" font-size="98" fill="#5ee0ff" text-anchor="middle" filter="url(#gw)">5:00</text><path d="M400 692 h110" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".22"/>
<g filter="url(#sh)"><rect x="66" y="1136" width="216" height="50" rx="12" fill="url(#bl)"/><rect x="92" y="1114" width="46" height="26" rx="7" fill="#6fa4f8"/><rect x="210" y="1114" width="46" height="26" rx="7" fill="#6fa4f8"/><rect x="162" y="700" width="24" height="440" rx="10" fill="url(#st)"/><path d="M96 610 v34 a78 78 0 0 0 156 0 v-34" stroke="url(#st)" stroke-width="16" fill="none" stroke-linecap="round"/><rect x="118" y="470" width="112" height="214" rx="56" fill="url(#dk)"/><path d="M118 526 a56 56 0 0 1 112 0 v44 h-112z" fill="url(#st)"/><rect x="118" y="566" width="112" height="20" fill="url(#gd)"/></g>
<g stroke="#6b7c96" stroke-width="4" opacity=".75"><path d="M136 500 h76 M126 520 h96 M122 540 h104 M150 482 v78 M174 474 v88 M198 482 v78"/></g>''',
'champion':'''<path d="M300 418 L442 650 L548 650 L692 418 H610 L496 596 L384 418z" fill="url(#bl)"/><path d="M340 418 L470 632 M652 418 L522 632" stroke="#fff" stroke-width="13" opacity=".8"/>
<g filter="url(#sh)"><rect x="452" y="618" width="88" height="42" rx="14" fill="url(#gd)"/><circle cx="496" cy="768" r="126" fill="url(#gd)"/><circle cx="496" cy="768" r="98" fill="none" stroke="#a86f00" stroke-width="7"/><path d="M496 692 l23 50 55 6 -41 37 11 54 -48 -27 -48 27 11 -54 -41 -37 55 -6z" fill="#fff6d2" stroke="#a86f00" stroke-width="5"/></g>''',
'safe':'''<g filter="url(#sh)"><path d="M690 420 L936 500 V690 Q930 880 690 972 Q450 880 444 690 V500z" fill="url(#st)"/><path d="M690 456 L904 526 V690 Q898 850 690 934 Q482 850 476 690 V526z" fill="url(#bl)"/><path d="M690 456 L904 526 V690 Q898 850 690 934z" fill="#0b1f3a" opacity=".18"/></g>
<g stroke="#bfe3ff" stroke-width="7" fill="none" opacity=".8" stroke-linecap="round"><path d="M510 580 h60 l24 24 M510 700 h70 M870 580 h-60 l-24 24 M870 700 h-70"/><circle cx="604" cy="612" r="9"/><circle cx="776" cy="612" r="9"/></g>
<path d="M642 672 v-38 a48 48 0 0 1 96 0 v38" stroke="#fff" stroke-width="22" fill="none"/><rect x="616" y="668" width="148" height="122" rx="20" fill="#fff"/><circle cx="690" cy="718" r="17" fill="#1b4fbf"/><rect x="682" y="722" width="16" height="38" rx="7" fill="#1b4fbf"/>''',
}
def page(over,vb): return f'<html><body style="margin:0;background:transparent"><svg id="s" xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{vb.split()[2]}" height="{vb.split()[3]}">{DEFS}<image href="{duck}" width="1254" height="1254"/>{over}</svg></body></html>'
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1300,'height':1500})
    for k,o in V.items():
        hat=k in('presenter','ai','detective','academy','explorer'); vb='0 -220 1254 1440' if hat else '0 -10 1254 1230'
        pg.set_content(page(o,vb)); im=Image.open(io.BytesIO(pg.locator('#s').screenshot(omit_background=True)))
        im.resize((1024,int(1024*im.height/im.width)),Image.LANCZOS).save(R/f'public/mascot/digiduck-{k}.png')
        im.resize((520,int(520*im.height/im.width)),Image.LANCZOS).save(R/f'src/assets/duck-{k}.webp',quality=84)
    b.close()
base=Image.open(H/'digiduck-cutout.png').convert('RGBA'); c=base.crop((70,8,1112,1200))
c.save(R/'public/mascot/digiduck.png'); c.resize((840,int(840*1192/1042)),Image.LANCZOS).save(R/'src/assets/duck.webp',quality=88)
base.resize((627,627),Image.LANCZOS).save(R/'src/assets/duck-square.webp',quality=86)
def icon(n,pad,round_):
    S=1024; from PIL import ImageDraw
    bg=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(bg); d.rounded_rectangle((0,0,S-1,S-1),radius=230 if round_ else 0,fill=(37,99,235,255))
    head=base.crop((70,4,730,660)); w=int(S*(1-2*pad)); h=int(w*head.height/head.width); head=head.resize((w,h),Image.LANCZOS)
    m=Image.new('RGBA',(S,S),(0,0,0,0)); m.paste(head,(int(S*pad*1.0),S-h if pad<.15 else int((S-h)/2)),head)
    mask=bg.split()[3]; out=Image.alpha_composite(bg,m); out.putalpha(mask); return out.resize((n,n),Image.LANCZOS)
for n in(16,32,48,192,512): icon(n,.08,True).save(R/f'public/icons/icon-{n}.png')
icon(180,.1,False).save(R/'public/icons/apple-touch-icon.png'); icon(512,.2,False).save(R/'public/icons/icon-maskable-512.png')
icon(256,.08,True).save(R/'public/favicon.ico',sizes=[(16,16),(32,32),(48,48)]); icon(64,.08,True).save(R/'src/assets/icon.png')
g=Image.open(H/'geg-portugal-original.png').convert('RGBA'); w=Image.new('RGBA',g.size,(255,255,255,255)); f=Image.alpha_composite(w,g).convert('RGB')
from PIL import ImageChops
bb=ImageChops.difference(f,Image.new('RGB',f.size,(255,255,255))).convert('L').point(lambda v:255 if v>12 else 0).getbbox(); print('logo bbox',bb, g.getpixel((2,2)))
q=(bb[0]-10,bb[1]-10,bb[2]+10,bb[3]+10); f.crop(q).save(R/'src/assets/geg.png'); f.save(R/'public/icons/geg-portugal.png')
