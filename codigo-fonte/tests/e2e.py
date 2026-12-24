"""Teste de ponta a ponta. Requer: pip install playwright && playwright install chromium. Correr depois de npm run build:all."""
import json, re, sys, threading, functools, http.server, pathlib, zipfile
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent; OUT=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/digiduck-e2e'); OUT.mkdir(parents=True,exist_ok=True)
CSP=next(h['value'] for h in json.loads((R/'firebase.json').read_text())['hosting']['headers'][0]['headers'] if h['key']=='Content-Security-Policy')
SAMPLE=json.loads((R/'tests/workspace-feed.json').read_text()); FEED={'body':SAMPLE,'fail':False,'n':0}
def feed(route):
    FEED['n']+=1
    if FEED['fail']: return route.abort()
    route.fulfill(content_type='text/javascript',body='// API callback\ndd('+json.dumps(FEED['body'])+');')
def entry(title,url,pub,upd=None,cat='Google Classroom'): return {'title':{'$t':title},'published':{'$t':pub},'updated':{'$t':upd or pub},'category':[{'term':cat}],'summary':{'$t':'Teachers can now try this new feature with their classes and share it with students in a simple way that saves time for everybody involved in the lesson, from start to finish.'},'link':[{'rel':'alternate','href':url}]}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def end_headers(self): self.send_header('Content-Security-Policy',CSP); super().end_headers()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(R/'dist'))); threading.Thread(target=srv.serve_forever,daemon=True).start()
HOST=f'http://localhost:{srv.server_port}/'; FILE=(R/'dist-standalone/DigiDuck-EduLab.html').as_uri()
AXE=(R/'node_modules/axe-core/axe.min.js').read_text()
ROUTES='inicio radar ai lab academy academy/a4 challenge challenge/d1 toolbox prompts tv weekly passport connect ask favoritos sobre definicoes admin pesquisa/video guia/vids-documentos-em-video guia/notebook-audio-imersivo guia/pesquisa-controlo-escolas novidade/ID naoexiste'.split()
import re as _re
ok=0; bad=[]
def check(c,m):
    global ok
    if c: ok+=1
    else: bad.append(m); print('FALHA',m)
def ctx(b,**k):
    c=b.new_context(locale='pt-PT',timezone_id='Europe/Lisbon',accept_downloads=True,**{'viewport':{'width':1280,'height':900},**k}); c.route('**/feeds/posts/summary**',feed); g=c.new_page(); g.on('pageerror',lambda e:None if "'serviceWorker' property" in str(e) else bad.append(f'erro JS: {e}')); g.on('console',lambda m:bad.append(f'consola: {m.text[:200]}') if (m.type=='error' or 'i18n' in m.text) and 'about:srcdoc' not in m.text else None); return c,g
def go(g,u,r): g.goto(f'{u}#/{r}'); g.wait_for_selector('main h1, main p'); g.wait_for_timeout(120)
def dl(g,sel,name):
    with g.expect_download(timeout=20000) as d: (sel if not isinstance(sel,str) else g.get_by_role('button',name=sel,exact=False).first).click()
    p=OUT/f'{name}-{d.value.suggested_filename}'; d.value.save_as(p); check(p.stat().st_size>200,f'download {name}'); return p
with sync_playwright() as p:
    b=p.chromium.launch()
    # 1. Todas as páginas, dois idiomas, dois temas, telemóvel e computador
    for u,tag in ((FILE,'file'),(HOST,'host')):
        for w,th in ((1280,'light'),(360,'dark')):
            c,g=ctx(b,viewport={'width':w,'height':800},color_scheme=th)
            for lang in ('PT','EN'):
                go(g,u,'inicio'); g.get_by_role('button',name='Português de Portugal' if lang=='PT' else 'English (United Kingdom)').first.click()
                for r in ROUTES:
                    if r=='novidade/ID': go(g,u,'radar'); r=g.locator('[data-update] h3 a').first.get_attribute('href')[2:]
                    go(g,u,r); check(g.locator('#hoje').is_visible(),f'data visível em {r}'); sw=g.evaluate('document.documentElement.scrollWidth'); check(sw<=w,f'{tag} {r} {w}px transborda ({sw})')
                    check(g.evaluate('document.documentElement.lang')==('pt-PT' if lang=='PT' else 'en-GB'),f'lang {r}')
                    broken=g.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth).length"); check(broken==0,f'{r} imagens em falta')
                    if tag=='file' and lang=='PT':
                        g.evaluate("document.querySelectorAll('.duck-in,.snap').forEach(e=>e.style.animation='none')"); g.evaluate(AXE); v=g.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa'],iframes:false}).then(r=>r.violations.map(v=>v.id+': '+v.nodes.slice(0,2).map(n=>n.html.slice(0,120)+' '+(n.any[0]?.message||'').slice(0,110)).join(' || ')))")
                        for x in v: check(False,f'WCAG {r} {th}: {x}')
            c.close()
    # 2. Funcionalidades
    c,g=ctx(b); g.clock.set_fixed_time('2026-12-23T10:00:00Z'); c.grant_permissions(['clipboard-read','clipboard-write'],origin=HOST.rstrip('/')); clip=lambda: g.evaluate('navigator.clipboard.readText()')
    go(g,HOST,'radar'); n=g.locator('article.brick').count(); check(n==24,f'24 novidades: {n}'); g.get_by_role('button',name='Últimos 14 dias').click(); check(g.locator('article.brick').count()==16,'14 dias: 16'); g.get_by_role('button',name='Últimos 7 dias').click(); check(g.locator('article.brick').count()==8,f"7 dias: {g.locator('article.brick').count()}"); g.get_by_role('button',name='Todas as datas').click()
    g.get_by_role('button',name='Filtros').click()
    for lab,val,exp in (('Ferramenta','vids',2),('Ferramenta','sheets',3),('Ferramenta','workspace',19),('Nível de ensino','c1',1),('Área disciplinar','artes',2),('Estratégia pedagógica','inclusiva',3),('Dificuldade','3',1),('Tempo necessário','15',2),('Tipo de licença','edu',1),('Estado de disponibilidade','beta',1),('Competência digital (DigCompEdu)','4.2',2),('Mês e ano','2026-12',24)):
        s=g.locator('#filtros').get_by_label(lab,exact=True); s.select_option(val); k=g.locator('article.brick').count(); check(k==exp,f'filtro {lab}={val}: {k} em vez de {exp}'); s.select_option('')
    g.locator('#rq').fill('fuso horario'); check('fuso' in g.locator('article.brick h3').first.inner_text(),'pesquisa sem acentos'); g.get_by_label('English (United Kingdom)').first.click(); check(g.locator('#rq').input_value()=='fuso horario','filtros mantidos ao mudar idioma'); g.get_by_label('Português de Portugal').first.click(); g.locator('#rq').fill('videos'); check(g.locator('article.brick').count()>=2,'pesquisa por plural'); g.get_by_role('button',name='Limpar filtros').click()
    go(g,HOST,'guia/vids-documentos-em-video'); check(g.locator('main section[id^=s-]').count()==20,'20 secções'); g.get_by_role('button',name='Copiar prompt').first.click(); g.wait_for_timeout(100); check('guionista' in clip(),'copiar prompt'); g.get_by_role('button',name='Guardar nos favoritos').click(); g.get_by_role('button',name='Marcar como experimentado').click(); pdf=dl(g,'Descarregar guião em PDF','guia')
    g.evaluate("window.print=()=>{window.__p=1}"); g.get_by_role('button',name='Imprimir').click(); check(g.evaluate('window.__p')==1,'imprimir'); g.evaluate("Object.defineProperty(navigator,'share',{value:undefined,configurable:true})"); g.get_by_role('button',name='Partilhar').click(); g.wait_for_timeout(100); check('#/guia/vids' in clip(),'partilhar'); g.get_by_role('button',name='Gerar código QR').click(); g.wait_for_selector('dialog img[src^=data]'); dl(g,'Descarregar PNG','qr'); g.get_by_role('button',name='Fechar').click()
    check('docs.google.com' in g.get_by_role('link',name='Experimentar ferramenta').get_attribute('href'),'experimentar'); go(g,HOST,'favoritos'); check(g.locator('article.brick').count()==1,'favorito')
    go(g,HOST,'prompts'); check(g.locator('article.panel').count()==30,'30 prompts'); g.get_by_label('Disciplina').fill('Ciências Naturais'); g.get_by_label('Tema',exact=True).fill('Fotossíntese'); g.get_by_role('button',name='Criar prompt').click(); t=g.locator('#editor textarea').input_value(); check('Fotossíntese' in t and 'Ciências Naturais' in t,'gerador'); g.locator('#editor').get_by_role('button',name='Guardar').click(); dl(g,g.locator('#editor').get_by_role('button',name='PDF'),'prompt'); dl(g,g.locator('#editor').get_by_role('button',name='TXT'),'prompt'); dl(g,'Exportar lista (TXT)','prompts')
    go(g,HOST,'lab'); g.get_by_label('Tema da aula').fill('frações'); g.get_by_role('button',name='Construir cenário').click(); check('frações' in g.locator('[aria-live=polite].panel').inner_text(),'cenário'); dl(g,g.locator('[aria-live=polite].panel').get_by_role('button',name='PDF'),'cenario')
    go(g,HOST,'ai'); g.get_by_label('Texto a verificar').fill('A aluna Maria Costa, NIF 245678901, tel. 912 345 678, tem dislexia.'); check('Elementos a rever: 4' in g.locator('main').inner_text(),'Safe deteta 4'); g.get_by_role('button',name='Ocultar estes elementos').click(); check('Maria' not in g.get_by_label('Texto a verificar').input_value(),'Safe oculta')
    for a in range(1,7):
        go(g,HOST,f'academy/a{a}')
        P=json.loads((R/'src/content/paths.json').read_text())[a-1]
        for i,m in enumerate(P['modules']): g.locator(f"input[name={m['id']}]").nth(m['pt'][5]).check()
    go(g,HOST,'challenge/d1'); g.get_by_label('Que alteração concreta').fill('Comecei pela dúvida mais comum.'); g.get_by_role('button',name='Concluir desafio').click(); g.wait_for_timeout(400)
    go(g,HOST,'passport'); check('DigiDuck Champion' in g.locator('main h2').first.inner_text(),'nível máximo'); g.screenshot(path=OUT/'passport.png'); g.get_by_role('button',name='Descarregar declaração').click(); check(g.get_by_role('alert').is_visible(),'pede nome'); g.get_by_label('Nome a apresentar').fill('Teste Automático'); dl(g,'Descarregar declaração','decl'); dl(g,'Portefólio em PDF','port'); bk=dl(g,'Guardar cópia dos dados','dados'); g.get_by_label('O que experimentaste').fill('Reflexão de teste'); g.get_by_role('button',name='Guardar reflexão').click(); g.wait_for_timeout(400); g.reload(); g.wait_for_selector('main h1'); check('Reflexão de teste' in g.locator('main').inner_text(),'persistência IndexedDB')
    g.get_by_role('button',name='Recomeçar passaporte').click(); g.locator('dialog[open]').get_by_role('button',name='Recomeçar passaporte').click(); check('0 de 12' in g.locator('main').inner_text(),'recomeçar'); g.locator('input[type=file]').set_input_files(str(bk)); g.wait_for_timeout(300); check('12 de 12' in g.locator('main').inner_text(),'restaurar')
    go(g,HOST,'weekly'); h=dl(g,'Descarregar HTML','weekly'); check('Rascunho por aprovar' in h.read_text(),'marca de rascunho'); g.get_by_label('Revisto e aprovado').check(); h=dl(g,'Descarregar HTML','weekly2'); check('Rascunho por aprovar' not in h.read_text() and 'Celestino' in h.read_text(),'aprovado'); dl(g,'PDF','weekly')
    for x in ('Facebook','Instagram','Comunidade GEG','LinkedIn'): g.get_by_role('button',name=x).click(); check(len(g.locator('p.whitespace-pre-wrap').last.inner_text())>80,x)
    go(g,HOST,'connect'); dl(g,'Guardar no calendário','ics'); g.get_by_label('Título da prática').fill('Prática X'); g.get_by_label('Contexto').fill('c'); g.get_by_label('O que fizeste').fill('f'); g.get_by_label('O que resultou').fill('r'); g.get_by_label('Confirmo que o texto').check(); g.get_by_role('button',name='Guardar no portefólio').click(); check(g.get_by_label('Título da prática').input_value()=='','partilha guardada')
    go(g,HOST,'ask')
    for i in range(1,7): go(g,HOST,'favoritos'); go(g,HOST,'ask'); g.locator('main .btn-sm').nth(i-1).click(); g.wait_for_timeout(120); tx=g.locator('main [aria-live=polite]').inner_text(); check('Não encontrei' not in tx and len(tx)>200 and (i!=6 or 'Não. Segundo' in tx),f'ask {i}'); (OUT/f'ask{i}.txt').write_text(tx)
    g.locator('#askq').fill('receita de bacalhau com natas'); g.keyboard.press('Enter'); g.wait_for_timeout(100); check('Não encontrei informação verificada' in g.locator('main [aria-live=polite]').inner_text(),'admite não saber')
    # Administração
    go(g,HOST,'admin'); g.get_by_role('button',name='Novidades e guiões').click(); g.get_by_role('button',name='Nova novidade').click(); g.get_by_label('Título',exact=True).first.fill('Teste editorial'); g.get_by_label('Fonte oficial').fill('https://exemplo.pt/x'); g.get_by_role('button',name='Guardar').first.click(); g.wait_for_timeout(150); check('Teste editorial' in g.locator('main').inner_text(),'rascunho'); g.locator('li',has_text='Teste editorial').get_by_role('button',name='Aprovar').click(); check('Ainda não pode ser publicado' in g.locator('dialog[open]').inner_text(),'bloqueia incompletos'); g.get_by_role('button',name='Fechar').click(); go(g,HOST,'radar'); check(g.locator('article.brick').count()==24,'rascunho não público')
    go(g,HOST,'admin'); g.get_by_role('button',name='Novidades e guiões').click(); g.locator('li',has_text='Mais de 200 vozes').get_by_role('button',name='Arquivar').click(); g.locator('li',has_text='Mais de 200 vozes').get_by_role('button',name='Aprovar').click()
    for i in range(3): g.locator('dialog[open] input[type=checkbox]').nth(i).check()
    g.locator('dialog[open]').get_by_role('button',name='Publicar').click(); g.wait_for_timeout(100); check('Publicado' in g.locator('li',has_text='Mais de 200 vozes').inner_text(),'aprovar e publicar')
    g.get_by_role('button',name='Eventos',exact=True).click(); g.get_by_role('button',name='Novo evento').click(); f=g.locator('dialog[open]'); 
    for l in ('PT','EN'):
        for k in ('Título','Local','Descrição'): f.get_by_label(f'{k} ({l})').fill('Webinar teste')
    f.get_by_label('Início').fill('2027-03-01'); f.get_by_label('Página do evento').fill('https://example.org'); f.get_by_role('button',name='Guardar').click(); go(g,HOST,'connect'); check('Webinar teste' in g.locator('main').inner_text(),'evento publicado')
    go(g,HOST,'admin'); g.get_by_role('button',name='Desafios',exact=True).click(); check(g.locator('main li').count()==10,'desafios'); g.get_by_role('button',name='Definições',exact=True).click(); g.get_by_label('Usar ® em vez de ™').click(); g.get_by_role('button',name='Está confirmado').click(); g.get_by_role('button',name='Guardar').click(); check('EduLab®' in g.locator('footer').inner_text(),'troca ™ por ®')
    g.get_by_role('button',name='Importar e exportar').click(); j=dl(g,'JSON','admin'); check(len(json.loads(j.read_text())['news'])==11,'export JSON'); dl(g,'CSV: novidades','admin'); dl(g,'CSV: prompts','admin'); g.get_by_role('button',name='Repor conteúdos originais').click(); g.locator('dialog[open]').get_by_role('button',name='Repor conteúdos originais').click(); check('EduLab™' in g.locator('footer').inner_text(),'repor'); g.locator('input[type=file]').set_input_files(str(j)); g.wait_for_timeout(300); g.get_by_role('button',name='Novidades e guiões').click(); check('Teste editorial' in g.locator('main').inner_text(),'import JSON')
    # Pesquisa global, tema, PWA e offline
    g.locator('#q-top').fill('rubrica'); g.keyboard.press('Enter'); g.wait_for_timeout(150); check(g.locator('main a.panel').count()>0,'pesquisa global'); g.get_by_label('Mudar para modo escuro').click(); check(g.evaluate('document.documentElement.dataset.theme')=='dark','modo escuro')
    g.evaluate('navigator.serviceWorker.ready.then(()=>1)'); g.wait_for_timeout(800); m=json.loads(g.evaluate("fetch(document.querySelector('#manifest').href).then(r=>r.text())")); check(m['display']=='standalone' and len(m['icons'])==3,'manifest'); srv.shutdown(); c.set_offline(True); g.reload(); g.wait_for_selector('main'); go(g,HOST,'guia/meet-pagina-inicial'); check(g.locator('main section[id^=s-]').count()==20,'offline'); check('Sem ligação' in g.locator('body').inner_text(),'aviso offline'); dl(g,'Descarregar guião em PDF','offline');
    c.close()
    # 3. Atualização autónoma
    srv2=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(R/'dist'))); threading.Thread(target=srv2.serve_forever,daemon=True).start(); L=f'http://localhost:{srv2.server_port}/'; W='https://workspaceupdates.googleblog.com/2027/01/'
    for u,tag in ((FILE,'file'),(L,'host')):
        FEED.update(body=SAMPLE,fail=False,n=0); c,g=ctx(b,service_workers='block'); g.clock.set_fixed_time('2026-12-31T23:59:30Z'); go(g,u,'radar'); g.wait_for_timeout(700); bar=lambda: g.locator('header.sticky').inner_text()
        check('quinta-feira, 31 de dezembro de 2026' in bar() and 'Semana 53: 28 de dezembro a 3 de janeiro' in bar(),f'{tag} data de hoje: {bar()[-160:]}'); check(FEED['n']==1,f"{tag} feed lido uma vez: {FEED['n']}"); check('Fontes verificadas hoje' in g.locator('main').inner_text(),f'{tag} estado')
        check('Ainda não há anúncios relevantes esta semana' in g.locator('main').inner_text(),f'{tag} semana sem anúncios')
        # passa a meia-noite com a página aberta e a Google publica
        new=[entry('New Classroom tools for teachers',W+'new-classroom.html','2027-01-05T09:00:00.000-08:00'),entry('Google Sheets <img src=x onerror=alert(1)> update',W+'xss.html','2027-01-05T08:00:00.000-08:00',cat='Google Sheets'),entry('Google Docs phishing','https://workspaceupdates.googleblog.com.mau.pt/x','2027-01-05T08:00:00.000-08:00'),entry('Google Workspace Weekly Recap - January 5',W+'recap.html','2027-01-05T08:00:00.000-08:00',cat='Weekly Recap')]
        old=json.loads(json.dumps(SAMPLE['feed']['entry'])); [e.update(updated={'$t':'2027-01-04T09:00:00.000-08:00'}) for e in old if 'customizable videos' in e['title']['$t']]; FEED['body']={'feed':{'entry':new+old}}
        g.clock.set_fixed_time('2027-01-06T09:00:00Z'); g.evaluate("window.dispatchEvent(new Event('focus'));document.dispatchEvent(new Event('visibilitychange'))"); g.wait_for_timeout(900); m=g.locator('main').inner_text()
        check('quarta-feira, 6 de janeiro de 2027' in bar() and 'Semana 1: 4 a 10 de janeiro' in bar(),f'{tag} muda de dia sem recarregar'); check(FEED['n']==2,f'{tag} verifica ao voltar'); check('Esta semana (4 a 10 de janeiro)' in m and 'New Classroom tools for teachers' in m,f'{tag} novidade nova em primeiro'); check(g.locator('article.brick h3').first.inner_text()=='New Classroom tools for teachers',f'{tag} ordem'); check('phishing' not in m and 'January 5' not in m,f'{tag} rejeita falsos e resumos'); check(g.locator('main img[src=x]').count()==0,f'{tag} sem HTML injetado'); check('Fonte alterada' in m,f'{tag} assinala fonte alterada'); check('Arquivo' in m and g.locator('section',has_text='Arquivo').count()>0,f'{tag} arquivo automático')
        g.get_by_role('link',name='New Classroom tools for teachers').click(); g.wait_for_selector('main ol'); check('translate.google.com' in g.get_by_role('link',name='Ler em português').get_attribute('href'),f'{tag} tradução'); dl(g,'PDF',f'{tag}-novidade'); g.get_by_role('button',name='Guardar nos favoritos').first.click(); g.wait_for_timeout(400)
        go(g,u,'inicio'); check('Novidades desta semana (4 a 10 de janeiro)' in g.locator('main').inner_text(),f'{tag} início semanal'); go(g,u,'weekly'); check('New Classroom tools' in g.locator('fieldset').first.inner_text(),f'{tag} newsletter'); go(g,u,'favoritos'); check(g.locator('[data-update]').count()==1,f'{tag} favorito automático'); go(g,u,'pesquisa/classroom tools'); check('New Classroom tools' in g.locator('main').inner_text(),f'{tag} pesquisa')
        # fonte em baixo: mantém tudo e diz a verdade
        FEED['fail']=True; nb=len(bad); g.reload(); g.wait_for_selector('main h1'); go(g,u,'radar'); g.get_by_role('button',name='Verificar novidades agora').click(); g.clock.resume(); g.wait_for_timeout(16500); m=g.locator('main').inner_text(); check('A última tentativa falhou' in m and 'New Classroom tools for teachers' in m,f'{tag} falha honesta, cópia mantida'); bad[:]=[x for x in bad if 'ERR_FAILED' not in x]
        c.close()
    # 4. Guião automático vindo da rotina semanal
    FEED.update(body=SAMPLE,fail=False); c,g=ctx(b,service_workers='block'); g.clock.set_fixed_time('2027-01-12T09:00:00Z'); up=json.loads((R/'public/data/updates.json').read_text()); gd=json.loads((R/'src/content/news.json').read_text())[0]; gd.update(id='nauto1',sourceUrl=W+'auto.html',announced='2027-01-11',verified='2027-01-11'); gd['pt']['title']='Guião automático de teste'; up.update(news=[gd,{'id':'mau'}],generated='2027-01-11T07:20:00Z'); c.route('**/data/updates.json',lambda r: r.fulfill(json=up)); go(g,L,'radar'); g.wait_for_timeout(600); m=g.locator('main').inner_text(); check('Guião automático de teste' in m and 'Guião gerado por IA' in m and 'Recolha semanal' in m,'guião da rotina semanal'); go(g,L,'guia/nauto1'); check('sem revisão humana' in g.locator('main').inner_text() and g.locator('main section[id^=s-]').count()==20,'aviso de IA'); dl(g,'Descarregar guião em PDF','auto'); c.close(); b.close()
print(f'{ok} verificações certas, {len(bad)} problemas'); [print('-',x) for x in dict.fromkeys(bad)]; sys.exit(bool(bad))
