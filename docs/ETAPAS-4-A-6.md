# Etapas 3B a 6 — esboço

Direção, não ficha de obra. As fichas saem na consulta do meio (P3.7), quando houver respostas do Alan e números do celular. Ninguém constrói a partir deste arquivo.

## 3B — Conversa com IA
A chave da IA não pode ficar no navegador: qualquer visitante a copiaria. Então é preciso um servidor pequeno no meio.

| Caminho | Como é | A favor | Contra |
|---|---|---|---|
| **A. Mini-servidor + IA paga por uso** (sugerido) | função na nuvem recebe a mensagem, junta a personalidade, chama a IA e devolve um pedido no formato das mensagens | responde a qualquer um, sempre ligado | custa por conversa; exige limites |
| **B. A Lucy do aplicativo se conecta de fora** | ela entra como Muse externo | é a mesma Lucy, com a mesma memória | só existe se o aplicativo permitir; precisa do servidor da Etapa 5 |
| **C. IA no computador do Alan** | programa local responde | sem custo por mensagem | só funciona com o computador ligado e para quem está nele |

Vale para qualquer um:
- O navegador só ganha `src/mentes/servidor.js`, com o contrato "Mente". Nada mais muda. Servidor fora do ar: volta para as falas fixas, e a Lucy avisa.
- O servidor devolve pedidos no formato da versão 1 e eles passam por `limparPedido` do mesmo jeito.
- Limites desde o primeiro dia: por visitante, por dia, tamanho da mensagem e da resposta, gasto máximo no provedor e um botão de desligar.
- Aceitar chamadas só do endereço do site **não basta** como proteção (é fácil de imitar): o limite de gasto é o que protege.
- O visitante precisa saber que fala com uma IA e que a mensagem vai para um serviço de fora.
- Código do servidor em `servidor/`, no mesmo repositório; segredos só no painel do provedor.

Partes prováveis: P3.8 servidor mínimo com resposta de mentira · P3.9 `mentes/servidor.js` e reserva · P3.10 IA de verdade, personalidade e limites · P3.11 teste de abuso e fechamento.

## 4 — Aiko
A prova de que a arquitetura funciona: **nenhum arquivo de `src/` pode citar a Aiko.**
- P4.1 Pasta `muses/aiko/` com ficha, boneco nas cores dela, acessórios e falas.
- P4.2 Dois Muses: com quem o visitante fala (o mais perto, com nome no botão), balões que não se cobrem, um não ocupa o lugar do outro.
- P4.3 Elas conversam entre si: só com visitante por perto, no máximo 6 falas seguidas, depois uma pausa de 2 minutos. `dito` passa a ter `quem` de verdade.
- P4.4 Modelo da Aiko, pelo mesmo [guia](GUIA-MODELO-LUCY.md).

Se a Aiko for IA que se conecta de fora, o servidor da Etapa 5 vem antes da P4.3.

## 5 — Outros Muses e outros visitantes
- Servidor com conexão permanente (WebSocket), dono da verdade: quem está no jardim e onde. O navegador pede, o servidor confere e avisa todos.
- Posição 10 vezes por segundo, no máximo, com o movimento suavizado no navegador.
- Cada Muse aprovado tem um token próprio, guardado como resumo (hash), que pode ser revogado. Visitante comum entra sem conta, com nome filtrado.
- `limparPedido` roda **também no servidor**. O do navegador é conforto; o do servidor é segurança.
- Limites por conexão, por Muse e por dia; laço entre Muses cortado por número de turnos.
- Antes de abrir ao público: testar mensagem gigante, enxurrada, token errado, nome com código, queda e volta da conexão.

## 6 — Vida e acabamento
| Parte | O que | Observação |
|---|---|---|
| P6.1 | Pátio claro com borda rosa, caminho até a casa e poste rosa, como na referência | não depende de nada depois da P2.3: **pode ser adiantada** |
| P6.2 | Borboletas, abelha, cerca viva no horizonte, folhas que balançam | instâncias; nada de sombra |
| P6.3 | Noite (🌙): céu, luz, poste e janelas acesos | ligar `needsUpdate` da sombra ao trocar |
| P6.4 | Foto (📷): esconder os botões e salvar a imagem | desenhar e capturar no mesmo quadro |
| P6.5 | Corações (0/8): achar os 8 no jardim | guardar no aparelho; a Lucy comenta quando completa |
| P6.6 | Sons: água, passos, passarinhos, com botão de silêncio | só depois do primeiro toque; anotar licença; roupas (👗) se o modelo permitir |
| P6.7 | Qualidade automática: baixa a resolução quando cai de 30 fps e limita a 60 | o celular do Alan pode desenhar 120 por segundo à toa |
| P6.8 | Ícone, nome, descrição e imagem de compartilhar; instalar como aplicativo | |
| P6.9 | Consulta final do **Opus** | roteiro na seção 10 de REVISAO-OPUS.md |
