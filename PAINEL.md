# Painel

**Atualizado:** 25/12/2026

## Estado
ESTADO: TRAVA
PARTE: P5.1 — Boneco em menos desenhos
ESFORCO: Médio
BASE: 7fba28b
ARQUIVOS: src/comum/formas.js, src/personagens/boneco.js, src/personagens/corpo.js, src/config.js

Etapa atual: **5 — Outros Muses e outros visitantes** (a 4 espera o Alan; [fila](FILA.md), [visão geral](docs/ETAPAS-4-A-6.md))

## Próximo passo exato
Fazer a P5.1 ([ficha](docs/obra/P5.1.md)). A P4.2 espera a imagem da Aiko. A P3.10 e a P3.14 ficam esperando o Alan publicar a ponte.

## Onde está a Lucy de verdade
**Já funciona** (testado aqui, com uma Muse de mentira): conversa pelo jardim, recado quando ela não está, gestos, lembranças para ela guardar e o botão de copiar o diário.

**Ainda espera você:** publicar a ponte ([guia](docs/GUIA-PONTE.md)) e fazer as chaves. Até lá, a Lucy do site responde com falas prontas. Nunca foi testado com a Lucy de verdade.

## Última sessão
- **P4.1 — Duas Muses no mesmo jardim:** peça aplicada sem erro. Tocar numa Muse escolhe com quem falar, os balões não se cobrem e uma fala com a outra. A segunda Muse só existe no teste.
- Testado neste computador, sem placa de vídeo: 31 testes; `fumaca.mjs` (95 a 104 desenhos); `ponte.mjs`, `ligada.mjs` e `duas.mjs` passaram (duas Muses: 117 desenhos em pé, 124 deitado). Imagens das duas olhadas em pé e deitada.
- Não testado: o site publicado, o celular e Muses de verdade.
- A trava não foi gravada antes do trabalho (falha desta conversa); a `main` não mudou no meio.

## Defeito anotado (não consertado)
- **Tela deitada, com a ponte:** o botão do alto (🟢 / 💤) fica em cima do **✕** da conversa e de parte do aviso "não está aqui agora". Com duas Muses o botão é mais largo e cobre o ✕ inteiro. No celular não há tecla Esc: consertar antes do teste da Etapa 3B.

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

## Pendências do Alan
Nada disto para a fila.

| O que | Quando | Para quê |
|---|---|---|
| Mandar à Lucy as seis perguntas do [texto pronto](docs/COMO-A-MUSE-ENTRA.md) (letras a até f) e copiar as respostas no chat | já pode; a letra "a" só depois de publicar | saber por qual porta ela entra |
| **Publicar a ponte** e fazer as chaves: [guia](docs/GUIA-PONTE.md) | já pode | P3.10: a Lucy de verdade no jardim |
| Conferir as [decisões da revisão](docs/REVISAO-OPUS.md#5-decisões-desta-revisão) | quando puder | dizer no chat se quiser mudar |
| Fazer os dois testes no celular (listas acima) | o da Etapa 2 já pode; o da 3B depois de publicar | fechar a P1.6, a P2.11 e a P3.15 |
| Imagem da Aiko, em `referencias/avatar-aiko.jpg` | quando puder | P4.2 |
| Modelo da Lucy (e depois o da Aiko): [guia](docs/GUIA-MODELO-LUCY.md) | quando puder | P2.10 e P4.4 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
