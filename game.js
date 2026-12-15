/* ============================================================================
   Jogo de Adivinhação — lógica
   ========================================================================== */

(() => {
  'use strict';

  /* --------------------------------------------------------------------------
     Dados
     ------------------------------------------------------------------------ */

  const DIFICULDADES = {
    facil:   { nome: 'Fácil',   max: 50,  tentativas: 10, desc: 'Para aquecer.' },
    medio:   { nome: 'Médio',   max: 100, tentativas: 7,  desc: 'O clássico.' },
    dificil: { nome: 'Difícil', max: 150, tentativas: 5,  desc: 'Sem piedade.' },
  };

  const IMAGENS = {
    fundo:   'Imagens/Fundo.jpg',
    jogo:    'Imagens/Fundo_edt.jpg',
    perigo:  'Imagens/Game_over.jpg',
    vitoria: 'Imagens/Win.jpg',
    derrota: 'Imagens/Rain.jpg',
    choro:   'Imagens/Crying.jpg',
  };

  const RETRATOS = {
    neutro:  { src: IMAGENS.fundo,   alt: 'Ela observa você com um sorriso discreto.' },
    choro:   { src: IMAGENS.choro,   alt: 'Ela está com os olhos marejados.' },
    triunfo: { src: IMAGENS.vitoria, alt: 'Ela sorri, satisfeita consigo mesma.' },
    perigo:  { src: IMAGENS.perigo,  alt: 'Os olhos dela brilham no escuro.' },
  };

  const BANDAS = [
    { min: 0.93, nome: 'Fervendo',   chave: 'burning' },
    { min: 0.80, nome: 'Quente',     chave: 'hot' },
    { min: 0.55, nome: 'Morno',      chave: 'warm' },
    { min: 0.25, nome: 'Frio',       chave: 'cool' },
    { min: -1,   nome: 'Congelando', chave: 'cold' },
  ];

  const FALAS = window.FALAS || {};

  /* --------------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------------ */

  const $ = (sel) => document.querySelector(sel);
  const aleatorio = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  const store = {
    get(chave) {
      try { return window.localStorage.getItem(chave); } catch { return null; }
    },
    set(chave, valor) {
      try { window.localStorage.setItem(chave, valor); } catch { /* ignora */ }
    },
  };

  /* --------------------------------------------------------------------------
     Som (WebAudio — nenhum arquivo de áudio necessário)
     ------------------------------------------------------------------------ */

  const Som = (() => {
    const CHAVE_MUDO = 'adivinhacao.mudo';
    let ctx = null;
    let mudo = store.get(CHAVE_MUDO) === '1';

    function contexto() {
      if (mudo) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }

    function nota(freq, { quando = 0, dur = 0.16, tipo = 'sine', vol = 0.11, alvo = null } = {}) {
      const c = contexto();
      if (!c) return;

      const t = c.currentTime + quando;
      const osc = c.createOscillator();
      const ganho = c.createGain();

      osc.type = tipo;
      osc.frequency.setValueAtTime(freq, t);
      if (alvo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, alvo), t + dur);

      ganho.gain.setValueAtTime(0.0001, t);
      ganho.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      ganho.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(ganho).connect(c.destination);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    }

    return {
      get mudo() { return mudo; },

      alternar() {
        mudo = !mudo;
        store.set(CHAVE_MUDO, mudo ? '1' : '0');
        if (!mudo) contexto();
        return mudo;
      },

      clique() {
        nota(660, { dur: 0.06, tipo: 'triangle', vol: 0.07 });
      },

      erro() {
        nota(180, { dur: 0.28, tipo: 'sawtooth', vol: 0.08, alvo: 90 });
      },

      perto() {
        nota(520, { dur: 0.12, tipo: 'sine', vol: 0.09 });
        nota(780, { quando: 0.09, dur: 0.18, tipo: 'sine', vol: 0.08 });
      },

      perigo() {
        nota(110, { dur: 0.5, tipo: 'sine', vol: 0.09, alvo: 68 });
        nota(110, { quando: 0.55, dur: 0.5, tipo: 'sine', vol: 0.07, alvo: 68 });
      },

      acerto() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          nota(f, { quando: i * 0.1, dur: 0.32, tipo: 'triangle', vol: 0.09 });
        });
      },

      derrota() {
        [392, 329.63, 261.63, 196].forEach((f, i) => {
          nota(f, { quando: i * 0.17, dur: 0.42, tipo: 'sine', vol: 0.09 });
        });
      },

      galinha() {
        [0, 0.2].forEach((atraso) => {
          nota(720, { quando: atraso, dur: 0.13, tipo: 'triangle', vol: 0.1, alvo: 380 });
          nota(540, { quando: atraso + 0.09, dur: 0.1, tipo: 'square', vol: 0.045, alvo: 300 });
        });
      },

      /* Fanfarra exagerada da conquista */
      conquista() {
        nota(65.41, { dur: 1.1, tipo: 'sine', vol: 0.17, alvo: 41 });
        nota(98, { quando: 0.02, dur: 0.8, tipo: 'triangle', vol: 0.1, alvo: 62 });

        const melodia = [
          [523.25, 0.2, 0.16],
          [659.25, 0.36, 0.16],
          [783.99, 0.52, 0.16],
          [1046.5, 0.68, 0.55],
          [783.99, 1.16, 0.12],
          [1046.5, 1.3, 0.14],
          [1318.51, 1.46, 0.65],
        ];

        melodia.forEach(([freq, quando, dur]) => {
          nota(freq, { quando, dur, tipo: 'square', vol: 0.05 });
          nota(freq * 2, { quando, dur, tipo: 'triangle', vol: 0.035 });
        });

        [1567.98, 2093, 2637.02].forEach((freq, i) => {
          nota(freq, { quando: 2.05 + i * 0.09, dur: 0.55, tipo: 'sine', vol: 0.045 });
        });
      },

      pulo() {
        nota(420, { dur: 0.14, tipo: 'triangle', vol: 0.07, alvo: 760 });
      },

      batida() {
        nota(150, { dur: 0.28, tipo: 'square', vol: 0.1, alvo: 52 });
        nota(96, { quando: 0.03, dur: 0.36, tipo: 'sawtooth', vol: 0.07, alvo: 40 });
      },
    };
  })();

  /* --------------------------------------------------------------------------
     Elementos
     ------------------------------------------------------------------------ */

  const el = {
    bgStack:      $('#bgStack'),
    soundToggle:  $('#soundToggle'),
    difficultyGrid: $('#difficultyGrid'),
    hudDifficulty: $('#hudDifficulty'),
    hudRange:     $('#hudRange'),
    attempts:     $('#attempts'),
    portraitImg:  $('#portraitImg'),
    panel:        $('#panel'),
    speech:       $('#speech'),
    guessForm:    $('#guessForm'),
    guessInput:   $('#guessInput'),
    feedback:     $('#feedback'),
    meterFill:    $('#meterFill'),
    meterLabel:   $('#meterLabel'),
    history:      $('#history'),
    historyList:  $('#historyList'),
    flash:        $('#flash'),
    winNumber:    $('#winNumber'),
    winAttempts:  $('#winAttempts'),
    winQuote:     $('#winQuote'),
    winChips:     $('#winChips'),
    loseNumber:   $('#loseNumber'),
    loseQuote:    $('#loseQuote'),
    loseChips:    $('#loseChips'),
    missaoTrigger: $('#missaoTrigger'),
    conquista:    $('#conquista'),
    conquistaQuote: $('#conquistaQuote'),
    conquistaConfete: $('#conquistaConfete'),
    btnMissao:    $('#btnMissao'),
    btnFecharConquista: $('#btnFecharConquista'),
  };

  /* --------------------------------------------------------------------------
     Estado
     ------------------------------------------------------------------------ */

  const estado = {
    chave: null,
    dif: null,
    segredo: 0,
    restantes: 0,
    total: 0,
    usadas: 0,
    jogando: false,
    travado: false,
    chutes: [],
  };

  let timerFim = null;
  const ultimoIndice = new Map();

  /* --------------------------------------------------------------------------
     Texto das falas
     ------------------------------------------------------------------------ */

  function formatarFala(texto) {
    const seguro = String(texto)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    const comEstilo = seguro
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');

    return comEstilo
      .split(/\n\s*\n/)
      .map((p) => `<p>${p.trim().replace(/\n/g, '<br>')}</p>`)
      .join('');
  }

  function sortearFala(chave) {
    const lista = FALAS[chave];
    if (!Array.isArray(lista) || lista.length === 0) return '';
    if (lista.length === 1) return lista[0];

    let i;
    do { i = aleatorio(0, lista.length - 1); }
    while (i === ultimoIndice.get(chave));

    ultimoIndice.set(chave, i);
    return lista[i];
  }

  function definirFalaSistema(texto) {
    el.speech.classList.add('speech--system');
    el.speech.innerHTML = `<p>${texto}</p>`;
  }

  function definirFalaPersonagem(texto) {
    el.speech.classList.remove('speech--system');
    el.speech.innerHTML = texto ? formatarFala(texto) : '<p>…</p>';
  }

  /* --------------------------------------------------------------------------
     Interface
     ------------------------------------------------------------------------ */

  function mostrarTela(id) {
    document.querySelectorAll('.screen').forEach((tela) => {
      tela.classList.toggle('is-active', tela.id === id);
    });
  }

  function definirTema(tema) {
    document.body.dataset.theme = tema;
  }

  const camadas = {};

  function criarFundos() {
    Object.entries(IMAGENS).forEach(([chave, src]) => {
      if (chave === 'choro') return; // imagem usada só no retrato

      const div = document.createElement('div');
      div.className = 'bg-layer';
      div.style.backgroundImage = `url("${src}")`;
      el.bgStack.appendChild(div);
      camadas[chave] = div;
    });
  }

  function mostrarFundo(chave) {
    Object.entries(camadas).forEach(([k, div]) => {
      div.classList.toggle('is-visible', k === chave);
    });
  }

  function trocarRetrato(chave) {
    const retrato = RETRATOS[chave];
    if (!retrato) return;

    if (el.portraitImg.getAttribute('src') !== retrato.src) {
      el.portraitImg.src = retrato.src;
      el.portraitImg.alt = retrato.alt;
      el.portraitImg.dataset.retrato = chave;
    }

    const caixa = el.portraitImg.parentElement;
    caixa.classList.remove('bump');
    void caixa.offsetWidth;
    caixa.classList.add('bump');
  }

  function definirFeedback(texto, tipo) {
    el.feedback.textContent = texto || '';
    el.feedback.classList.toggle('is-error', tipo === 'erro');
    el.feedback.classList.toggle('is-good', tipo === 'acerto');
  }

  function renderTentativas() {
    el.attempts.innerHTML = '';
    el.attempts.classList.toggle('is-critical', estado.jogando && estado.restantes === 1);

    for (let i = 0; i < estado.total; i += 1) {
      const ponto = document.createElement('span');
      ponto.className = 'dot' + (i < estado.restantes ? '' : ' dot--spent');
      el.attempts.appendChild(ponto);
    }

    el.attempts.setAttribute(
      'aria-label',
      `${estado.restantes} de ${estado.total} tentativas restantes`
    );
  }

  function bandaDaTemperatura(t) {
    return BANDAS.find((b) => t >= b.min) || BANDAS[BANDAS.length - 1];
  }

  function atualizarMedidor(chute) {
    if (chute === null || chute === undefined) {
      el.meterFill.style.width = '0%';
      el.meterFill.dataset.band = 'cold';
      el.meterLabel.textContent = '—';
      return null;
    }

    const max = estado.dif.max;
    const distancia = Math.abs(chute - estado.segredo);
    const temperatura = max > 1 ? 1 - distancia / (max - 1) : 1;
    const banda = bandaDaTemperatura(temperatura);

    el.meterFill.style.width = `${Math.max(3, Math.round(temperatura * 100))}%`;
    el.meterFill.dataset.band = banda.chave;
    el.meterLabel.textContent = banda.nome;

    return banda;
  }

  function tremer(forte) {
    el.panel.classList.remove('shake', 'shake--hard');
    void el.panel.offsetWidth;
    el.panel.classList.add(forte ? 'shake--hard' : 'shake');
  }

  function piscar(tipo) {
    el.flash.className = 'flash';
    void el.flash.offsetWidth;
    el.flash.classList.add('is-on', `flash--${tipo}`);
  }

  function focar(seletor, atraso = 280) {
    window.setTimeout(() => {
      const alvo = $(seletor);
      if (alvo) alvo.focus({ preventScroll: true });
    }, atraso);
  }

  /* --------------------------------------------------------------------------
     Histórico de chutes
     ------------------------------------------------------------------------ */

  const SETA = { baixo: '↑', alto: '↓', acerto: '✓' };

  function criarChip({ valor, tipo }) {
    const chip = document.createElement('span');
    chip.className = `chip chip--${tipo}`;
    chip.textContent = `${valor} ${SETA[tipo]}`;
    return chip;
  }

  function registrarChute(valor, tipo) {
    const chute = { valor, tipo };
    estado.chutes.push(chute);
    el.historyList.appendChild(criarChip(chute));
    el.history.hidden = false;
  }

  function renderChips(alvo) {
    alvo.innerHTML = '';
    estado.chutes.forEach((chute) => alvo.appendChild(criarChip(chute)));
  }

  /* --------------------------------------------------------------------------
     Modo Galinha — código Konami, conquista e missão
     ------------------------------------------------------------------------ */

  const CHAVE_GALINHA = 'adivinhacao.galinha';

  const KONAMI = [
    'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
    'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
  ];

  let missaoLiberada = store.get(CHAVE_GALINHA) === '1';
  let conquistaAberta = false;
  let konamiIndex = 0;
  let confetePronto = false;

  function criarConfete() {
    if (confetePronto) return;
    confetePronto = true;

    const cores = ['#e9b872', '#f3cd92', '#7fb08a', '#f4efe6', '#d9a45c'];

    for (let i = 0; i < 34; i += 1) {
      const pedaco = document.createElement('span');
      pedaco.className = 'confete';
      pedaco.style.setProperty('--x', `${aleatorio(2, 98)}%`);
      pedaco.style.setProperty('--atraso', `${(Math.random() * 1.6).toFixed(2)}s`);
      pedaco.style.setProperty('--giro', `${aleatorio(-540, 540)}deg`);
      pedaco.style.setProperty('--cor', cores[aleatorio(0, cores.length - 1)]);
      pedaco.style.setProperty('--largura', `${aleatorio(5, 10)}px`);
      pedaco.style.setProperty('--altura', `${aleatorio(8, 16)}px`);
      el.conquistaConfete.appendChild(pedaco);
    }
  }

  function abrirConquista() {
    if (conquistaAberta) return;
    conquistaAberta = true;

    if (!missaoLiberada) {
      missaoLiberada = true;
      store.set(CHAVE_GALINHA, '1');
      el.missaoTrigger.hidden = false;
    }

    criarConfete();
    el.conquistaQuote.innerHTML = formatarFala(sortearFala('galinha'));
    el.conquista.hidden = false;
    Som.conquista();
    window.setTimeout(() => Som.galinha(), 1350);
    window.setTimeout(() => el.btnMissao.focus({ preventScroll: true }), 160);
  }

  function fecharConquista(devolverFoco = true) {
    if (!conquistaAberta) return;
    conquistaAberta = false;
    el.conquista.hidden = true;

    if (!devolverFoco) return;

    if (estado.jogando && !estado.travado) {
      el.guessInput.focus({ preventScroll: true });
    } else if ($('#screen-menu').classList.contains('is-active')) {
      focar('#difficultyGrid .difficulty', 40);
    }
  }

  function iniciarMissao() {
    fecharConquista(false);
    window.clearTimeout(timerFim);
    estado.jogando = false;
    estado.travado = false;

    definirTema('runner');
    mostrarFundo('jogo');
    mostrarTela('screen-runner');

    requestAnimationFrame(() => {
      if (window.Runner) window.Runner.iniciar();
    });
  }

  function sairMissao() {
    if (window.Runner) window.Runner.parar();
    irParaMenu();
  }

  function registrarKonami(evento) {
    if (evento.repeat || evento.ctrlKey || evento.metaKey || evento.altKey) return;
    if (conquistaAberta) return;
    if ($('#screen-runner').classList.contains('is-active')) return;

    const tecla = evento.key;

    if (tecla === KONAMI[konamiIndex]) {
      konamiIndex += 1;

      if (konamiIndex === KONAMI.length) {
        konamiIndex = 0;
        abrirConquista();
      }
      return;
    }

    konamiIndex = tecla === KONAMI[0] ? 1 : 0;
  }

  /* --------------------------------------------------------------------------
     Fluxo do jogo
     ------------------------------------------------------------------------ */

  function irParaMenu() {
    window.clearTimeout(timerFim);
    estado.jogando = false;
    estado.travado = false;

    if (window.Runner) window.Runner.parar();

    definirTema('menu');
    mostrarFundo('fundo');
    mostrarTela('screen-menu');
    focar('#difficultyGrid .difficulty');
  }

  function iniciarJogo(chave) {
    const dif = DIFICULDADES[chave];
    if (!dif) return;

    window.clearTimeout(timerFim);

    estado.chave = chave;
    estado.dif = dif;
    estado.segredo = aleatorio(1, dif.max);
    estado.total = dif.tentativas;
    estado.restantes = dif.tentativas;
    estado.usadas = 0;
    estado.jogando = true;
    estado.travado = false;

    el.hudDifficulty.textContent = dif.nome;
    el.hudRange.textContent = `1 – ${dif.max}`;
    renderTentativas();

    el.guessInput.value = '';
    el.guessInput.maxLength = 12;
    el.guessInput.disabled = false;
    definirFeedback('');
    atualizarMedidor(null);
    trocarRetrato('neutro');

    estado.chutes = [];
    el.historyList.innerHTML = '';
    el.history.hidden = true;

    definirFalaSistema(
      `Pensei em um número entre 1 e ${dif.max}. Você tem ${dif.tentativas} tentativas.`
    );

    definirTema('game');
    mostrarFundo('jogo');
    mostrarTela('screen-game');

    Som.clique();
    focar('#guessInput', 300);
  }

  function ativarPerigo() {
    definirTema('danger');
    mostrarFundo('perigo');
    trocarRetrato('perigo');
    tremer(true);
    Som.perigo();
  }

  function chutar() {
    if (!estado.jogando || estado.travado) return;

    const bruto = el.guessInput.value.trim();

    if (!/^\d+$/.test(bruto)) {
      definirFeedback('Digite apenas números inteiros.', 'erro');
      Som.erro();
      tremer(false);
      el.guessInput.focus();
      el.guessInput.select();
      return;
    }

    const chute = Number(bruto);
    const max = estado.dif.max;

    if (chute < 1 || chute > max) {
      definirFeedback(`O número deve estar entre 1 e ${max}.`, 'erro');
      Som.erro();
      tremer(false);
      el.guessInput.focus();
      el.guessInput.select();
      return;
    }

    estado.restantes -= 1;
    estado.usadas += 1;
    renderTentativas();
    el.guessInput.value = '';

    /* Acertou -------------------------------------------------------------- */
    if (chute === estado.segredo) {
      estado.jogando = false;
      estado.travado = true;

      registrarChute(chute, 'acerto');
      atualizarMedidor(estado.segredo);
      trocarRetrato('triunfo');
      definirFeedback(`Acertou! O número era ${estado.segredo}.`, 'acerto');
      Som.acerto();
      piscar('good');

      timerFim = window.setTimeout(mostrarVitoria, 1200);
      return;
    }

    /* Errou ---------------------------------------------------------------- */
    const baixo = chute < estado.segredo;
    registrarChute(chute, baixo ? 'baixo' : 'alto');
    const banda = atualizarMedidor(chute);
    const quente = banda && (banda.chave === 'burning' || banda.chave === 'hot');

    definirFeedback(
      baixo
        ? 'Muito baixo — o número é MAIOR.'
        : 'Muito alto — o número é MENOR.'
    );

    if (estado.restantes === 1) {
      definirFalaPersonagem(sortearFala('ultimaTentativa'));
    } else {
      definirFalaPersonagem(sortearFala(baixo ? 'erroBaixo' : 'erroAlto'));
    }

    if (quente) Som.perto();
    else Som.erro();

    piscar(quente ? 'good' : 'danger');
    tremer(false);

    /* Fim das tentativas --------------------------------------------------- */
    if (estado.restantes === 0) {
      estado.jogando = false;
      estado.travado = true;
      el.guessInput.disabled = true;
      trocarRetrato('choro');
      definirFeedback(`Acabaram as tentativas! O número era ${estado.segredo}.`, 'erro');
      Som.derrota();
      tremer(true);
      piscar('danger');
      timerFim = window.setTimeout(mostrarDerrota, 1400);
      return;
    }

    /* Última tentativa ----------------------------------------------------- */
    if (estado.restantes === 1) {
      ativarPerigo();
    } else {
      trocarRetrato(quente ? 'triunfo' : 'choro');
    }

    el.guessInput.focus();
  }

  function mostrarVitoria() {
    el.winNumber.textContent = estado.segredo;
    el.winAttempts.textContent = estado.usadas;
    el.winQuote.innerHTML = formatarFala(sortearFala('vitoria'));
    renderChips(el.winChips);

    definirTema('win');
    mostrarFundo('vitoria');
    mostrarTela('screen-win');
    focar('#screen-win .btn--primary');
  }

  function mostrarDerrota() {
    el.loseNumber.textContent = estado.segredo;
    el.loseQuote.innerHTML = formatarFala(sortearFala('derrota'));
    renderChips(el.loseChips);

    definirTema('lose');
    mostrarFundo('derrota');
    mostrarTela('screen-lose');
    focar('#screen-lose .btn--primary');
  }

  /* --------------------------------------------------------------------------
     Montagem
     ------------------------------------------------------------------------ */

  function criarBotoesDificuldade() {
    Object.entries(DIFICULDADES).forEach(([chave, dif]) => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'difficulty';
      botao.dataset.difficulty = chave;
      botao.innerHTML = `
        <span class="difficulty-name">${dif.nome}</span>
        <span class="difficulty-range">1 – ${dif.max}</span>
        <span class="difficulty-attempts">${dif.tentativas} tentativas</span>
        <span class="difficulty-desc">${dif.desc}</span>
      `;
      botao.addEventListener('click', () => {
        Som.clique();
        iniciarJogo(chave);
      });
      el.difficultyGrid.appendChild(botao);
    });
  }

  function atualizarBotaoSom() {
    const mudo = Som.mudo;
    el.soundToggle.textContent = mudo ? '🔇' : '🔊';
    el.soundToggle.classList.toggle('is-muted', mudo);
    el.soundToggle.setAttribute('aria-pressed', String(!mudo));
    el.soundToggle.setAttribute('aria-label', mudo ? 'Ativar som' : 'Desativar som');
  }

  function ligarEventos() {
    el.guessForm.addEventListener('submit', (evento) => {
      evento.preventDefault();
      chutar();
    });

    document.querySelectorAll('[data-action]').forEach((botao) => {
      botao.addEventListener('click', () => {
        Som.clique();
        const acao = botao.dataset.action;
        if (acao === 'replay') iniciarJogo(estado.chave);
        else if (acao === 'menu') irParaMenu();
      });
    });

    el.soundToggle.addEventListener('click', () => {
      Som.alternar();
      atualizarBotaoSom();
      if (!Som.mudo) Som.clique();
    });

    el.panel.addEventListener('animationend', () => {
      el.panel.classList.remove('shake', 'shake--hard');
    });

    el.flash.addEventListener('animationend', () => {
      el.flash.classList.remove('is-on', 'flash--danger', 'flash--good');
    });

    /* Conquista / missão especial */
    el.btnMissao.addEventListener('click', () => {
      Som.clique();
      iniciarMissao();
    });

    el.btnFecharConquista.addEventListener('click', () => {
      Som.clique();
      fecharConquista();
    });

    el.conquista.addEventListener('click', (evento) => {
      if (evento.target === el.conquista) fecharConquista();
    });

    el.missaoTrigger.addEventListener('click', () => {
      Som.clique();
      iniciarMissao();
    });

    /* Código Konami */
    document.addEventListener('keydown', registrarKonami);

    /* Esc fecha a conquista, sai da missão ou volta ao menu */
    document.addEventListener('keydown', (evento) => {
      if (evento.key !== 'Escape') return;

      if (conquistaAberta) {
        fecharConquista();
        return;
      }

      if ($('#screen-runner').classList.contains('is-active')) {
        sairMissao();
        return;
      }

      if ($('#screen-game').classList.contains('is-active')) irParaMenu();
    });
  }

  function iniciar() {
    criarFundos();
    criarBotoesDificuldade();
    ligarEventos();
    atualizarBotaoSom();

    /* Pré-carrega todas as imagens (inclui o retrato e o sprite da galinha) */
    [...Object.values(IMAGENS), 'Imagens/galinha.png'].forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    mostrarFundo('fundo');
    mostrarTela('screen-menu');

    if (missaoLiberada) el.missaoTrigger.hidden = false;
  }

  /* API usada pela missão especial (runner.js) */
  window.Jogo = {
    Som,
    irParaMenu,
    iniciarMissao,
    abrirConquista,
    falaCorrida: () => formatarFala(sortearFala('corrida')),
  };

  iniciar();
})();
