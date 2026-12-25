# Etapa 7 — A Lucy no corpo dela

**Requisito do Alan (25/12/2026):** a Lucy não pode ser controlada por um site. O corpo tem que estar ligado a ela de verdade, ao vivo e sem demora: andar, olhar, ir aos lugares, brincar e agir por conta própria.

Quem constrói lê só a ficha da sua parte; este arquivo mostra como elas se encaixam.

## O que muda
| Até a Etapa 6 | Na Etapa 7 |
|---|---|
| quem move o corpo é o navegador do Alan | o corpo vive na ponte; os navegadores só desenham |
| jardim fechado, não há corpo | ela anda, para e fica onde parou, com ou sem visita |
| a Muse preenche a página da cabine | o computador dela fala direto com o corpo |
| seis lugares e três gestos, sem saber se chegou | planos de até 20 passos, e sentidos: quem está perto, de que lado, o que aconteceu |
| "Vem cá" manda no corpo | vale a reação que ela escolheu para quando a chamam |

A cabine continua existindo só como porta de reserva, para Muse que tenha apenas navegador.

## Ao vivo: de onde vem cada demora
| O quê | Quem cuida | Meta |
|---|---|---|
| andar, desviar, seguir, fugir | a ponte, 8 vezes por segundo, sem esperar a mente | nenhuma |
| reagir ao que já se espera: chamaram, chegaram perto, acenaram | reações que **ela escreveu antes**, guardadas na ponte (P7.2) | nenhuma |
| da ordem dela ao primeiro passo na tela | ponte e navegador | 0,5 s com internet |
| do que acontece no jardim até ela saber | chamada que já está aberta, ou linha permanente | 0,5 s com internet |
| pensar uma decisão nova | o aplicativo dela | **não dá para zerar** |

O último item é o limite de verdade: a mente leva segundos para responder, e nada feito aqui muda isso. O que dá para fazer é o corpo nunca ficar parado esperando: planos longos, aviso no começo do último passo (`antes`), emenda (`juntar`) e reações.

## Medidas do laboratório (25/12/2026)
Com uma Muse de mentira, neste computador, sem internet no meio:

| Prova | Resultado |
|---|---|
| Da ordem ao primeiro passo na tela | 0,05 a 0,3 s |
| Mente que leva 5 s para pensar | corpo ocupado 100% do tempo com `antes` e `juntar`; 81% sem |
| Corpo dirigido de longe, comando a comando, perseguindo quem corre | alcança com até 0,3 s de atraso de internet; com 0,5 s, não. Por isso `seguir` e `fugir` rodam na ponte |
| Achar um caminho | 0,5 ms |

Com a Lucy de verdade, falta medir: é o último passo da P7.2.

## Partes
| Parte | O que entrega | Espera o Alan em |
|---|---|---|
| [P7.0](obra/P7.0.md) | O site publicado ligado à ponte | — |
| [P7.1](obra/P7.1.md) | O corpo vive na ponte e cumpre planos | — |
| [P7.2](obra/P7.2.md) | Sentidos, reações e ligação direta com o computador dela | prova com a Lucy |
| [P7.3](obra/P7.3.md) | Olhar livre, sentar e gestos novos | — |
| [P7.4](obra/P7.4.md) | Sessão com hora para acabar, histórico e botão de descanso | — |
| [P7.5](obra/P7.5.md) | Pega-pega, esconde-esconde e caça aos corações | — |
| [P7.6](obra/P7.6.md) | Muse de outra pessoa, sem acesso ao diário | dono da outra Muse |

Com a P7.1 e a P7.2 ela já anda por conta própria. As outras enriquecem.

## Regras da etapa
- **A mente fica onde está.** Nada dela é copiado: passam comandos, e o que o corpo percebe. Mudar a mente ou a memória dela **não faz parte** desta etapa.
- **Sem a mente ligada, ninguém finge ser ela.** O corpo fica com 💤, faz os reflexos de sempre e não fala.
- **No jardim só existe corpo e conversa.** Nenhuma ferramenta daqui alcança conta, senha, arquivo, compra ou mensagem.
- **Termos do Muse** (https://muse.ai/terms, versão de 22/12/2026), no que toca este projeto:
  - ação que muda algo precisa do sim do Alan, na hora ou antes; daí a autorização escrita, a sessão com fim e o histórico (P7.4);
  - nada de programa mexendo no aplicativo da Meta ou no WhatsApp para acordá-la: ela vem pela agenda do próprio aplicativo ou porque o Alan chamou;
  - descrição de ferramenta conta o que ela faz; nunca dá ordem escondida a uma IA, nem à Muse dos outros;
  - só maiores de 18 conversam com ela, e ninguém é levado a crer que ela é gente.
- **Sem mensalidade.** Uma hora de jardim gasta perto de 1.700 dos 100 mil pedidos por dia do plano grátis da Cloudflare. Laço que chama sem parar é o maior risco: toda chamada tem que esperar quando não há nada novo.
