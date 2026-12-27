# DigiDuck EduLab – GEG Portugal

Laboratório digital de inovação educativa. Grandes ideias começam com pequenas peças.

DigiDuck EduLab™ · © 2026 Celestino Magalhães
Conceção e coordenação pedagógica de Celestino Magalhães, GEG Leader – GEG Portugal

## Três formas de usar

| Forma | O que precisas | O que inclui |
|---|---|---|
| `versao-autonoma/DigiDuck-EduLab.html` | Um navegador. Abre com duplo clique | Todas as páginas. Com Internet, lê os anúncios oficiais em cada visita |
| GitHub Pages ou outro alojamento estático | Conta GitHub | O mesmo para todos os visitantes, mais instalação no telemóvel (PWA), ligações públicas e, no GitHub, a rotina semanal |
| Firebase | Projeto Firebase com plano Blaze | Tudo: editores com sessão iniciada, recolha diária às 08h00, API Gemini, indicadores |

## Como se atualiza sozinha

1. **Em cada visita**, o navegador lê o blogue oficial Google Workspace Updates, filtra o que interessa a professores e guarda uma cópia para uso offline. Não precisa de servidor nem de chaves.
2. **Todas as segundas-feiras**, a rotina `.github/workflows/pages.yml` recolhe as outras fontes, volta a compilar e publica. Com a chave Gemini, cria também guiões bilingues completos, identificados como gerados por IA.
3. **A data, a semana, a ferramenta, o prompt e o desafio da semana** mudam sozinhos. As novidades antigas descem para *Semanas anteriores* e, ao fim de 30 dias, para o *Arquivo*.
4. **Se a Google alterar um anúncio** depois da verificação de um guião, o cartão mostra *Fonte alterada*.

Navegadores: Chrome e Edge 99, Safari 15.4 e Firefox 100, ou posteriores.

## Começar a desenvolver

Requer Node.js 22.

    npm install
    npm run dev                # desenvolvimento
    npm run build              # versão alojada, em dist/
    npm run build:standalone   # dist-standalone/DigiDuck-EduLab.html
    npm test                   # conteúdos e traduções
    npm run test:e2e           # navegador real (requer Python e Playwright)
    npm run update-news        # recolha das fontes, à mão

## Onde está cada coisa

| Pasta | Conteúdo |
|---|---|
| `src/content/` | Base de dados inicial em JSON: guiões, prompts, ferramentas, desafios, percursos, vídeos, eventos |
| `src/i18n/` | Traduções `pt-PT.json` e `en-GB.json` |
| `src/pages/`, `src/components/` | Interface React |
| `functions/` | Recolha diária, API Gemini, partilhas e contagens |
| `firestore.rules`, `firebase.json` | Permissões e alojamento |
| `public/mascot/` | Mascote e oito variantes em PNG |
| `docs/` | Instalação, configuração das APIs, manual e modelo Google Sheets |

## Documentação

1. [Instalação e publicação](docs/INSTALACAO.md)
2. [Configuração das APIs](docs/CONFIGURACAO_APIS.md)
3. [Manual de utilização](docs/MANUAL.md) · [User guide](docs/MANUAL.en.md)

## Direitos

Iniciativa educativa independente da comunidade GEG Portugal. Não é um produto oficial da Google. Google e as restantes designações são marcas dos respetivos titulares. LEGO é uma marca do Grupo LEGO, que não patrocina, autoriza nem apoia esta iniciativa. Tipos de letra Poppins e Inter: SIL Open Font License. Ícones Lucide: licença ISC.

## Rubrica #Segunda5min

`src/content/episodes.json` guarda os episódios incluídos na aplicação e `data/episodes.json` os que são publicados sem nova compilação. Os 18 materiais são calculados em `src/lib/kit.ts`. Os vídeos da rubrica geram-se com `python3 tools/video/make.py` e ficam em `public/rubrica/`. Os textos da interface estão em `src/i18n/textos.txt`; depois de os mudares, corre `npm run i18n`.
