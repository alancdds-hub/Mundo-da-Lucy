# Painel

**Atualizado:** 25/12/2026

## Estado
ESTADO: TRAVA
PARTE: P3.5 — Acenar, dançar e pular
ESFORCO: Médio
BASE: 69f9adf
ARQUIVOS: src/personagens/boneco.js, src/personagens/corpo-vrm.js, src/interface/botoes.js, src/main.js, src/mentes/falas.js, muses/lucy/falas.json

Etapa atual: **3A — Conversa com falas fixas** (a Etapa 2 espera o teste no celular) ([fila](FILA.md))

## Próximo passo exato
Fazer a P3.5 seguindo [docs/obra/P3.5.md](docs/obra/P3.5.md). Se o Alan relatar problema no teste do celular, corrigir antes de continuar.

## Última sessão
- **P3.4 — "Ir até ela" e "Vem cá":** dois botões; a Lucy dá a volta nos obstáculos e para de frente para o visitante; o visitante vai até ela sozinho e qualquer tecla de andar ou o joystick cancela. Abrir a conversa faz os dois pararem. A mente já pode pedir `ir` e `parar`. Versão do site: P3.4.
- Os botões somem a menos de 1,6 m dela e durante a conversa; aparecem se ela está a até 5 m ou dentro da tela.
- Arquivos novos: `caminho.js`, `passeio.js`, `comum/rota.js`, `botoes.js`, `ligacao-passeio.js`, `testes/caminho.test.js`.
- Testado: `npm run teste` (17 testes e três telas); `troca.mjs` e `vrm.mjs`; roteiro temporário: Lucy atrás da casa, ir até ela, cancelar por tecla, parado no destino dela, parado no meio do caminho, visitante na parede, conversa interrompendo o passeio; imagens olhadas.
- Não testado: celular de verdade, cancelar pelo joystick no toque e o site publicado.
- Antigos, não consertados: o corpo do visitante esconde a Lucy de frente; a câmera não vira junto no "Ir até ela" (ver "Perguntas para o Opus"); o corpo .vrm não tem a sombra redonda; de lado, o cabelo do boneco avança sobre a testa. No boneco, as expressões "pensando", "triste" e "brava" não mudam o rosto.

## Teste no celular (fecha P1.6 e Etapa 2)
Abrir `https://alancdds-hub.github.io/Mundo-da-Lucy/?fps` e conferir:
1. A caixa mostra **P3.4** (se não, esperar 10 minutos e recarregar).
2. Anda, gira e não atravessa nada, em pé e deitado.
3. A câmera não entra na casa.
4. A Lucy olha para você quando chega perto.
5. Quantos fps, perto da Lucy e longe (menos de 30: avisar).
6. Chegar perto, tocar em "Conversar com a Lucy" e mandar "oi", em pé e deitado: o campo de texto continua visível com o teclado aberto? O balão aparece sobre a Lucy?
7. Longe dela, tocar em "Vem cá, Lucy" e depois em "Ir até ela"; no segundo, tocar no joystick no meio: você para.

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
