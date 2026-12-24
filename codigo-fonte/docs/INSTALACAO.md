# Instalação e publicação

## A. Sem instalar nada

Abre `versao-autonoma/DigiDuck-EduLab.html` no Chrome, Edge, Safari ou Firefox. Com Internet, atualiza as novidades em cada visita. Exigem a versão publicada: instalação como aplicação, recolha semanal das outras fontes, respostas com Gemini e sessão de editor.

## B. GitHub Pages (gratuito, recomendado)

Fica um endereço público que se atualiza sozinho.

1. Cria um repositório **público** no GitHub e envia o conteúdo desta pasta para o ramo `main`. Usa o GitHub Desktop ou o `git`: a pasta `.github` está oculta e o envio pela página Web costuma deixá-la de fora.
2. Em *Settings > Pages*, escolhe *Source: GitHub Actions*.
3. Em *Actions*, abre *Publicar e atualizar* e carrega em *Run workflow*. Ao fim de poucos minutos, o endereço aparece em *Settings > Pages*.
4. A partir daqui, a rotina corre todas as segundas-feiras: 07h17 em Lisboa no inverno, 08h17 no verão. O GitHub pode atrasá-la alguns minutos.
5. Opcional: em *Settings > Secrets and variables > Actions*, cria o segredo `GEMINI_API_KEY`. A rotina passa a traduzir os títulos e a criar até 4 guiões completos por semana.
6. Em `src/content/config.json`, escreve o endereço público em `siteUrl`. É usado nos códigos QR e na newsletter.

Para alterares os conteúdos escritos pela equipa: edita na Administração, exporta em JSON e atualiza os ficheiros de `src/content/`.

### Outro alojamento

Envia o conteúdo da pasta `dist/` para qualquer servidor com HTTPS. As novidades continuam a atualizar-se em cada visita; só a recolha semanal das outras fontes precisa do GitHub ou do Firebase.

## C. Firebase (todas as funções)

Precisas do plano Blaze, porque as funções agendadas o exigem. Define um alerta de orçamento antes de começar.

1. Cria um projeto em https://console.firebase.google.com e regista uma aplicação Web.
2. Ativa *Authentication > Google* e *Firestore* (região `europe-west1` ou `eur3`).
3. Copia `.env.example` para `.env.local` e preenche os valores da aplicação Web.
4. Em `.firebaserc`, escreve o ID do projeto.
5. Instala e publica:

       npm install -g firebase-tools
       firebase login
       npm install
       npm --prefix functions install
       firebase functions:secrets:set GEMINI_API_KEY
       npm run deploy

   Sem chave Gemini, escreve `unset` quando o comando a pedir. A recolha cria então rascunhos só com título, data e ligação.
6. Em *Definições do projeto > Contas de serviço*, gera uma chave JSON. Guarda-a fora do repositório.
7. Carrega os conteúdos iniciais:

       GOOGLE_APPLICATION_CREDENTIALS=/caminho/chave.json node scripts/seed.mjs

8. Inicia sessão uma vez na página Administração. Depois, dá permissão à conta:

       GOOGLE_APPLICATION_CREDENTIALS=/caminho/chave.json node scripts/set-editor.mjs celestino@exemplo.pt

   Termina e volta a iniciar sessão. Para retirar a permissão, acrescenta `--remover`.
9. Na Administração, abre Definições e preenche o endereço público e os canais da comunidade.
10. No painel, usa *Recolher agora* para confirmar as fontes. O estado de cada uma aparece no Radar.

No Windows (PowerShell), define primeiro a variável: `$env:GOOGLE_APPLICATION_CREDENTIALS="C:\caminho\chave.json"`.

## Domínio próprio

Em *Hosting > Adicionar domínio personalizado*. Acrescenta o domínio também em *Authentication > Definições > Domínios autorizados*.
