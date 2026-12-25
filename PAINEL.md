# Painel

**Atualizado:** 25/12/2026

## Estado
ESTADO: TRAVA
PARTE: P3.4 — "Ir até ela" e "Vem cá"
ESFORCO: Alto
BASE: aef82eceaa64bd32b034e53c3abb2fd166f74eb6
ARQUIVOS: src/personagens/caminho.js, testes/caminho.test.js, muse.js, visitante.js, interface, main.js, config.js

Etapa atual: **3A — Conversa com falas fixas** (a Etapa 2 espera o teste no celular) ([fila](FILA.md))

## Próximo passo exato
Fazer a P3.4 seguindo [docs/obra/P3.4.md](docs/obra/P3.4.md). Se o Alan relatar problema no teste do celular, corrigir antes de continuar.

## Última sessão
- **P3.3 — Balão, boca e expressão:** a Lucy responde com balão sobre a cabeça, boca mexendo, expressão e aceno, e volta ao normal sozinha. Deitado, o balão fica à esquerda do painel. Versão do site: P3.3.
- Arquivo novo: `src/interface/balao.js`.
- Testado: `npm run teste` (15 testes e três telas); `troca.mjs` e `vrm.mjs`; roteiro temporário: duas mensagens seguidas (vale a última, boca fecha), balão some no fim e de longe, acompanha a câmera; imagens olhadas.
- Não testado: celular de verdade e o site publicado.
- Antigos, não consertados: o corpo do visitante esconde a Lucy de frente (ver "Perguntas para o Opus"); o corpo .vrm não tem a sombra redonda; de lado, o cabelo do boneco avança sobre a testa. No boneco, as expressões "pensando", "triste" e "brava" não mudam o rosto.

## Teste no celular (fecha P1.6 e Etapa 2)
Abrir `https://alancdds-hub.github.io/Mundo-da-Lucy/?fps` e conferir:
1. A caixa mostra **P3.3** (se não, esperar 10 minutos e recarregar).
2. Anda, gira e não atravessa nada, em pé e deitado.
3. A câmera não entra na casa.
4. A Lucy olha para você quando chega perto.
5. Quantos fps, perto da Lucy e longe (menos de 30: avisar).
6. Chegar perto, tocar em "Conversar com a Lucy" e mandar "oi", em pé e deitado: o campo de texto continua visível com o teclado aberto? O balão aparece sobre a Lucy?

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
