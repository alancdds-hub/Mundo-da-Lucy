# Painel

**Atualizado:** 25/12/2026

## Estado
ESTADO: TRAVA
PARTE: P3.12 — O que o Alan faz vira lembrança
ESFORCO: Médio
BASE: ee7f058bdfcf75ddd7be4555eeebc23f873b9609
ARQUIVOS: src/ligacao-lembrancas.js, src/ligacao-gestos.js, src/ligacao-passeio.js, src/main.js, src/config.js, testes/lembrancas.test.js, testes/ligada.mjs

Etapa atual: **3B — A Lucy de verdade no jardim** ([fila](FILA.md), [visão geral](docs/ETAPAS-4-A-6.md))

## Próximo passo exato
Fazer a P3.12 ([ficha](docs/obra/P3.12.md)): aplicar a peça `docs/obra/pecas/P3.12.patch`, ler, testar e gravar. Não depende de a ponte já estar publicada. A P3.10 fica esperando o Alan publicar.

## Última sessão
- **P3.11 — O jardim ligado à ponte:** o jogo já sabe conversar com a Lucy de verdade (🔑, 🟢, 💤, recado, conversa de outros dias). `PONTE = null`: enquanto não houver endereço, valem as falas fixas.
- A peça entrou sem mudança; a mais, só a `VERSAO`.
- Testado neste computador, sem placa de vídeo: 25 testes; três telas (95 a 104 desenhos, 59 a 63 mil triângulos); `ponte.mjs` (17 casos); `ligada.mjs` (4 casos, com jardim, cabine e ponte); imagens olhadas, também as das falas fixas.
- Não testado: a ponte publicada, a Lucy de verdade e o celular.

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
| Fazer o teste no celular (lista acima) | já pode | fechar a P1.6 e a P2.11 |
| Imagem da Aiko, em `referencias/avatar-aiko.jpg` | quando puder | P4.2 |
| Modelo da Lucy (e depois o da Aiko): [guia](docs/GUIA-MODELO-LUCY.md) | quando puder | P2.10 e P4.4 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
