/* ============================================================================
   Missão especial — a corrida da galinha
   Um endless runner no espírito do dinossauro do Chrome.
   ========================================================================== */

(() => {
  'use strict';

  const canvas = document.getElementById('runnerCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  /* --------------------------------------------------------------------------
     Configuração
     ------------------------------------------------------------------------ */

  const CFG = {
    gravidade: 2700,
    pulo: 860,
    velInicial: 340,
    velMax: 960,
    aceleracao: 9,
    altura: 84,
    alturaAbaixada: 48,
    largura: 78,
    margemChao: 58,
  };

  const COR = {
    papel: '#f4efe6',
    tinta: '#171219',
    tintaFraca: 'rgba(23, 18, 25, .16)',
    nuvem: 'rgba(23, 18, 25, .07)',
    verde: '#3f6b4a',
    acento: '#a9762e',
  };

  const CHAVE_RECORDE = 'adivinhacao.recorde';
  const sprite = new Image();
  sprite.src = 'Imagens/galinha.png';

  /* --------------------------------------------------------------------------
     Elementos
     ------------------------------------------------------------------------ */

  const el = {
    tela: document.getElementById('screen-runner'),
    pontos: document.getElementById('runnerScore'),
    recorde: document.getElementById('runnerBest'),
    dica: document.getElementById('runnerDica'),
    fim: document.getElementById('runnerFim'),
    fimPontos: document.getElementById('runnerFimPontos'),
    fimRecorde: document.getElementById('runnerFimRecorde'),
    fala: document.getElementById('runnerFala'),
    btnDeNovo: document.getElementById('btnCorrerDeNovo'),
    btnSair: document.getElementById('btnSairMissao'),
    btnVoltar: document.getElementById('btnVoltarLivro'),
    btnPular: document.getElementById('btnPular'),
    btnAbaixar: document.getElementById('btnAbaixar'),
  };

  /* --------------------------------------------------------------------------
     Estado
     ------------------------------------------------------------------------ */

  let largura = 0;
  let altura = 0;
  let chao = 0;
  let dpr = 1;

  let raf = 0;
  let ultimo = 0;
  let tempo = 0;
  let tempoTotal = 0;

  let estado = 'parado'; // parado | contagem | correndo | fim
  let contagem = 0;
  let pontos = 0;
  let pontosMostrados = -1;
  let velocidade = CFG.velInicial;
  let escalaVelocidade = 1;
  let proximo = 1.2;
  let chaoOffset = 0;

  const jogador = {
    x: 92,
    y: 0,
    vy: 0,
    alturaAtual: CFG.altura,
    noChao: true,
    abaixando: false,
  };

  const obstaculos = [];
  const nuvens = [];

  let recorde = Number(ler(CHAVE_RECORDE) || 0);

  function ler(chave) {
    try { return window.localStorage.getItem(chave); } catch { return null; }
  }

  function salvar(chave, valor) {
    try { window.localStorage.setItem(chave, valor); } catch { /* ignora */ }
  }

  const aleatorio = (min, max) => min + Math.random() * (max - min);

  function som() {
    return (window.Jogo && window.Jogo.Som) || null;
  }

  /* --------------------------------------------------------------------------
     Tela / dimensões
     ------------------------------------------------------------------------ */

  function ajustar() {
    const caixa = canvas.getBoundingClientRect();
    if (!caixa.width || !caixa.height) return;

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    largura = caixa.width;
    altura = caixa.height;

    canvas.width = Math.round(largura * dpr);
    canvas.height = Math.round(altura * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    chao = altura - CFG.margemChao;
    escalaVelocidade = largura < 560 ? 0.78 : 1;
    if (jogador.noChao) jogador.y = chao - jogador.alturaAtual;
  }

  function criarNuvens() {
    nuvens.length = 0;
    for (let i = 0; i < 5; i += 1) {
      nuvens.push({
        x: Math.random() * largura,
        y: 30 + Math.random() * (altura * 0.42),
        escala: aleatorio(0.6, 1.25),
        vel: aleatorio(6, 16),
      });
    }
  }

  /* --------------------------------------------------------------------------
     Início / fim
     ------------------------------------------------------------------------ */

  function reiniciar() {
    obstaculos.length = 0;
    jogador.y = chao - CFG.altura;
    jogador.vy = 0;
    jogador.alturaAtual = CFG.altura;
    jogador.noChao = true;
    jogador.abaixando = false;

    pontos = 0;
    pontosMostrados = -1;
    velocidade = CFG.velInicial;
    proximo = 1.2;
    tempo = 0;
    tempoTotal = 0;
    chaoOffset = 0;
    contagem = 3.2;

    el.fim.hidden = true;
    el.dica.classList.add('is-on');
    estado = 'contagem';
  }

  function iniciar() {
    ajustar();

    if (!largura || !altura) {
      if (el.tela.classList.contains('is-active')) window.setTimeout(iniciar, 80);
      return;
    }

    criarNuvens();
    reiniciar();
    atualizarPlacar();

    cancelAnimationFrame(raf);
    ultimo = performance.now();
    raf = requestAnimationFrame(laco);

    window.setTimeout(() => el.dica.classList.remove('is-on'), 4200);
  }

  function parar() {
    cancelAnimationFrame(raf);
    raf = 0;
    estado = 'parado';
    el.dica.classList.remove('is-on');
    el.fim.hidden = true;
  }

  function terminar() {
    estado = 'fim';
    el.dica.classList.remove('is-on');

    const pontosFinal = Math.floor(pontos);
    let novoRecorde = false;

    if (pontosFinal > recorde) {
      recorde = pontosFinal;
      salvar(CHAVE_RECORDE, String(recorde));
      novoRecorde = true;
    }

    el.fimPontos.textContent = pontosFinal;
    el.fimRecorde.textContent = recorde;
    el.fala.innerHTML = window.Jogo ? window.Jogo.falaCorrida() : '';
    el.fim.hidden = false;

    atualizarPlacar();

    const s = som();
    if (s && s.batida) s.batida();
    else if (s && s.derrota) s.derrota();

    window.setTimeout(() => el.btnDeNovo.focus({ preventScroll: true }), 90);

    if (novoRecorde) {
      window.setTimeout(() => {
        const s2 = som();
        if (s2 && s2.acerto) s2.acerto();
      }, 620);
    }
  }

  /* --------------------------------------------------------------------------
     Entrada
     ------------------------------------------------------------------------ */

  function pular() {
    if (estado !== 'correndo') return;
    if (!jogador.noChao) return;

    jogador.abaixando = false;
    jogador.alturaAtual = CFG.altura;
    jogador.vy = -CFG.pulo;
    jogador.noChao = false;

    const s = som();
    if (s && s.pulo) s.pulo();
  }

  function abaixar(ativo) {
    if (estado !== 'correndo') return;
    if (!jogador.noChao) return;

    jogador.abaixando = ativo;
    jogador.alturaAtual = ativo ? CFG.alturaAbaixada : CFG.altura;
    jogador.y = chao - jogador.alturaAtual;
  }

  /* --------------------------------------------------------------------------
     Mundo
     ------------------------------------------------------------------------ */

  function criarObstaculo() {
    const borboleta = pontos > 220 && Math.random() < 0.34;

    if (borboleta) {
      obstaculos.push({
        tipo: 'borboleta',
        x: largura + 40,
        w: 48,
        h: 28,
        base: 60,
        fase: Math.random() * 6,
      });
      return;
    }

    const qtd = Math.floor(aleatorio(1, 4));
    const h = qtd * 18;
    obstaculos.push({
      tipo: 'livro',
      x: largura + 40,
      w: 40 + qtd * 3,
      h,
      base: 0,
      qtd,
    });
  }

  function caixaJogador() {
    return {
      x: jogador.x + 13,
      y: jogador.y + 12,
      w: CFG.largura - 26,
      h: jogador.alturaAtual - 20,
    };
  }

  function colide(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  /* --------------------------------------------------------------------------
     Atualização
     ------------------------------------------------------------------------ */

  function atualizar(dt) {
    if (estado === 'contagem') {
      contagem -= dt;
      if (contagem <= 0) {
        estado = 'correndo';
        tempoTotal = 0;
      }
      return;
    }

    if (estado !== 'correndo') return;

    tempo += dt;
    tempoTotal += dt;
    velocidade = Math.min(
      CFG.velMax * escalaVelocidade,
      (CFG.velInicial + tempo * CFG.aceleracao) * escalaVelocidade
    );
    pontos += dt * 9 * (velocidade / CFG.velInicial);
    chaoOffset = (chaoOffset + velocidade * dt) % 26;

    /* jogador */
    if (!jogador.noChao) {
      jogador.vy += CFG.gravidade * dt;
      jogador.y += jogador.vy * dt;

      if (jogador.y >= chao - jogador.alturaAtual) {
        jogador.y = chao - jogador.alturaAtual;
        jogador.vy = 0;
        jogador.noChao = true;
      }
    } else {
      jogador.y = chao - jogador.alturaAtual;
    }

    /* nuvens */
    nuvens.forEach((n) => {
      n.x -= n.vel * dt;
      if (n.x < -120) {
        n.x = largura + 80;
        n.y = 30 + Math.random() * (altura * 0.42);
      }
    });

    /* obstáculos */
    for (let i = obstaculos.length - 1; i >= 0; i -= 1) {
      const o = obstaculos[i];
      o.x -= velocidade * dt;
      if (o.x + o.w < -60) obstaculos.splice(i, 1);
    }

    proximo -= dt;
    if (proximo <= 0) {
      criarObstaculo();
      const alivio = Math.min(0.24, pontos / 3200);
      proximo = aleatorio(0.92, 1.62) * (1 - alivio);
    }

    /* colisão */
    const caixa = caixaJogador();
    for (let i = 0; i < obstaculos.length; i += 1) {
      const o = obstaculos[i];
      const topo = chao - o.base - o.h;
      const caixaO = { x: o.x + 5, y: topo + 5, w: o.w - 10, h: o.h - 10 };

      if (colide(caixa, caixaO)) {
        terminar();
        return;
      }
    }

    atualizarPlacar();
  }

  function atualizarPlacar() {
    const valor = Math.floor(pontos);
    if (valor !== pontosMostrados) {
      pontosMostrados = valor;
      el.pontos.textContent = String(valor).padStart(5, '0');
    }
    el.recorde.textContent = String(recorde).padStart(5, '0');
  }

  /* --------------------------------------------------------------------------
     Desenho
     ------------------------------------------------------------------------ */

  function desenhar() {
    ctx.clearRect(0, 0, largura, altura);
    ctx.fillStyle = COR.papel;
    ctx.fillRect(0, 0, largura, altura);

    desenharNuvens();
    desenharChao();

    obstaculos.forEach((o) => {
      if (o.tipo === 'livro') desenharLivro(o);
      else desenharBorboleta(o);
    });

    desenharJogador();

    if (estado === 'contagem') desenharContagem();
  }

  function desenharNuvens() {
    ctx.fillStyle = COR.nuvem;
    nuvens.forEach((n) => {
      const w = 62 * n.escala;
      const h = 16 * n.escala;
      ctx.beginPath();
      ctx.ellipse(n.x, n.y, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.ellipse(n.x + w * 0.28, n.y - h * 0.35, w * 0.3, h * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function desenharChao() {
    ctx.fillStyle = COR.tinta;
    ctx.fillRect(0, chao, largura, 2);

    for (let i = -1; i < largura / 26 + 2; i += 1) {
      const x = i * 26 - chaoOffset;
      const y = chao + 7 + ((i % 3) + 3) % 3 * 5;
      ctx.fillRect(x, y, 7, 2);
    }
  }

  function desenharLivro(o) {
    const topo = chao - o.h;
    const alturaLivro = o.h / o.qtd;

    for (let i = 0; i < o.qtd; i += 1) {
      const y = topo + i * alturaLivro;
      const recuo = i % 2 === 0 ? 0 : 3;

      ctx.fillStyle = COR.tinta;
      ctx.fillRect(o.x + recuo, y + 2, o.w - recuo, alturaLivro - 4);

      ctx.fillStyle = COR.papel;
      ctx.fillRect(o.x + recuo + 6, y + 6, 2, alturaLivro - 12);
    }
  }

  function desenharBorboleta(o) {
    const topo = chao - o.base - o.h;
    const cx = o.x + o.w / 2;
    const cy = topo + o.h / 2;
    const bater = 0.55 + Math.abs(Math.sin(tempo * 14 + o.fase)) * 0.45;

    ctx.fillStyle = COR.verde;

    [-1, 1].forEach((lado) => {
      ctx.beginPath();
      ctx.ellipse(cx + lado * 10 * bater, cy - 5, 11 * bater, 12, lado * 0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(cx + lado * 8 * bater, cy + 8, 7 * bater, 7, lado * 0.2, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = COR.tinta;
    ctx.fillRect(cx - 1.5, cy - 10, 3, 20);
  }

  function desenharJogador() {
    const w = CFG.largura;
    const h = jogador.alturaAtual;
    const correndo = estado === 'correndo' && jogador.noChao && !jogador.abaixando;
    const bob = correndo ? Math.sin(tempo * 16) * 1.6 : 0;

    ctx.save();
    ctx.translate(jogador.x + w / 2, jogador.y + h / 2 + bob);

    if (!jogador.noChao) {
      const inclinacao = Math.max(-0.14, Math.min(0.14, jogador.vy / 7000));
      ctx.rotate(inclinacao);
    }

    /* O desenho original olha para a esquerda; espelha para encarar a corrida */
    ctx.scale(-1, 1);

    if (sprite.complete && sprite.naturalWidth > 0) {
      ctx.drawImage(sprite, -w / 2, -h / 2, w, h);
    } else {
      ctx.fillStyle = COR.tinta;
      ctx.fillRect(-w / 2, -h / 2, w, h);
    }

    ctx.restore();

    /* sombra */
    if (!jogador.noChao) {
      const alturaPulo = chao - (jogador.y + h);
      const escala = Math.max(0.25, 1 - alturaPulo / 240);
      ctx.fillStyle = COR.tintaFraca;
      ctx.beginPath();
      ctx.ellipse(jogador.x + w / 2, chao + 3, (w / 2) * escala, 4 * escala, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function desenharContagem() {
    const n = Math.ceil(contagem);

    ctx.fillStyle = 'rgba(244, 239, 230, .72)';
    ctx.fillRect(0, 0, largura, altura);

    ctx.fillStyle = COR.tinta;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '700 22px "Inter", system-ui, sans-serif';
    ctx.fillText('PREPARE-SE', largura / 2, altura / 2 - 70);

    ctx.font = '700 96px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(String(n), largura / 2, altura / 2 + 10);
  }

  /* --------------------------------------------------------------------------
     Laço
     ------------------------------------------------------------------------ */

  function laco(agora) {
    raf = requestAnimationFrame(laco);

    const dt = Math.min(0.05, (agora - ultimo) / 1000);
    ultimo = agora;

    if (estado === 'parado') return;

    atualizar(dt);
    desenhar();
  }

  /* --------------------------------------------------------------------------
     Eventos
     ------------------------------------------------------------------------ */

  document.addEventListener('keydown', (evento) => {
    if (!el.tela.classList.contains('is-active')) return;
    if (estado === 'fim' || estado === 'parado') return;

    if (evento.code === 'Space' || evento.code === 'ArrowUp' || evento.code === 'KeyW') {
      evento.preventDefault();
      pular();
    } else if (evento.code === 'ArrowDown' || evento.code === 'KeyS') {
      evento.preventDefault();
      abaixar(true);
    }
  });

  document.addEventListener('keyup', (evento) => {
    if (evento.code === 'ArrowDown' || evento.code === 'KeyS') abaixar(false);
  });

  canvas.addEventListener('pointerdown', (evento) => {
    evento.preventDefault();
    if (estado === 'fim') return;
    pular();
  });

  if (el.btnPular) {
    el.btnPular.addEventListener('pointerdown', (evento) => {
      evento.preventDefault();
      pular();
    });
  }

  if (el.btnAbaixar) {
    ['pointerdown'].forEach((tipo) => {
      el.btnAbaixar.addEventListener(tipo, (evento) => {
        evento.preventDefault();
        abaixar(true);
      });
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((tipo) => {
      el.btnAbaixar.addEventListener(tipo, () => abaixar(false));
    });
  }

  el.btnDeNovo.addEventListener('click', () => iniciar());
  el.btnVoltar.addEventListener('click', () => window.Jogo && window.Jogo.irParaMenu());
  el.btnSair.addEventListener('click', () => window.Jogo && window.Jogo.irParaMenu());

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (el.tela.classList.contains('is-active') && estado !== 'parado' && !raf) {
      ultimo = performance.now();
      raf = requestAnimationFrame(laco);
    }
  });

  window.addEventListener('resize', () => {
    if (!el.tela.classList.contains('is-active')) return;
    ajustar();
    criarNuvens();
  });

  /* --------------------------------------------------------------------------
     API
     ------------------------------------------------------------------------ */

  window.Runner = {
    iniciar,
    parar,
    ativo: () => estado !== 'parado',
  };
})();
