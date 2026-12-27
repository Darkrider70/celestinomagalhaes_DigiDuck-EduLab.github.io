# Manual de utilização

## Para professores

**Data e atualização.** A barra no topo mostra sempre o dia e a semana. À direita, vês quando as fontes foram verificadas; o botão ao lado verifica de novo.

**Radar.** As novidades aparecem por semana, da mais recente para a mais antiga. As que têm mais de 30 dias passam para o Arquivo. *Novidade automática* significa que o anúncio acabou de entrar: lê a fonte, usa a tradução e aproveita o cenário-base. Pesquisa ou filtra as novidades. O cartão mostra tempo, dificuldade, licença e disponibilidade. Abre o guião para veres as 20 secções: a azul, o que vem da fonte oficial; a amarelo, a proposta pedagógica.

**Guião.** Copia o prompt, descarrega o PDF, imprime, partilha ou gera um código QR. Quando experimentares com a turma, usa *Marcar como experimentado*.

**Lab.** Escreve o tema, escolhe nível, estratégia, ferramenta e duração. Recebes um cenário com tempos, para copiar ou guardar em PDF.

**Prompt Studio.** Preenche o gerador ou parte de um dos 30 prompts. Guarda os teus: ficam no topo da biblioteca.

**DigiDuck Safe** (na página AI). Cola um texto antes de o enviares a uma IA. A verificação acontece no teu dispositivo.

**Academy e Challenge.** Cada módulo termina com uma pergunta; cada desafio, com uma reflexão. Ambos contam para o Passport.

**Passport.** São 12 peças, duas por área do DigCompEdu: a primeira com 1 atividade, a segunda com 3.

| Nível | Peças |
|---|---|
| Starter | 0 |
| Explorer | 2 |
| Creator | 4 |
| Innovator | 7 |
| Mentor | 10 |
| Champion | 12 |

A declaração reconhece participação. Não é certificação da Google nem formação acreditada.

**Os teus dados** ficam no navegador. Se mudares de computador, usa *Guardar cópia dos dados* e *Restaurar cópia*, no Passport.

## Para editores

1. Abre **Administração**, no rodapé.
2. Em **Novidades e guiões**, cria uma novidade ou abre um rascunho.
3. Preenche as duas línguas. Nas listas, escreve um item por linha.
4. Escolhe **Aprovar**. A aplicação só publica se todos os campos estiverem completos, a fonte for um domínio oficial da Google e confirmares as três verificações.
5. **Arquivar** retira o guião do público sem o apagar.

**Edições.** Já não é preciso definir datas: a semana e o arquivo são calculados automaticamente.

**Weekly.** Escolhe até cinco novidades, ajusta a mensagem e revê a pré-visualização. Sem *Revisto e aprovado*, o documento sai com a marca de rascunho. Nada é enviado automaticamente.

**Símbolo ®.** Ativa em Definições apenas quando o registo da marca estiver confirmado.

**Alterar os textos fixos.** Edita `src/i18n/pt-PT.json` e `en-GB.json`, corre `npm test` e volta a compilar.

## Rubrica «5 minutos a falar de...» (#Segunda5min)

**Página pública.** Menu > 5 minutos a falar de... Mostra a rubrica, os episódios agendados ou publicados, o ensaio com teleponto e o formulário de proposta. O formulário copia o texto ou abre-o no email; nada é enviado sozinho. Para receberes propostas por email, preenche o endereço em Administração > Definições.

**Estúdio.** Administração > Estúdio #Segunda5min.

1. **Próxima semana:** copia o prompt semanal, cola-o num assistente com pesquisa na Web e importa a resposta. A aplicação recusa episódios que não somem 300 segundos.
2. **Ficha:** professor, autorizações, datas, estado e próximo convidado.
3. **Guião e ensaio:** edita a fala de cada cena, vê se cabe no tempo e ensaia com o teleponto. As legendas SRT são provisórias: sincroniza-as com a gravação final.
4. **Materiais:** os 18 materiais da semana e o agradecimento, em Word, PDF, HTML ou num pacote ZIP com as duas línguas e todas as imagens.
5. **Imagens e vídeo:** 11 formatos, declaração do professor, genéricos e cronómetro.
6. **Verificação** e **Impacto:** lista antes de publicar e grelha com os números reais.

**Publicar um episódio.** Um episódio só pode ficar Agendado ou Publicado com textos completos nas duas línguas, nome do professor e autorizações de nome, imagem e voz. Publicado exige também a ligação do vídeo. Depois:

1. No Estúdio, descarrega `episodes.json`.
2. No GitHub, abre a pasta `data`, escolhe Add file > Upload files, larga o ficheiro e confirma.
3. Passados um ou dois minutos, o episódio aparece na página.

O ficheiro leva só episódios agendados ou publicados e só dados autorizados. O que fazes no Estúdio fica no teu navegador até dares estes passos. O episódio 1 está confirmado: a página pública anuncia a data e o professor, mas não o tema. Ainda assim, qualquer pessoa que abra o Estúdio pode ver a ficha.
