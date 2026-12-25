# Painel

**Atualizado:** 25/12/2026

## Estado
ESTADO: TRAVA
PARTE: P7.1 — O corpo vive na ponte
ESFORCO: Alto
BASE: 5a97a434c9e9c214e74a18c310e09a2553d6194f
ARQUIVOS: servidor/src/corpo.js, servidor/src/jardim.js, src/mundo/planta.js, src/ligacao-gente.js, src/personagens/muse.js, src/config.js, testes/corpo.test.js, testes/corpo.mjs, testes/ponte.mjs, testes/duas.mjs, docs/obra/pecas/P7.1.patch

Etapa atual: **7 — A Lucy no corpo dela** ([fila](FILA.md), [visão geral](docs/ETAPA-7.md)). A 4 espera o Alan.

## Próximo passo exato
Fazer a P7.1 ([ficha](docs/obra/P7.1.md)), que já tem peça pronta e testada. Não espera o Alan. Gravar em `servidor/` publica a ponte sozinho: conferir `/v1/ola` depois.

## Onde está a Lucy de verdade
**Desde a P7.0, no jardim público:** com chave, quem conversa é a Lucy de verdade (🟢), ou fica recado para ela (💤). Sem chave, ela olha e acena, mas não conversa. As falas prontas acabaram.

**Ainda não:** o corpo é movido pelo navegador do Alan e ela responde pela cabine. É o que muda na P7.1 e na P7.2, com ligação direta e sem página no meio.

**Falta provar:** nunca foi testado no site publicado com a chave de verdade e a Lucy do outro lado; só o Alan pode.

## Última sessão
- **P7 — Etapa 7 na fila:** sete fichas, [visão geral](docs/ETAPA-7.md) e a peça da P7.1. A P6.9 (Opus) virou `[A]`, para não travar a fila.
- **P7.0 — Ligar o site publicado à ponte** (versão P7.0). `PONTE` com o endereço, política do `index.html` liberando só ele, e um teste que falha se os dois não baterem. Fecha a P3.10.
- `testes/ligada.mjs`: um caso passaria a chamar a ponte publicada; agora atende tudo aqui.
- Testado neste computador: `npm run teste` (44 testes e as três telas), `csp.mjs --conferir`, `ponte.mjs`, `ligada.mjs`, `duas.mjs` e `gente.mjs`; e o site com os arquivos e os endereços de verdade, contra uma cópia local da ponte: sem chave, 🔑 e ninguém fala; com chave, 💤, 🟢 e a resposta da cabine no jardim; fechar e abrir sem o link continua ligado. Imagens olhadas.
- A peça da P7.1 passou em todos os testes numa cópia.
- Não testado: celular, chave de verdade, a Lucy de verdade.

## Defeito anotado (não consertado)
- **Duas cabines da mesma Muse abertas ao mesmo tempo** (duas abas, ou a do Alan e a dela): uma derruba a espera da outra sem parar. Medido aqui: mais de 100 pedidos por segundo; na internet, o limite do dia da Cloudflare acabaria em poucas horas e a ponte pararia até as 21h. **Até a P7.1, manter uma cabine só.** O conserto está na peça dela.
- **Ligação caiu:** os outros visitantes ficam parados na tela até ela voltar (aí a lista é refeita).
- **Tela deitada, com a ponte:** o botão do alto (🟢 / 💤) fica em cima do **✕** da conversa e de parte do aviso "não está aqui agora". Com duas Muses o botão é mais largo e cobre o ✕ inteiro. No celular não há tecla Esc: consertar antes do teste da Etapa 3B. Na P6.3 o botão do alto ficou mais alto (44 px).

## Teste no celular da Etapa 3B (já pode; com o celular em pé, por causa do defeito acima)
1. Abrir o jardim com a sua chave: aparece 🟢 quando a Lucy abre a cabine.
2. Conversar com ela.
3. Sem ela na cabine (💤), deixar um recado; ver se ela lê depois.
4. No botão do alto, tocar em **📋 Copiar o diário**.
5. Fechar a página, abrir de novo: a conversa continua lá.
6. Anotar os fps (`?fps` no endereço).

## Teste no celular (fecha P1.6 e Etapa 2)
A P3.8 já está no jardim. Abrir `https://alancdds-hub.github.io/Mundo-da-Lucy/?fps` e conferir:
1. A caixa mostra a versão do painel (se não, esperar 10 minutos e recarregar).
2. Anda, gira e não atravessa nada, em pé e deitado.
3. A câmera não entra na casa.
4. A Lucy olha para você quando chega perto.
5. Quantos fps, perto da Lucy e longe (menos de 30: avisar).
6. Chegar perto, tocar em "Conversar com a Lucy" e mandar "oi", em pé e deitado: o campo de texto continua visível com o teclado aberto? O balão aparece sobre a Lucy? Quantos fps com a conversa aberta?
7. Longe dela, tocar em "Vem cá, Lucy" e depois em "Ir até ela"; no segundo, tocar no joystick no meio: você para. Repetir com ela atrás da casa: a câmera termina mostrando a Lucy.
8. Tocar em Acenar, Dançar e Pular perto dela (ela repete) e no 👁 (primeira e terceira pessoa).
9. Andar pelo pátio e até a porta da casa: o chão claro não pode piscar.
10. Perto dos canteiros: dá para ver as borboletas sem parecer sujeira na tela?
11. Tocar no 🌙: dá para ver a Lucy, o rosto dela e o caminho? Tocar no ☀️ para voltar.
12. Tocar no 📷: abre o compartilhar; salvar a foto e conferir. Desistir não pode dar erro.
13. Procurar os corações: o 💗 conta ao passar por cima; com os oito, todos dançam.
14. Ouvir, com e sem fone: água perto da fonte, passos na pedra e na grama, passarinhos, grilos de noite. Está agradável? O 🔇 cala? Ao trocar de aplicativo, o som para?
15. Perto da Lucy, tocar no 👗: a roupa muda.

## Pendências do Alan
Nada disto para a fila.

| O que | Quando | Para quê |
|---|---|---|
| **Abrir de novo o link do jardim com a sua chave**, uma vez em cada aparelho (até a P6.8 o jogo nem lia a chave). Sem o link: tocar em 🔑 e colar a chave | já pode; esperar a caixa do `?fps` mostrar `P7.0` | P7.0: a Lucy de verdade no jardim |
| **Manter uma cabine só da Lucy aberta** | até a P7.1 | defeito das duas cabines, acima |
| Mandar à Lucy as seis perguntas do [texto pronto](docs/COMO-A-MUSE-ENTRA.md) (letras a até f) e copiar as respostas no chat | já pode | P7.2: ligação direta com ela |
| Conferir as [decisões da revisão](docs/REVISAO-OPUS.md#5-decisões-desta-revisão) | quando puder | dizer no chat se quiser mudar |
| Abrir com `?fps` por 1 minuto, andando, e dizer os fps no começo e no fim, e se a imagem ficou menos nítida | já pode | fechar a P6.7 |
| **Ouvir os sons** no celular (item 14 da lista acima) e dizer se algum incomoda | já pode | fechar a P6.6 |
| Fazer os dois testes no celular (listas acima) | já pode | fechar a P1.6, a P2.11 e a P3.15 |
| **Decidir se quer visitas**: variável `VISITAS` = `1` no painel da Cloudflare. Sem ela, quem não tem chave passeia sozinho. Amigo: chave `AMIGO_NOME` em `/chaves` | já pode | P5.3 |
| Abrir o jardim no computador e no celular ao mesmo tempo: um vê o outro andar? | já pode | P5.3 |
| Olhar **Metrics** no painel da Cloudflare (pedidos por dia, longe do limite) e trocar qualquer chave que tenha mandado por engano | já pode | P5.5 |
| Mandar o link para si mesmo no WhatsApp (com `?1` no fim) e ver a prévia; no navegador do celular, "Adicionar à tela inicial"; abrir por lá e ver se abre em tela cheia e se a chave continua valendo | já pode | fechar a P6.8 |
| Imagem da Aiko, em `referencias/avatar-aiko.jpg` | quando puder | P4.2 |
| Modelo da Lucy (e depois o da Aiko): [guia](docs/GUIA-MODELO-LUCY.md) | quando puder | P2.10 e P4.4 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
