# 🎲 Jogo de Adivinhação

Versão web do clássico jogo de adivinhação de números — agora com visual de anime, uma personagem sarcástica que comenta cada chute e uma missão secreta digna de lenda.

O projeto nasceu de um exercício de Python (`Jogo_adivinhação.py`, mantido no repositório como referência) e ganhou uma versão para navegador feita só com HTML, CSS e JavaScript — sem build, sem dependências, sem servidor.

## 🕹️ Como jogar

Abra o arquivo `index.html` com dois cliques. É só isso.

1. Escolha uma dificuldade:
   - **Fácil** — de 1 a 50, 10 tentativas
   - **Médio** — de 1 a 100, 7 tentativas
   - **Difícil** — de 1 a 150, 5 tentativas
2. Digite um número inteiro e aperte **Enter** (ou clique em *Chutar*).
3. O jogo diz se o número secreto é **MAIOR** ou **MENOR** — e a personagem comenta o seu desempenho.

### O que cada tela mostra

| Recurso | Descrição |
| --- | --- |
| **Retrato da personagem** | Muda conforme o chute: neutra, quente, fria ou em clima de perigo. |
| **Medidor de temperatura** | Mostra o quão perto você está do número (de *Congelando* a *Fervendo*), sem entregar o valor. |
| **Tentativas** | Bolinhas que se apagam a cada erro; a última tentativa ativa o tema de perigo. |
| **Histórico de chutes** | Chips coloridos (`50 ↑`, `75 ↓`, `84 ✓`) que resumem a partida — também aparecem na vitória e na derrota. |
| **Sons** | Efeitos sintetizados com WebAudio (nenhum arquivo de áudio). Dá para silenciar no botão 🔊. |

## 🐔 Modo Galinha

Tem um easter egg — e ele leva a uma missão especial.

1. Na tela do jogo (menu ou partida), digite o código clássico:

   **↑ ↑ ↓ ↓ ← → ← →**

2. Uma tela de **conquista** aparece com fanfarra, raios, confetes — e uma reação um tanto constrangida dela.
3. Aceite a missão: **A Corrida da Galinha**, um endless runner no espírito do dinossauro do Chrome, estrelado pela garota com corpo de galinha.

Depois de desbloquear, um atalho 🐔 fica no canto inferior esquerdo para recomeçar a missão quando quiser (o desbloqueio fica salvo no `localStorage`).

### Controles da corrida

| Ação | Teclado | Toque |
| --- | --- | --- |
| Pular livros | `Espaço`, `↑` ou `W` | tocar no cenário / *Pular* |
| Abaixar sob borboletas | `↓` ou `S` | *Abaixar* |
| Sair | `Esc` | *Sair* |

O recorde também fica salvo no navegador.

## 📁 Estrutura do projeto

```
index.html            Marcação das telas (menu, jogo, vitória, derrota, missão) e da conquista
style.css             Todo o visual: temas, animações, retratos, medidor, responsivo
game.js               Lógica do jogo de adivinhação, histórico, sons, código Konami e conquista
runner.js             Motor da corrida da galinha (canvas 2D)
falas.js              Textos da personagem — é aqui que você edita as falas
Jogo_adivinhação.py   Versão original em Python (referência)
Imagens/              Fundos, retratos e o desenho da garota-galinha (icon.icon / galinha.png)
```

## ✍️ Personalizando as falas

Todas as falas da personagem ficam em `falas.js`. Cada lista aceita quantas falas você quiser — o jogo sorteia uma evitando repetir a anterior.

Formatação aceita:

- `*texto*` → itálico (para ações e didascálias)
- `**texto**` → negrito
- linha em branco → novo parágrafo

## 🛠️ Tecnologias

- HTML5, CSS3 e JavaScript puro (ES6+)
- Canvas 2D para a corrida
- Web Audio API para os sons
- `localStorage` para preferências, conquista e recorde
- Fontes do Google Fonts (*Cormorant Garamond* e *Inter*)

## 📝 Créditos

- Versão original em Python: `Jogo_adivinhação.py`, exercício de segundo semestre.
- Imagens e falas: material do próprio projeto.

Divirta-se — e não pergunte sobre galinhas.
