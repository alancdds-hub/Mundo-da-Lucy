# Painel

**Atualizado:** 24/12/2026

## Estado
ESTADO: TRAVA
PARTE: P2.7 — Acessórios da Lucy
ESFORCO: Médio
BASE: e30d3cde5ab973256c76fc35aa2d5b86c78ce0cd
ARQUIVOS: src/personagens/acessorios.js, src/personagens/corpo.js, muses/lucy/ficha.json

Etapa atual: **2 — Lucy 3D** ([fila](FILA.md))

## Próximo passo exato
Fazer a P2.7 seguindo [docs/obra/P2.7.md](docs/obra/P2.7.md). A função `vestir` entra em `src/personagens/corpo.js`.

## Última sessão
- **P2.6 — Muse por ficha:** a Lucy agora é lida de `muses/lucy/ficha.json` (`fichas.js`, `corpo.js`, `muse.js`, `placa.js`). `marcador.js`, o boneco de conferência e o colisor fixo saíram.
- Testado: `npm run teste` passou (9 testes; 92 desenhos, 57 mil triângulos). Em roteiro à parte, sem gravar no repositório: cabeça acompanha o visitante a menos de 5 m e volta ao longe, visitante não atravessa, segunda pasta em `muses/` aparece sem mexer em `src/`, ficha com erro só vai para o console. Imagens olhadas.
- Falta o teste no celular de verdade.

## Pendências do Alan
Nada disto para a fila.

| O que | Para quê |
|---|---|
| Abrir no celular `https://alancdds-hub.github.io/Mundo-da-Lucy/?fps`, em pé e deitado: anda, olha, não atravessa nada, quantos fps (a caixa deve mostrar P2.6) | fechar a P1.6 |
| Fazer ou conseguir o modelo da Lucy: [guia](docs/GUIA-MODELO-LUCY.md) | P2.10 |
| Conferir as decisões da revisão (terceira pessoa, falas fixas antes da IA, pátio e poste): [seção 5](docs/REVISAO-OPUS.md#5-decisões-desta-revisão) | dizer no chat se quiser mudar |
| Responder às quatro perguntas da [seção 10](docs/REVISAO-OPUS.md#10-próximas-consultas): Lucy do aplicativo, quem conversa, custo por mês, Aiko | consulta do meio (P3.7) |
| Imagem e modelo da Aiko; imagem da Lucy de lado e de costas, se tiver | Etapa 4 e P2.10 |

Imagens: subir pelo site do GitHub (Add file → Upload files).
