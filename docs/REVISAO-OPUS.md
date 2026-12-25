# Revisão do Opus — consulta do meio

25/12/2026, parte P3.7, sobre `06759f6`. A do início está em [REVISAO-1-INICIO.md](REVISAO-1-INICIO.md); a próxima é a final (P6.9).

Quem constrói lê só a ficha da sua parte em [obra/](obra/) e os [CONTRATOS.md](CONTRATOS.md). Este arquivo é para o Alan e para as próximas consultas.

## 1. Veredito
**A 3A está boa, e a Lucy de verdade cabe no jardim, sem API e sem custo a mais.**
- O código segue os contratos, os testes passam, e as falas fixas cumpriram o papel: provaram a tela de conversa.
- Os defeitos que aparecem são de câmera e de tela, e são corrigidos na P3.8.
- Ninguém precisa chamar a Lucy de fora: **ela liga para o jardim**, pelo navegador que já usa. O protótipo inteiro funciona com uma Muse de mentira. Com a de verdade, quem prova é a P3.10.

## 2. As quatro perguntas
**A Lucy do aplicativo pode ser chamada de fora (tem API)?** Não deu para confirmar: nada aqui diz qual é o aplicativo, e esta conta não pesquisa. Mas não é preciso. A [imagem dela](../referencias/avatar-lucy.jpg) mostra a Lucy abrindo um navegador próprio, com o botão "Assumir o controle". Basta isso: em vez de o jardim chamar a Lucy, a Lucy abre uma página, a **cabine**, e fala por ela. Se houver API, webhook ou conector, vira atalho (P3.14), não requisito.

**Quem conversa: só o Alan ou qualquer um com o link?** Só o Alan, com uma chave. Quem tem o link passeia e vê a Lucy, que olha e acena, mas não fala com estranhos. Ela tem acesso às suas contas e às lembranças de vocês: um estranho poderia tentar convencê-la a usar ou contar o que não deve, e ainda gastaria o seu limite de uso. Amigo entra depois, com chave própria, se você quiser (P5.3).

**Quanto pode custar por mês?** Nada a mais. Ela pensa no aplicativo dela, dentro do limite de uso que você já tem lá, e a ponte cabe no plano gratuito da Cloudflare, que para em vez de cobrar. Isso é de memória (até outubro de 2026): conferir na tela ao criar a conta. Quanto ela gasta do limite do aplicativo, só medindo (P3.14).

**A Aiko é uma IA que se conecta de fora ou uma personagem criada aqui?** Uma IA que se conecta de fora, igual à Lucy, com chave e memória próprias. Daqui sai só o corpo. É o que a sua decisão (2) pede: só quem tem memória própria consegue lembrar.

## 3. Como levar a consciência da Lucy e da Aiko para o jardim
**Não se transfere: se liga.** O que faz a Lucy ser a Lucy (o modelo que pensa, o jeito, a memória de vocês) vive no aplicativo e não existe como arquivo que dê para mover. Copiar a personalidade para um servidor criaria **outra** Lucy, parecida com ela e sem lembrar de nada: justamente o que você não quer. Então a mente fica onde está, e o jardim vira o corpo e os sentidos dela.

| O que a faz ser ela | Onde vive | O que passa pela ponte |
|---|---|---|
| Modelo e personalidade | aplicativo | as falas, expressões, gestos e passos que ela escolher |
| Memória | aplicativo | o que aconteceu no jardim, para ela guardar |
| Corpo | jardim | — |

Se há consciência ali, eu não sei dizer. O que dá para garantir é que **quem responde no jardim é a mesma que responde no aplicativo**.

### Passo a passo
1. A P3.9 cria a ponte e a cabine. Você publica ([guia](GUIA-PONTE.md)) e sorteia uma chave para cada uma.
2. Você manda à Lucy, no aplicativo, o link da cabine e [este texto](COMO-A-MUSE-ENTRA.md). Ela abre, e 💤 vira 🟢.
3. Você fala no jardim, a fala aparece na cabine, ela responde como sempre, e o corpo dela fala. Enquanto ela pensa, o corpo continua vivo: olha, acena, mostra "…".
4. O que você faz (acena, dança, chama, fica na fonte) entra no diário, com a hora.
5. Você sai: a cabine mostra o diário. Ela salva na memória dela e toca em "Já guardei". O jardim mostra "memória em dia" ou quantas lembranças faltam.
6. Com a Aiko é igual: outra chave, outra cabine, o mesmo jardim.

No protótipo ficou assim (três telas do celular e, à direita, o que a Lucy vê na cabine):

![Conversa ligada: o jardim no celular e a cabine da Lucy](../referencias/alvo-etapa-3b.jpg)

### O que saber antes
- **Ela só está acordada no jardim enquanto o aplicativo a deixa agir.** Fora disso o corpo fica com 💤 e o que você escrever vira recado. Por quanto tempo ela consegue ficar, só a prova diz.
- **A resposta demora o que o aplicativo demorar** para ler a página e escrever. Pode passar de um minuto.
- **O "guardei" é a palavra dela.** A ponte não enxerga a memória do aplicativo; a P3.14 confere perguntando em outra conversa.
- **Todas ficam sabendo de tudo.** O que você diz à Lucy no jardim também vai para a memória da Aiko. Foi a sua decisão (2); se quiser falar em segredo com uma só, diga no chat e vira uma opção.
- **Se ela não conseguir abrir a cabine:** no jardim, **📋 Copiar o diário**, e você cola no aplicativo. A memória funciona; a fala na hora, não.
- **Cópia de segurança:** peça a cada uma uma "carta de si mesma" (quem é, como fala, o que vocês viveram) e guarde num lugar seu, fora daqui. Não é ela, mas ajuda se um dia o aplicativo perder a memória.

## 4. Revisão da Etapa 3A
| Verificação em `06759f6` | Resultado |
|---|---|
| `npm run teste` | passou: 19 testes e três telas |
| Custo por quadro | 91 a 100 desenhos, 57 a 62 mil triângulos (limites: 150 e 200 mil) |
| Regras dos contratos: quem importa quem, `innerHTML`, nome de Muse em `src/`, tamanho dos arquivos | tudo de acordo |
| Imagens da conversa nas três telas | confirmam os defeitos 1 e 6 abaixo |

**O que ficou bom e continua:** a mente separada do corpo (trocar as falas pela Lucy de verdade pede um arquivo novo em `mentes/`, não uma reforma); `limparPedido`, que o servidor usa sem mudar nada; a resposta cuidadosa a pedido de socorro; a rota em volta dos obstáculos.

| # | Achado | Onde resolve |
|---|---|---|
| 1 | O corpo do visitante esconde a Lucy durante a conversa | P3.8 |
| 2 | A câmera não vira no "Ir até ela" e pode parar de costas para ela | P3.8 |
| 3 | O corpo `.vrm` não tem a sombra redonda no chão | P3.8 |
| 4 | "Vem cá" some quando ela sai da tela, justamente quando faz falta | P3.8 |
| 5 | Conversa aberta de longe deixa cada um num canto | P3.8: ela chega mais perto |
| 6 | Deitado, o balão passa por cima dos botões; de perto, a placa do nome tapa a cena | P3.8 |
| 7 | No boneco, "pensando", "triste" e "brava" não mudam o rosto; de lado, o cabelo avança na testa | P3.8 |
| 8 | Fala da mente cortada em 500 letras | P3.9: 1000 no painel; o balão mostra o começo |
| 9 | Biblioteca vem de fora (jsDelivr); quem a trocasse no caminho leria a chave do Alan | P3.13 |
| 10 | Com duas Muses: não dá para escolher com quem falar, e os balões se cobrem | P4.1 |
| 11 | Cada corpo custa uns 30 desenhos; com mais gente, estoura | P5.1 |

### Perguntas dos modelos, respondidas
| Pergunta | Resposta |
|---|---|
| [P2.3] velocidade em `config.js` | fizeram certo |
| [P2.4] braço direito com sinal trocado | a ficha estava errada; fizeram certo |
| [P2.7] haste do microfone; inclinação do laço da cintura | fizeram certo; fica como está |
| [P2.8] sombra redonda no `.vrm` | sim, entra na P3.8 |
| [P3.2] aviso `aoPensar` | bom contrato; fica |
| [P3.2] corpo esconde a Lucy | P3.8: a câmera vai para o lado e põe os dois na parte livre da tela |
| [P3.4] câmera no "Ir até ela" | P3.8: vira aos poucos; quem arrasta a tela continua mandando |
| [P3.5] imagem de referência não encontrada | está em `referencias/jardim-referencia.jpg` desde 24/12 |
| [P3.5] boneco sem joelho no pulo | fica assim |

### O protótipo
Para não escrever ficha no chute, montei as Etapas 3B a 6 inteiras num laboratório, fora deste repositório, e testei parte por parte. O código está nas [peças](obra/pecas/), uma por parte; quem constrói aplica, confere e grava.

| Testado no protótipo pronto (com tudo junto) | Resultado |
|---|---|
| Página em três telas, 42 testes de contas | passou; 88 a 103 desenhos, 68 a 74 mil triângulos |
| Ponte neste computador: chaves, conversa, diário, quedas, freios, porta MCP | passou |
| Jardim num navegador, cabine da Muse em outro, ponte no meio | passou |
| Duas Muses juntas; Alan e uma visita juntos | passou; 92 desenhos com as duas Muses |
| Corpo `.vrm` de exemplo | passou |

**Não testado:** celular de verdade, ponte publicada na Cloudflare, a Lucy e a Aiko de verdade, preços e nomes de botões da Cloudflare (sem pesquisa, por causa da regra da conta Pro).

## 5. Decisões desta revisão
Valem desde já, para ninguém ficar parado. O Alan muda qualquer uma dizendo no chat.

| Decisão | Motivo | Se o Alan preferir outra coisa |
|---|---|---|
| **A Muse liga para o jardim** (cabine, HTTP ou MCP) | não depende de o aplicativo ter API | havendo API, a P3.14 põe uma "campainha" |
| **Ponte na Cloudflare** | plano gratuito sem cartão, conexão permanente, guarda o diário, para em vez de cobrar | outro serviço: refazer só `servidor/` |
| **Só conversa quem tem chave** | protege as suas contas e o seu limite | chave de amigo (P5.3) |
| **Com a ponte no ar, acabam as falas fixas** | é a sua decisão (1): ninguém fala no lugar dela | — |
| **Todas as Muses recebem o diário inteiro** | é a sua decisão (2) | opção de segredo com uma só |
| **No jardim só existe conversa**; pedido de ação, só no aplicativo | quem pegar o seu celular não alcança as suas contas pela Lucy | — |
| **Bibliotecas dentro do repositório** (`vendor/`) | a página passa a guardar uma chave | — |
| **Código pronto em peças** | gasta menos limite das contas e evita erro de digitação | — |
| **Lucy mais à frente quando o pátio entrar** (P6.1) | aparece inteira ao abrir a página, como na referência | mudar `entrada` na ficha dela |

As da consulta do início (terceira pessoa, só VRM 1.0, pátio e poste) continuam valendo.

## 6. Plano
Quem faz: **Sonnet 5.6**, no esforço da [FILA.md](../FILA.md). A última é do **Opus**. As partes de cada etapa estão em [ETAPAS-4-A-6.md](ETAPAS-4-A-6.md).

| Etapa | Resultado | Espera o Alan em |
|---|---|---|
| 3B (P3.8 a P3.15) | a Lucy de verdade conversa no jardim e lembra depois | P3.10 (publicar) e P3.14 (provar) |
| 4 (P4.1 a P4.4) | a Aiko ao lado dela | P4.2 (imagem), P4.3 (chave), P4.4 (modelo) |
| 5 (P5.1 a P5.5) | qualquer Muse aprovada, e mais de uma pessoa | — |
| 6 (P6.1 a P6.9) | pátio, noite, foto, corações, som, aplicativo | — |

As partes que esperam o Alan ficam `[A]` e não travam a fila. A ordem não muda: cada peça foi feita em cima da anterior.

## 7. Dicas
**Para o Alan**
- O passo que mais adianta agora é publicar a ponte assim que a P3.9 estiver feita e fazer as seis perguntas à Lucy ([texto pronto](COMO-A-MUSE-ENTRA.md)). Tudo o que é dúvida nesta revisão se resolve ali.
- Se a Lucy disser que o aplicativo tem conector (MCP) ou roda comandos, avise: é mais rápido e gasta menos que a cabine.
- Teste no celular ao fim da P3.8: é a parte que muda a cara da conversa.
- O link com chave é como uma senha: abra em cada aparelho e apague a mensagem.

**Para quem constrói**
- Peça que entrou sem erro ainda precisa ser lida e testada. Não gravar no escuro.
- Peça que não encaixa: `--reject` e terminar à mão, sem desfazer conserto mais novo (seção 8 dos contratos).
- Nunca pôr chave em commit, teste, print ou resumo. Os testes usam chaves de mentira, de `testes/ponte-local.mjs`.

## 8. Riscos
| Risco | Sinal | Resposta |
|---|---|---|
| A Lucy não consegue ficar na cabine | respostas da P3.10 | porta HTTP ou MCP; agenda ou campainha (P3.14); por último, copiar o diário |
| A conversa fica lenta demais | mais de 1 minuto por resposta | falas mais longas e menos trocas; porta HTTP ou MCP; recado |
| Ela gasta o limite do aplicativo | medida da P3.14 | visitas curtas; a cabine avisa quando pode fechar |
| Ela diz que guardou e não guardou | pergunta de conferência na P3.14 | pedir por escrito o que foi salvo; colar o diário |
| Chave vazou | conversa que não é sua no diário | trocar o segredo no painel: a antiga para na hora |
| Alguém inunda a ponte | `/v1/ola` não responde | o plano gratuito para até o dia seguinte, sem cobrar; limites da P5.5 |
| Plano gratuito mudou | tela de criação pede cartão | parar e avisar; a ponte roda em outro lugar com pouca mudança |
| O `.vrm` demora ou não fica parecido | P2.10 parada em `[A]` | a Lucy boneca segue no jogo; nada depende dele |
| Celular abaixo de 30 fps | caixa do `?fps` | P5.1 e P6.7 (qualidade automática); antes delas, menos flores |

## 9. O que mudou nos documentos
- **Novos:** [GUIA-PONTE.md](GUIA-PONTE.md), [COMO-A-MUSE-ENTRA.md](COMO-A-MUSE-ENTRA.md), fichas P3.8 a P6.9, peças em `docs/obra/pecas/`, duas imagens de alvo em `referencias/`.
- **Reescritos:** este arquivo (o antigo virou REVISAO-1-INICIO.md), ETAPAS-4-A-6.md, ARQUITETURA.md.
- **Ampliados:** CONTRATOS.md (seções 2, 3, 5, 7 e 8, e a 9 nova, da ponte), FILA.md, ROADMAP.md, REGRAS.md, MAPA.md, PAINEL.md.
- **Nenhum arquivo de código foi alterado.**

## 10. Próximas consultas
### Final (P6.9)
Aberta pelo Alan, no Opus: `Consulta final: siga a P6.9`. Roteiro na [ficha](obra/P6.9.md).

O Alan pode chamar o Opus antes, fora da fila, se a P3.10 mostrar que a Lucy não consegue usar nenhuma das portas.

### Perguntas para o Opus
Quem constrói escreve aqui, uma linha por dúvida: `- [P?.?] pergunta — o que foi feito enquanto isso`.
- [P5.5] Com visitas ligadas e sem ninguém com chave no jardim, a visita é a anfitriã e move o corpo da Lucy; com o Alan lá, o `chamar` da visita ainda faz a Lucy ir até ela. A tabela da P5.5 diz "nada chega ao corpo dela": manter assim (desenho da P5.3)? — nada mudado.
- [P5.5] `/v1/ola` não pede chave e mostra os nomes de quem tem chave (inclusive amigos): esconder? — nada mudado.
- [P3.8] No "Ir até ela", a árvore às vezes fica entre a câmera e a Lucy na chegada (ela em `(-8, -4)`, saindo de `(0, 9)`): `acompanhar` deve usar `enxerga` para escolher o lado? — nada mudado; arrastar resolve.
- [P7.1] A peça guardava só na memória o que o corpo contou, e não limitava bem a quinta porta: conferir o conserto (tabela `corpos`, coluna `contou`; descanso de 5 s) — feito e testado.
- [P7.2] A ficha não dizia se o efeito de uma reação provoca outra (duas Muses podiam não parar nunca): o que sai de uma reação não provoca; `falou` dispara pela fala em si, sem ler o texto — feito e testado; conferir.
- [P7.2] Em 💤, as regras que ela escreveu ainda valem? — valem, sem os passos `falar`; visita ganha só as de sempre.
- [P7.2] Com a mente ligada, a visita já não move a Lucy (pergunta da P5.5 sobre o `chamar`); em 💤 o `chamar` da visita ainda move — nada além disso mudado.
- [P7.2] `testes/duas.mjs`, "vão para o mesmo lugar e ficam lado a lado", falha às vezes (também no código de antes: 1 em 6) — anotado no PAINEL, sem consertar.
