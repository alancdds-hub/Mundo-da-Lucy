# Painel

**Atualizado:** 25/12/2026

## Estado
ESTADO: TRAVA
PARTE: P3.7 — Consulta do meio
AVISO: consulta do Opus em andamento (25/12/2026, só documentos e fichas). Não começar nenhuma parte até este aviso sair. Sonnet que receber `go` aqui: avisar o Alan e parar.
ESFORCO: Máximo
BASE: 06759f66fe08783602e4b05092e0b4258eee1c42
ARQUIVOS: docs/ (REVISAO-OPUS.md, CONTRATOS.md, ARQUITETURA.md, ETAPAS-4-A-6.md, fichas novas em obra/), FILA.md, ROADMAP.md, MAPA.md, REGRAS.md, PAINEL.md

Etapa atual: **3A — Conversa com falas fixas** (feita; a Etapa 2 e a 3A esperam o teste no celular) ([fila](FILA.md))

## Próximo passo exato
A próxima conversa é do **Opus**, aberta pelo Alan: P3.7, [ficha](docs/obra/P3.7.md). Antes, o Alan faz o teste no celular e responde às quatro perguntas da [seção 10](docs/REVISAO-OPUS.md#10-próximas-consultas). Se ele relatar problema no teste, corrigir só o problema.

## Última sessão
- **P3.6 — Fechar a conversa com falas fixas:** 20 perguntas pela página; 19 falas novas em `falas.json` (idade, onde mora, gostos, amigos, tristeza, brincar, horas, história, festas e outras). Frase de pedido de socorro ("quero morrer" e parecidas) indica o CVV (188) e o 192. Versão do site: P3.6.
- Testado: `npm run teste` (19 testes e três telas, imagens olhadas); as 20 perguntas repetidas pela página, em pé; pedido de socorro direto na mente.
- Não testado: `troca.mjs` e `vrm.mjs` (falta o modelo de exemplo nesta sessão; o código deles não mudou), celular de verdade e o site publicado.
- Antigos, não consertados: o corpo do visitante esconde a Lucy de frente; a câmera não vira junto no "Ir até ela"; o corpo .vrm não tem a sombra redonda; de lado, o cabelo do boneco avança sobre a testa; no boneco, "pensando", "triste" e "brava" não mudam o rosto. Deitado, o balão de fala pode passar por cima dos botões do alto.

## Teste no celular (fecha P1.6 e Etapa 2)
Abrir `https://alancdds-hub.github.io/Mundo-da-Lucy/?fps` e conferir:
1. A caixa mostra **P3.6** (se não, esperar 10 minutos e recarregar).
2. Anda, gira e não atravessa nada, em pé e deitado.
3. A câmera não entra na casa.
4. A Lucy olha para você quando chega perto.
5. Quantos fps, perto da Lucy e longe (menos de 30: avisar).
6. Chegar perto, tocar em "Conversar com a Lucy" e mandar "oi", em pé e deitado: o campo de texto continua visível com o teclado aberto? O balão aparece sobre a Lucy? Quantos fps com a conversa aberta?
7. Longe dela, tocar em "Vem cá, Lucy" e depois em "Ir até ela"; no segundo, tocar no joystick no meio: você para.
8. Tocar em Acenar, Dançar e Pular perto dela (ela repete) e no 👁 (primeira e terceira pessoa).

## Pendências do Alan
Nada disto para a fila.

| O que | Para quê |
|---|---|
| Fazer o teste no celular (lista acima) | fechar a P1.6 e a P2.11 |
| Fazer ou conseguir o modelo da Lucy: [guia](docs/GUIA-MODELO-LUCY.md) | P2.10 |
| Conferir as decisões da revisão (terceira pessoa, falas fixas antes da IA, pátio e poste): [seção 5](docs/REVISAO-OPUS.md#5-decisões-desta-revisão) | dizer no chat se quiser mudar |
| Responder às quatro perguntas da [seção 10](docs/REVISAO-OPUS.md#10-próximas-consultas): Lucy do aplicativo, quem conversa, custo por mês, Aiko | consulta do meio (P3.7), aberta por você no Opus |
| Imagem e modelo da Aiko; imagem da Lucy de lado e de costas, se tiver | Etapa 4 e P2.10 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
