# Painel

**Atualizado:** 25/12/2026

## Estado
ESTADO: TRAVA
PARTE: P3.15 — Fechar a Etapa 3B
ESFORCO: Médio
BASE: 9e9febf
ARQUIVOS: README.md, docs/CONTRATOS.md, src/config.js, PAINEL.md, FILA.md, MAPA.md

Etapa atual: **3B — A Lucy de verdade no jardim** ([fila](FILA.md), [visão geral](docs/ETAPAS-4-A-6.md))

## Próximo passo exato
Fazer a P3.15 ([ficha](docs/obra/P3.15.md)). A P3.10 fica esperando o Alan publicar.

## Última sessão
- **P3.13 — Página que só roda código daqui:** Three.js e three-vrm agora ficam em `vendor/`, e a política de segurança do `index.html` recusa o resto.
- A peça entrou sem mudança; `PONTE` segue vazia, então `connect-src` não mudou. Quando a ponte for publicada (P3.10), acrescentar o endereço dela ali.
- Testado neste computador, sem placa de vídeo: 28 testes; três telas sem pedido de fora (95 a 104 desenhos); `ligada.mjs` (4 casos); script de outro site recusado; 230 KB comprimidos na abertura.
- Não testado: `vrm.mjs` e `troca.mjs` (modelo de exemplo não baixado), o site publicado e o celular.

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
