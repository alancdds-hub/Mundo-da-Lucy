# Revisão do Opus — consulta do início

> Guardada como foi escrita em 24/12/2026. A atual é [REVISAO-OPUS.md](REVISAO-OPUS.md); se discordarem, vale a atual.

Consultas previstas: **início (esta, 24/12/2026)**, meio (P3.7) e final (P6.9). Base revisada: `ea77300`.

Quem constrói lê só a ficha da sua parte em [obra/](obra/) e os [CONTRATOS.md](CONTRATOS.md). Este arquivo é para o Alan e para as próximas consultas.

## 1. Veredito
A base está boa: código limpo, pequeno, sem erro, com o cenário parecido com a referência. Pode seguir sem refazer nada. Três coisas precisavam mudar antes de crescer:
1. **A fila travava esperando o Alan.** A P1.6 estava em trava aguardando teste no celular; cada `go` gastaria uma conversa só para perguntar de novo.
2. **A Lucy dependia toda de um modelo `.vrm` que ainda não existe.** Agora há dois corpos com o mesmo encaixe: um boneco feito em código (sai já) e o `.vrm` (entra quando ficar pronto, sem mexer no resto).
3. **Câmera, movimento e toque estão num arquivo só.** Funciona hoje, mas impede terceira pessoa, conversa e botões. É a única reforma grande, e vem logo no começo da Etapa 2.

## 2. O que foi verificado
| Verificação | Resultado |
|---|---|
| Leitura de todos os documentos e de todo o código | feita |
| Página em 1280×720, 390×844 e 844×390 (Chrome sem tela) | abre, sem erro no console |
| Custo por quadro | 116 chamadas de desenho, 57 mil triângulos |
| Mesma cena com a sombra congelada | 62 chamadas (47% a menos) |
| Perder e recuperar a placa de vídeo (acontece ao trocar de aplicativo) | recupera sozinha |
| Erro proposital no código | a página culpa o aparelho ("não conseguiu abrir o 3D"): mensagem enganosa |
| GitHub Pages | **já está no ar**, e o Three.js carrega pelo jsDelivr |
| `three@0.170.0` com `@pixiv/three-vrm@3.7.0` | funciona junto: modelo VRM 1.0 de exemplo carregou, andou, acenou, sorriu e olhou |
| Laços, headset, flor e óculos feitos em código | encaixam no boneco e também no `.vrm` |
| Câmera em terceira pessoa, encostada na parede e com zoom até primeira pessoa | funciona |
| Rota em volta dos obstáculos | 3.000 trajetos sorteados, todos chegaram |

**Não verificado:** celular de verdade e quadros por segundo (não há placa de vídeo aqui). Não houve pesquisa na internet, por causa da regra da conta Pro: preços e limites de serviços citados abaixo precisam ser conferidos na hora.

Os protótipos dos testes ficaram fora do repositório. O que eles ensinaram está nas fichas, e a imagem deles é o [alvo da Etapa 2](../referencias/alvo-etapa-2.jpg).

## 3. O que está bom e deve continuar
- Sem build, tudo pelo GitHub. Combina com o jeito de trabalhar do projeto.
- Um arquivo por assunto, nomes em português, comentários que explicam o motivo.
- Instâncias para flores e cerca; sorteio com semente (jardim igual em toda visita).
- Colisão com deslize e passos curtos; toque com ponteiros separados; soltar as teclas ao trocar de aba.
- Regra de só escrever "testado" para o que foi testado.
- Mente separada do corpo, em ARQUITETURA.md. É a decisão mais importante do projeto.

## 4. Melhorias
### Código
| # | Achado | Por que importa | Onde resolve |
|---|---|---|---|
| 1 | Cada conversa monta o próprio teste do zero | gasta limite e cada uma testa de um jeito | P2.1 |
| 2 | Medidas da casa, da fonte e da árvore repetidas em `main.js` | mudar a casa e esquecer o colisor cria parede invisível | P2.2 |
| 3 | `limitar`, `material`, `malha` e textura copiados em 2 ou 3 arquivos | conserto num lugar não chega ao outro | P2.2 |
| 4 | Colisão só conhece o visitante e uma lista fixa | Muse andando precisa de colisor móvel e de ignorar a si mesmo | P2.2 |
| 5 | Sombra do cenário parado é refeita em todo quadro | quase metade do trabalho de desenho à toa | P2.3 |
| 6 | Qualquer erro vira "este aparelho não abriu o 3D" | esconde defeito nosso | P2.3 |
| 7 | Biblioteca baixada na versão grande (267 KB comprimida; a mínima tem 171 KB) | abre mais rápido no 4G | P2.3 |
| 8 | Não dá para saber qual versão está aberta no celular | o Alan pode testar a versão velha guardada pelo navegador | P2.3 |
| 9 | `controles.js` mistura toque, andar e câmera | impede terceira pessoa, botões e conversa | P2.5 |
| 10 | Marcador e posição da Lucy escritos em `main.js` | Muse novo exigiria código | P2.6 |
| 11 | Sem ícone, descrição nem imagem para compartilhar o link | link sem prévia no WhatsApp | P6.8 |
| 12 | Celular de 120 Hz desenha 120 vezes por segundo | esquenta e gasta bateria | P6.7 |

### Processo
| # | Achado | Mudança |
|---|---|---|
| 13 | Parte que depende do Alan prendia a fila em trava | marca `[A]` na FILA e a fila segue; quando nada mais dá para fazer, `ESTADO: ESPERA` |
| 14 | Anotar o hash depois de cada commit dobrava os commits, e a recuperação já usa a lista de commits | campo `ULTIMO_COMMIT_DA_PARTE` saiu |
| 15 | O plano da etapa era curto; cada conversa decidia medidas e encaixes | uma ficha de obra por parte, com medidas, encaixes e "pronto quando" |
| 16 | Dúvida de projeto não tinha onde ficar | seção "Perguntas para o Opus", no fim deste arquivo |

## 5. Decisões desta revisão
Valem desde já, para ninguém ficar parado. O Alan muda qualquer uma dizendo no chat.

| Decisão | Motivo | Se o Alan preferir outra coisa |
|---|---|---|
| **Terceira pessoa**, com zoom que chega à primeira | é o que a referência mostra; ver os dois personagens juntos é a graça da conversa | trocar a distância inicial em `config.js` para 0 |
| **Lucy boneca agora, `.vrm` depois** | dá Lucy reconhecível já, e o boneco ainda serve ao visitante, à Aiko e como reserva se o modelo falhar | nada a mudar: o `.vrm` entra pela ficha |
| **Laços, headset, flor e óculos em código** | servem aos dois corpos e dispensam editor 3D | tirar da ficha |
| **Conversa com falas fixas primeiro**, IA depois da consulta do meio | falas fixas não custam nem precisam de servidor, e provam a tela de conversa | adiantar a P3.7 |
| **Só VRM 1.0** | no 0.x os eixos são invertidos; dois caminhos, dois defeitos | — |
| **Pátio, caminho claro e poste rosa: sim** | estão na referência | tirar a P6.1 da fila |
| **Sombra redonda sob os personagens**, sombra real só no cenário | custo baixo no celular | religar em `main.js` |

## 6. Plano
Quem faz: **Sonnet 5.6**, no esforço indicado na [FILA.md](../FILA.md). As consultas são do **Opus**, abertas pelo Alan.

| Etapa | Partes | Resultado |
|---|---|---|
| 1. Jardim andável | falta o teste do Alan no celular (P1.6) | link no ar |
| 2. Lucy 3D | P2.1 a P2.11, [fichas prontas](obra/) | Lucy boneca no jardim, vista em terceira pessoa; `.vrm` quando existir |
| 3A. Conversa com falas fixas | P3.1 a P3.6, [fichas prontas](obra/) | conversar, chamar, acenar |
| Consulta do meio | P3.7 | servidor e IA decididos; fichas da 3B e da 4 |
| 3B. Conversa com IA | a detalhar em P3.7 | ela responde de verdade |
| 4 a 6 | [esboço](ETAPAS-4-A-6.md) | Aiko, outros Muses, acabamento |

Ordem que não pode mudar: P2.1 antes de tudo (é a rede de segurança), P2.2 antes de P2.5, P2.4 antes de P2.5 e P2.6, P3.1 antes de P3.2. O resto pode trocar se o Alan pedir. Os esforços já consideram a dificuldade; na dúvida, usar o maior.

## 7. Dicas
**Para o projeto**
- O melhor investimento do Alan agora é o modelo: [GUIA-MODELO-LUCY.md](GUIA-MODELO-LUCY.md). É a única peça que nenhuma conversa consegue fazer bem sozinha.
- Testar no celular ao fim de cada etapa, não de cada parte. O orçamento em CONTRATOS.md pega os exageros antes.
- Quando houver IA, colocar limite de gasto no provedor **antes** de publicar o endereço do servidor.
- Tudo neste repositório é público, inclusive o modelo da Lucy e as falas. O que for particular fica fora.
- `referencias/avatar-lucy.jpg` é a tela inteira do aplicativo; basta o círculo do avatar. Recortar quando puder.

**Para quem constrói**
- Fazer só o que está na ficha. Achou outro defeito: anotar no PAINEL, não consertar junto.
- Fez a parte e a imagem mudou onde não devia: parar e entender antes de gravar.
- Limite acabando: melhor gravar metade que funciona e manter a trava do que correr.
- Medida da ficha ficou feia na imagem: ajustar e anotar o novo valor na própria ficha.

## 8. Riscos
| Risco | Sinal | Resposta |
|---|---|---|
| O `.vrm` demora ou não fica parecido | P2.10 parada em `[A]` | a Lucy boneca segue no jogo; as Etapas 3 e 4 não dependem dele |
| Celular abaixo de 30 fps | caixa do `?fps` | nesta ordem: resolução de 2 para 1,5; contorno do `.vrm` desligado; menos flores |
| jsDelivr fora do ar | página presa em "Carregando" | aceitar por ora; se repetir, copiar as bibliotecas para `vendor/` |
| Custo da IA sair do controle | conta do provedor | limite diário no servidor e no provedor, e botão de desligar |
| Contratos mudarem sem aviso | teste falha ou peça não encaixa | mudar CONTRATOS.md no mesmo commit |

## 9. O que mudou nos documentos
- **Novos:** este arquivo, CONTRATOS.md, ETAPAS-4-A-6.md, GUIA-MODELO-LUCY.md, fichas em `docs/obra/`, `referencias/alvo-etapa-2.jpg`.
- **Reescritos:** FILA.md, PAINEL.md, MAPA.md, ROADMAP.md, docs/ARQUITETURA.md.
- **Ajustados:** REGRAS.md e recuperacao.md (`[A]`, `ESPERA`, ficha de obra, sem hash por commit), MONITOR.md (parar em `ESPERA`), ETAPA-1.md (nota no topo).
- **P1.7** (planejar a Etapa 2): feita por esta revisão.
- **Nenhum arquivo de código foi alterado.**

## 10. Próximas consultas
### Meio (P3.7)
O Alan abre uma conversa com o Opus e manda: `Consulta do meio: siga a P3.7`. Antes, responder no PAINEL:
1. A Lucy do aplicativo dá para chamar de fora (tem API)? Ou a do jardim será uma mente nova, com a mesma personalidade?
2. Quem vai conversar: só o Alan ou qualquer pessoa com o link?
3. Quanto pode custar por mês? Zero é resposta válida.
4. A Aiko é IA que se conecta de fora ou personagem criada aqui?

O Opus deve: rodar os testes e olhar as imagens; conferir se `src/` respeita os contratos; responder às perguntas abaixo; escolher o caminho da mente com IA (seção 3B de [ETAPAS-4-A-6.md](ETAPAS-4-A-6.md)); escrever as fichas da 3B e da Etapa 4.

### Final (P6.9)
Revisar tudo: desempenho no celular, segurança do servidor, código sem uso, textos, licenças de modelos e sons, e o que fica para depois.

### Perguntas para o Opus
Quem constrói escreve aqui, uma linha por dúvida: `- [P?.?] pergunta — o que foi feito enquanto isso`.
- [P2.3] a ficha manda pôr a velocidade em `config.js`, mas não lista `controles.js` — troquei nele só a constante pelo `import`.
- [P2.4] a ficha manda o braço direito para `rotation.z = 2.5` ao acenar, mas com a frente em `+z` o braço direito é o de `x` negativo, e `+2.5` atravessaria a cabeça — usei o braço direito com o sinal invertido (`-2.5`).
- [P2.7] a rotação da haste do microfone na ficha deixa a cápsula solta do fone — fiz a haste como um tubo curvo do fone ao microfone.
- [P2.7] o laço da cintura sem giro enterra as fitas na saia — inclinei na ficha da Lucy (`giro` x −0,45, z 0,195).
- [P2.8] a peça pronta do corpo .vrm não põe a sombra redonda da seção 5 — deixei como na ficha; a sugestão é usar `sombraRedonda` nela também.
- [P3.2] a ficha quer "…" enquanto ela pensa, mas manda o `muse.js` ignorar `pensando` — criei o aviso `aoPensar(muse, ativo)` (está nos contratos).
- [P3.2] com a câmera atrás do visitante e a Lucy bem na frente, o corpo dele a esconde durante a conversa — deixei assim; sugestão: girar a câmera um pouco para o lado ao abrir (cabe na P3.3 ou na P3.4).
- [P3.4] depois de "Ir até ela" a câmera não vira junto e pode parar olhando para o outro lado (ex.: Lucy atrás da casa) — deixei assim; sugestão: virar a câmera devagar para ela durante o trajeto.
- [P3.5] a ficha cita `referencias/jardim-referencia.jpg`, que não está no repositório — usei o estilo de botão da seção 6 dos contratos e pus os gestos numa fileira no alto.
- [P3.5] o boneco não tem joelho — no pulo ele encolhe um pouco na saída e na chegada.
