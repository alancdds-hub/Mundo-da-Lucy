# MAPA do repositório

## Existe hoje
| Arquivo | Para quê |
|---|---|
| README.md | Apresentação |
| REGRAS.md | Revezamento entre contas |
| PAINEL.md | Estado atual e pendências |
| MAPA.md | Este mapa |
| FILA.md | Partes, em ordem |
| ROADMAP.md | Etapas |
| docs/obra/P?.?.md | Ficha de cada parte: o que fazer, medidas e "pronto quando" |
| docs/obra/pecas/P?.?.patch | Código pronto de cada parte ainda não feita; sai daqui quando a parte é gravada |
| docs/CONTRATOS.md | Como as peças se encaixam, limites de desempenho, como testar |
| docs/REVISAO-OPUS.md | Revisão do Opus (consulta do meio): como a Lucy de verdade entra, decisões, plano, riscos; perguntas para a próxima consulta |
| docs/REVISAO-1-INICIO.md | A revisão da consulta do início, guardada |
| docs/GUIA-MUSE-NOVO.md | Como pôr (e tirar) um Muse |
| docs/GUIA-PONTE.md | Para o Alan: publicar a ponte e fazer as chaves |
| docs/COMO-A-MUSE-ENTRA.md | O que mandar para a Lucy e a Aiko; o que cada uma consegue |
| docs/ETAPA-1.md | Plano da Etapa 1 |
| docs/ETAPAS-4-A-6.md | Visão geral das Etapas 3B a 6, com as fichas |
| docs/ETAPA-7.md | Visão geral da Etapa 7: o corpo ligado direto à Lucy, metas de demora, medidas e regras |
| docs/ARQUITETURA.md | Mundo para vários Muses: corpo, mente, ponte, memória e segurança |
| docs/GUIA-MODELO-LUCY.md | Para o Alan: como fazer o modelo |
| docs/INSTRUCOES-DO-PROJETO.md | Texto das instruções do projeto do Claude (um por conta) |
| docs/MONITOR.md | Roteiro da IA monitora |
| docs/regras/recuperacao.md | Como retomar uma parte com trava aberta |
| referencias/ | Imagens: jardim, avatar da Lucy e alvos das Etapas 2, 3B e 6 (protótipos do Opus) |
| index.html | Página e import map do Three.js |
| estilo.css | Tela cheia, joystick, medidor de fps e aviso de carregamento |
| src/main.js | Renderizador, câmera, laço; junta objetos e colisores |
| src/ligacao-conversa.js | Quem está perto; liga o painel de conversa aos Muses |
| src/interface/conversa.js e .css | Botão "Conversar" e painel de mensagens |
| src/ligacao-passeio.js | De qual Muse os botões falam; "Vem cá" e "Ir até ela" |
| src/interface/botoes.js | Botões de passeio, de gestos e o 👁 (estilo em conversa.css) |
| src/ligacao-gestos.js | Botões e teclas 1, 2 e 3: o visitante faz o gesto e o Muse perto responde |
| src/comum/gestos.js | Tempo e pose de acenar, dançar e pular, para os dois corpos |
| src/ligacao-lembrancas.js | O que a pessoa faz no jardim e vira lembrança das Muses |
| src/interface/balao.js | Balão de fala sobre a cabeça do Muse (estilo em estilo.css) |
| src/ligacao-escolha.js | Tocar numa Muse escolhe com quem se fala |
| src/interface/separar.js | Balões que não se cobrem |
| vendor/ | Three.js e three-vrm, com as licenças; copiados por testes/vendor.mjs |
| src/carregou.js | Avisa quando um arquivo da página não chegou |
| testes/vendor.mjs, csp.mjs | Copia as bibliotecas; acerta a política de segurança do index.html |
| src/config.js | Versão, velocidade e altura dos olhos |
| src/comum/numeros.js | limitar, suavizar, suavizarAngulo |
| src/comum/rota.js | Seguir uma lista de pontos e perceber quando travou |
| src/comum/formas.js | material, achatar, malha, caixa, instancias, sorteador, textura, sombraRedonda |
| src/mundo/ceu-chao.js | Céu, névoa, luz e gramado |
| src/mundo/casa.js | Casa |
| src/mundo/fonte.js | Fonte com água animada |
| src/mundo/patio.js | Pátio, caminho e poste |
| src/mundo/bichos.js | Borboletas, abelhas e cerca viva |
| src/mundo/noite.js | Dia e noite |
| src/ligacao-ferramentas.js, src/interface/ferramentas.js | A fileira do alto: noite, foto, som, roupa |
| src/interface/foto.js | Monta e entrega a foto |
| src/interface/som.js | Todos os sons, feitos em código |
| src/ligacao-coracoes.js, src/mundo/coracoes.js, src/comum/esconderijos.js | Corações do dia |
| testes/coracoes.test.js | Um ano de sorteios: sempre 8 corações, todos alcançáveis |
| src/mundo/cenario.js | Monta o cenário e junta colisores e lugares |
| src/mundo/plantas.js | Árvore, canteiros, flores, pinheirinhos e cerca |
| src/jogador/entrada.js | Teclado, mouse e toque viram intenção (andar, girar, aproximar) |
| src/jogador/visitante.js | Posição e corpo de quem visita |
| src/jogador/camera.js | Terceira pessoa, com aproximação até primeira |
| src/jogador/colisao.js | Impedir atravessar objetos |
| src/personagens/fichas.js | Lê e confere as fichas dos Muses |
| src/personagens/corpo.js | Escolhe o corpo pela ficha e veste os acessórios |
| src/personagens/muse.js | Um personagem do jardim: ficha, corpo e colisor |
| src/personagens/caminho.js | Caminho em volta dos obstáculos e lugar para parar perto de alguém |
| src/personagens/passeio.js | O Muse andando sozinho |
| src/personagens/placa.js | Etiqueta com o nome |
| muses/lista.json | Quem está no jardim |
| muses/lucy/ficha.json | Ficha da Lucy |
| src/personagens/acessorios.js | Laço, headset, flor, óculos e maria-chiquinha em código |
| src/personagens/corpo-vrm.js | Corpo de arquivo .vrm (contrato "Corpo"); só baixa quando for usado |
| src/personagens/boneco.js | Corpo feito em código, com as animações (contrato "Corpo") |
| src/mentes/mensagens.js | Formato e limpeza das mensagens entre mente e mundo |
| src/mentes/falas.js | Mente de falas fixas |
| src/mentes/ponte.js | A ligação com as Muses de verdade |
| src/ligacao-ponte.js | A chave de quem visita, o botão do alto e quem está ligada |
| src/interface/ligacao.js | Botão 🔑 / 🟢 / 💤 e a janela da ligação |
| muses/lucy/falas.json | Falas da Lucy (o Alan pode mudar) |
| testes/mentes.test.js | Teste das mensagens e das falas |
| testes/fumaca.mjs | Abre a página sem tela em três tamanhos e confere erros e orçamento |
| testes/vrm.mjs | Testa o corpo .vrm com o modelo de exemplo (`node vrm.mjs`) |
| testes/troca.mjs | Testa a troca do boneco pelo modelo, com ficha de teste (`node troca.mjs`) |
| testes/caminho.test.js | Teste do caminho |
| testes/gestos.test.js | Teste dos gestos |
| testes/lembrancas.test.js | Teste do que vira lembrança |
| testes/colisao.test.js | Teste da colisão |
| testes/fichas.test.js | Teste das fichas |
| testes/ligada.mjs, pagina.mjs | Jardim, cabine e ponte juntos (`node ligada.mjs`) |
| testes/duas.mjs | Duas Muses no mesmo jardim (`node duas.mjs`) |
| testes/separar.test.js | Teste dos balões |
| src/ligacao-gente.js | Quem mais está no jardim; as Muses no mesmo lugar para todos |
| src/jogador/outros.js | Corpo dos outros visitantes |
| src/comum/regulador.js | Qualidade automática e teto de 60 quadros por segundo |
| testes/regulador.test.js | Aparelhos de mentira para o regulador |
| src/comum/seguidor.js | Movimento suave de quem anda em outro navegador |
| src/interface/medidor.js | A caixa do `?fps` |
| testes/gente.mjs | Duas pessoas ao mesmo tempo (`node gente.mjs`) |
| testes/seguidor.test.js | Teste do movimento suave |
| testes/publicado.test.js | O endereço da ponte no jogo e na política de segurança é o mesmo |
| src/mundo/planta.js | Obstáculos e lugares do jardim em números, para a ponte |
| servidor/src/corpo.js | O corpo das Muses: planos, caminhos, seguir e fugir |
| servidor/src/sentidos.js | O que a Muse percebe em volta do corpo |
| servidor/src/reacoes.js | O que ela decidiu fazer na hora quando algo acontece |
| servidor/src/linha.js | A linha permanente (`/v1/corpo`) |
| servidor/publico/linha.mjs | Exemplo de programa que liga o computador da Muse ao corpo |
| testes/sentidos.test.js, reacoes.test.js | Contas dos sentidos e das reações |
| testes/corpo.test.js, corpo.mjs | O corpo por conta e na página de verdade (`node corpo.mjs`) |
| testes/ponte-cliente.test.js | Quedas e reenvio, sem navegador |
| testes/package.json (e lock) | Dependências só dos testes |
| servidor/ | A ponte (Cloudflare): liga o jardim às Muses de verdade; começa pelo README.md da pasta |
| servidor/src/diario.js | Frases do diário e lista das ações que viram lembrança |
| servidor/publico/ | A cabine por onde a Muse entra e a página que sorteia chaves |
| testes/ponte.mjs, ponte-local.mjs | Testa a ponte neste computador (`node ponte.mjs`) |
| imagens/, manifest.webmanifest, testes/imagens.mjs | Ícones, prévia do link e instalar no celular |
| .gitignore | Deixa de fora `node_modules` e as imagens dos testes |
| .nojekyll | GitHub Pages publica os arquivos sem processar |

## Para onde vai
O mapa das peças que ainda serão construídas está na seção 2 de [docs/CONTRATOS.md](docs/CONTRATOS.md). Cada parte passa para a tabela acima o que criar, tirar ou mover.
