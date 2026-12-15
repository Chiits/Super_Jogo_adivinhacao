/* ============================================================================
   FALAS DA PERSONAGEM
   ----------------------------------------------------------------------------
   Edite à vontade. Cada lista aceita quantas falas você quiser — o jogo
   sorteia uma sem repetir a anterior.

   Formatação:
     *texto*    → itálico (use para as ações/didascálias)
     **texto**  → negrito
     linha em branco separa parágrafos
   ========================================================================== */

window.FALAS = {

  /* --- Chute BAIXO (o número secreto é MAIOR) ---------------------------- */
  erroBaixo: [
    "Mais alto. O número não mora no porão, querido.",
    "Suba a mira. A menos que seu objetivo seja cavar até o centro da terra.",
    "Interessante... você tem o dom de encontrar o chão onde não existe buraco.",
  ],

  /* --- Chute ALTO (o número secreto é MENOR) ----------------------------- */
  erroAlto: [
    "Desça da nuvem. O ar rarefeito está fazendo mal ao seu julgamento.",
    "Menos ambição, mais precisão. Voar é para quem tem asas — você tem apenas dedos.",
    "O número não está no topo da montanha. Pare de escalar paredes lisas.",
  ],

  /* --- Última tentativa -------------------------------------------------- */
  /* (escritas por mim, no mesmo tom — troque se quiser) */
  ultimaTentativa: [
    "Uma tentativa. *vira a página devagar* A tensão é sua, não minha.",
    "Resta uma. Escolha com a mesma calma com que escolheu as anteriores — que foi nenhuma.",
  ],

  /* --- Vitória ----------------------------------------------------------- */
  vitoria: [
    `*levanta a cabeça, um canto da boca erguendo-se*

"Hmph. Acertou. Até um relógio parado acerta duas vezes ao dia... mas vou fingir que foi mérito seu. *anota algo no livro* Digno de registro. Não se acostume."`,
  ],

  /* --- Derrota ----------------------------------------------------------- */
  derrota: [
    `*fecha o livro com um estalo seco, inclina a cabeça*

"Acabaram as tentativas. E a paciência — a minha, não a sua. A sua acabou antes mesmo de começar."

*pausa, olhar penetrante*

"Sabe o que é fascinante? A probabilidade estatística de errar *todas* era mínima. Você tratou a matemática como sugestão. Admiravelmente teimoso. Ou apenas... limitado."

*volta a abrir o livro, voz mais baixa*

"Volte quando quiser perder de forma nova. Tenho tempo. **Todo** o tempo."

*devolve o olhar para as páginas, murmurando*

"Subaru faria melhor. E olha que ele morre muito."`,
  ],

  /* --- Conquista (a galinha) --------------------------------------------- */
  galinha: [
    `*o livro escorrega da mão e cai. Ela não se dá ao trabalho de pegá-lo*

"...Você encontrou."

"Não pergunte. Por um instante — apenas um — eu fui uma galinha. Isso não sai daqui. **Nunca**."

"E se você contar para alguém, eu nego. Tenho mil anos de prática."`,
  ],

  /* --- Corrida da galinha (missão especial) ------------------------------ */
  corrida: [
    `*fecha o livro devagar, sem pressa nenhuma*

"Correu. Bateu num livro. Correu de novo. Sabe o que isso faz de você? Persistente. Não é elogio, é diagnóstico."

*um canto da boca se ergue*

"A galinha, ao menos, tinha a desculpa de não saber ler."`,

    `*observa o placar como quem lê um relatório ruim*

"Você pulou, caiu, pulou de novo. Repetidamente. Sozinho. Por escolha."

*pausa*

"Eu deveria anotar isso. É o tipo de comportamento que explica muita coisa."`,

    `*assopra uma pena que pousou no livro*

"Não se preocupe com os livros. Eles já foram maltratados por gente pior — eu inclusa."

*recolhe a pena, olhar distante*

"E não me pergunte sobre as asas. Já disse que não falo disso."`,
  ],

};
