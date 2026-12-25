# Etapa 1 — Jardim andável

> Etapa construída. Da P2.1 em diante valem [CONTRATOS.md](CONTRATOS.md) e as fichas em [obra/](obra/). A visão em primeira pessoa muda na P2.5. A planta abaixo continua valendo.

## Objetivo
Abrir um link e andar por um jardim com casa, árvore e fonte.

**Fora desta etapa:** modelo final da Lucy, conversa, sons.

## Decisões técnicas
- HTML e JavaScript puro (módulos ES), **sem etapa de build**: qualquer conta edita pelo GitHub.
- `three@0.170.0` por import map (jsDelivr). Trocar de versão só em parte própria.
  - `three`: `https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js`
  - `three/addons/`: `https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/`
- Visão em primeira pessoa.
- Casa, árvore e fonte feitas com formas simples em código, estilo colorido e suave.
- Publicação pelo GitHub Pages.

## Planta
Unidade: metro. Y para cima. Jardim de 30 × 30, centro em (0, 0, 0).

| Item | Posição (x, z) |
|---|---|
| Fonte | 0, 0 |
| Casa (porta virada para a fonte) | 0, -10 |
| Árvore | -8, -2 |
| Lucy (marcador) | 2.5, 2 |
| Início do visitante (olhando para a casa) | 0, 9 |
| Cerca | bordas em ±15 |

## Partes

**P1.1 — Cena base.** `index.html`, `estilo.css`, `src/main.js`, `src/mundo/ceu-chao.js`.
Pronto quando: abre sem erro no console, mostra céu e gramado e se ajusta ao tamanho da tela.

**P1.2 — Andar e olhar.** `src/jogador/controles.js`. WASD ou setas e arrastar o mouse; no celular, joystick à esquerda e arrastar à direita.
Pronto quando: anda com velocidade igual em qualquer taxa de quadros e não sai dos limites.

**P1.3 — Fonte e marcador.** `src/mundo/fonte.js`. Marcador amarelo com o nome "Lucy".
Pronto quando: os dois estão nas posições da planta.

**P1.4 — Casa.** `src/mundo/casa.js`: paredes, telhado, porta e janelas (sem entrar).
Pronto quando: a casa está na posição e proporcional à altura dos olhos (1,6 m).

**P1.5 — Plantas.** `src/mundo/plantas.js`: árvore, canteiros e cerca. Usar instâncias para itens repetidos.
Pronto quando: o jardim está completo conforme a planta.

**P1.6 — Colisões e publicação.** `src/jogador/colisao.js`: fonte, casa, árvore e cerca. Limitar `devicePixelRatio` a 2.
Pronto quando: não se atravessa nada, o link do Pages abre e o Alan testou no celular (meta: 30 quadros por segundo ou mais).

## Como testar
- `python3 -m http.server` na raiz e abrir no navegador (não funciona abrindo o arquivo direto).
- `node --check` nos `.js` para erros de sintaxe.
- Se a conta não puder ver a página, anotar no PAINEL "falta teste visual" e pedir ao Alan.
