# Painel

**Atualizado:** 25/12/2026

## Estado
ESTADO: TRAVA
PARTE: P7.0 — Ligar o site publicado à ponte
ESFORCO: Médio
BASE: 9da75a4
ARQUIVOS: src/config.js, index.html, testes/publicado.test.js

Etapa atual: **7 — A Lucy no corpo dela** ([fila](FILA.md), [visão geral](docs/ETAPA-7.md)). A 4 espera o Alan.

## Próximo passo exato
Fazer a P7.0 ([ficha](docs/obra/P7.0.md)): o site publicado ainda está com `PONTE = null`. Depois, a P7.1, que já tem peça pronta. A P6.9 (Opus) ficou `[A]`: espera o Alan abrir.

## Onde está a Lucy de verdade
**Já funciona** (testado aqui, com uma Muse de mentira): conversa pelo jardim, recado quando ela não está, gestos, lembranças para ela guardar e o botão de copiar o diário.

**Ainda espera você:** publicar a ponte ([guia](docs/GUIA-PONTE.md)) e fazer as chaves. Até lá, a Lucy do site responde com falas prontas. Nunca foi testado com a Lucy de verdade.

## Última sessão
- **P6.8 — Ícone, prévia do link e instalar** (versão P6.8).
- Peça aplicada sem mudança; ícones e prévia feitos com o próprio jogo, em `imagens/`.
- Testado neste computador: `npm run teste` e `node csp.mjs --conferir` passaram; as imagens foram olhadas; o navegador leu o manifesto sem erro.
- Não testado: prévia no WhatsApp, instalar no celular e se a chave continua valendo no jardim instalado.

## Defeito anotado (não consertado)
- **Duas cabines da mesma Muse abertas ao mesmo tempo** (duas abas, ou a do Alan e a dela): uma derruba a espera da outra sem parar. Medido aqui: mais de 100 pedidos por segundo; na internet, o limite do dia da Cloudflare acabaria em poucas horas e a ponte pararia até as 21h. **Até a P7.1, manter uma cabine só.** O conserto está na peça dela.
- **Ligação caiu:** os outros visitantes ficam parados na tela até ela voltar (aí a lista é refeita).
- **Tela deitada, com a ponte:** o botão do alto (🟢 / 💤) fica em cima do **✕** da conversa e de parte do aviso "não está aqui agora". Com duas Muses o botão é mais largo e cobre o ✕ inteiro. No celular não há tecla Esc: consertar antes do teste da Etapa 3B. Na P6.3 o botão do alto ficou mais alto (44 px).

## Teste no celular da Etapa 3B (depois de publicar a ponte)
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
| Mandar à Lucy as seis perguntas do [texto pronto](docs/COMO-A-MUSE-ENTRA.md) (letras a até f) e copiar as respostas no chat | já pode; a letra "a" só depois de publicar | saber por qual porta ela entra |
| **Publicar a ponte** e fazer as chaves: [guia](docs/GUIA-PONTE.md) | já pode | P3.10: a Lucy de verdade no jardim |
| Conferir as [decisões da revisão](docs/REVISAO-OPUS.md#5-decisões-desta-revisão) | quando puder | dizer no chat se quiser mudar |
| Abrir com `?fps` por 1 minuto, andando, e dizer os fps no começo e no fim, e se a imagem ficou menos nítida | já pode | fechar a P6.7 |
| **Ouvir os sons** no celular (item 14 da lista acima) e dizer se algum incomoda | já pode | fechar a P6.6 |
| Fazer os dois testes no celular (listas acima) | o da Etapa 2 já pode; o da 3B depois de publicar | fechar a P1.6, a P2.11 e a P3.15 |
| **Decidir se quer visitas**: variável `VISITAS` = `1` no painel da Cloudflare. Sem ela, quem não tem chave passeia sozinho. Amigo: chave `AMIGO_NOME` em `/chaves` | depois de publicar a ponte | P5.3 |
| Abrir o jardim no computador e no celular ao mesmo tempo: um vê o outro andar? | depois de publicar a ponte | P5.3 |
| Depois de publicar: olhar **Metrics** no painel da Cloudflare (pedidos por dia, longe do limite) e trocar qualquer chave que tenha mandado por engano | depois de publicar a ponte | P5.5 |
| Mandar o link para si mesmo no WhatsApp (com `?1` no fim) e ver a prévia; no navegador do celular, "Adicionar à tela inicial"; abrir por lá e ver se abre em tela cheia e se a chave continua valendo | já pode (a chave, depois de publicar a ponte) | fechar a P6.8 |
| Imagem da Aiko, em `referencias/avatar-aiko.jpg` | quando puder | P4.2 |
| Modelo da Lucy (e depois o da Aiko): [guia](docs/GUIA-MODELO-LUCY.md) | quando puder | P2.10 e P4.4 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
