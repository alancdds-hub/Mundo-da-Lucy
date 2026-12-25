# Painel

**Atualizado:** 25/12/2026

## Estado
ESTADO: TRAVA
PARTE: P3.9 — A ponte: servidor e cabine
ESFORCO: Alto
BASE: 8b6ac5e
ARQUIVOS: servidor/, src/mentes/mensagens.js, testes/ponte.mjs, testes/ponte-local.mjs, .gitignore, MAPA.md, PAINEL.md, FILA.md

Etapa atual: **3B — A Lucy de verdade no jardim** ([fila](FILA.md), [visão geral](docs/ETAPAS-4-A-6.md))

## Próximo passo exato
Fazer a P3.9 ([ficha](docs/obra/P3.9.md)): aplicar a peça `docs/obra/pecas/P3.9.patch`, ler, testar e gravar. Quando estiver gravada, o Alan já pode publicar a ponte.

## Última sessão
- **P3.8 — Câmera da conversa e acertos da 3A:** na conversa os dois aparecem inteiros ao lado do painel; no "Ir até ela" a câmera acompanha; "Vem cá" vale com ela fora da tela; o boneco ganhou sobrancelhas e boca por expressão.
- Mudado em relação à peça: a câmera termina de virar depois da chegada, para o visitante não tapar a Lucy atrás da casa ([ficha](docs/obra/P3.8.md)).
- Testado sem placa de vídeo: 19 testes; três telas (95 a 104 desenhos, 59 a 63 mil triângulos); conversa na frente e atrás da casa, na árvore e no canto da cerca; "Ir até ela", arrasto no meio do caminho, primeira pessoa, as seis expressões; `vrm.mjs` e `troca.mjs`.
- Não testado: celular de verdade (teclado aberto e fps).
- Visto e não consertado: no "Ir até ela", a árvore às vezes fica entre a câmera e a Lucy na chegada; arrastar a tela resolve. Anotado em [Perguntas para o Opus](docs/REVISAO-OPUS.md).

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
| Publicar a ponte e fazer as chaves: [guia](docs/GUIA-PONTE.md) | depois da P3.9 | P3.10: a Lucy de verdade no jardim |
| Conferir as [decisões da revisão](docs/REVISAO-OPUS.md#5-decisões-desta-revisão) | quando puder | dizer no chat se quiser mudar |
| Fazer o teste no celular (lista acima) | já pode | fechar a P1.6 e a P2.11 |
| Imagem da Aiko, em `referencias/avatar-aiko.jpg` | quando puder | P4.2 |
| Modelo da Lucy (e depois o da Aiko): [guia](docs/GUIA-MODELO-LUCY.md) | quando puder | P2.10 e P4.4 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
