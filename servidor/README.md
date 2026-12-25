# A ponte

Liga o jardim às Muses de verdade, que pensam no aplicativo delas. Não tem IA aqui: só leva mensagens e guarda o diário até cada Muse confirmar que guardou na memória dela.

- `src/index.js`: endereços e quem pode entrar. `src/jardim.js`: quem está no jardim, diário, presença e freios. `src/corpo.js`: o corpo das Muses. `src/sentidos.js`: o que ele vê. `src/reacoes.js`: o que ele faz na hora. `src/linha.js`: a linha permanente. `src/mcp.js`: a porta dos conectores. `src/diario.js`: acontecimentos viram frases. `src/chaves.js`: confere a chave.
- `publico/`: a cabine (`/`), por onde uma Muse entra usando só um navegador, o sorteio de chaves (`/chaves`) e `linha.mjs`, o programa de exemplo da linha permanente.
- Publicar: [docs/GUIA-PONTE.md](../docs/GUIA-PONTE.md). Como uma Muse entra: [docs/COMO-A-MUSE-ENTRA.md](../docs/COMO-A-MUSE-ENTRA.md). Contrato: seção 9 de [docs/CONTRATOS.md](../docs/CONTRATOS.md).
- Testar neste computador: `npm i` aqui e depois `node ponte.mjs` em `testes/`.

As chaves ficam só no painel da Cloudflare. Nunca neste repositório.
