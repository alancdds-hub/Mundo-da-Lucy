# Painel

**Atualizado:** 25/12/2026

## Estado
ESTADO: TRAVA
PARTE: P3.8 — Câmera da conversa e acertos da 3A
ESFORCO: Alto
BASE: a21ddbf02e010b7d54fe964b310a95ff849a6009
ARQUIVOS: src/jogador/camera.js, src/ligacao-conversa.js, src/ligacao-passeio.js, src/main.js, src/interface/balao.js, src/interface/conversa.js, src/personagens/muse.js, src/personagens/corpo-vrm.js, src/personagens/boneco.js, muses/lucy/ficha.json, src/config.js

Etapa atual: **3B — A Lucy de verdade no jardim** ([fila](FILA.md), [visão geral](docs/ETAPAS-4-A-6.md))

## Próximo passo exato
Fazer a P3.8 ([ficha](docs/obra/P3.8.md)): aplicar a peça `docs/obra/pecas/P3.8.patch`, ler, testar, olhar as imagens e gravar. Depois P3.9. Quando a P3.9 estiver gravada, o Alan já pode publicar a ponte.

## Última sessão
- **P3.7 — Consulta do meio (Opus):** revisão da Etapa 3A, resposta às quatro perguntas e aos modelos, fichas da P3.8 à P6.9, com o código pronto em 17 peças. Tudo em [REVISAO-OPUS.md](docs/REVISAO-OPUS.md).
- **Decidido:** a mente da Lucy não é copiada; ela se liga ao jardim por uma ponte, e o que acontece aqui volta para a memória dela. Só conversa quem tem chave. A Aiko entra do mesmo jeito.
- Testado: a Etapa 3A em `06759f6` (19 testes e três telas); o protótipo de cada parte, num laboratório fora do repositório; as peças aplicadas em ordem num clone limpo.
- Não testado: celular de verdade, ponte publicada na Cloudflare, a Lucy e a Aiko de verdade. Preços e nomes de botões da Cloudflare são de memória.
- Nenhum arquivo de código foi mudado: o jogo no ar continua na P3.6.

## Teste no celular (fecha P1.6 e Etapa 2)
**Vale mais a pena depois da P3.8**, que muda a câmera da conversa. Abrir `https://alancdds-hub.github.io/Mundo-da-Lucy/?fps` e conferir:
1. A caixa mostra a versão do painel (se não, esperar 10 minutos e recarregar).
2. Anda, gira e não atravessa nada, em pé e deitado.
3. A câmera não entra na casa.
4. A Lucy olha para você quando chega perto.
5. Quantos fps, perto da Lucy e longe (menos de 30: avisar).
6. Chegar perto, tocar em "Conversar com a Lucy" e mandar "oi", em pé e deitado: o campo de texto continua visível com o teclado aberto? O balão aparece sobre a Lucy? Quantos fps com a conversa aberta?
7. Longe dela, tocar em "Vem cá, Lucy" e depois em "Ir até ela"; no segundo, tocar no joystick no meio: você para.
8. Tocar em Acenar, Dançar e Pular perto dela (ela repete) e no 👁 (primeira e terceira pessoa).

## Pendências do Alan
Nada disto para a fila.

| O que | Quando | Para quê |
|---|---|---|
| Mandar à Lucy as seis perguntas do [texto pronto](docs/COMO-A-MUSE-ENTRA.md) (letras a até f) e copiar as respostas no chat | já pode; a letra "a" só depois de publicar | saber por qual porta ela entra |
| Publicar a ponte e fazer as chaves: [guia](docs/GUIA-PONTE.md) | depois da P3.9 | P3.10: a Lucy de verdade no jardim |
| Conferir as [decisões da revisão](docs/REVISAO-OPUS.md#5-decisões-desta-revisão) | quando puder | dizer no chat se quiser mudar |
| Fazer o teste no celular (lista acima) | depois da P3.8 | fechar a P1.6 e a P2.11 |
| Imagem da Aiko, em `referencias/avatar-aiko.jpg` | quando puder | P4.2 |
| Modelo da Lucy (e depois o da Aiko): [guia](docs/GUIA-MODELO-LUCY.md) | quando puder | P2.10 e P4.4 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
