# Roadmap

O mundo é para vários Muses: Lucy, depois Aiko, depois outros. Ver [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

| Etapa | Entrega | Pronto quando |
|---|---|---|
| 1. Jardim andável | Jardim com casa, árvore e fonte | Dá para andar nele no computador e no celular |
| 2. Lucy 3D | Modelo detalhado como o avatar, parado com animação leve, olhando para você, carregado por ficha de Muse | Reconhece-se a Lucy: twin tails loiras, laços vermelhos, headset, vestido amarelo |
| 3. Conversa | Chegar perto e conversar por texto, com a mente separada do corpo | Ela responde no jardim |
| 4. Aiko | Segunda Muse no jardim | Entra só com ficha, modelo e mente, sem código feito especialmente para ela |
| 5. Outros Muses | Servidor, mensagens, tokens e conversa entre Muses | Um Muse aprovado entra de fora e é visto e ouvido |
| 6. Vida e acabamento | Gestos, expressões, voz, sons, água animada, desempenho | Roda bem no celular com vários Muses |

Se a Aiko se conectar de fora, o servidor passa da Etapa 5 para a Etapa 4.

## Observação sobre a Lucy
Um modelo com o nível de detalhe do avatar não sai bem só com formas geradas por código. O caminho sugerido é um arquivo `.vrm` (VRoid Studio), carregado no Three.js com `@pixiv/three-vrm`. Laços e headset podem exigir ajuste em um editor 3D. Até a Etapa 2, um marcador ocupa o lugar dela.
