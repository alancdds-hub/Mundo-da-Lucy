# Painel

**Atualizado:** 25/12/2026

## Estado
ESTADO: TRAVA
PARTE: P3.3 — Balão, boca e expressão
ESFORCO: Médio
BASE: 728a001
ARQUIVOS: src/interface/balao.js, src/personagens/muse.js, src/main.js, estilo.css

Etapa atual: **3A — Conversa com falas fixas** (a Etapa 2 espera o teste no celular) ([fila](FILA.md))

## Próximo passo exato
Fazer a P3.3 seguindo [docs/obra/P3.3.md](docs/obra/P3.3.md). Se o Alan relatar problema no teste do celular, corrigir antes de continuar.

## Última sessão
- **P3.2 — Painel de conversa:** perto da Lucy aparece "Conversar com a Lucy"; texto vai e volta. Versão do site: P3.2.
- Arquivos novos: `src/interface/conversa.js` e `.css`, `src/ligacao-conversa.js` (o "perto e longe" ficou fora do `main.js`).
- Testado: `npm run teste` (15 testes e três telas, agora com a conversa: "wasd" no campo não move, texto com `<img>` aparece como texto, Esc fecha, sair de perto fecha); imagens olhadas; teclado do celular **simulado** (o campo fica visível).
- Não testado: celular de verdade (teclado real) e o site publicado.
- Visto e não consertado: o corpo do visitante pode esconder a Lucy durante a conversa (ver "Perguntas para o Opus").
- Antigos: o corpo .vrm não tem a sombra redonda no chão; de lado, o cabelo do boneco avança sobre a testa como uma viseira.

## Teste no celular (fecha P1.6 e Etapa 2)
Abrir `https://alancdds-hub.github.io/Mundo-da-Lucy/?fps` e conferir:
1. A caixa mostra **P3.2** (se não, esperar 10 minutos e recarregar).
2. Anda, gira e não atravessa nada, em pé e deitado.
3. A câmera não entra na casa.
4. A Lucy olha para você quando chega perto.
5. Quantos fps, perto da Lucy e longe (menos de 30: avisar).
6. Chegar perto, tocar em "Conversar com a Lucy" e mandar "oi", em pé e deitado: o campo de texto continua visível com o teclado aberto?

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
