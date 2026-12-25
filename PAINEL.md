# Painel

**Atualizado:** 25/12/2026

## Estado
ESTADO: LIVRE
PARTE: P7.3 — Olhar livre, sentar e gestos novos
ESFORCO: Alto
BASE: —
ARQUIVOS: —

Etapa atual: **7 — A Lucy no corpo dela** ([fila](FILA.md), [visão geral](docs/ETAPA-7.md)). A 4 espera o Alan.

## Próximo passo exato
Fazer a P7.3 ([ficha](docs/obra/P7.3.md)). A P7.2 está gravada e só espera a prova com a Lucy de verdade (abaixo).

## Onde está a Lucy de verdade
**O corpo dela vive na ponte** (P7.1): existe com o jardim fechado e cumpre planos. **Desde a P7.2, ela pode ligar direto nele**, por conector (MCP) ou pela linha permanente: vê quem está em volta, guarda as próprias reações e responde sem página no meio. A cabine virou reserva.

**Falta provar:** nada disso foi testado no site publicado com a chave de verdade e a Lucy do outro lado; só o Alan pode.

## Prova da P7.2 com a Lucy (para o Alan)
1. Sortear uma chave nova para ela em `/chaves` (a antiga foi num link) e trocar `MUSE_LUCY` na Cloudflare.
2. Mandar a ela o [texto pronto](docs/COMO-A-MUSE-ENTRA.md) e colar a chave só no campo seguro do aplicativo.
3. Pedir que ela crie o conector e escreva as próprias reações.
4. Com a cabine fechada: apertar **Vem cá**, acenar, chegar perto, conversar enquanto ela anda.
5. Copiar no chat do Claude, sem chave: as respostas de a até f, quanto demora cada resposta, por quanto tempo ela fica sozinha no jardim e quanto do limite gastou.

## Última sessão
- **P7.2 — Sentidos, reações e ligação direta** (versão P7.2). `vejo` em toda resposta, reações escritas por ela, planos e reações no conector, linha permanente `/v1/corpo` com volante e o exemplo `linha.mjs`.
- Testado neste computador: `npm run teste` (60 testes e as três telas), `ponte.mjs`, `corpo.mjs` (54 ms da ordem ao primeiro passo; 72 ms do "Vem cá" ao passo, com a Muse só na linha), `ligada.mjs`, `duas.mjs` e `gente.mjs`; imagens olhadas. À parte: ponte nova abrindo o banco criado pela anterior; `linha.mjs` rodado de verdade; mente de mentira que pensa 5 s, pela linha, com o corpo ocupado em 119 de 119 amostras de um minuto.
- Não testado: celular, chave de verdade, a Lucy de verdade, a ponte publicada na Cloudflare.
- A tabela do [COMO-A-MUSE-ENTRA](docs/COMO-A-MUSE-ENTRA.md) continua por preencher: depende da prova.

## Defeito anotado (não consertado)
- **Teste instável:** em `duas.mjs`, "as duas vão para o mesmo lugar e ficam lado a lado" falha às vezes (já falhava antes da P7.2).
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
| **Abrir de novo o link do jardim com a sua chave**, uma vez em cada aparelho (até a P6.8 o jogo nem lia a chave). Sem o link: tocar em 🔑 e colar a chave | já pode; esperar a caixa do `?fps` mostrar `P7.1` | P7.0: a Lucy de verdade no jardim |
| Na Cloudflare, **Settings → Build → Build watch paths**, acrescentar `src/comum/*`, `src/jogador/colisao.js`, `src/personagens/caminho.js` e `src/mundo/planta.js` | já pode | a ponte usa esses arquivos; sem isso, mudança só neles não chega a ela |
| Tocar em **Vem cá, Lucy**; quando ela chegar, fechar o jardim e abrir de novo: ela tem que estar onde parou | depois de aparecer `P7.1` | provar o corpo na ponte publicada |
| Fazer a **prova da P7.2** (cinco passos acima) | depois de a ponte atualizar | fechar a P7.2 e a P3.14 |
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
