# Configuração das APIs

## API Gemini

1. Cria a chave em https://aistudio.google.com/apikey.
2. Guarda-a como segredo do servidor: `firebase functions:secrets:set GEMINI_API_KEY`. Nunca a escrevas em `.env.local` nem no código: tudo o que começa por `VITE_` é público.
3. Em `.env.local`, muda `VITE_AI_ENABLED` para `true` e publica com `npm run deploy`.

| Parâmetro (`functions/.env`) | Predefinição | Para que serve |
|---|---|---|
| `GEMINI_MODEL` | `gemini-flash-latest` | Modelo usado. Confirma os nomes em vigor na documentação da API |
| `AUTO_PUBLISH` | `true` | Publica os guiões completos gerados por IA, com aviso. Usa `false` para os receberes como rascunho |
| `ASK_DAILY_LIMIT` | `500` | Máximo de perguntas por dia, para controlar custos |

O servidor limita também cada endereço a 10 perguntas por minuto. Se a API falhar, o assistente responde em modo local e diz que o fez.

## Recolha automática

| Onde corre | Quando | O que faz |
|---|---|---|
| Navegador do visitante | Em cada visita, no máximo de 6 em 6 horas, ou ao carregar no botão de atualização | Lê o blogue Google Workspace Updates |
| GitHub Actions | Segundas-feiras | Lê todas as fontes com datas e cria guiões, se houver chave Gemini |
| Firebase (opcional) | Todos os dias às 08h00, hora de Lisboa | O mesmo, com base de dados e editores |

O filtro está em `functions/src/relevance.ts` e é igual nos três casos. Exclui assuntos de administração de sistemas e programação.

As fontes estão em `functions/src/feeds.ts`:

| Fonte | Forma |
|---|---|
| Google Workspace Updates, Google Blog (Learning & Education e AI) | Automática |
| edu.google.com, Gemini, ajuda do Classroom e do Gemini Notebook, Developers Blog | Consulta manual: não publicam um feed com datas |

**Transparência.** Um anúncio sem guião aparece como *Novidade automática*. Um guião criado por IA leva o aviso *Guião gerado por IA*, no ecrã e no PDF.

**Privacidade.** Ao ler o blogue, o navegador do visitante contacta um servidor da Google, como em qualquer visita a uma página da Google.

## Google Sheets (opcional)

1. Numa folha nova, abre *Extensões > Apps Script* e cola `docs/apps-script/Code.gs`.
2. Executa `criarModelo`, preenche uma linha por novidade e usa *DigiDuck > Exportar JSON*.
3. Importa o ficheiro em *Administração > Importar e exportar*. Entra como rascunho.

## Segurança

- As regras do Firestore só deixam ler conteúdos publicados. Escrever exige a permissão `editor`, atribuída no servidor.
- As contagens de utilização são anónimas e só acontecem com consentimento.
- As partilhas da comunidade chegam apenas aos editores.
- Para tráfego elevado, ativa o Firebase App Check.
