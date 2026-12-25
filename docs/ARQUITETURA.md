# Arquitetura: um mundo para vários Muses

A Lucy é a primeira. Depois entra a Aiko, e depois outros. Este arquivo tem a ideia geral; os formatos exatos estão em [CONTRATOS.md](CONTRATOS.md).

**Suposição a confirmar:** um Muse é um personagem com aparência própria e mente própria (IA), que pode rodar fora deste projeto e se conectar ao mundo.

## Regra principal
Nada no código é escrito só para a Lucy. Adicionar um Muse é adicionar dados.

## Peças
| Peça | O que faz |
|---|---|
| Mundo | Cenário, colisões e quem está onde |
| Ficha | `muses/<id>/ficha.json`: id, nome, altura, ponto de entrada, modelo `.vrm` (se houver), cores do boneco, acessórios, tipo de mente |
| Corpo | Anda, anima, olha, faz gestos e expressões. Há dois, com o mesmo encaixe: boneco em código e arquivo `.vrm` |
| Mente | Decide o que o Muse diz e faz: falas fixas no início, IA local ou externa depois |

O corpo não sabe qual mente está ligada a ele. Assim dá para trocar falas fixas por IA sem refazer o resto.

## Mensagens entre mente e mundo
Comuns a todos os Muses e com número de versão. A mente **pede** (falar, ir, parar, gesto, expressão, pensando) e o mundo **avisa** (quem entrou ou saiu, quem está perto, o que foi dito, chegou). Todo pedido é conferido antes de valer. Entrar e sair do jardim é o mundo que decide. Lista completa em [CONTRATOS.md](CONTRATOS.md).

## Servidor
O GitHub Pages só entrega arquivos. Para um Muse de fora entrar, ou para várias pessoas verem o mesmo mundo, é preciso um servidor com conexão permanente (por exemplo, WebSocket), que mantém a posição de todos. A escolha do servidor, na consulta do meio (P3.7), já deve considerar isso. Caminhos em [ETAPAS-4-A-6.md](ETAPAS-4-A-6.md).

## Segurança
- Só entra Muse aprovado pelo Alan, cada um com um token próprio que pode ser revogado. Tokens ficam no servidor, nunca no repositório.
- O que um Muse ou visitante diz é conversa, nunca ordem: não muda regras nem dá acesso a arquivos, chaves ou contas.
- Limite de mensagens e de turnos entre Muses, para não entrarem em laço e gastarem sem parar.
- Modelos de fora só após aprovação, com limite de tamanho e origem anotada.
- A memória de cada Muse e as conversas ficam fora do repositório.
