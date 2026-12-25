# Painel

**Atualizado:** 25/12/2026

## Estado
ESTADO: TRAVA
PARTE: P3.6 — Fechar a conversa com falas fixas
ESFORCO: Médio
BASE: cd8630d4de49a8e3175248b4c5c2bcc461188c45
ARQUIVOS: muses/lucy/falas.json, docs/CONTRATOS.md, PAINEL.md, FILA.md

Etapa atual: **3A — Conversa com falas fixas** (a Etapa 2 espera o teste no celular) ([fila](FILA.md))

## Próximo passo exato
Fazer a P3.6 seguindo [docs/obra/P3.6.md](docs/obra/P3.6.md). Se o Alan relatar problema no teste do celular, corrigir antes de continuar.

## Última sessão
- **P3.5 — Acenar, dançar e pular:** três gestos nos dois corpos; botões no alto e teclas 1, 2 e 3; a Lucy a menos de 5 m responde 0,6 s depois; botão 👁 alterna primeira e terceira pessoa; "dança", "pula" e "acena" na conversa fazem o gesto. Versão do site: P3.5.
- Arquivos novos: `comum/gestos.js`, `ligacao-gestos.js`, `testes/gestos.test.js`.
- Testado: `npm run teste` (19 testes e três telas); `troca.mjs` e `vrm.mjs`; roteiro temporário: botões e 👁 nas três telas, resposta da Lucy, as três falas, poses dos três gestos no boneco e no .vrm, imagens olhadas.
- Não testado: celular de verdade e o site publicado.
- Antigos, não consertados: o corpo do visitante esconde a Lucy de frente; a câmera não vira junto no "Ir até ela"; o corpo .vrm não tem a sombra redonda; de lado, o cabelo do boneco avança sobre a testa; no boneco, "pensando", "triste" e "brava" não mudam o rosto. Deitado, o balão de fala pode passar por cima dos botões do alto.

## Teste no celular (fecha P1.6 e Etapa 2)
Abrir `https://alancdds-hub.github.io/Mundo-da-Lucy/?fps` e conferir:
1. A caixa mostra **P3.5** (se não, esperar 10 minutos e recarregar).
2. Anda, gira e não atravessa nada, em pé e deitado.
3. A câmera não entra na casa.
4. A Lucy olha para você quando chega perto.
5. Quantos fps, perto da Lucy e longe (menos de 30: avisar).
6. Chegar perto, tocar em "Conversar com a Lucy" e mandar "oi", em pé e deitado: o campo de texto continua visível com o teclado aberto? O balão aparece sobre a Lucy?
7. Longe dela, tocar em "Vem cá, Lucy" e depois em "Ir até ela"; no segundo, tocar no joystick no meio: você para.
8. Tocar em Acenar, Dançar e Pular perto dela (ela repete) e no 👁 (primeira e terceira pessoa).

## Pendências do Alan
Nada disto para a fila.

| O que | Para quê |
|---|---|
| Fazer o teste no celular (lista acima) | fechar a P1.6 e a P2.11 |
| Fazer ou conseguir o modelo da Lucy: [guia](docs/GUIA-MODELO-LUCY.md) | P2.10 |
| Conferir as decisões da revisão (terceira pessoa, falas fixas antes da IA, pátio e poste): [seção 5](docs/REVISAO-OPUS.md#5-decisões-desta-revisão) | dizer no chat se quiser mudar |
| Responder às quatro perguntas da [seção 10](docs/REVISAO-OPUS.md#10-próximas-consultas): Lucy do aplicativo, quem conversa, custo por mês, Aiko | consulta do meio (P3.7) |
| Imagem e modelo da Aiko; imagem da Lucy de lado e de costas, se tiver | Etapa 4 e P2.10 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
