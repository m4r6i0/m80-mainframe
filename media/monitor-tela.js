// M80 Console: draws the screens. Receives 'dados' (data) from the extension every second
// and animates locally (spinner, timers, needle) every 250 ms.
(function () {
  const vs = acquireVsCodeApi();
  const salvo = vs.getState() || {};
  const ui = {
    aba: salvo.aba || 'mapa',
    selNo: null,
    selJob: 0,
    script: salvo.script || null,
    exec: null,
    recuo: 0,      // seconds back in the recorder (0 = live)
    janela: 120,   // seconds visible in the recorder
  };
  let d = null;
  let ultimoLogMapa = '';
  let quadro = 0;
  const errosTela = [];
  const GIRO = ['|', '/', '-', '\\'];
  // names and keys from the glossary (.code/glossario-en.md); the internal id of each tab does not change
  const ABAS = [['mapa', 'M', 'Map'], ['jobs', 'J', 'Jobs'], ['gravador', 'R', 'Recorder'], ['scripts', 'S', 'Scripts'], ['maquina', 'Y', 'System'], ['contexto', 'C', 'Context'], ['economia', 'V', 'Savings'], ['config', 'T', 'Settings'], ['ajuda', 'H', 'Help'], ['sobre', 'A', 'About']];
  // states written by m80-motor (values are pt-BR in the file; shown in English on screen)
  const ESTADOS = { pronto: 'done', pensando: 'thinking', ferramenta: 'tool', compactando: 'compacting', erro: 'error', aguardando: 'waiting' };
  const est = v => ESTADOS[v] || v || '';

  const app = document.getElementById('app');
  app.innerHTML = '<div class="abas" id="abas"></div><div id="conteudo"></div>';
  const elAbas = document.getElementById('abas');
  const elC = document.getElementById('conteudo');

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tempo = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const kTok = n => n == null ? '--' : n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
  const agora = () => (d ? d.agora : Date.now()) + (Date.now() - recebidoEm);
  let recebidoEm = Date.now();
  const guardar = () => vs.setState({ aba: ui.aba, script: ui.script });

  // ---------- "?" help (variant C approved in the mockup .code/prototipos/2026-11-22-console-ingles-ajuda.html) ----------
  // Help text, in English like the rest of the screen.
  const AJUDA = {
    // Settings (mockup texts)
    look: ['VS CODE LOOK', 'Changes the colors of all of VS Code. F1 to F7 pick the look; "soft" makes the colors gentler.'],
    layout: ['MAP LAYOUT', 'Changes how the Map tab is drawn. The data is the same; only the way it is shown changes.'],
    touch: ['TOUCH 150', 'Three phosphor palettes (A, B, C), five color palettes (1 to 5), four Maps and three windows of the touch screen look. In the color palettes each role has its own color (agents, tools, what runs now, what you type, errors), chosen to stay apart for color-blind eyes. The palette changes all of VS Code; Map and Window change only the Map tab.'],
    shape: ['CONSOLE SHAPE', 'Changes borders, boxes and markers. Colors always come from the active look.'],
    arcade: ['ARCADE', 'Mini game that appears when a Claude tool finishes. "test" shows it now.'],
    anim: ['ANIMATIONS', '"follow Windows" respects the Windows reduce-motion option. "never" turns everything off.'],
    conv: ['CLAUDE CONVERSATIONS', 'How many Claude tabs stay open, and when to start a new conversation near the context limit.'],
    inside: ['INSIDE CLAUDE', 'Type these commands in the Claude chat, not here.'],
    // Map
    mapa: ['MAP', 'The live Claude session in the layout chosen in Settings: main session, subagents, tools and the most-edited project folders. When a tool finishes, the Arcade game runs in the map window.'],
    log: ['LOG', 'The tools recorded by m80-motor and the Claude log of this window, printed as continuous-form paper. The buttons filter by type; "pause" freezes the list.'],
    // Jobs
    jobs: ['JOBS', 'Everything running now: main session, subagents, open tools, scripts from this tab and the task list. ↑↓ selects; F8 stops the selected script.'],
    // Recorder
    gravador: ['RECORDER', 'Timeline of the tools: one track for the main session, one per subagent and one for scripts. ◄◄ and ►► move 30 s; the "window" button cycles between 2 min, 10 min and 30 s.'],
    mesa: ['MIXER', 'One meter per channel: it rises when the main session is working, when the tokens of a subagent grow or when a script is running.'],
    // Scripts
    scripts: ['SCRIPTS', 'The scripts in the .scripts folder; the chosen one runs right here, without opening a window, and its output appears beside it. The text field sends a reply to a script waiting for input.'],
    // System
    cpu: ['CPU', 'Usage of each processor core, measured by the extension every second.'],
    memdisco: ['MEMORY AND DISK', 'RAM in use on the computer and space used on the disk that holds the project.'],
    claude: ['CLAUDE', 'Estimated session cost, context used and plan usage limits, as recorded by m80-motor. Below: router model, effort and mode.'],
    // Context
    cadeia: ['CONVERSATION MAP', 'The open Claude tabs, oldest to active, and the last closed ones. "Rotate now" opens a new conversation with the handoff card; "Reopen" brings back the last closed one.'],
    compacta: ['UNTIL COMPACTION', 'How many tokens are left before Claude compacts the conversation by itself, and how much of the context window is already in use. Under 3% headroom the card blinks and beeps.'],
    cache: ['CACHE', 'How much of the input came from the prompt cache this turn and in the whole session. High cache makes turns cheaper and faster.'],
    ocupa: ['WHAT FILLS THE CONTEXT', 'Breakdown of the context in use by category, as recorded by m80-motor.'],
    orcamento: ['MEMORY (BUDGET)', 'Size of the files loaded into every conversation (CLAUDE.md, the global one with RTK.md, and MEMORY.md) against the limit of each. Over the limit: run /m80-faxina.'],
    abasvs: ['TABS AND VS CODE', 'Open Claude conversations, total editor tabs against the VS Code limit, and the memory of the VS Code processes.'],
    historico: ['HISTORY', 'Compactions in this conversation, time of the last handoff card and context milestones already reached. The card is in .sessions/continuidade.md.'],
    // Savings
    total: ['TOTAL SAVED', 'Estimate of what the cache, the model router and rtk saved this session, using the official prices of 2026-11-03.'],
    rtk: ['RTK', 'Tokens rtk cut from command output, summed over all sessions, and the commands that saved the most.'],
    cacheprompt: ['PROMPT CACHE', 'Tokens read from the cache this session and the hit rate. Reading from cache costs 5% of the normal input price.'],
    roteador: ['MODEL ROUTER', 'How many turns of this session went to each model. The saving is what those turns would have cost on Opus.'],
    // About
    componentes: ['COMPONENTS', 'Versions of the template, the extension, m80-motor and the extension parts, read from the installed files. [OK] checked; "—" could not be checked.'],
    hooks: ['GLOBAL HOOKS', 'The M80 hooks in ~/.claude/hooks/m80 and the event each one is registered on in settings.json. [OK] only when the file exists and is registered.'],
    terceiros: ['THIRD-PARTY', 'Plugins by other authors installed in Claude, plus rtk. Dimmed ones are installed but turned off.'],
    comandos: ['COMMANDS', 'Commands of the m80-motor plugin; type them in the Claude chat.'],
    teclas: ['KEYS', 'The VS Code shortcut that opens this console.'],
  };
  // games recreated from the originals use the original name (glossary); M80Mapa.efeitos() brings the original name as the 3rd item
  const INSPIRACAO = {};
  const q = (k, rot) => '<button class="q" data-h="' + k + '" aria-label="Help: ' + esc(rot) + '">?</button>';
  document.body.insertAdjacentHTML('beforeend', '<div class="ajuda-veu" id="ajuda-veu" hidden><div class="ajuda-pop c" id="ajuda-pop" role="dialog" aria-modal="true" aria-labelledby="ajuda-t">' +
    '<div class="t" id="ajuda-t"></div><p id="ajuda-p"></p><button class="bt" id="ajuda-x">Fechar</button></div></div>');
  const veu = document.getElementById('ajuda-veu');
  const pt = document.getElementById('ajuda-t'), pp = document.getElementById('ajuda-p'), px = document.getElementById('ajuda-x');
  let volta = null, voltaChave = null;
  function textoAjuda(k) {
    if (k !== 'jogo') return AJUDA[k];
    const sel = document.getElementById('ef-sel');
    const v = sel ? sel.value : efAtual();
    if (v === 'nenhum') return ['NONE', 'No game: nothing appears when a tool finishes.'];
    const e = EFEITOS.find(x => x[0] === v) || [v, v];
    const insp = e[2] || INSPIRACAO[v];
    return [String(e[1]).toUpperCase(), insp ? 'Recreation of the Atari 2600 game ' + insp + (/[.!?]$/.test(insp) ? '' : '.') : 'Arcade mini game.'];
  }
  function abrirAjuda(k, origem) {
    const a = textoAjuda(k); if (!a) return;
    pt.textContent = ' ' + a[0] + ' '; pp.textContent = a[1]; veu.hidden = false; volta = origem; voltaChave = k; px.focus();
  }
  function fecharAjuda() {
    veu.hidden = true;
    // the tab may have been redrawn with help open: the origin "?" is looked up again by its key
    const alvo = volta && volta.isConnected ? volta : document.querySelector('[data-h="' + voltaChave + '"]');
    if (alvo) alvo.focus();
  }
  // capture: a click on "?" does not reach the other handlers (table row, filters, etc.)
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-h]'); if (b) { e.stopPropagation(); abrirAjuda(b.dataset.h, b); return; }
    if (e.target === veu || e.target === px) fecharAjuda();
  }, true);

  function mdl(m) {
    const s = String(m || '').toLowerCase();
    const k = s.includes('opus') ? 'opus' : s.includes('sonnet') ? 'sonn' : s.includes('haiku') ? 'haik' : 'outro';
    const r = k === 'opus' ? 'OPUS' : k === 'sonn' ? 'SONN' : k === 'haik' ? 'HAIK' : (s ? s.slice(0, 4).toUpperCase() : '----');
    return '<span class="mdl ' + k + '">' + r + '</span>';
  }
  const classeFerr = t => ['Bash', 'PowerShell', 'Edit', 'Write', 'NotebookEdit', 'Read', 'Grep', 'Glob', 'Agent', 'Task', 'WebFetch', 'WebSearch'].includes(t) ? 'f-' + t : 'f-outra';
  function blocos(pct, larg) {
    const n = Math.round(Math.max(0, Math.min(100, pct || 0)) / 100 * larg);
    let s = '';
    for (let i = 0; i < larg; i++) {
      const c = i / larg < 0.5 ? '#55FF55' : i / larg < 0.8 ? '#FFFF55' : '#FF5555';
      s += i < n ? '<span style="color:' + c + '">█</span>' : '<span style="color:#444">░</span>';
    }
    return s;
  }
  const giro = () => '<span class="giro" data-giro>' + GIRO[quadro % 4] + '</span>';
  const vivo = () => (d && d.vivo) || null;
  const sessao = () => (vivo() && vivo().sessao) || null;

  // ---------- tabs ----------
  // DV/X Workstation: each tab is a numbered window (1 Map ... 9 Help, A About); the number key switches to it, Alt opens the menu
  const JANELA_N = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'A'];
  function desenharAbas() {
    const s = sessao();
    const info = s ? est(s.estado) + ' · ctx ' + (s.ctx == null ? '--' : s.ctx + '%') : 'no session recorded';
    const fg = folga();
    const alarme = fg != null && fg < 0.1;
    elAbas.innerHTML = ABAS.map(([id, k, nome], ix) => {
      // the key may be lowercase in the name (S-y-stem, Sa-v-ings, Se-t-tings)
      const i = nome.toUpperCase().indexOf(k);
      const rot = i >= 0 ? esc(nome.slice(0, i)) + '<span class="k">' + nome[i] + '</span>' + esc(nome.slice(i + 1)) : esc(nome);
      const al = id === 'contexto' && alarme;
      return '<button data-aba="' + id + '" data-n="' + JANELA_N[ix] + '" class="' + (ui.aba === id ? 'on' : '') + (al ? ' alerta' : '') + '"' + (al ? ' style="background:#AA0000;color:#fff"' : '') + '>' + (al ? '● ' : '') + rot + '</button>';
    }).join('') + '<span class="info">' + esc((d && d.projeto) || '') + ' · ' + esc(info) + '</span>' + marcaVersao();
  }
  elAbas.addEventListener('click', e => {
    const b = e.target.closest('[data-aba]');
    if (b) { ui.aba = b.dataset.aba; guardar(); desenhar(true); }
  });

  // ---------- 1 map ----------
  function telaMapa() {
    const v = vivo();
    if (!v) return '<div class="vazio">No session recorded yet. The m80-motor plugin writes .sessions/m80-ao-vivo.json when Claude works in this project.</div>';
    const s = v.sessao || {};
    const ocupado = s.estado && s.estado !== 'pronto';
    const evs = v.eventos || [];
    const daPrincipal = evs.filter(e => e.agente === 'principal').slice(-10);
    const ultimaDe = id => { const l = evs.filter(e => e.agente === id); return l[l.length - 1]; };
    let h = '<div class="mapa">';
    h += '<div class="no principal' + (ui.selNo === 'principal' ? ' sel' : '') + '" data-no="principal"><div class="t">' + (ocupado ? giro() + ' ' : '■ ') + 'Main session</div>' +
      '<div class="m">' + mdl(s.modelo) + ' ' + esc(String(s.effort || '').toUpperCase()) + ' · ctx ' + (s.ctx == null ? '--' : s.ctx + '%') + ' · ' + (s.inicio ? '<span data-desde="' + s.inicio + '">' + tempo(agora() - s.inicio) + '</span>' : '--:--') + '</div>' +
      '<div class="a">' + esc(s.estado === 'ferramenta' ? s.ferramenta + ': ' + s.detalhe : est(s.estado)) + '</div></div>';
    h += '<div class="fio"></div><div class="filhos">';
    const agentes = v.agentes || [];
    for (const a of agentes) {
      const roda = a.status === 'running' || a.status === 'pending';
      const cls = a.status === 'completed' ? ' feito' : a.status === 'failed' || a.status === 'killed' ? ' falhou' : '';
      const ult = ultimaDe(a.id);
      h += '<div class="filho"><div class="no' + cls + (ui.selNo === a.id ? ' sel' : '') + '" data-no="' + esc(a.id) + '"><div class="t">' + (roda ? giro() : a.status === 'completed' ? '✓' : '✗') + ' ' + esc(a.nome) + '</div>' +
        '<div class="m">' + mdl(a.modelo) + ' ' + kTok(a.tokens) + ' tok · ' + (roda ? '<span data-desde="' + a.inicio + '">' + tempo(agora() - a.inicio) + '</span>' : esc(a.status)) + '</div>' +
        (ult ? '<div class="a">▸ ' + esc(ult.tool) + (ult.detalhe ? ': ' + esc(ult.detalhe) : '') + '</div>' : '') + '</div></div>';
    }
    h += '<div class="filho">' + (daPrincipal.length ? daPrincipal.map((e, i) => {
      const ativa = e.fim == null;
      const velha = !ativa && i < daPrincipal.length - 3;
      return '<span class="ferr ' + classeFerr(e.tool) + (ativa ? ' ativa' : '') + (velha ? ' velha' : '') + (e.ok === false ? ' erro' : '') + '" title="' + esc(e.detalhe) + '">' + (ativa ? giro() + ' ' : '') + esc(e.tool) + '</span>';
    }).join('') : '<span class="vazio">no tools used yet</span>') + '</div>';
    h += '</div></div>';
    if (ui.selNo) {
      if (ui.selNo === 'principal') {
        h += '<div class="detalhe">Main session\nmode ' + esc(s.modo) + ' · model ' + esc(s.modelo) + ' · effort ' + esc(s.effort) + '\ncontext ' + (s.ctx == null ? '--' : s.ctx + '%') + ' · cost $' + (s.custo == null ? '--' : Number(s.custo).toFixed(2)) + ' (estimate)\nlast actions:\n' +
          daPrincipal.slice(-6).map(e => '  ' + e.tool + (e.detalhe ? ': ' + e.detalhe : '') + (e.fim ? ' (' + tempo(e.fim - e.ini) + ')' : ' (running)')).map(esc).join('\n') + '</div>';
      } else {
        const a = agentes.find(x => x.id === ui.selNo);
        if (a) h += '<div class="detalhe">' + esc(a.nome) + '\ntype ' + esc(a.tipo) + ' · status ' + esc(a.status) + ' · model ' + esc(a.modelo) + ' · ' + kTok(a.tokens) + ' tokens\nactions:\n' +
          evs.filter(e => e.agente === a.id).slice(-8).map(e => '  ' + e.tool + (e.detalhe ? ': ' + e.detalhe : '')).map(esc).join('\n') + '</div>';
      }
    }
    return h;
  }

  // ---------- 2 jobs ----------
  function linhasJobs() {
    const L = [];
    const v = vivo();
    if (v) {
      const s = v.sessao || {};
      const ocup = s.estado && s.estado !== 'pronto';
      L.push({ ag: 'principal', job: 'Main session', tipo: 'conversation', modelo: s.modelo ? mdl(s.modelo) + ' ' + esc(String(s.effort || '').toUpperCase()) : '--', tok: s.ctx == null ? '--' : 'ctx ' + s.ctx + '%', tempo: s.inicio && ocup ? '<span data-desde="' + s.inicio + '">' + tempo(agora() - s.inicio) + '</span>' : '--', st: ocup ? '<span class="s-run">' + giro() + ' ' + esc(est(s.estado)) + '</span>' : '<span class="s-ok">done</span>' });
      for (const a of v.agentes || []) {
        const roda = a.status === 'running' || a.status === 'pending';
        L.push({ ag: a.id, job: a.nome, tipo: 'subagent', modelo: mdl(a.modelo), tok: kTok(a.tokens), tempo: roda ? '<span data-desde="' + a.inicio + '">' + tempo(agora() - a.inicio) + '</span>' : '--', st: roda ? '<span class="s-run">' + giro() + ' running</span>' : a.status === 'completed' ? '<span class="s-ok">✓ completed</span>' : '<span class="s-err">✗ ' + esc(a.status) + '</span>' });
      }
      for (const e of (v.eventos || []).filter(e => e.fim == null)) {
        L.push({ job: e.tool + (e.detalhe ? ': ' + e.detalhe : ''), tipo: 'tool', modelo: '--', tok: '--', tempo: '<span data-desde="' + e.ini + '">' + tempo(agora() - e.ini) + '</span>', st: '<span class="s-run">' + giro() + ' running</span>' });
      }
    }
    for (const x of ((d && d.execucoes) || []).slice().reverse()) {
      L.push({ job: x.nome, tipo: 'script', modelo: '--', tok: '--', tempo: x.fim ? tempo(x.fim - x.inicio) : '<span data-desde="' + x.inicio + '">' + tempo(agora() - x.inicio) + '</span>', st: x.fim == null ? '<span class="s-run">' + giro() + ' running</span>' : x.codigo === 0 ? '<span class="s-ok">✓ exit 0</span>' : '<span class="s-err">✗ exit ' + x.codigo + '</span>', exec: x.id });
    }
    for (const t of (d && d.tarefas) || []) {
      const st = t.status === 'completed' ? '<span class="s-ok">✓ done</span>' : t.status === 'in_progress' ? '<span class="s-run">' + giro() + ' in progress</span>' : '<span class="s-off">pending</span>';
      L.push({ job: 'T-' + t.id + ' ' + t.assunto, tipo: 'task', modelo: '--', tok: '--', tempo: '--', st });
    }
    return L;
  }
  function telaJobs() {
    const L = linhasJobs();
    if (!L.length) return '<div class="vazio">Nothing running and no tasks in the list. ' + q('jobs', 'Jobs') + '</div>';
    ui.selJob = Math.min(ui.selJob, L.length - 1);
    return '<table class="jobs"><thead><tr><th>JOB ' + q('jobs', 'Jobs') + '</th><th>TYPE</th><th>MODEL</th><th>TOKENS</th><th>TIME</th><th>STATUS</th></tr></thead><tbody>' +
      L.map((l, i) => '<tr data-job="' + i + '" class="' + (i === ui.selJob ? 'sel' : '') + '"><td title="' + esc(l.job) + '">' + esc(l.job) + '</td><td>' + l.tipo + '</td><td>' + l.modelo + '</td><td>' + l.tok + '</td><td>' + l.tempo + '</td><td>' + l.st + '</td></tr>').join('') +
      '</tbody></table><div class="teclas"><b>↑↓</b> Select  <b>F8</b> Stop script  <b>M</b> Map  <b>S</b> Scripts</div>';
  }

  // ---------- 3 recorder ----------
  // transport buttons: 30 s back and forward, back to live, size of the window
  const transporte = fim => '<div class="transporte"><button data-g="volta">◄◄ 30s</button><button data-g="frente">30s ►►</button>' +
    (ui.recuo ? '<button data-g="vivo" class="aovivo">► Live</button><span>rewound ' + tempo(ui.recuo * 1000) + '</span>' : '<button class="rec">● Recording</button>') +
    '<button data-g="zoom">window ' + tempo(ui.janela * 1000) + '</button>' + fim + '</div>';
  function telaGravador() {
    const v = vivo();
    const fim = agora() - ui.recuo * 1000;
    const ini = fim - ui.janela * 1000;
    const pos = t => Math.max(0, Math.min(100, (t - ini) / (fim - ini) * 100));
    const pistas = [['principal', 'MAIN']];
    for (const a of (v && v.agentes) || []) pistas.push([a.id, a.nome]);
    const evs = (v && v.eventos) || [];
    const execs = (d && d.execucoes) || [];
    let h = '<div class="regua"><span>' + q('gravador', 'Recorder') + '</span><div class="ticks">' + [4, 3, 2, 1, 0].map(k => '<span>-' + tempo((k * ui.janela / 4 + ui.recuo) * 1000) + '</span>').join('') + '</div></div>';
    const clip = (a, b, rot, cls) => {
      if (b < ini || a > fim) return '';
      const l = pos(a), w = Math.max(0.8, pos(b) - l);
      return '<div class="clip ' + cls + '" style="left:' + l + '%;width:' + w + '%" title="' + esc(rot) + '">' + esc(rot) + '</div>';
    };
    const agulha = ui.recuo === 0 ? '<div class="agulha" style="left:calc(100% - 2px)"></div>' : '';
    for (const [id, nome] of pistas) {
      h += '<div class="pista"><span class="lbl" title="' + esc(nome) + '">' + esc(nome) + '</span><div class="faixa">' +
        evs.filter(e => e.agente === id).map(e => clip(e.ini, e.fim || agora(), e.tool + (e.detalhe ? ' ' + e.detalhe : ''), classeFerr(e.tool))).join('') + agulha + '</div></div>';
    }
    h += '<div class="pista"><span class="lbl">SCRIPTS</span><div class="faixa">' + execs.map(x => clip(x.inicio, x.fim || agora(), x.nome, x.fim && x.codigo !== 0 ? 'f-Agent' : 'f-Edit')).join('') + agulha + '</div></div>';
    h += transporte(q('mesa', 'Mixer'));
    // mixer: one VU per channel, from the recent token change (agents) or active tools (main)
    const canais = [['MAIN', ((v && v.sessao && v.sessao.estado) || 'pronto') !== 'pronto' ? 6 + (quadro % 3) : 1]];
    for (const a of (v && v.agentes) || []) {
      const am = a.amostras || [];
      const delta = am.length > 1 ? Math.max(0, am[am.length - 1] - am[am.length - 2]) : 0;
      const roda = a.status === 'running';
      canais.push([a.nome, roda ? Math.min(11, 3 + Math.round(Math.log10(1 + delta) * 2) + (quadro % 2)) : 0]);
    }
    canais.push(['SCRIPT', execs.some(x => x.fim == null) ? 5 + (quadro % 4) : 0]);
    h += '<div class="mesa">' + canais.map(([n, nivel]) => {
      let m = '';
      for (let i = 0; i < 11; i++) m += '<i style="background:' + (i < nivel ? (i < 6 ? '#55FF55' : i < 9 ? '#FFFF55' : '#FF5555') : '#222') + '"></i>';
      return '<div class="canal"><div class="vu">' + m + '</div><small title="' + esc(n) + '">' + esc(n) + '</small></div>';
    }).join('') + '</div>';
    return h;
  }
  elC.addEventListener('click', e => {
    const g = e.target.closest('[data-g]');
    if (g) {
      if (g.dataset.g === 'volta') ui.recuo += 30;
      if (g.dataset.g === 'frente') ui.recuo = Math.max(0, ui.recuo - 30);
      if (g.dataset.g === 'vivo') ui.recuo = 0;
      if (g.dataset.g === 'zoom') ui.janela = ui.janela === 120 ? 600 : ui.janela === 600 ? 30 : 120;
      desenhar(true); return;
    }
    const no = e.target.closest('[data-no]');
    if (no) { ui.selNo = ui.selNo === no.dataset.no ? null : no.dataset.no; desenhar(true); return; }
    const tr = e.target.closest('[data-job]');
    if (tr) { ui.selJob = Number(tr.dataset.job); desenhar(true); return; }
    const sc = e.target.closest('[data-script]');
    if (sc) { ui.script = sc.dataset.script; ui.exec = null; guardar(); desenhar(true); return; }
    const ex = e.target.closest('[data-exec]');
    if (ex) { ui.exec = Number(ex.dataset.exec); desenhar(true); return; }
    const ac = e.target.closest('[data-acao]');
    if (ac) acaoScript(ac.dataset.acao);
  });

  // ---------- 4 scripts ----------
  function execAtual() {
    const ex = (d && d.execucoes) || [];
    if (ui.exec != null) return ex.find(x => x.id === ui.exec) || null;
    const doScript = ex.filter(x => x.nome === ui.script);
    return doScript[doScript.length - 1] || null;
  }
  function colorir(texto) {
    return esc(texto.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '')).split('\n').map(l => {
      if (/^\s*\[\d+\/\d+\]/.test(l)) return '<span class="etapa">' + l + '</span>';
      if (/^&gt; /.test(l)) return '<span class="eu">' + l + '</span>';
      if (/(erro|error|falh|fail|FALHA)/i.test(l) && !/0 falha|0 fail/i.test(l)) return '<span class="ruim">' + l + '</span>';
      if (/(\bok\b|\[ OK \]|pass|passed|sucesso|✔)/i.test(l)) return '<span class="bom">' + l + '</span>';
      return l;
    }).join('\n');
  }
  function etapas(texto) {
    const m = [...texto.matchAll(/\[(\d+)\/(\d+)\]/g)].pop();
    const p = [...texto.matchAll(/(\d{1,3})%/g)].pop();
    if (m) return { feito: Number(m[1]), total: Number(m[2]) };
    if (p) return { feito: Number(p[1]), total: 100 };
    return null;
  }
  function montarScripts() {
    const acoes = '<div class="acoes"><button class="b-rodar" data-acao="rodar">► Run</button><button class="b-parar" data-acao="parar">■ Stop</button>' +
      '<input id="si" placeholder="reply to the script, Enter sends"><button class="b-enviar" data-acao="enviar">Send</button><button class="b-limpar" data-acao="limpar">Clear</button>' + q('scripts', 'Scripts') + '</div>';
    const p = peleDos();
    // DOS PC looks: same elements (ids, buttons, field), drawn as the mockup. DV/X: the "Open Window" menu and the output in a red
    // numbered window; Cockpit: grid of khaki buttons, the output in a black well and the result on the LED marquee.
    elC.innerHTML = p === 'dvx' ? '<div class="scr d-scr d-desk"><div class="d-ow"><div class="d-owt">Open Window · scripts</div><div class="lista" id="sl"></div></div>' +
        '<div class="d-w on"><div class="d-tb"><b>4</b><span class="d-t" id="so-t"></span><span class="d-bt"><i></i><i></i></span></div><div class="d-bd d-red">' +
        '<div class="saida" id="so"></div><div class="regua-scr" id="sg"></div><div class="estado-scr" id="se"></div>' + acoes + '</div></div></div>'
      : p === 'cockpit' ? '<div class="scr d-scr d-desk"><div class="d-cp"><div class="d-cpt">Scripts</div><div class="lista" id="sl"></div></div>' +
        '<div class="d-cp"><div class="d-cpt" id="so-t"></div><div class="saida d-poco" id="so"></div><div class="regua-scr" id="sg"></div><div class="estado-scr d-led" id="se"></div>' + acoes + '</div></div>'
      : '<div class="scr"><div class="lista" id="sl"></div><div><div class="saida" id="so"></div><div class="regua-scr" id="sg"></div>' + acoes +
        '<div class="estado-scr" id="se"></div></div></div>';
    document.getElementById('si').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); acaoScript('enviar'); } e.stopPropagation(); });
    atualizarScripts();
  }
  function atualizarScripts() {
    const sl = document.getElementById('sl'); if (!sl) return;
    const lista = (d && d.scripts) || [];
    if (!ui.script && lista.length) ui.script = lista[0];
    const execs = (d && d.execucoes) || [];
    const p = peleDos(), letra = p ? letrasScripts(lista) : {};
    // DOS PC looks: the key letter of each script, underlined in the name (Cockpit) or on the right of the menu (DV/X)
    const rotulo = n => { const k = letra[n], i = k ? n.toUpperCase().indexOf(k) : -1; return i < 0 ? esc(n) : esc(n.slice(0, i)) + '<u>' + esc(n[i]) + '</u>' + esc(n.slice(i + 1)); };
    const soT = document.getElementById('so-t');
    if (soT) soT.textContent = (ui.script || 'no script') + (p === 'dvx' ? ' (local)' : '');
    sl.innerHTML = (lista.length ? lista.map(n => {
      const roda = execs.some(x => x.nome === n && x.fim == null);
      return '<button data-script="' + esc(n) + '" class="' + (n === ui.script ? 'sel' : '') + '">' + (p ? '<span class="d-n">' + rotulo(n) + '</span>' : esc(n)) + (roda ? '<span class="r">' + GIRO[quadro % 4] + '</span>' : '') + (p && letra[n] ? '<span class="d-lt">' + letra[n] + '</span>' : '') + '</button>';
    }).join('') : '<div>No scripts in .scripts</div>') +
      (execs.length ? '<div class="hist">Runs:</div>' + execs.slice().reverse().slice(0, 8).map(x => '<button data-exec="' + x.id + '">' + esc(x.nome) + ' ' + (x.fim == null ? '…' : x.codigo === 0 ? '✓' : '✗') + '</button>').join('') : '');
    const ex = execAtual();
    const so = document.getElementById('so');
    const noFim = so.scrollTop + so.clientHeight >= so.scrollHeight - 20;
    so.innerHTML = ex ? colorir(ex.saida || '') : '<span style="opacity:.6">Pick a script and press Run. The output shows up here, without opening a window.</span>';
    if (noFim) so.scrollTop = so.scrollHeight;
    const et = ex && etapas(ex.saida || '');
    document.getElementById('sg').innerHTML = et ? '[' + blocos(et.feito / et.total * 100, 24) + '] ' + et.feito + '/' + et.total : '';
    document.getElementById('se').textContent = ex ? (ex.fim == null ? 'running for ' + tempo(agora() - ex.inicio) : 'finished in ' + tempo(ex.fim - ex.inicio) + ', exit code ' + ex.codigo) : '';
  }
  function acaoScript(a) {
    const ex = execAtual();
    if (a === 'rodar' && ui.script) { ui.exec = null; vs.postMessage({ tipo: 'rodar', nome: ui.script }); }
    if (a === 'parar' && ex && ex.fim == null) vs.postMessage({ tipo: 'parar', id: ex.id });
    if (a === 'limpar') { ui.exec = null; vs.postMessage({ tipo: 'limpar' }); }
    if (a === 'enviar') {
      const i = document.getElementById('si');
      if (ex && ex.fim == null && i.value) { vs.postMessage({ tipo: 'responder', id: ex.id, texto: i.value }); i.value = ''; }
    }
  }

  // ---------- 5 system ----------
  function telaMaquina() {
    const m = (d && d.maquina) || { nucleos: [], mem: 0 };
    const s = sessao();
    const lin = (r, pct, txt, alerta) => '<div class="lin' + (alerta ? ' alerta' : '') + '"><span>' + r + '</span><span class="barra">' + blocos(pct, 16) + '</span><span>' + (txt == null ? pct + '%' : txt) + '</span></div>';
    let h = '<div class="cartoes"><div class="cartao"><h4> CPU (' + m.nucleos.length + ' cores) ' + q('cpu', 'CPU') + '</h4>' + m.nucleos.map((p, i) => lin('core ' + i, p)).join('') + '</div>';
    h += '<div class="cartao"><h4> MEMORY AND DISK ' + q('memdisco', 'Memory and disk') + '</h4>' + lin('RAM', m.mem, m.mem + '%', m.mem >= 90) + '<div style="opacity:.8">' + m.memTotalGb + ' GB total</div>' +
      (m.disco ? lin('disk', m.disco.pct, m.disco.pct + '%', m.disco.pct >= 90) + '<div style="opacity:.8">' + m.disco.livreGb + ' GB free</div>' : '') + '</div>';
    if (s) {
      const nomes = { five_hour: '5 hours', seven_day: '7 days', seven_day_opus: '7 days Opus', spend_limit: 'spend' };
      h += '<div class="cartao"><h4> CLAUDE ' + q('claude', 'Claude') + '</h4><div class="grande">' + (s.custo == null ? '--' : Number(s.custo).toFixed(2)) + ' <small style="font-size:.5em;color:#ccc">USD est.</small></div>' +
        lin('context', s.ctx || 0, s.ctx == null ? '--' : s.ctx + '%', (s.ctx || 0) >= 80) +
        (s.limites || []).map(l => lin(nomes[l.nome] || l.nome, Math.round(l.pct), Math.round(l.pct) + '%', l.pct >= 80)).join('') +
        '<div style="opacity:.8">' + mdl(s.modelo) + ' ' + esc(String(s.effort || '').toUpperCase()) + ' · mode ' + esc(s.modo || '') + '</div></div>';
    } else {
      h += '<div class="cartao"><h4> CLAUDE ' + q('claude', 'Claude') + '</h4><div>No session recorded in this project.</div></div>';
    }
    return h + '</div>';
  }

  // ---------- 6 context ----------
  const cont = () => (vivo() && vivo().continuidade) || null;
  // fraction of the context still left until automatic compaction (0 to 1), or null
  function folga() {
    const c = cont();
    if (!c || c.livre == null || !c.janela) return null;
    return c.livre / c.janela;
  }
  let bipou = false;
  function bipe() {
    try {
      const a = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.18].forEach(t => {
        const o = a.createOscillator(); const g = a.createGain();
        o.type = 'square'; o.frequency.value = 880; g.gain.value = 0.05;
        o.connect(g); g.connect(a.destination); o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.1);
      });
    } catch { /* no audio */ }
  }
  // context in use (%), the beep below 3% of headroom and the line about the handoff card (shared by every look)
  function usoContexto() { const c = cont(), s = sessao(); return s && s.ctx != null ? s.ctx : (c && c.janela && c.usados != null ? Math.round(100 * c.usados / c.janela) : null); }
  function vigiarFolga() {
    const f = folga(), critico = f != null && f < 0.03;
    if (critico && !bipou) { bipou = true; bipe(); }
    if (!critico) bipou = false;
    return critico;
  }
  const avisoFolga = (critico, pctUso) => critico ? 'Less than 3% left: rotate to a new tab now.' : (pctUso || 0) >= 85 ? 'Final handoff card written; rotation at the next pause.' : (pctUso || 0) >= 60 ? 'Handoff card already written.' : 'Comfortable headroom.';
  function telaContexto() {
    const c = cont();
    const s = sessao();
    const conv = (d && d.conversas) || { abertas: [], arquivadas: [] };
    const nf = n => n == null ? '--' : Number(n).toLocaleString('en-US');
    const lin = (r, pct, txt, alerta, larg) => '<div class="lin' + (alerta ? ' alerta' : '') + '"><span>' + r + '</span><span class="barra">' + blocos(pct, larg || 16) + '</span><span>' + txt + '</span></div>';
    let h = '<div class="cartoes">';

    // conversation map
    const caixas = [];
    for (const a of conv.arquivadas) caixas.push('<div class="no feito" title="closed at ' + new Date(a.fechada).toLocaleTimeString('en-GB') + '"><div class="t">' + esc(a.rotulo) + '</div><div class="m">archived</div></div>');
    conv.abertas.forEach((a, i) => {
      const ultima = i === conv.abertas.length - 1;
      caixas.push('<div class="no' + (a.ativa ? ' principal' : '') + '"><div class="t">' + esc(a.rotulo) + (a.ativa ? ' ●' : '') + '</div><div class="m">' + (a.ativa ? 'active' : 'open') + (ultima && s ? ' · ctx ' + (s.ctx == null ? '--' : s.ctx + '%') : '') + '</div></div>');
    });
    const ROT = { automatica: 'automatic', botao: 'button only' };
    h += '<div class="cartao" style="grid-column:1/-1"><h4> CONVERSATION MAP (' + conv.abertas.length + ' of ' + 3 + ' open) ' + q('cadeia', 'Conversation map') + '</h4>' +
      (caixas.length ? '<div class="cadeia">' + caixas.join('<span class="elo">─ handoff ─►</span>') + '</div>' : '<div>No Claude conversation open in a tab.</div>') +
      '<div class="acoes"><button class="b-rodar" data-r="rotacionar">► Rotate now to a new tab</button><button class="b-limpar" data-r="reabrir">Reopen closed conversation</button>' +
      '<span>' + (d && d.fichaPendente ? '<span style="color:#FFFF55">handoff card pending: goes into the next conversation</span>' : 'rotation ' + esc(ROT[d && d.rotacao] || (d && d.rotacao) || '')) + '</span></div></div>';

    // until compaction
    const pctUso = usoContexto();
    const critico = vigiarFolga();
    h += '<div class="cartao' + (critico ? ' alerta' : '') + '"><h4> UNTIL COMPACTION ' + q('compacta', 'Until compaction') + '</h4>' +
      '<div class="grande">' + nf(c && c.livre) + ' <small style="font-size:.5em;color:#ccc">tokens</small></div>' +
      lin('window', pctUso || 0, pctUso == null ? '--' : pctUso + '%', (pctUso || 0) >= 85) +
      (c && c.janela ? lin('reserve', 100 * (c.reserva || 0) / c.janela, Math.round(100 * (c.reserva || 0) / c.janela) + '%') : '') +
      '<div style="color:' + (critico ? '#FF5555' : (pctUso || 0) >= 75 ? '#FFAA00' : '#ccc') + '">' + avisoFolga(critico, pctUso) + '</div></div>';

    // cache
    h += '<div class="cartao"><h4> CACHE ' + q('cache', 'Cache') + '</h4>' +
      (c && c.cacheRodada != null ? lin('this turn', c.cacheRodada, c.cacheRodada + '%') + lin('session', c.cacheSessao || 0, (c.cacheSessao || 0) + '%') : '<div>Waiting for the first turn.</div>') +
      '<div style="opacity:.85">High cache: cheaper and faster turns.</div></div>';

    // what fills the context
    const cats = (c && c.categorias) || [];
    const totalUsado = cats.reduce((n, x) => n + x.tokens, 0) || 1;
    h += '<div class="cartao"><h4> WHAT FILLS THE CONTEXT ' + q('ocupa', 'What fills the context') + '</h4>' +
      (cats.length ? cats.slice().sort((a, b) => b.tokens - a.tokens).slice(0, 7).map(x => lin(esc(x.nome).slice(0, 14), 100 * x.tokens / totalUsado, Math.round(100 * x.tokens / totalUsado) + '%', false, 12)).join('') : '<div>Waiting for the first turn.</div>') + '</div>';

    // memory budget
    h += '<div class="cartao"><h4> MEMORY (BUDGET) ' + q('orcamento', 'Memory budget') + '</h4>' + ((d && d.orcamento) || []).map(o => {
      if (o.valor == null) return lin(o.nome, 0, '--');
      const pct = Math.round(100 * o.valor / o.teto);
      const txt = o.unidade === 'bytes' ? (o.valor / 1024).toFixed(1) + ' KB' : o.valor + ' lines';
      return lin(o.nome, Math.min(100, pct), txt, pct > 100);
    }).join('') + (((d && d.orcamento) || []).some(o => o.valor != null && o.valor > o.teto) ? '<div style="color:#FFAA00">Over the limit: ask for /m80-faxina.</div>' : '<div style="opacity:.85">Within budget.</div>') + '</div>';

    // tabs and VS Code
    const lim = conv.limiteAbas || 10;
    const maxC = Number((d && d.config && d.config.maxConversas) || 3);
    h += '<div class="cartao"><h4> TABS AND VS CODE ' + q('abasvs', 'Tabs and VS Code') + '</h4>' +
      lin('conversations', 100 * conv.abertas.length / maxC, conv.abertas.length + ' of ' + maxC, conv.abertas.length > maxC) +
      lin('tabs', 100 * (conv.totalAbas || 0) / lim, (conv.totalAbas || 0) + ' of ' + lim, (conv.totalAbas || 0) > lim) +
      (d && d.memoriaCode != null ? lin('memory', Math.min(100, 100 * d.memoriaCode / 8), String(d.memoriaCode) + ' GB', d.memoriaCode > 6) : '') + '</div>';

    // history
    h += '<div class="cartao"><h4> HISTORY ' + q('historico', 'History') + '</h4>' +
      '<div>Compactions in this conversation: <span style="color:#FFFF55">' + ((c && c.compactacoes) || 0) + '</span></div>' +
      '<div>Last handoff card: <span style="color:#FFFF55">' + (c && c.ultimaFicha ? new Date(c.ultimaFicha).toLocaleTimeString('en-GB') : 'none') + '</span></div>' +
      '<div>Milestones reached: ' + (c && c.marcos && c.marcos.length ? c.marcos.map(m => m + '%').join(', ') : 'none') + '</div>' +
      '<div style="opacity:.85">Handoff card in .sessions/continuidade.md</div></div>';
    return h + '</div>';
  }
  elC.addEventListener('click', e => {
    const b = e.target.closest('[data-r]');
    if (b) vs.postMessage({ tipo: b.dataset.r });
  });

  // ---------- animation: respects "reduce motion", but the user can turn it on ----------
  function podeAnimar() {
    const a = (d && d.animar) || 'sistema';
    if (a === 'sempre') return true;
    if (a === 'nunca') return false;
    return !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // ---------- map with log console and effect menu ----------
  const EFEITOS = [['nenhum', 'None']].concat(window.M80Mapa.efeitos());
  // the printer stopped being an effect: it became the fixed look of the console; anyone who had it saved falls back to the trash
  const efAtual = () => { const v = (d && d.efeito) || 'lixeira'; return EFEITOS.some(x => x[0] === v) ? v : 'lixeira'; };
  ui.filtro = ui.filtro || 'tudo';
  ui.pausa = false;
  let congelado = null;
  const impressas = new Set();
  let primeiraImpressao = true, ultimaAssinatura = '';
  function linhasConsole() {
    const L = [];
    const v = vivo();
    for (const e of ((v && v.eventos) || []).slice(-40)) {
      const h = new Date(e.ini).toLocaleTimeString('en-GB');
      const quem = (e.agente === 'principal' ? '' : '(' + e.agente.slice(0, 6) + ')') + e.tool;
      L.push({ t: e.ini, tipo: 'ferr', tool: e.tool,
        cols: [quem, e.detalhe || '', e.fim == null ? '--:--' : tempo(e.fim - e.ini), e.fim == null ? '...' : e.ok === false ? 'ERROR' : 'OK'], txt: h + ' [motor] ' + (e.agente === 'principal' ? '' : '(' + e.agente.slice(0, 6) + ') ') + e.tool + (e.detalhe ? ' ▸ ' + e.detalhe : '') + (e.fim == null ? ' …' : e.ok === false ? ' ✗' : ' ✓') });
    }
    for (const l of (d && d.logs) || []) {
      // internal noise from the Claude panel: render measurements and webview message echo
      if (/\[DEBUG\]|Received message from webview/.test(l)) continue;
      const m =l.match(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)\.\d+ \[(\w+)\] (.*)$/);
      const nivel = m ? m[3].toLowerCase() : 'info';
      const corpo = m ? m[4].replace(/^From claude: \S+ /, '') : l;
      const aviso = /warn|error/i.test(nivel) || /\[(WARN|ERROR)\]/.test(corpo);
      const quando = m ? Date.parse(m[1] + 'T' + m[2]) : 0;
      L.push({ t: quando, tipo: aviso ? 'aviso' : 'claude', cols: [aviso ? 'WARNING' : 'CLAUDE', corpo, m ? m[2].slice(0, 5) : '', ''], txt: (m ? m[2] : '') + ' [claude] ' + corpo });
    }
    for (const x of errosTela) L.push({ t: Date.now(), tipo: 'aviso', cols: ['WARNING', x, '', ''], txt: x });
    L.sort((a, b) => a.t - b.t);
    return L.filter(x => ui.filtro === 'tudo' || (ui.filtro === 'ferr' && x.tipo === 'ferr') || (ui.filtro === 'claude' && x.tipo === 'claude') || (ui.filtro === 'aviso' && x.tipo === 'aviso')).slice(-120);
  }
  // The frame (effect menu, button, console bar) is mounted once; the 1 s cycle only swaps
  // the map body and the console lines. Remounting everything closed the open <select> and swallowed clicks.
  function montarMapa(lay) {
    // v3: territorial Map, arcade window and themes come from the monitor-mapa.js module (ported from the prototype)
    // effect, shape and animations live in the Settings tab; here only the notice when animations are off
    elC.innerHTML = '<div class="mapa-cons"><div class="mapa-area" id="mapa-area">' +
      '<div class="ef-menu" id="b-anim-aviso" hidden>Animations turned off by Windows. <button data-anim="sempre" class="b-rodar">▶ turn animations on</button></div>' +
      '<div id="mapa-v3"></div>' + q('mapa', 'Map').replace('class="q"', 'class="q q-mapa"') + '</div>' +
      // console in dot-matrix printer format: head bar + striped continuous form
      '<div class="cons"><div class="cons-barra" id="cons-barra"></div><div class="cabeca" id="cabeca"><span class="agulha"></span></div><div class="cons-linhas formulario" id="cl"></div></div></div>';
    window.M80Mapa.montar(document.getElementById('mapa-v3'), lay || 'sinotico');
    // DOS PC looks: the Map "?" goes into the Map title strip, so it covers neither the window beside the Map nor its title
    const tt = peleDos() && document.querySelector('#mapa-v3 .cy-tt'), qm = elC.querySelector('.q-mapa');
    if (tt && qm) tt.insertBefore(qm, tt.lastElementChild);
    // Touch 150: at the end of the last line of the Map, empty in the four drawings
    const at = document.querySelector('#mapa-v3 .area.touch'); if (at && qm) at.appendChild(qm);
  }
  function atualizarMapa() {
    const ligado = podeAnimar();
    document.getElementById('b-anim-aviso').hidden = ligado;
    window.M80Mapa.animar(ligado);
    window.M80Mapa.escolherEfeito(efAtual());
    window.M80Mapa.atualizar(d);
    // validation log: on every change, what the motor recorded and what the view shows (.sessions/m80-mapa.log)
    try {
      const vivo = d.vivo || {}, evs = vivo.eventos || [];
      const linha = { motor: { estado: (vivo.sessao || {}).estado || '', eventos: evs.length, semFim: evs.filter(e => e.fim == null).map(e => e.tool + '#' + e.id) }, painel: window.M80Mapa.resumo() };
      const chave = JSON.stringify(linha);
      if (chave !== ultimoLogMapa) { ultimoLogMapa = chave; vs.postMessage({ tipo: 'logMapa', linha }); }
    } catch (e) { /* the log never takes the tab down */ }
    // the Log "?" stays out of the innerHTML redone every second (otherwise it would lose focus)
    const barra = document.getElementById('cons-barra');
    if (!barra.querySelector('[data-h]')) barra.innerHTML = '<span id="cons-filtros" style="display:contents"></span>' + q('log', 'Log');
    document.getElementById('cons-filtros').innerHTML = [['tudo', 'All'], ['ferr', 'Tools'], ['claude', 'Claude'], ['aviso', 'Warnings']].map(([k, n]) => '<button data-filtro="' + k + '" class="' + (ui.filtro === k ? 'on' : '') + '">' + n + '</button>').join('') +
      '<button data-filtro="pausa" class="' + (ui.pausa ? 'on' : '') + '">' + (document.body.dataset.cyber === 'touch' ? (ui.pausa ? 'Resume' : 'Pause') : ui.pausa ? '▶ resume' : '⏸ pause') + '</button>';
    const L = ui.pausa && congelado ? congelado : linhasConsole();
    if (!ui.pausa) congelado = L;
    const cl = document.getElementById('cl');
    // only reprints when some line changes; redrawing every second would cut the typing in the middle
    const s0 = sessao();
    const assinatura = L.map(x => x.t + '|' + x.txt).join('\n') + '|' + (s0 && s0.estado);
    if (assinatura === ultimaAssinatura && cl.childElementCount) return;
    ultimaAssinatura = assinatura;
    // Data-center report as fixed-width running text: no. · tool · detail · duration · status.
    // New lines do not appear ready: they join the queue and the head prints letter by letter (imprimir()).
    // Same as the prototype: running text with "by hand" spacing. Tool in 7 columns (a longer name pushes the rest),
    // detail width varies a little from line to line; so duration and OK come out slightly crooked.
    // Dark ink everywhere; only the tool name, ERROR and WARNING come out in color.
    const larg = colunasPapel(cl);
    const dW = Math.max(14, Math.min(30, larg - 30));
    const minimo = (v, n) => String(v) + ' '.repeat(Math.max(1, n - String(v).length));
    let num = 0;
    const papel = L.filter(x => !(x.cols && x.cols[3] === '...')).map(x => {
      const c = x.cols || ['', x.txt, '', ''];
      const n = x.tipo === 'ferr' ? String(++num).padStart(4, '0') : '    ';
      c[0] = c[0].length > 14 ? c[0].slice(0, 13) + '…' : c[0];
      const larg = Math.max(4, dW - Math.max(0, c[0].length - 7)); // a long "(subagent)Tool" takes room from the detail
      const det = String(c[1]).slice(0, larg);
      const folga = (det.length + c[0].length) % 3; // 0 to 2 extra spaces: the slight misalignment of the prototype
      const inicio = n + '  ' + minimo(c[0], 7) + ' ';
      const txt = inicio + minimo(det, larg + folga) + (c[2] ? '  ' + c[2] : '') + (c[3] ? '  ' + c[3] : '');
      const segs = [];
      if (x.tipo === 'ferr') segs.push([n.length + 2, n.length + 2 + c[0].length, 'tk-' + classeFerr(x.tool).slice(2)]);
      if (c[3] === 'ERROR') segs.push([txt.length - 5, txt.length, 'tk-erro']);
      return { k: x.t + '|' + x.txt, cls: 'c-' + x.tipo, title: x.txt, txt, segs, col: [n, x.tool || c[0], String(c[1]), c[3] || c[2] || ''] };
    });
    // Touch 150: the actions still running close the list with RUN (the other looks print an action when it ends)
    correndo = document.body.dataset.cyber === 'touch' ? L.filter(x => x.cols && x.cols[3] === '...').map((x, i) => ({ cls: 'c-ferr', title: x.txt, txt: '', col: [String(num + i + 1).padStart(4, '0'), x.tool, String(x.cols[1]), 'RUN'] })) : [];
    // end of turn: cut line with the total, as in the prototype
    const s = sessao();
    const nFerr = L.filter(x => x.tipo === 'ferr').length;
    if (s && s.estado === 'pronto' && nFerr)
      papel.push({ k: 'corte|' + nFerr + '|' + (L.length ? L[L.length - 1].t : 0), cls: 'corte', title: '', segs: [], txt: '- '.repeat(20) + ' TOTAL ' + nFerr + ' ACTIONS' });
    // on the first read, with animation off or when switching filter, the paper comes out ready, with no queue
    const semFila = primeiraImpressao || !podeAnimar() || ui.filtro !== filtroImpresso;
    filtroImpresso = ui.filtro;
    if (d) primeiraImpressao = false; // before data arrives it does not count: the opening history comes out ready
    for (const p of papel) {
      if (impressas.has(p.k) || (digitando && digitando.k === p.k) || filaPapel.some(q => q.k === p.k)) continue;
      if (semFila) impressas.add(p.k); else filaPapel.push(p);
    }
    linhasPapel = papel;
    montarPapel();
  }
  // paper width in characters, measured with the font itself
  let larguraCar = 0;
  function colunasPapel(cl) {
    if (!larguraCar) { const s = document.createElement('span'); s.className = 'cln'; s.style.position = 'absolute'; s.style.visibility = 'hidden'; s.textContent = 'M'.repeat(40); cl.appendChild(s); larguraCar = s.getBoundingClientRect().width / 40 || 9; s.remove(); }
    return Math.max(40, Math.floor((cl.clientWidth - 24) / larguraCar));
  }
  let correndo = [], filaPapel = [], digitando = null, linhasPapel = [], filtroImpresso = null;
  // line text up to 'ate' characters, colored only on the marked spans (tool name, ERROR)
  function pintar(p, ate) {
    if (p.col && document.body.dataset.cyber === 'touch') { let r = ate >= p.txt.length ? 1e9 : ate; const tinta = p.cls === 'c-ferr' ? window.M80Mapa.touch().tinta(p.col[1]) : ''; return p.col.map((c, i) => { const s = c.slice(0, Math.max(0, r)); r -= c.length; return '<span' + (i === 1 && tinta ? ' style="color:' + tinta + '"' : '') + '>' + esc(s) + '</span>'; }).join(''); }
    let h = '', i = 0;
    for (const [a, b, cls] of (p.segs || []).slice().sort((x, y) => x[0] - y[0])) {
      if (a >= ate) break;
      h += esc(p.txt.slice(i, a)) + '<span class="' + cls + '">' + esc(p.txt.slice(a, Math.min(b, ate))) + '</span>';
      i = Math.min(b, ate);
    }
    return h + esc(p.txt.slice(i, ate));
  }
  function montarPapel() {
    const cl = document.getElementById('cl'); if (!cl) return;
    const prontas = linhasPapel.filter(p => impressas.has(p.k));
    const tq = document.body.dataset.cyber === 'touch' ? ' tq-l' : '';
    let h = prontas.map(p => '<div class="cln ' + p.cls + (p.col ? tq : '') + (tq && p.col && p.col[3] === 'ERROR' ? ' tq-er' : '') + '" title="' + esc(p.title) + '">' + pintar(p, p.txt.length) + '</div>').join('');
    if (digitando) h += '<div class="cln ' + digitando.cls + (digitando.col ? tq : '') + '" id="dig">' + pintar(digitando, digitando.pos) + '<span class="cursor">▌</span></div>';
    else if (!prontas.length) h = '<div class="cln c-claude">No lines yet.<span class="cursor">▌</span></div>';
    else h = h.replace(/<\/div>$/, '<span class="cursor">▌</span></div>');
    if (tq) h += correndo.map(p => '<div class="cln c-ferr tq-l tq-run" title="' + esc(p.title) + '">' + pintar(p, 0) + '</div>').join('');
    cl.innerHTML = h;
    cl.style.marginTop = ''; // Touch 150: the list holds whole 23 px rows only, so the first line is never cut in half
    const sobra = tq ? cl.clientHeight % 23 : 0; if (sobra) cl.style.marginTop = sobra + 'px';
    if (!ui.pausa) cl.scrollTop = cl.scrollHeight;
    if (impressas.size > 600) { impressas.clear(); linhasPapel.forEach(p => impressas.add(p.k)); }
  }
  // the print head: one character every 30 ms (several at once if the queue grows); the paper moves up on each line
  setInterval(() => {
    if (ui.aba !== 'mapa') return;
    const cab = document.querySelector('#cabeca .agulha');
    if (!digitando) {
      if (!filaPapel.length) return;
      digitando = Object.assign({ pos: 0 }, filaPapel.shift());
      montarPapel();
    }
    const passo = filaPapel.length > 6 ? 6 : filaPapel.length > 2 ? 3 : 1;
    digitando.pos = Math.min(digitando.txt.length, digitando.pos + passo);
    const el = document.getElementById('dig');
    if (el) el.innerHTML = pintar(digitando, digitando.pos) + '<span class="cursor">▌</span>';
    if (cab) cab.style.left = 'calc(' + (digitando.pos / Math.max(1, digitando.txt.length) * 100) + '% - ' + (digitando.pos / Math.max(1, digitando.txt.length) * 30) + 'px)';
    if (digitando.pos >= digitando.txt.length) { impressas.add(digitando.k); digitando = null; montarPapel(); }
  }, 30);
  elC.addEventListener('click', e => {
    const f = e.target.closest('[data-filtro]');
    if (f) { if (f.dataset.filtro === 'pausa') ui.pausa = !ui.pausa; else ui.filtro = f.dataset.filtro; desenhar(true); return; }
    const a = e.target.closest('[data-anim]');
    if (a) vs.postMessage({ tipo: 'animar', valor: a.dataset.anim });
  });
  // switching the effect immediately shows a preview with three sample blocks, without waiting for a tool to finish
  elC.addEventListener('change', e => {
    if (!(e.target && e.target.id === 'ef-sel')) return;
    const v = e.target.value;
    vs.postMessage({ tipo: 'efeito', valor: v });
    if (d) d.efeito = v;
    previa(v);
  });
  function previa(v) {
    if (!podeAnimar() || v === 'nenhum') return;
    window.M80Mapa.previa(v);
  }

  // ---------- effects when a tool finishes ----------
  const vistosFim = new Set();
  let primeiraLeitura = true;
  function detectarFins() {
    const v = vivo();
    const evs = ((v && v.eventos) || []).filter(e => e.agente === 'principal' && e.fim != null);
    // the motor restarts the event numbering every turn: the key needs the start time
    const chave = e => e.id + '@' + e.ini;
    const novos = evs.filter(e => !vistosFim.has(chave(e)));
    novos.forEach(e => vistosFim.add(chave(e)));
    const ef = efAtual();
    if (primeiraLeitura) { primeiraLeitura = false; return; }
    if (ui.aba !== 'mapa' || !podeAnimar()) return;
    novos.slice(-3).forEach(e => window.M80Mapa.fim(e, ef));
  }
  // ---------- pop-up for the task in progress ----------
  let statusAntes = null;
  const fila = [];
  function detectarTarefas() {
    const ts = (d && d.tarefas) || [];
    const agora = {}; ts.forEach(t => { agora[t.id] = t.status; });
    if (statusAntes) {
      for (const t of ts) {
        const antes = statusAntes[t.id];
        if (t.status === 'in_progress' && antes !== 'in_progress') popup(t, false);
        else if (t.status === 'completed' && antes && antes !== 'completed') popup(t, true);
      }
    }
    statusAntes = agora;
  }
  function popup(t, feita) {
    let j = document.getElementById('pop');
    if (!j) { document.body.insertAdjacentHTML('beforeend', '<div id="pop" class="pop"></div><div id="filapop" class="filapop"></div>'); j = document.getElementById('pop'); }
    const ts = (d && d.tarefas) || [];
    const feitas = ts.filter(x => x.status === 'completed').length;
    j.innerHTML = '<div class="pop-t"><span>TASK #' + esc(t.id) + (feita ? ' · DONE' : ' · IN PROGRESS') + '</span><span>■</span></div>' +
      '<div class="pop-c"><div class="pop-a">' + esc(feita ? t.assunto : (t.ativo || t.assunto)) + '</div>' + (feita ? '' : '<div class="pop-d">' + esc(t.assunto) + '</div>') +
      '<div>list [' + blocos(100 * feitas / Math.max(1, ts.length), 16) + '] ' + feitas + '/' + ts.length + '</div></div>' + (feita ? '<div class="carimbo">DONE</div>' : '');
    j.classList.remove('aberta'); void j.offsetWidth; j.classList.add('aberta');
    clearTimeout(j._t);
    j._t = setTimeout(() => {
      j.classList.remove('aberta');
      fila.push((feita ? '✓ #' : '… #') + t.id);
      while (fila.length > 5) fila.shift();
      document.getElementById('filapop').innerHTML = fila.map(x => '<div class="' + (x[0] === '✓' ? 'feito' : '') + '">' + esc(x) + '</div>').join('');
    }, feita ? 3500 : 6000);
  }

  // ---------- Savings ----------
  // prices per million tokens (official claude-api reference, table of 2026-11-03)
  // Haiku 5.5: the reference has no cache-read price, so it stays out of the cache calculation
  const PRECO = { opus: { e: 4, s: 20, c: 0.2 }, sonnet: { e: 2, s: 10, c: 0.1 }, haiku: { e: 0.1, s: 0.5, c: null } };
  // the savings of the session (shared by every look)
  function calcEconomia() {
    const c = cont() || {};
    const pm = c.porModelo || {};
    const r = d && d.rtk;
    // cache: each token read from the cache cost the read price instead of the input price
    let cacheTok = 0, cacheUsd = 0, rotUsd = 0, rodadas = 0;
    const porRod = {};
    for (const [m, t] of Object.entries(pm)) {
      const p = PRECO[m]; if (!p) continue;
      cacheTok += t.cacheLido;
      if (p.c != null) cacheUsd += t.cacheLido * (p.e - p.c) / 1e6;
      rodadas += t.rodadas; porRod[m] = t.rodadas;
      if (m !== 'opus') rotUsd += (t.entrada * (PRECO.opus.e - p.e) + t.saida * (PRECO.opus.s - p.s) + (p.c != null ? t.cacheLido * (PRECO.opus.c - p.c) : 0)) / 1e6;
    }
    const rtkUsd = r && r.poupados ? r.poupados * PRECO.opus.e / 1e6 : 0;
    return { c, pm, r, cacheTok, cacheUsd, rotUsd, rodadas, porRod, rtkUsd, total: cacheUsd + rotUsd + rtkUsd };
  }
  function telaEconomia() {
    const { c, r, cacheTok, cacheUsd, rotUsd, rodadas, porRod, rtkUsd, total } = calcEconomia();
    const usd = n => '$' + n.toFixed(2);
    const lin = (rot, pct, txt) => '<div class="lin"><span>' + rot + '</span><span class="barra">' + blocos(pct, 14) + '</span><span>' + txt + '</span></div>';
    const s = sessao();
    let h = '<div class="cartoes">';
    h += '<div class="cartao"><h4> TOTAL SAVED THIS SESSION ' + q('total', 'Total saved') + '</h4><div class="grande">' + usd(total) + '</div><div>cache ' + usd(cacheUsd) + ' · router ' + usd(rotUsd) + ' · rtk ' + usd(rtkUsd) + '</div>' +
      (s && s.custo != null ? '<div>session cost: ' + usd(Number(s.custo)) + ' (Claude estimate)</div>' : '') + '<div style="opacity:.75">estimate with the official prices of 2026-11-03</div></div>';
    h += '<div class="cartao"><h4> RTK: COMMAND OUTPUT ' + q('rtk', 'RTK') + '</h4>' + (r ? '<div class="grande">' + Number(r.poupados || 0).toLocaleString('en-US') + ' <small style="font-size:.5em">tokens</small></div>' + lin('savings', r.pct || 0, String(r.pct) + '%') + '<div>' + r.comandos + ' commands (all sessions)</div>' + (r.top || []).slice(0, 4).map(t => '<div style="opacity:.85">' + esc(t.cmd.slice(0, 22)) + ' · ' + t.poupados + ' tok</div>').join('') : '<div>No rtk reading yet.</div>') + '</div>';
    h += '<div class="cartao"><h4> PROMPT CACHE ' + q('cacheprompt', 'Prompt cache') + '</h4><div class="grande">' + (cacheTok / 1000).toFixed(0) + 'k <small style="font-size:.5em">read from cache</small></div>' + lin('hit rate', c.cacheSessao || 0, (c.cacheSessao || 0) + '%') + '<div>cache reads cost 5% of normal input</div></div>';
    h += '<div class="cartao"><h4> MODEL ROUTER ' + q('roteador', 'Model router') + '</h4>' + (rodadas ? Object.entries(porRod).map(([m, n]) => lin(m, 100 * n / rodadas, Math.round(100 * n / rodadas) + '%')).join('') + '<div>' + rodadas + ' turns measured this session</div>' : '<div>Waiting for measured turns.</div>') + '</div>';
    return h + '</div>';
  }

  // ---------- About: BIOS SYSTEM INFO (proposal C approved in the mockup 2026-11-22-aba-sobre.html) ----------
  // Versions and states come from d.sobre (read by the extension from the installed files); what could not be checked shows "—".
  const HOOKS_DESC = { 'iniciar-projeto': 'sets up the new project', 'continuidade': 'injects the handoff card', 'verificar-afirmacoes': 'blocks claims without proof', 'portao-tarefa': 'task only closes with a test', 'guardiao-regras': 'commit, push and delete only on request' };
  // the values of /m80-mode and /m80-bar are command arguments: they do not change
  const CMDS = [['/m80-mode', 'auto · economico · normal · maximo · fixo'], ['/m80-status', 'the router decision'], ['/m80-bar', 'dbase · scoreboard · lotus · turbo · medidor'], ['/m80-handoff', 'writes the handoff card now'], ['/m80-continue', 'moves to a new conversation'], ['/m80-cleanup', 'cleans up the memory budget']];
  const vers = () => { const s = (d && d.sobre) || {}; return { tpl: s.tpl || '—', ext: s.ext || '—', motor: s.motor || '—' }; };
  function kv(k, v, e) { return '<div class="kv"><span class="k">' + esc(k) + '</span><span class="pt"></span><span class="v">' + esc(v) + '</span>' + (e !== undefined ? '<span class="e ' + (e === true ? 'ok' : 'av') + '">' + (e === true ? '[OK]' : e === false ? '[--]' : '—') + '</span>' : '') + '</div>'; }
  // ASCII lettering of the SDSF 3270 mockup (telaAbout), on top of the About in every look (decided on 2026-12-02)
  const LOGO_M80 = ["  __  __  ___   ___    __  __        _        __"," |  \\/  |( _ ) / _ \\  |  \\/  | __ _ (_) _ _  / _| _ _  __ _  _ __   ___"," | |\\/| |/ _ \\| (_) | | |\\/| |/ _` || || ' \\|  _|| '_|/ _` || '  \\ / -_)"," |_|  |_|\\___/ \\___/  |_|  |_|\\__,_||_||_||_||_|  |_|  \\__,_||_|_|_|\\___|"];
  // C64 looks: the yellow (theme) bar under the About, with each look's line from the approved mockup (2026-12-05)
  const RODAPE_C64 = { dicopy: () => 'COPY FROM DISK DRIVE 08 TO 11', machmon: () => '**** COMMODORE 64 BASIC V2 ****  64K RAM SYSTEM  38911 BASIC BYTES FREE', sector: () => '00, OK,00,00',
    raster: V => 'M80 PRESENTS ... MAINFRAME ' + V.ext + ' ... CODE BY CLAUDE ... MUSIC BY SID ...', drive1541: () => '73, CBM DOS V2.6 1541,00,00',
    // DOS PC looks (2026-12-13): the About window line of each mockup (DV/X: the title bar of the About window; Cockpit: the LED marquee)
    dvx: V => 'A  About · M80 DV/X Workstation · X Workstation look for VS Code · Extension ' + V.ext + ' · m80-motor ' + V.motor,
    cockpit: V => 'M80 Disk Cockpit 486 · M80 Mainframe ' + V.ext + ' · m80-motor ' + V.motor + ' · ready for the next disk',
    touch: V => 'M80 Touch 150 · M80 Mainframe ' + V.ext + ' · m80-motor ' + V.motor + ' · select an application and type a request' };
  // ---------- Help: settings and commands (proposal A approved in the mockup 2026-12-12-paineis-escolha-help.html) ----------
  const AJUDA_CONFIG = [
    ['CLAUDE LAYOUT', [['m80.claudeLayout', 'claudeLayout', 'motorPanel', 'inverted (1): the typing box on top, the newest request and its answer right under it, the history below. motorPanel (3): Claude\'s usual order, with the M80 "current answer" panel above the typing box. Switching opens a new conversation; what is running finishes first and everything is saved in the continuity note.']]],
    ['RUN CONTROL', [['▶ ⏸ ⏹', 'controle', 'bar', '⏸ PAUSE cuts the running answer at once and holds every next action until ▶ PLAY. ▶ PLAY resumes where it stopped. ⏹ STOP stops everything (answer, subagents, background tasks) and reports what already ran and what was cut in the middle, dangerous actions first.']]],
    ['CONVERSATIONS', [['m80.rotacao', 'rotacao', 'automatica', 'How a full conversation moves to a new one.'], ['m80.maxConversas', 'maxConversas', '3', 'Claude conversations kept open in tabs.']]],
    ['LOOK', [['m80.aparencia', 'aparencia', 'manifest'], ['m80.barra', 'barra', 'auto'], ['m80.temaClaude', 'temaClaude', 'manual']]],
    ['CONSOLE', [['m80.monitor.layout', 'layout', 'sinotico'], ['m80.monitor.arcade', 'arcade', 'shown'], ['m80.efeitos.animar', 'animar', 'sistema']]],
  ];
  const AJUDA_CMDS = [['▶ ⏸ ⏹', 'play · pause · stop (bar)'],
    ['/m80-mode', 'model router'], ['/m80-status', 'router decision'], ['/m80-bar', 'bar style'], ['/m80-handoff', 'writes the note now'], ['/m80-continue', 'new conversation'], ['/m80-cleanup', 'memory budget']];
  function telaAjuda() {
    const c = (d && d.config) || {};
    const desc = t => '<div class="aj-d">' + esc(t) + '</div>';
    const esq = AJUDA_CONFIG.map(([sec, itens]) => '<h3>' + sec + '</h3>' + itens.map(([k, campo, padrao, t]) => kv(k, String(c[campo] != null ? c[campo] : padrao)) + (t ? desc(t) : '')).join('')).join('');
    const dir = '<h3>COMMANDS (type in Claude)</h3>' + AJUDA_CMDS.map(([k, v]) => kv(k, v)).join('') +
      desc('/m80-cleanup (was /m80-faxina) measures the files loaded in every conversation and proposes what to trim; you approve item by item.') +
      '<h3>FILES (.sessions)</h3>' + desc('m80-layout.json · m80-troca.json · m80-stop.md · m80-motor.log · continuidade.md');
    return '<div class="pc"><div class="bios-cab">M80 HELP  ·  SETTINGS AND COMMANDS  <small>' + (document.body.dataset.cyber === 'touch' ? 'tab keys: ' + ABAS.map(x => x[1] + ' ' + x[2]).join(' · ') : 'press the key in yellow to open a tab') + '</small></div>' +
      '<div class="bios"><div>' + esq + '</div><div class="c2">' + dir + '</div></div></div>';
  }
  function telaSobre() {
    const s = (d && d.sobre) || {};
    const V = vers();
    const hooks = s.hooks || [];
    const ag = s.agentes;
    const curto = n => n.length > 7 ? n.slice(0, 5) : n;
    const nEf = window.M80Mapa ? window.M80Mapa.efeitos().length : 0;
    const nLay = window.M80Mapa ? window.M80Mapa.layouts().length : 0;
    const docs = s.docs || {};
    const tecla = (k, f, rot) => '<span data-doc="' + k + '"' + (docs[k] ? '' : ' class="apag" title="file not found"') + '><b>' + f + '</b> ' + rot + '</span>';
    const hOk = hooks.filter(h => h.ok).length;
    return '<div class="pc">' +
      '<pre class="bios-cab m80-logo" aria-label="M80 Mainframe">' + LOGO_M80.map(esc).join('\n') + '</pre>' +
      '<div class="bios-cab">M80 SYSTEM INFO  ·  TEMPLATE ' + esc(V.tpl.toUpperCase()) + '  <small>(C) 1987-2026 M80 Software · M80 Mainframe extension console</small></div>' +
      '<div class="bios">' +
        '<div><h3>COMPONENTS ' + q('componentes', 'Components') + '</h3>' + kv('M80 Template', V.tpl, s.tplOk === true ? true : null) + kv('M80 Mainframe (extension)', V.ext, s.extOk === true ? true : null) +
          kv('m80-motor (plugin)', V.motor, s.motorOk == null ? null : s.motorOk) +
          kv('Looks', s.visuais ? 'F1–F' + s.visuais + ' · ' + s.visuais : '—', s.visuaisOk == null ? null : s.visuaisOk) +
          kv('Arcade 2600', nEf ? nEf + ' games' : '—', nEf ? true : null) + kv('Map views', nLay ? String(nLay) : '—', nLay ? true : null) +
          kv('Agents', ag && ag.length ? ag.map(curto).join(' · ') : '—', ag && ag.length ? true : null) + '</div>' +
        '<div class="c2"><h3>GLOBAL HOOKS  ·  ~/.claude/hooks/m80 ' + q('hooks', 'Global hooks') + '</h3>' + hooks.map(h => kv(h.nome, h.evento || '—', h.ok ? true : null)).join('') +
          '<h3 style="margin-top:4px">THIRD-PARTY ' + q('terceiros', 'Third-party') + '</h3><div class="linha">' + ((s.terceiros || []).length ? s.terceiros.map(t => '<span class="' + (t.ok ? '' : 'apag') + '">' + esc(t.nome) + '</span>').join(' · ') : '—') + '</div></div>' +
        '<div class="c3"><h3>COMMANDS ' + q('comandos', 'Commands') + '</h3>' + CMDS.map(c => kv(c[0], c[1].split(' · ')[0])).join('') +
          '<h3 style="margin-top:4px">KEYS ' + q('teclas', 'Keys') + '</h3>' + kv('Console', 'Ctrl+Alt+O') + '</div>' +
      '</div>' +
      '<div class="bios-pe">' + tecla('readme', 'F1', 'README') + tecla('changelog', 'F2', 'CHANGELOG') + tecla('motor', 'F3', 'motor/README') + '<span data-f10><b>F10</b> Settings</span>' +
        '<span class="sum dir">Template ' + esc(V.tpl) + ' · M80 Mainframe ' + esc(V.ext) + ' · m80-motor ' + esc(V.motor) + ' · ' + hOk + ' hooks · ' + (ag ? ag.length : '—') + ' agents</span></div>' +
      (RODAPE_C64[document.body.dataset.cyber] ? '<div class="c64-pe">' + esc(RODAPE_C64[document.body.dataset.cyber](V)) + '</div>' : '') +
    '</div>';
  }
  function marcaVersao() {
    const V = vers();
    return '<span class="marca"><span class="longo">M80 <b>' + esc(V.tpl) + '</b> · ext ' + esc(V.ext) + ' · motor ' + esc(V.motor) + '</span><span class="curto">' + esc(V.tpl) + '·' + esc(V.ext) + '·' + esc(V.motor) + '</span></span>';
  }
  const DOC_TECLA = { F1: 'readme', F2: 'changelog', F3: 'motor' };
  function irConfig() { ui.aba = 'config'; guardar(); desenhar(true); }

  // ---------- Settings: mounted once (selects are never recreated while open) ----------
  const VISUAIS = [['clipper', 'F1', 'Clipper Summer 87'], ['turbo', 'F2', 'Turbo Pascal 7'], ['norton', 'F3', 'Norton Commander 5'], ['fosforo', 'F4', 'Green Phosphor'], ['ambar', 'F5', 'dBase Amber'], ['laplink', 'F6', 'LapLink'], ['manifest', 'F7', 'Quarterdeck Manifest'], ['sdsf', 'F8', 'z/OS SDSF 3270'], ['neon', '', 'Neon District'], ['soc', '', 'SOC Watch'], ['red', '', 'Red Cell'], ['zero', '', 'Zero Trust'], ['cipher', '', 'Cipher Ledger'], ['dicopy', '', 'C64 Di-Copy'], ['machmon', '', 'C64 Mach Monitor'], ['sector', '', 'C64 Sector Editor'], ['raster', '', 'C64 Raster Demo'], ['drive1541', '', 'C64 Drive 1541'], ['dvx', '', 'DV/X Workstation'], ['cockpit', '', 'Disk Cockpit 486'], ['touch-a', '', 'Touch 150 · A Emulator'], ['touch-b', '', 'Touch 150 · B P31 Phosphor'], ['touch-c', '', 'Touch 150 · C Real Photo'], ['touch-1', '', 'Touch 150 · 1 Blue and Orange'], ['touch-2', '', 'Touch 150 · 2 One Color per Tool'], ['touch-3', '', 'Touch 150 · 3 Phosphor and Blue'], ['touch-4', '', 'Touch 150 · 4 Blue Screen'], ['touch-5', '', 'Touch 150 · 5 Paper'], ['graphite', '', 'Graphite'], ['midnight', '', 'Midnight'], ['daylight', '', 'Daylight'], ['porcelain', '', 'Porcelain'], ['forest', '', 'Forest'], ['dusk', '', 'Dusk'], ['ember', '', 'Ember'], ['ocean', '', 'Ocean'], ['contrast', '', 'Contrast'], ['mist', '', 'Mist']];
  // the theme name in VS Code is an identifier (workbench.colorTheme) and stays pt-BR; on screen, English
  const NOME_TEMA = [[/Fosforo Verde/, 'Green Phosphor'], [/Ambar dBase III/, 'dBase III Amber'], [/LapLink Papel Branco/, 'LapLink White Paper'], [/ Suave$/, ' Soft']];
  const nomeTema = n => NOME_TEMA.reduce((s, [re, en]) => s.replace(re, en), String(n || ''));
  // the look really active (id, with -suave on the Soft ones): from the VS Code theme; m80.visual only when the theme is not an M80 one
  const visualAtivo = c => (c && (c.ativo || c.visual)) || '';
  const opcoes = lista => lista.map(([k, n]) => '<option value="' + esc(k) + '">' + esc(n) + '</option>').join('');
  // ---------- Claude layout (plan 2026-12-19): one button per layout; the one in use is lit. The extension asks before switching ----------
  const LAYOUTS_CLAUDE = [['inverted', '1 · Single window, inverted'], ['motorPanel', '3 · Window + motor panel']];
  const layoutEmUso = () => { const v = d && d.config && d.config.claudeLayout; return v === 'inverted' ? 'inverted' : 'motorPanel'; };
  function botoesLayout(classe) {
    const u = layoutEmUso();
    return LAYOUTS_CLAUDE.map(([k, n]) => '<button data-layout="' + k + '" class="' + (classe ? classe + ' ' : '') + (k === u ? 'on' : '') + '" title="' + (k === u ? 'in use' : 'switch: opens a new conversation, nothing is lost') + '">' + (k === u ? '● ' : '► ') + n + (k === u ? ' (in use)' : '') + '</button>').join(' ');
  }
  function marcarLayout() {
    const u = layoutEmUso();
    elC.querySelectorAll('[data-layout]').forEach(b => {
      const on = b.dataset.layout === u, n = (LAYOUTS_CLAUDE.find(x => x[0] === b.dataset.layout) || [])[1];
      if (b.classList.contains('on') === on) return;
      b.classList.toggle('on', on); b.textContent = (on ? '● ' : '► ') + n + (on ? ' (in use)' : ''); b.title = on ? 'in use' : 'switch: opens a new conversation, nothing is lost';
    });
  }
  function montarConfig() {
    const c = (d && d.config) || {};
    elC.innerHTML = '<div class="cfg">' +
      '<div class="cartao"><h4> VS CODE LOOK ' + q('look', 'VS Code look') + '</h4><div class="cfg-vis">' +
        VISUAIS.map(([k, t, n]) => '<button class="vis" data-cmd="m80.visual.' + k + '" data-v="' + k + '"><span class="k">' + t + '</span> ' + n + '</button>').join('') +
        '</div><div class="cfg-linha"><button data-cmd="m80.alternarSuave">◐ toggle original / soft</button></div>' +
        '<div class="cfg-linha">Claude bar <select id="cfg-barra" data-cfg="barra">' + opcoes([['auto', 'Follows the look (auto)'], ['dbase', 'dBase'], ['turbo', 'Turbo'], ['medidor', 'Meter'], ['scoreboard', 'Scoreboard'], ['lotus', 'Lotus'], ['fosforo', 'Phosphor'], ['ambar', 'Amber'], ['papel', 'Paper'], ['sdsf', 'SDSF 3270'], ['neon', 'Neon'], ['soc', 'SOC'], ['red', 'Red Cell'], ['zero', 'Zero Trust'], ['cipher', 'Cipher'], ['dicopy', 'C64 Di-Copy'], ['machmon', 'C64 Mach Monitor'], ['sector', 'C64 Sector Editor'], ['raster', 'C64 Raster Demo'], ['drive1541', 'C64 Drive 1541'], ['dvx', 'DV/X Workstation'], ['cockpit', 'Disk Cockpit 486'], ['touch', 'Touch 150'], ['moderna', 'Modern']]) + '</select></div>' +
        '<div class="cfg-nota">The bar above the Claude message box. Follows the look: each look uses its own bar. /m80-bar in the chat does the same; the most recent choice wins.</div>' +
        '<div class="cfg-linha">Claude theme <span id="cfg-tclaude">' + [['acompanha', 'Follows the look'], ['manual', 'Leave as is']].map(([k, n]) => '<button data-cfgv="temaClaude" data-valor="' + k + '">' + n + '</button>').join('') + '</span></div>' +
        '<div class="cfg-nota">Follows the look: switching the look also switches the Claude terminal theme. Leave as is: the Claude theme stays as you chose it with /theme.</div><div class="cfg-nota" id="cfg-tema"></div></div>' +
      '<div class="cartao"><h4> MAP LAYOUT ' + q('layout', 'Map layout') + '</h4><select id="cfg-layout" data-cfg="monitor.layout">' + opcoes(window.M80Mapa.layouts()) + '</select>' +
        '<div class="cfg-nota">The game always has its own area; nothing covers the map. Default: Signal box panel.</div>' +
        '<div class="cfg-linha">Theme view <span id="cfg-vista">' + [['tema', 'Theme\'s own'], ['classica', 'Classic views']].map(([k, n]) => '<button data-cfgv="monitor.vista" data-valor="' + k + '">' + n + '</button>').join('') + '</span></div>' +
        '<div class="cfg-nota">SDSF 3270 and the Cyber themes bring their own Map view. Classic views uses the layout above instead.</div></div>' +
      '<div class="cartao"><h4> TOUCH 150 ' + q('touch', 'Touch 150') + '</h4><div class="cfg-linha">Palette <span id="cfg-tq-pal">' + [['touch-a', 'A · Emulator'], ['touch-b', 'B · P31 Phosphor'], ['touch-c', 'C · Real Photo'], ['touch-1', '1 · Blue and Orange'], ['touch-2', '2 · One Color per Tool'], ['touch-3', '3 · Phosphor and Blue'], ['touch-4', '4 · Blue Screen'], ['touch-5', '5 · Paper']].map(([k, n]) => '<button data-cmd="m80.visual.' + k + '" data-valor="' + k + '">' + n + '</button>').join('') + '</span></div>' +
        '<div class="cfg-linha">Map <span id="cfg-tq-map">' + window.M80Mapa.touch().mapas.map(([k, n]) => '<button data-cfgv="touch.map" data-valor="' + k + '">' + n + '</button>').join('') + '</span></div>' +
        '<div class="cfg-linha">Window <span id="cfg-tq-jan">' + window.M80Mapa.touch().janelas.map(([k, n]) => '<button data-cfgv="touch.window" data-valor="' + k + '">' + n + '</button>').join('') + '</span></div>' +
        '<div class="cfg-nota">For the Touch 150 looks. The palette button switches the VS Code look; Map and Window choose what the Map tab draws.</div></div>' +
      '<div class="cartao"><h4> CONSOLE SHAPE ' + q('shape', 'Console shape') + '</h4><select id="cfg-forma" data-cfg="monitor.forma">' + opcoes(window.M80Mapa.formas()) + '</select>' +
        '<div class="cfg-nota">Colors always come from the active theme. The shape changes borders, map, session marker, paper and effects. On Automatic, each M80 look uses its own.</div></div>' +
      '<div class="cartao"><h4> ARCADE ' + q('arcade', 'Arcade') + '</h4><div class="cfg-linha">Effect <select id="ef-sel">' + opcoes(EFEITOS) + '</select> <button data-testar class="b-rodar">▶ test</button> ' + q('jogo', 'selected game') + '</div>' +
        '<div class="cfg-linha">Arcade window in the Map <span id="cfg-arc">' + [['shown', 'Shown'], ['hidden', 'Hidden']].map(([k, n]) => '<button data-cfgv="monitor.arcade" data-valor="' + k + '">' + n + '</button>').join('') + '</span></div>' +
        '<div class="cfg-nota">Hidden: the Map takes the space of the game window. The preview below stays here so you can still test the games.</div>' +
        '<div class="cfg-linha">Window beside the Map <span id="cfg-jan">' + [['tema', 'Theme window'], ['arcade', 'Arcade']].map(([k, n]) => '<button data-cfgv="monitor.janela" data-valor="' + k + '">' + n + '</button>').join('') + '</span></div>' +
        '<div class="cfg-nota">The Cyber themes bring their own window (Ice Breaker, Threat Feed...). Arcade puts the games back.</div>' +
        '<div class="cfg-janela">' + window.M80Mapa.janela() + '</div></div>' +
      '<div class="cartao"><h4> ANIMATIONS ' + q('anim', 'Animations') + '</h4><div class="cfg-linha" id="cfg-anim">' +
        [['sistema', 'follow Windows'], ['sempre', 'always'], ['nunca', 'never']].map(([k, n]) => '<button data-cfgv="efeitos.animar" data-valor="' + k + '">' + n + '</button>').join('') +
        '</div><div class="cfg-nota" id="cfg-anim-nota"></div></div>' +
      '<div class="cartao"><h4> CLAUDE CONVERSATIONS ' + q('conv', 'Claude conversations') + '</h4><div class="cfg-linha">Rotation <select id="cfg-rot" data-cfg="rotacao">' + opcoes([['automatica', 'automatic (at 85%)'], ['botao', 'button only']]) + '</select></div>' +
        '<div class="cfg-linha">Open tabs <select id="cfg-max" data-cfg="maxConversas" data-num>' + opcoes([2, 3, 4, 5, 6, 7, 8].map(n => [String(n), n + ' conversations'])) + '</select></div>' +
        '<div class="cfg-linha"><button data-cmd="m80.rotacionar" class="b-rodar">► rotate to a new conversation now</button></div></div>' +
      '<div class="cartao"><h4> INSIDE CLAUDE ' + q('inside', 'Inside Claude') + '</h4><div class="cfg-nota">These live in the Claude plugin; type them in the chat:</div>' +
        '<div class="cfg-cmd"><b>/m80-bar</b> dbase · scoreboard · lotus · turbo · medidor<br><b>/m80-mode</b> model and effort per turn<br><b>/m80-cleanup</b> memory budget cleanup</div></div>' +
      '<div class="cartao"><h4> CLAUDE LAYOUT </h4><div class="cfg-nota">Switching opens a new conversation: what is running finishes first and everything is saved in the continuity note. Also in VS Code Settings: m80.claudeLayout.</div>' +
        '<div class="cfg-linha">' + botoesLayout('b-rodar') + '</div></div>' +
      '</div>';
  }
  function atualizarConfig() {
    const c = (d && d.config) || {};
    window.M80Mapa.aplicar(d); window.M80Mapa.animar(podeAnimar()); window.M80Mapa.escolherEfeito(efAtual());
    const marcar = (id, v) => { const el = document.getElementById(id); if (el && document.activeElement !== el && v != null && el.value !== String(v)) el.value = String(v); };
    marcar('cfg-barra', c.barra || 'auto'); marcar('cfg-forma', c.forma); marcar('cfg-layout', c.layout || 'sinotico'); marcar('ef-sel', efAtual()); marcar('cfg-rot', c.rotacao); marcar('cfg-max', c.maxConversas);
    const base = visualAtivo(c).replace(/-suave$/, '');
    document.querySelectorAll('.cfg-vis .vis').forEach(b => b.classList.toggle('on', b.dataset.v === base));
    document.querySelectorAll('#cfg-anim button').forEach(b => b.classList.toggle('on', b.dataset.valor === (c.animar || 'sistema')));
    document.querySelectorAll('#cfg-arc button').forEach(b => b.classList.toggle('on', b.dataset.valor === (c.arcade || 'shown')));
    document.querySelectorAll('#cfg-tclaude button').forEach(b => b.classList.toggle('on', b.dataset.valor === (c.temaClaude || 'manual')));
    document.querySelectorAll('#cfg-vista button').forEach(b => b.classList.toggle('on', b.dataset.valor === (c.vista || 'tema')));
    document.querySelectorAll('#cfg-jan button').forEach(b => b.classList.toggle('on', b.dataset.valor === (c.janela || 'tema')));
    for (const [id, v] of [['cfg-tq-pal', base], ['cfg-tq-map', c.touchMapa || 'applications'], ['cfg-tq-jan', c.touchJanela || 'charts']]) document.querySelectorAll('#' + id + ' button').forEach(b => b.classList.toggle('on', b.dataset.valor === v));
    marcarLayout();
    const t = window.M80Mapa.tema();
    document.getElementById('cfg-tema').textContent = 'Active: ' + (nomeTema(c.temaVSCode) || '—') + (/-suave$/.test(visualAtivo(c)) ? ' (soft)' : '') + ' · shape in use: ' + t.forma;
    document.getElementById('cfg-anim-nota').textContent = podeAnimar() ? 'Animating now.' : 'Stopped now: Windows asks for less motion. Choose "always" to turn it on.';
    if (document.getElementById('cfg-look')) atualizarSetup();
  }
  elC.addEventListener('click', e => {
    const lay = e.target.closest('[data-layout]'); if (lay) { vs.postMessage({ tipo: 'layout', valor: lay.dataset.layout }); return; }
    const cmd = e.target.closest('[data-cmd]'); if (cmd) { vs.postMessage({ tipo: 'comando', id: cmd.dataset.cmd }); return; }
    const cv = e.target.closest('[data-cfgv]'); if (cv) { vs.postMessage({ tipo: 'config', chave: cv.dataset.cfgv, valor: cv.dataset.valor }); return; }
    const doc = e.target.closest('[data-doc]'); if (doc) { vs.postMessage({ tipo: 'abrirDoc', qual: doc.dataset.doc }); return; }
    if (e.target.closest('[data-f10]')) { irConfig(); return; }
    if (e.target.closest('[data-testar]')) { const s = document.getElementById('ef-sel'); if (s) window.M80Mapa.previa(s.value); }
  });
  elC.addEventListener('change', e => {
    const s = e.target.closest('[data-cfg]'); if (!s) return;
    vs.postMessage({ tipo: 'config', chave: s.dataset.cfg, valor: s.hasAttribute('data-num') ? Number(s.value) : s.value });
  });

  // ---------- DOS PC looks (2026-12-13): every tab drawn as in the approved mockups ----------
  // DV/X: .code/prototipos/2026-12-13-maquete-desqview-x.html (array G); Cockpit: .code/prototipos/2026-12-13-maquete-vga-copy.html (array G).
  // Same data and the same actions as in the other looks (data-job, data-g, data-r, data-doc, data-f10, "?"); only the drawing changes.
  function peleDos() { const p = document.body.dataset.cyber; return p === 'dvx' || p === 'cockpit' ? p : null; }
  // DV/X numbered window: title bar with the number box, the title and the two buttons; the body class gives its color (d-dos, d-blk, d-wht, d-red)
  const dw = (n, t, corpo, cls, on, extra) => '<div class="d-w' + (on ? ' on' : '') + (extra ? ' ' + extra : '') + '"><div class="d-tb"><b>' + n + '</b><span class="d-t">' + t + '</span><span class="d-bt"><i></i><i></i></span></div><div class="d-bd' + (cls ? ' ' + cls : '') + '">' + corpo + '</div></div>';
  // Cockpit: khaki panel with the engraved title, black well, lamp, green counter, 7-segment digits
  const cp = (t, corpo, extra) => '<div class="d-cp' + (extra ? ' ' + extra : '') + '">' + (t ? '<div class="d-cpt">' + t + '</div>' : '') + corpo + '</div>';
  const poco = (corpo, extra) => '<div class="d-poco' + (extra ? ' ' + extra : '') + '">' + corpo + '</div>';
  const lampada = on => '<span class="d-lamp' + (on ? '' : ' off') + '"></span>';
  const contador = n => '<span class="d-cnt">' + esc(n) + '</span>';
  const seg7 = (txt, tam) => '<span class="d-seg" style="font-size:' + tam + 'px"><s>' + esc(String(txt).replace(/[0-9]/g, '8')) + '</s><span>' + esc(txt) + '</span></span>';
  const diag = (k, v) => '<div class="d-dg"><span>' + esc(k) + '</span><span>:</span><span>' + v + '</span></div>';
  const nbsp = (s, n) => esc(String(s).padEnd(n).slice(0, n)).replace(/ /g, '&nbsp;');
  // color of the Cockpit legend (same rule as the track map): Read, Write, Format, Verify, Analyse, Error
  const tipoDisco = e => e.ok === false ? 'err' : /^(Read|Grep|Glob)$/.test(e.tool) ? 'rd' : /^(Edit|Write|NotebookEdit)$/.test(e.tool) ? 'wr' : /^(Bash|PowerShell)$/.test(e.tool) ? 'fmt' : /^(Agent|Task)$|Handback/.test(e.tool) ? 'ver' : 'ana';
  const PALAVRA_DISCO = { rd: 'read OK', wr: 'written', fmt: 'formatted', ver: 'verified', ana: 'analysed', err: 'bad sector' };
  const curtoDos = e => { const s = String(e.detalhe || ''); return /^(Bash|PowerShell)$/.test(e.tool) ? s.replace(/^\s*cd\s+[^;&]+[;&]+\s*/, '') : s.split(/[\\/]/).filter(Boolean).pop() || s; };
  const segs = ms => (Math.max(0, ms) / 1000).toFixed(1) + 's';
  // each conversation is a window (DV/X: 1, 2, 3...) or a drive (Cockpit: A:, 1:, 2:...)
  function conversasDos() {
    const v = vivo(), evs = (v && v.eventos) || [], s = sessao();
    const L = [{ id: 'principal', nome: 'Claude (local)', vivo: !!(s && s.estado && s.estado !== 'pronto') }]
      .concat(((v && v.agentes) || []).map(a => ({ id: a.id, nome: a.nome || 'agent', vivo: a.status === 'running' || a.status === 'pending' })));
    return L.map((c, i) => Object.assign(c, { n: i < 9 ? String(i + 1) : String.fromCharCode(56 + i), drv: i ? i + ':' : 'A:', evs: evs.filter(e => e.agente === c.id) }));
  }
  // the key letter of each script: the first letter of the name that is not a tab key nor taken by another script
  function letrasScripts(lista) {
    const usadas = new Set(ABAS.map(a => a[1])), m = {};
    for (const n of lista) { const k = [...String(n).toUpperCase()].find(x => /[A-Z]/.test(x) && !usadas.has(x)); if (k) { usadas.add(k); m[n] = k; } }
    return m;
  }

  // Jobs. DV/X: "Switch Windows · jobs" and "Job detail"; Cockpit: "Drives" with counter and lamp, and the well with the last actions
  function dosJobs(p) {
    const L = linhasJobs();
    if (!L.length) return '<div class="d-desk">' + (p === 'dvx' ? dw('2', 'Switch Windows · jobs ' + q('jobs', 'Jobs'), 'Nothing running and no tasks in the list.', 'd-dos', true) : cp('Drives ' + q('jobs', 'Jobs'), poco('Nothing running and no tasks in the list.'))) + '</div>';
    ui.selJob = Math.min(ui.selJob, L.length - 1);
    const sel = L[ui.selJob], convs = conversasDos(), conv = convs.find(c => c.id === sel.ag);
    const ex = sel.exec != null ? ((d && d.execucoes) || []).find(x => x.id === sel.exec) : null;
    const detalhe = linha => conv ? (conv.evs.length ? conv.evs.slice(-14).map(linha).join('') : '<div>No actions yet.</div>')
      : ex ? '<div class="d-pre">' + esc((ex.saida || '').replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').split('\n').filter(Boolean).slice(-14).join('\n')) + '</div>' : '<div>' + esc(sel.job) + '</div><div>' + sel.st + '</div>';
    const titulo = conv ? conv.nome : sel.job;
    if (p === 'dvx') {
      const linhas = L.map((l, i) => '<div class="d-row' + (i === ui.selJob ? ' d-hl' : '') + '" data-job="' + i + '"><span>' + (i < 9 ? i + 1 : '') + '</span><span class="d-ell">' + esc(l.job) + '</span><span>' + l.tipo + '</span><span class="d-ell">' + l.st + '</span><span>' + l.tok + '</span></div>').join('');
      return '<div class="d-desk d-duas d-cheio">' + dw('2', 'Switch Windows · jobs ' + q('jobs', 'Jobs'), linhas + '<div class="d-dica">↑↓ select · F8 stop script · Alt menu · 1-9 switch window</div>', 'd-dos', true) +
        dw('3', 'Job detail · ' + esc(titulo), detalhe(e => '<div class="d-ln">' + (e.ok === false ? '<span class="d-x">x</span>' : '&nbsp;') + nbsp(e.tool, 11) + ' ' + esc(curtoDos(e)) + '</div>'), 'd-blk') + '</div>';
    }
    const botoes = L.map((l, i) => {
      const c = convs.find(x => x.id === l.ag);
      return '<div class="d-kb' + (i === ui.selJob ? ' dn' : '') + '" data-job="' + i + '"><span class="d-ell">' + (c ? '<u>' + esc(c.drv) + '</u> ' + esc(c.nome) : esc(l.job)) + '</span><span class="d-kd">' +
        (c ? contador(String(c.evs.length).padStart(2, '0')) + lampada(c.vivo) : l.st) + '</span></div>';
    }).join('');
    return '<div class="d-desk d-duas d-cheio">' + cp('Drives ' + q('jobs', 'Jobs'), '<div class="d-lista">' + botoes + '</div><div class="d-cpt d-nota">A: = main session · 1:, 2: = subagents · lamp lit = running · ↑↓ select · F8 stop script</div>') +
      cp(conv ? 'Drive ' + esc(conv.drv) + ' · last actions' : esc(titulo), poco(detalhe(e => '<div class="d-ln"><i class="d-sq d-t-' + tipoDisco(e) + '"></i>' + nbsp(e.tool, 11) + ' ' + esc(curtoDos(e)) + '</div>'))) + '</div>';
  }

  // Recorder. DV/X: "Recorder · xterm" as a process list; Cockpit: lines aligned on the colon with the color square and the disk word.
  // The actions of the visible window (◄◄ / ►► / window move it, as in the other looks), the newest at the bottom.
  function dosGravador(p) {
    const v = vivo(), evs = (v && v.eventos) || [], execs = (d && d.execucoes) || [];
    const fim = agora() - ui.recuo * 1000, ini = fim - ui.janela * 1000;
    const tty = {}; conversasDos().forEach(c => { tty[c.id] = c; });
    const L = evs.map((e, i) => ({ e, i, a: e.ini, b: e.fim || agora() })).concat(execs.map(x => ({ x, a: x.inicio, b: x.fim || agora() })))
      .filter(o => o.b >= ini && o.a <= fim).sort((m, n) => m.a - n.a).slice(-12);
    const vazio = '<div>No actions between -' + tempo((ui.janela + ui.recuo) * 1000) + ' and -' + tempo(ui.recuo * 1000) + '.</div>';
    if (p === 'dvx') {
      const lin = o => {
        if (o.x) return '<div class="d-ln' + (o.x.fim != null && o.x.codigo !== 0 ? ' d-falha' : '') + '">' + nbsp(String(9000 + o.x.id).padStart(5), 6) + 'sh&nbsp;&nbsp;&nbsp;&nbsp;' + nbsp(o.x.fim ? segs(o.x.fim - o.x.inicio) : 'run', 8) + esc(o.x.nome) + (o.x.fim == null ? ' (running)' : o.x.codigo !== 0 ? ' (exit ' + o.x.codigo + ')' : '') + '</div>';
        const e = o.e, c = tty[e.agente];
        return '<div class="d-ln' + (e.ok === false ? ' d-falha' : '') + '">' + nbsp(String(o.i + 1).padStart(5), 6) + nbsp('p' + (c ? c.n : '?'), 6) + nbsp(e.fim ? segs(e.fim - e.ini) : 'run', 8) + esc(e.tool) + ' ' + esc(curtoDos(e)) + (e.fim == null ? ' (running)' : e.ok === false ? ' (failed)' : '') + '</div>';
      };
      return '<div class="d-desk d-cheio">' + dw('3', 'Recorder · xterm ' + q('gravador', 'Recorder'), '<div class="d-ln">$ ps -m80 --session</div><div class="d-ln">' + nbsp('  PID', 6) + nbsp('TTY', 6) + nbsp('TIME', 8) + 'COMMAND</div>' +
        (L.length ? L.map(lin).join('') : vazio) + transporte(''), 'd-wht', true) + '</div>';
    }
    const lin = o => {
      if (o.x) return '<div class="d-rec' + (o.x.fim != null && o.x.codigo !== 0 ? ' d-falha' : '') + '"><i class="d-sq d-t-' + (o.x.fim != null && o.x.codigo !== 0 ? 'err' : 'fmt') + '"></i><span>script</span><span>:</span><span class="d-ell">' + esc(o.x.nome) + '</span><span>' + (o.x.fim == null ? 'running' : o.x.codigo === 0 ? 'formatted ' + segs(o.x.fim - o.x.inicio) : 'bad sector, exit ' + o.x.codigo) + '</span></div>';
      const e = o.e, t = tipoDisco(e);
      return '<div class="d-rec' + (e.ok === false ? ' d-falha' : '') + '"><i class="d-sq d-t-' + t + '"></i><span>' + esc(e.tool) + '</span><span>:</span><span class="d-ell">' + esc(curtoDos(e)) + '</span><span>' + (e.fim == null ? 'reading ...' : PALAVRA_DISCO[t] + ' ' + segs(e.fim - e.ini)) + '</span></div>';
    };
    return '<div class="d-desk d-cheio">' + cp('Recorder ' + q('gravador', 'Recorder'), poco(L.length ? L.map(lin).join('') : vazio) + transporte('')) + '</div>';
  }

  // System. DV/X: "System Monitor" with the bars; Cockpit: the diagnostics sheet
  function dosMaquina(p) {
    const m = (d && d.maquina) || { nucleos: [], mem: 0 }, s = sessao(), nuc = m.nucleos || [];
    const NOMES_LIM = { five_hour: '5 hours', seven_day: '7 days', seven_day_opus: '7 days Opus', spend_limit: 'spend' };
    const custo = s && s.custo != null ? 'US$ ' + Number(s.custo).toFixed(2) : '--';
    if (p === 'dvx') {
      const barra = (r, pct, txt, cor) => '<div class="d-br"><span class="d-ell">' + esc(r) + '</span><span class="d-brt"><u style="width:' + Math.max(0, Math.min(100, pct || 0)) + '%;background:' + cor + '"></u></span><span class="d-ell">' + esc(txt) + '</span></div>';
      let h = '<div class="d-bars2">' + nuc.map((v, i) => barra('CPU ' + i, v, v + '%', v > 60 ? '#AD0000' : '#006B8C')).join('') + '</div>';
      h += '<div class="d-sep">' + q('memdisco', 'Memory and disk') + '</div>' + barra('Memory', m.mem, m.mem + '% · ' + (m.memTotalGb == null ? '--' : m.memTotalGb) + ' GB', m.mem >= 90 ? '#AD0000' : '#00AD00');
      if (m.disco) h += barra('Disk', m.disco.pct, m.disco.pct + '% · ' + m.disco.livreGb + ' GB free', m.disco.pct >= 90 ? '#AD0000' : '#00AD00');
      h += '<div class="d-sep">' + q('claude', 'Claude') + '</div>';
      if (s) h += barra('Context', s.ctx || 0, s.ctx == null ? '--' : s.ctx + '%', (s.ctx || 0) >= 80 ? '#AD0000' : '#006B8C') +
        (s.limites || []).map(l => barra(NOMES_LIM[l.nome] || l.nome, Math.round(l.pct), Math.round(l.pct) + '%', l.pct >= 80 ? '#AD0000' : '#006B8C')).join('') +
        '<div class="d-ln d-info">Claude ' + custo + ' (estimate) · ' + mdl(s.modelo) + ' ' + esc(String(s.effort || '').toUpperCase()) + ' · mode ' + esc(s.modo || '') + '</div>';
      else h += '<div>No session recorded in this project.</div>';
      return '<div class="d-desk d-cheio">' + dw('5', 'System Monitor ' + q('cpu', 'CPU'), h, '', true) + '</div>';
    }
    const media = nuc.length ? Math.round(nuc.reduce((a, b) => a + b, 0) / nuc.length) : null;
    let h = diag('CPU', nuc.length ? nuc.length + ' cores · average ' + media + '% · busiest ' + Math.max(...nuc) + '%' : '--') +
      diag('Cores', nuc.map(v => String(v).padStart(2, '0')).join(' ') || '--') +
      diag('Memory', m.mem + '% used of ' + (m.memTotalGb == null ? '--' : m.memTotalGb) + ' GB' + (m.mem >= 90 ? ' · <span class="d-alerta">high</span>' : '')) +
      (m.disco ? diag('Disk', m.disco.pct + '% used · ' + m.disco.livreGb + ' GB free' + (m.disco.pct >= 90 ? ' · <span class="d-alerta">high</span>' : '')) : '');
    if (s) h += diag('Session cost', custo + ' (estimate)') + diag('Context', s.ctx == null ? '--' : s.ctx + '%') +
      (s.limites || []).map(l => diag('Limit ' + (NOMES_LIM[l.nome] || l.nome), Math.round(l.pct) + '%')).join('') +
      diag('Model', mdl(s.modelo) + ' ' + esc(String(s.effort || '').toUpperCase()) + ' · mode ' + esc(s.modo || ''));
    else h += diag('Claude', 'no session recorded in this project');
    return '<div class="d-desk d-cheio">' + cp('System diagnostics ' + q('cpu', 'CPU') + q('memdisco', 'Memory and disk') + q('claude', 'Claude'), poco(h)) + '</div>';
  }

  // Context. DV/X: "Memory Status · context" and "Cache"; Cockpit: the blue meter and the cache on the 7 segments.
  // Below, the conversations (Rotate now, Reopen) and the memory budget, as in the other looks.
  function dosContexto(p) {
    const c = cont(), conv = (d && d.conversas) || { abertas: [], arquivadas: [] };
    const nf = n => n == null ? '--' : Number(n).toLocaleString('en-US');
    const cats = ((c && c.categorias) || []).slice().sort((a, b) => b.tokens - a.tokens);
    const totCat = cats.reduce((n, x) => n + x.tokens, 0) || 1;
    const jan = c && c.janela, pct = n => jan ? Math.max(0, Math.min(100, 100 * (n || 0) / jan)) : 0;
    const pctUso = usoContexto(), critico = vigiarFolga();
    const aviso = '<div class="d-ln' + (critico ? ' d-alerta' : '') + '">Until compaction: ' + nf(c && c.livre) + ' tokens · ' + esc(avisoFolga(critico, pctUso)) + ' ' + q('compacta', 'Until compaction') + '</div>';
    const cache = c && c.cacheSessao != null ? c.cacheSessao : null;
    const marcos = c && c.marcos && c.marcos.length ? c.marcos.map(m => m + '%').join(' · ') : 'none';
    const ficha = c && c.ultimaFicha ? new Date(c.ultimaFicha).toLocaleTimeString('en-GB') : 'none';
    const ROT = { automatica: 'automatic', botao: 'button only' };
    const maxC = Number((d && d.config && d.config.maxConversas) || 3), lim = conv.limiteAbas || 10;
    const acoesConv = '<div class="acoes"><button class="b-rodar" data-r="rotacionar">► Rotate now to a new tab</button><button class="b-limpar" data-r="reabrir">Reopen closed conversation</button>' +
      '<span>' + (d && d.fichaPendente ? 'handoff card pending: goes into the next conversation' : 'rotation ' + esc(ROT[d && d.rotacao] || (d && d.rotacao) || '')) + '</span></div>';
    const orc = ((d && d.orcamento) || []).map(o => [o.nome, o.valor == null ? '--' : (o.unidade === 'bytes' ? (o.valor / 1024).toFixed(1) + ' KB' : o.valor + ' lines') + ' of ' + (o.unidade === 'bytes' ? (o.teto / 1024).toFixed(0) + ' KB' : o.teto + ' lines') + (o.valor > o.teto ? ' · over the limit: ask for /m80-faxina' : '')]);
    const contas = [['Conversations', conv.abertas.length + ' of ' + maxC + ' open'], ['Tabs', (conv.totalAbas || 0) + ' of ' + lim]].concat(d && d.memoriaCode != null ? [['VS Code memory', d.memoriaCode + ' GB']] : []);
    const cadeia = conv.arquivadas.map(a => ({ r: a.rotulo, t: 'archived', on: false })).concat(conv.abertas.map(a => ({ r: a.rotulo, t: a.ativa ? 'active' : 'open', on: !!a.ativa })));
    if (p === 'dvx') {
      const barra = (r, larg, cor, txt) => '<div class="d-br d-brl"><span class="d-ell">' + esc(r) + '</span><span class="d-brf"><u style="width:' + larg + '%;background:' + cor + '"></u></span><span class="d-ell">' + esc(txt) + '</span></div>';
      const janela = '<div class="d-br d-brl"><span>Context window</span><span class="d-brt">' + (jan ? '<u style="width:' + pct(c.usados) + '%;background:#00AD00"></u><u style="width:' + pct(c.reserva) + '%;background:#FF9C31"></u>' : '') + '</span><span class="d-ell">' + nf(c && c.usados) + ' / ' + nf(jan) + '</span></div>';
      const esq = janela + (cats.length ? cats.slice(0, 8).map(x => barra(x.nome, Math.max(.6, 100 * x.tokens / totCat), '#006B8C', nf(x.tokens))).join('') : '<div>Waiting for the first turn. ' + q('ocupa', 'What fills the context') + '</div>') + aviso;
      const dir = '<div>Session cache hit</div><div class="d-big">' + (cache == null ? '--' : cache + '%') + '</div><div>This turn: ' + (c && c.cacheRodada != null ? c.cacheRodada + '%' : '--') + '</div>' +
        '<div>Compactions: ' + ((c && c.compactacoes) || 0) + '</div><div>Handoff notes at: ' + esc(marcos) + '</div><div>Last handoff card: ' + esc(ficha) + '</div>';
      const baixo = '<div class="d-cadeia">' + (cadeia.length ? cadeia.map(x => '<span class="d-elo' + (x.on ? ' d-hl' : '') + '">' + esc(x.r) + ' · ' + x.t + '</span>').join(' ─► ') : 'No Claude conversation open in a tab.') + '</div>' + acoesConv +
        contas.concat(orc).map(([k, v]) => kv(k, v)).join('');
      return '<div class="d-desk d-ctx">' + dw('6', 'Memory Status · context ' + q('ocupa', 'What fills the context'), esq, '', true) + dw('7', 'Cache ' + q('cache', 'Cache'), dir, '') +
        dw('8', 'Conversations · memory budget ' + q('cadeia', 'Conversation map') + q('orcamento', 'Memory budget'), baixo, '', false, 'd-larga') + '</div>';
    }
    const medidor = '<div class="d-medidor">' + (jan ? '<u style="width:' + pct(c.usados) + '%;background:#0000CB"></u><u style="width:' + pct(c.reserva) + '%;background:#AAAA00"></u>' : '') + '</div>';
    const esq = '<div class="d-cab">' + medidor + '<span>' + nf(c && c.usados) + ' / ' + nf(jan) + '</span></div>' +
      (cats.length ? cats.slice(0, 8).map(x => '<div class="d-cat"><span class="d-ell">' + esc(x.nome) + '</span><span>:</span><span><i style="width:' + Math.max(.6, 100 * x.tokens / totCat) + '%"></i></span><span>' + nf(x.tokens) + '</span></div>').join('') : '<div>Waiting for the first turn.</div>') + aviso;
    const dir = '<div>Session cache hit</div>' + seg7(cache == null ? '--' : String(cache), 56) + '<div>This turn : ' + (c && c.cacheRodada != null ? c.cacheRodada + '%' : '--') + '</div><div>Compactions : ' + ((c && c.compactacoes) || 0) + '</div><div>Handoff notes : ' + esc(marcos) + '</div><div>Last handoff : ' + esc(ficha) + '</div>';
    const baixo = '<div class="d-lista">' + (cadeia.length ? cadeia.map(x => '<div class="d-kb' + (x.on ? ' dn' : '') + '"><span class="d-ell">' + esc(x.r) + '</span><span class="d-kd">' + x.t + ' ' + lampada(x.t !== 'archived') + '</span></div>').join('') : '<div>No Claude conversation open in a tab.</div>') + '</div>' + acoesConv +
      poco(contas.concat(orc).map(([k, v]) => diag(k, esc(v))).join(''), 'd-baixo');
    return '<div class="d-desk d-ctx">' + cp('Context · memory for buffering ' + q('ocupa', 'What fills the context'), poco(esq)) + cp('Cache ' + q('cache', 'Cache'), poco(dir)) +
      cp('Conversations · memory budget ' + q('cadeia', 'Conversation map') + q('orcamento', 'Memory budget'), baixo, 'd-larga') + '</div>';
  }

  // Savings. DV/X: "Tune Performance"; Cockpit: one well per model and the session cost on the 7 segments
  function dosEconomia(p) {
    const { c, pm, r, cacheTok, cacheUsd, rotUsd, rodadas, porRod, rtkUsd, total } = calcEconomia();
    const s = sessao(), usd = n => '$' + n.toFixed(2), nf = n => Number(n || 0).toLocaleString('en-US');
    const modelos = Object.entries(pm).filter(([m]) => PRECO[m]);
    const linhas = [
      ['Saved this session', usd(total) + ' (cache ' + usd(cacheUsd) + ' · router ' + usd(rotUsd) + ' · rtk ' + usd(rtkUsd) + ')', 'total'],
      ['Prompt cache', (cacheTok / 1000).toFixed(0) + 'k read from cache · hit ' + (c.cacheSessao || 0) + '%', 'cacheprompt'],
      ['Model router', rodadas ? Object.entries(porRod).map(([m, n]) => m + ' ' + Math.round(100 * n / rodadas) + '%').join(' · ') + ' of ' + rodadas + ' turns' : 'waiting for measured turns', 'roteador'],
      ['rtk', r ? nf(r.poupados) + ' tokens saved (' + r.pct + '%) · ' + r.comandos + ' commands' : 'no rtk reading yet', 'rtk']];
    if (p === 'dvx') {
      const cartoes = modelos.length ? modelos.map(([m, t]) => '<div class="d-bev"><div class="d-bevt">' + esc(m.toUpperCase()) + ' · ' + t.rodadas + ' rounds</div><div>output ' + nf(t.saida) + ' tokens</div><div>cache read ' + nf(t.cacheLido) + ' tokens</div></div>').join('') : '<div>Waiting for measured turns.</div>';
      return '<div class="d-desk d-cheio">' + dw('7', 'Tune Performance · savings', '<div class="d-modelos">' + cartoes + '</div>' +
        '<div class="d-custo">Session cost <b>' + (s && s.custo != null ? 'US$ ' + Number(s.custo).toFixed(2) : '--') + '</b> <small>(Claude estimate · official prices of 2026-11-03)</small></div>' +
        linhas.map(([k, v, h]) => '<div class="d-ln">' + esc(k) + ': ' + esc(v) + ' ' + q(h, k) + '</div>').join(''), '', true) + '</div>';
    }
    const pocos = modelos.length ? modelos.map(([m, t]) => poco('<div class="d-lima">' + esc(m.toUpperCase()) + ' · ' + t.rodadas + ' rounds</div>' + diag('output', nf(t.saida)) + diag('cache read', nf(t.cacheLido)) +
      '<div class="d-par"><u style="flex:' + Math.max(1, t.saida) + ';background:#CB0000"></u><u style="flex:' + Math.max(1, t.cacheLido / 100) + ';background:#00AA00"></u></div>')).join('') : poco('Waiting for measured turns.');
    return '<div class="d-desk d-cheio">' + cp('Savings', '<div class="d-econ"><div class="d-modelos">' + pocos + '</div><div class="d-lado"><div class="d-cpt">Session cost</div>' +
      seg7(s && s.custo != null ? Number(s.custo).toFixed(2) : '--', 40) + '<div class="d-cpt">Saved</div>' + seg7(total.toFixed(2), 28) + '</div></div>' +
      poco(linhas.map(([k, v, h]) => diag(k, esc(v) + ' ' + q(h, k))).join(''), 'd-baixo')) + '</div>';
  }

  // Help. DV/X: the topics in a DOS window and the help window beside it; Cockpit: one well with the lines aligned on the colon
  function dosAjuda(p) {
    const c = (d && d.config) || {};
    const val = (campo, padrao) => String(c[campo] != null ? c[campo] : padrao);
    const topicos = AJUDA_CONFIG.map(([sec, itens]) => [sec, itens.map(([k, campo, padrao, t]) => [k, val(campo, padrao), t])])
      .concat([['COMMANDS (type in Claude)', AJUDA_CMDS.map(([k, v]) => [k, v]).concat([['/m80-cleanup', 'was /m80-faxina', 'Measures the files loaded in every conversation and proposes what to trim; you approve item by item.']])],
        ['FILES (.sessions)', [['.sessions', 'm80-layout.json · m80-troca.json · m80-stop.md · m80-motor.log · continuidade.md']]]]);
    const titulo = s => (s.charAt(0) + s.slice(1).toLowerCase()).replace(/claude/g, 'Claude');
    if (p === 'dvx') {
      const i = Math.min(ui.topico || 0, topicos.length - 1), [sec, itens] = topicos[i];
      const lista = topicos.map(([s], k) => '<div class="d-ln d-top' + (k === i ? ' d-hl' : '') + '" data-topico="' + k + '">' + esc(titulo(s)) + '</div>').join('');
      const corpo = itens.map(([k, v, t]) => kv(k, v) + (t ? '<div class="aj-d">' + esc(t) + '</div>' : '')).join('');
      return '<div class="d-desk d-ajuda d-cheio">' + dw('9', 'Help · topics', lista + '<div class="d-dica">click a topic</div>', 'd-dos', true) + dw('9', 'Help · ' + esc(titulo(sec)), corpo, '') + '</div>';
    }
    const corpo = topicos.map(([sec, itens]) => '<div class="d-lima">' + esc(sec) + '</div>' + itens.map(([k, v, t]) => diag(k, esc(v) + (t ? ' — ' + esc(t) : ''))).join('')).join('');
    return '<div class="d-desk d-cheio">' + cp('Help · settings and commands', poco(corpo)) + '</div>';
  }

  // About. DV/X: the dotted desktop with the About window (and the components beside it); Cockpit: the title strip, the floppy drawn
  // by hand and the versions in a well. F1 README, F2 CHANGELOG, F3 motor/README and F10 Settings keep working; OK goes back to the Map.
  const DISQUETE = '<svg class="d-disq" viewBox="0 0 100 100" aria-hidden="true"><rect x="8" y="8" width="84" height="84" fill="#000079" stroke="#000" stroke-width="3"/><rect x="26" y="8" width="48" height="28" fill="#AAB296" stroke="#000" stroke-width="2"/><rect x="58" y="13" width="10" height="18" fill="#000079"/><rect x="20" y="52" width="60" height="40" fill="#FFFFFF" stroke="#000" stroke-width="2"/><path d="M26 62h48M26 72h48M26 82h30" stroke="#FFAA55" stroke-width="3"/></svg>';
  function dosSobre(p) {
    const s = (d && d.sobre) || {}, V = vers(), hooks = s.hooks || [], ag = s.agentes, docs = s.docs || {};
    const hOk = hooks.filter(h => h.ok).length;
    const tecla = (k, f, rot) => '<button data-doc="' + k + '"' + (docs[k] ? '' : ' class="apag" title="file not found"') + '><b>' + f + '</b> ' + rot + '</button>';
    const teclas = '<div class="d-teclas">' + tecla('readme', 'F1', 'README') + tecla('changelog', 'F2', 'CHANGELOG') + tecla('motor', 'F3', 'motor/README') + '<button data-f10><b>F10</b> Settings</button><button data-ok>OK</button></div>';
    const nEf = window.M80Mapa ? window.M80Mapa.efeitos().length : 0, nLay = window.M80Mapa ? window.M80Mapa.layouts().length : 0;
    const comp = [['M80 Template', V.tpl, s.tplOk === true], ['M80 Mainframe (extension)', V.ext, s.extOk === true], ['m80-motor (plugin)', V.motor, s.motorOk === true],
      ['Looks', s.visuais ? String(s.visuais) : '—', s.visuaisOk === true], ['Arcade 2600', nEf ? nEf + ' games' : '—', !!nEf], ['Map views', nLay ? String(nLay) : '—', !!nLay],
      ['Agents', ag && ag.length ? ag.join(' · ') : '—', !!(ag && ag.length)]].concat(hooks.map(h => ['hook ' + h.nome, h.evento || '—', !!h.ok]));
    const terceiros = (s.terceiros || []).length ? s.terceiros.map(t => t.nome + (t.ok ? '' : ' (off)')).join(' · ') : '—';
    if (p === 'dvx') {
      const sobre = '<div class="d-logo">M80 MAINFRAME</div><div>X Workstation look for VS Code</div><div>Extension ' + esc(V.ext) + ' · m80-motor ' + esc(V.motor) + '</div>' +
        '<div>Hooks ' + hOk + '/' + hooks.length + ' OK · Template ' + esc(V.tpl) + '</div><div>' + (ag ? ag.length : '—') + ' agents · third-party: ' + esc(terceiros) + '</div>' + teclas;
      return '<div class="d-desk d-sobre">' + dw('A', 'About · M80 DV/X Workstation', sobre, 'd-centro', true) +
        dw('B', 'Components ' + q('componentes', 'Components') + q('hooks', 'Global hooks') + q('terceiros', 'Third-party'), comp.map(([k, v, ok]) => kv(k, v, ok ? true : null)).join('') + kv('Console', 'Ctrl+Alt+O'), '') + '</div>';
    }
    const sobre = '<div class="d-faixa">M80 Disk Cockpit 486</div><div class="d-disqv">' + DISQUETE + poco('<div>M80 Mainframe for VS Code</div><div>Extension ' + esc(V.ext) + '</div><div>m80-motor ' + esc(V.motor) + '</div><div>Hooks ' + hOk + '/' + hooks.length + ' OK · Template ' + esc(V.tpl) + '</div>') + '</div>' + teclas;
    return '<div class="d-desk d-sobre">' + cp('', sobre, 'd-sobrep') + cp('Components ' + q('componentes', 'Components') + q('hooks', 'Global hooks') + q('terceiros', 'Third-party'),
      poco(comp.map(([k, v, ok]) => diag(k, esc(v) + (ok ? ' <span class="d-ok">[OK]</span>' : ''))).join('') + diag('Third-party', esc(terceiros)) + diag('Console', 'Ctrl+Alt+O'))) + '</div>';
  }
  const TELAS_DOS = { jobs: dosJobs, gravador: dosGravador, maquina: dosMaquina, contexto: dosContexto, economia: dosEconomia, ajuda: dosAjuda, sobre: dosSobre };

  // Settings in the DOS PC looks: the same panel (mounted once, real selects and buttons) inside the "Setup" window (DV/X) or the
  // khaki "Settings" panel (Cockpit), with OK and Cancel. The settings apply at once, as in every look; OK goes back to the Map and
  // Cancel first puts back the values the dialog had when it was opened.
  let cfgAntes = null;
  const CFG_CHAVES = [['barra', 'barra'], ['forma', 'monitor.forma'], ['layout', 'monitor.layout'], ['efeito', 'efeitos.mapa'], ['animar', 'efeitos.animar'], ['arcade', 'monitor.arcade'],
    ['janela', 'monitor.janela'], ['vista', 'monitor.vista'], ['temaClaude', 'temaClaude'], ['rotacao', 'rotacao'], ['maxConversas', 'maxConversas']];
  // (the Claude layout is not in this list: it is a switch to a new conversation, never undone by Cancel)
  // Look and Map view of the grid: the look is a command (same as the buttons of the list in the other looks);
  // Map view is "theme's own" (monitor.vista = tema) or one of the classic layouts (monitor.vista = classica + monitor.layout)
  elC.addEventListener('change', e => {
    if (e.target.id === 'cfg-look') { vs.postMessage({ tipo: 'comando', id: 'm80.visual.' + e.target.value }); return; }
    if (e.target.id === 'cfg-mapv') {
      const v = e.target.value;
      if (v === 'tema') vs.postMessage({ tipo: 'config', chave: 'monitor.vista', valor: 'tema' });
      else { vs.postMessage({ tipo: 'config', chave: 'monitor.layout', valor: v }); vs.postMessage({ tipo: 'config', chave: 'monitor.vista', valor: 'classica' }); }
    }
  });
  // The mockups' grid (DV/X: nine selects 3×3; Cockpit: six select buttons, three ON/OFF switches and the Max conversations counter).
  // The real selects of the panel (Claude bar, Console shape and, in DV/X, Rotation and Max conversations) are MOVED into the grid,
  // not copied; the rest of the panel (Arcade, Animations, Claude theme, soft toggle, Inside Claude...) stays in the "More…" window.
  const NOME_VISTA = { dvx: 'Desktop', cockpit: 'Track map' }, NOME_JANELA = { dvx: 'xeyes · xclock', cockpit: '7-segment + meters' };
  const mapaVista = c => (c.vista || 'tema') === 'classica' ? (c.layout || 'sinotico') : 'tema';
  function vestirConfig(p) {
    const cfg = elC.querySelector('.cfg'); if (!cfg) return;
    const c = (d && d.config) || {};
    const sel = (id, extra, lista) => '<select id="' + id + '"' + extra + '>' + opcoes(lista) + '</select>';
    const look = sel('cfg-look', '', VISUAIS.map(([k, , n]) => [k, 'M80 ' + n]));
    const mapv = sel('cfg-mapv', '', [['tema', NOME_VISTA[p] + ' (theme)']].concat(window.M80Mapa.layouts()));
    const jan = sel('cfg-jan-s', ' data-cfg="monitor.janela"', [['tema', NOME_JANELA[p]], ['arcade', 'Arcade']]);
    const pain = '<span class="d-lay">' + botoesLayout('') + '</span>';
    const celSel = (rot, html, mover) => '<label class="d-cel"' + (mover ? ' data-mover="' + mover + '"' : '') + '><span class="d-rot">' + rot + '</span>' + html + '</label>';
    let grade;
    if (p === 'dvx') {
      const anim = sel('cfg-anim-s', ' data-cfg="efeitos.animar"', [['sistema', 'follow system'], ['sempre', 'always'], ['nunca', 'never']]);
      grade = celSel('Look', look) + celSel('Map view', mapv) + celSel('Window beside the Map', jan) +
        celSel('Console shape', '', 'cfg-forma') + celSel('Claude bar', '', 'cfg-barra') + celSel('Claude layout', pain) +
        celSel('Effects', anim) + celSel('Rotation', '', 'cfg-rot') + celSel('Max conversations', '', 'cfg-max');
    } else {
      const chave = (rot, k) => '<button class="d-cel d-chave" data-chave="' + k + '"><span class="d-rot">' + rot + '</span><span class="d-sw"><b></b>' + lampada(false) + '</span></button>';
      grade = celSel('Look', look) + celSel('Map view', mapv) + celSel('Window beside the Map', jan) +
        celSel('Console shape', '', 'cfg-forma') + celSel('Claude bar', '', 'cfg-barra') + celSel('Claude layout', pain) +
        chave('Effects', 'animar') + chave('Rotation', 'rotacao') + chave('Arcade window', 'arcade') +
        '<div class="d-cel d-maxc"><span class="d-rot">Max conversations</span><span class="d-kd"><button data-maxd="-1" title="fewer">−</button>' + contador('03').replace('class="d-cnt"', 'class="d-cnt" id="cfg-max-n"') + '<button data-maxd="1" title="more">+</button></span></div>';
    }
    const okc = '<div class="d-okc"><button data-setup="mais" id="cfg-mais-b">More…</button><button data-setup="ok">OK</button><button data-setup="cancel">Cancel</button></div>';
    const caixa = document.createElement('div');
    caixa.className = 'd-desk d-setup';
    caixa.innerHTML = p === 'dvx'
      ? dw('8', 'Setup', '<div class="d-grade">' + grade + '</div>' + okc, 'd-cfgp', true) + dw('8', 'Setup · more', '<div class="d-cfg"></div>', '', false, 'd-mais')
      : cp('Settings', '<div class="d-grade">' + grade + '</div>' + okc, 'd-cfgp') + cp('More settings', '<div class="d-cfg"></div>', 'd-mais');
    elC.insertBefore(caixa, cfg);
    // the real selects go into the grid (same elements: their listeners and values are kept)
    caixa.querySelectorAll('[data-mover]').forEach(cel => {
      const s = cfg.querySelector('#' + cel.dataset.mover); if (!s) return;
      const linha = s.closest('.cfg-linha'), cartao = s.closest('.cartao');
      cel.appendChild(s);
      // a line or a card left without any control goes away (its note talked about the moved select)
      if (linha && !linha.querySelector('select, button:not(.q)')) { const nota = linha.nextElementSibling; if (nota && nota.classList.contains('cfg-nota') && !nota.id) nota.remove(); linha.remove(); }
      if (cartao && !cartao.querySelector('select, button:not(.q)')) cartao.remove();
    });
    // the long list of looks became the Look select; the soft toggle stays in "More…"
    const vis = cfg.querySelector('.cfg-vis'); if (vis) vis.remove();
    caixa.querySelector('.d-mais .d-cfg').appendChild(cfg);
    caixa.querySelector('.d-mais').hidden = !ui.cfgMais;
    const mb = caixa.querySelector('#cfg-mais-b'); if (mb) mb.classList.toggle('on', !!ui.cfgMais);
    // the snapshot for Cancel is taken when the Settings tab is opened and kept while the Setup is mounted again (switching the Look
    // between DV/X and Cockpit changes the frame and mounts it again); it is cleared on OK, on Cancel and when leaving the tab
    if (!cfgAntes) cfgAntes = Object.assign({}, c);
  }
  // values of the grid controls that are not plain [data-cfg] selects of the panel
  function atualizarSetup() {
    const c = (d && d.config) || {};
    const marcar = (id, v) => { const el = document.getElementById(id); if (el && document.activeElement !== el && v != null && el.value !== String(v)) el.value = String(v); };
    marcar('cfg-look', visualAtivo(c).replace(/-suave$/, '')); marcar('cfg-mapv', mapaVista(c)); marcar('cfg-jan-s', c.janela || 'tema');
    marcar('cfg-anim-s', c.animar || 'sistema'); marcarLayout();
    const ligado = { animar: podeAnimar(), rotacao: (c.rotacao || 'automatica') === 'automatica', arcade: (c.arcade || 'shown') === 'shown' };
    document.querySelectorAll('.d-chave').forEach(b => {
      const on = !!ligado[b.dataset.chave]; b.classList.toggle('on', on);
      b.querySelector('.d-sw b').textContent = on ? 'ON' : 'OFF'; b.querySelector('.d-lamp').classList.toggle('off', !on);
    });
    const n = document.getElementById('cfg-max-n'); if (n) n.textContent = String(c.maxConversas || 3).padStart(2, '0');
  }
  function fecharSetup(cancelar) {
    const a = cfgAntes, c = (d && d.config) || {};
    if (cancelar && a) {
      for (const [k, chave] of CFG_CHAVES) if (a[k] != null && String(a[k]) !== String(c[k])) vs.postMessage({ tipo: 'config', chave, valor: a[k] });
      const base = x => String(x || '').replace(/-suave$/, '');
      const va = visualAtivo(a), vc = visualAtivo(c);
      if (va && va !== vc) {
        if (base(va) === base(vc)) vs.postMessage({ tipo: 'comando', id: 'm80.alternarSuave' });
        else { vs.postMessage({ tipo: 'comando', id: 'm80.visual.' + base(va) }); if (/-suave$/.test(va)) ui.voltarSuave = base(va); }
      }
    }
    cfgAntes = null; ui.aba = 'mapa'; guardar(); desenhar(true);
  }
  elC.addEventListener('click', e => {
    const tp = e.target.closest('[data-topico]'); if (tp) { ui.topico = Number(tp.dataset.topico); desenhar(true); return; }
    const st = e.target.closest('[data-setup]');
    if (st && st.dataset.setup === 'mais') {
      ui.cfgMais = !ui.cfgMais; guardar();
      const m = elC.querySelector('.d-setup .d-mais'); if (m) { m.hidden = !ui.cfgMais; if (ui.cfgMais) m.scrollIntoView({ block: 'nearest' }); }
      st.classList.toggle('on', ui.cfgMais); return;
    }
    if (st) { fecharSetup(st.dataset.setup === 'cancel'); return; }
    // Cockpit switches: Effects (animations always / never), Rotation (automatic / button only), Arcade window (shown / hidden)
    const ch = e.target.closest('[data-chave]');
    if (ch) {
      const on = ch.classList.contains('on');
      const [chave, valor] = ({ animar: ['efeitos.animar', on ? 'nunca' : 'sempre'], rotacao: ['rotacao', on ? 'botao' : 'automatica'], arcade: ['monitor.arcade', on ? 'hidden' : 'shown'] })[ch.dataset.chave];
      vs.postMessage({ tipo: 'config', chave, valor }); return;
    }
    const mx = e.target.closest('[data-maxd]');
    if (mx) { const n = Math.max(2, Math.min(8, Number(((d && d.config) || {}).maxConversas || 3) + Number(mx.dataset.maxd))); vs.postMessage({ tipo: 'config', chave: 'maxConversas', valor: n }); return; }
    if (e.target.closest('[data-ok]')) { ui.aba = 'mapa'; guardar(); desenhar(true); }
  });

  // ---------- cycle ----------
  let abaMontada = null, layoutMontado = null, peleMontada = '';
  function desenhar(forcar) {
    desenharAbas();
    if (ui.aba !== 'config') cfgAntes = null;
    // the mounted tabs are mounted again when the look changes between a DOS PC look and the others (different frame)
    const pele = peleDos() || '';
    if (ui.aba === 'scripts') {
      if (abaMontada !== 'scripts' || forcar === 'remontar' || peleMontada !== pele) montarScripts();
      else atualizarScripts();
      abaMontada = 'scripts'; peleMontada = pele;
      return;
    }
    if (ui.aba === 'config') {
      // a look that is not DOS PC: the plain Settings, no OK nor Cancel, so no snapshot left for later
      if (!pele) cfgAntes = null;
      if (abaMontada !== 'config' || !document.getElementById('cfg-forma') || peleMontada !== pele) { montarConfig(); if (pele) vestirConfig(pele); }
      abaMontada = 'config'; peleMontada = pele;
      atualizarConfig();
      return;
    }
    if (ui.aba === 'mapa') {
      window.M80Mapa.aplicar(d); // the theme decides first: the SDSF 3270 theme brings its own view
      // SDSF 3270 and the Cyber themes bring their own view (unless Classic views is chosen) and their own window (unless Arcade is chosen)
      const cf = (d && d.config) || {}, fm = window.M80Mapa.tema().forma;
      const lay = window.M80Mapa.propria(fm) && cf.vista !== 'classica' ? fm : cf.layout || 'sinotico';
      const chave = lay + '|' + (cf.janela || 'tema') + (lay === 'touch' ? '|' + cf.touchMapa + '|' + cf.touchJanela : '');
      if (abaMontada !== 'mapa' || !document.getElementById('mapa-v3') || layoutMontado !== chave) { layoutMontado = chave; montarMapa(lay); }
      abaMontada = 'mapa';
      atualizarMapa();
      return;
    }
    abaMontada = ui.aba;
    const rolagem = elC.scrollTop;
    // these tabs are redrawn every second: a focused "?" regains focus after the redraw
    const focoAjuda = document.activeElement && elC.contains(document.activeElement) && document.activeElement.dataset.h;
    elC.innerHTML = pele && TELAS_DOS[ui.aba] ? TELAS_DOS[ui.aba](pele) : ui.aba === 'jobs' ? telaJobs() : ui.aba === 'gravador' ? telaGravador() : ui.aba === 'contexto' ? telaContexto() : ui.aba === 'economia' ? telaEconomia() : ui.aba === 'sobre' ? telaSobre() : ui.aba === 'ajuda' ? telaAjuda() : telaMaquina();
    if (focoAjuda) { const b = elC.querySelector('[data-h="' + focoAjuda + '"]'); if (b) b.focus(); }
    elC.scrollTop = rolagem;
  }

  // Touch 150, color palettes 1 to 5 (approved on 2026-12-21, mockup 2026-12-21-touch150-5-cores.html): the color of each role of the
  // palette becomes a CSS variable of the console (--tqr-*) and the body is marked with data-tqp; see monitor-tela.css. The phosphor
  // palettes A, B and C send no roles: the variables and the mark are removed and the console stays in the two brightness levels.
  const TQR = ['hd', 'tab', 'ag', 'tl', 'on', 'ky', 'me', 'er'];
  function aplicarPapeis(tema) {
    const p = tema && tema.papeis, st = document.body.style, hex = x => typeof x === 'string' && /^#[0-9A-Fa-f]{6}$/.test(x), v = {};
    const ok = !!p && TQR.every(k => Array.isArray(p[k]) && hex(p[k][0]) && hex(p[k][1])) && hex(p.ln) && hex(p.tl[2]);
    if (ok) { for (const k of TQR) { v['--tqr-' + k + '-b'] = p[k][0]; v['--tqr-' + k + '-t'] = p[k][1]; } v['--tqr-ln'] = p.ln; v['--tqr-tl-x'] = p.tl[2]; v['--tqr-on-o'] = hex(p.on[2]) ? p.on[2] : 'transparent'; }
    for (const k of TQR.flatMap(k => ['--tqr-' + k + '-b', '--tqr-' + k + '-t']).concat('--tqr-ln', '--tqr-tl-x', '--tqr-on-o')) if (ok) st.setProperty(k, v[k]); else st.removeProperty(k);
    if (ok) document.body.dataset.tqp = String(tema.paleta || 'touch'); else delete document.body.dataset.tqp;
  }

  window.addEventListener('message', e => {
    if (!(e.data && e.data.tipo === 'dados')) return;
    d = e.data; recebidoEm = Date.now();
    document.body.dataset.arcade = (d.config && d.config.arcade) === 'hidden' ? 'hidden' : 'shown';
    // M80 looks with the CGA palette: the "?" help keeps the mockup colors (see monitor-tela.css)
    document.body.dataset.cga = /^M80 (Clipper|Turbo|Norton|LapLink|Quarterdeck)/.test((d.tema && d.tema.nome) || '') ? '1' : '';
    // current themes (Graphite, Midnight...): the console skin follows the theme colors (see monitor-tela.css)
    document.body.dataset.sdsf = /SDSF 3270/i.test((d.tema && d.tema.nome) || '') ? '1' : '';
    const cyb = [[/Neon District/i, 'neon'], [/SOC Watch/i, 'soc'], [/Red Cell/i, 'red'], [/Zero Trust/i, 'zero'], [/Cipher Ledger/i, 'cipher'], [/C64 Di-Copy/i, 'dicopy'], [/C64 Mach Monitor/i, 'machmon'], [/C64 Sector Editor/i, 'sector'], [/C64 Raster Demo/i, 'raster'], [/C64 Drive 1541/i, 'drive1541'], [/DV\/X Workstation/i, 'dvx'], [/Disk Cockpit 486/i, 'cockpit'], [/Touch 150/i, 'touch']].find(([re]) => re.test((d.tema && d.tema.nome) || ''));
    if (cyb) document.body.dataset.cyber = cyb[1]; else delete document.body.dataset.cyber;
    aplicarPapeis(document.body.dataset.cyber === 'touch' ? d.tema : null);
    if (document.body.dataset.cyber !== 'dvx' && !elMenuDvx.hidden) menuDvx(false);
    // Cancel of the DOS PC Setup: the look came back as the original; when it was the soft one, toggle once it is applied
    if (ui.voltarSuave && d.config && visualAtivo(d.config) === ui.voltarSuave) { ui.voltarSuave = null; vs.postMessage({ tipo: 'comando', id: 'm80.alternarSuave' }); }
    document.body.dataset.moderno = /^M80 (Graphite|Midnight|Daylight|Porcelain|Forest|Dusk|Ember|Ocean|Contrast|Mist)/i.test((d.tema && d.tema.nome) || '') ? '1' : '';
    // each step isolated: an error in one does not stop the others, and shows up in the Map console
    for (const [nome, f] of [['tasks', detectarTarefas], ['drawing', desenhar], ['effects', detectarFins]]) {
      try { f(); } catch (err) { anotarErro(nome, err); }
    }
  });
  window.addEventListener('error', ev => anotarErro('window', ev.error || ev.message));
  function anotarErro(onde, err) {
    const txt = new Date().toLocaleTimeString('en-GB') + ' [console] ERROR in ' + onde + ': ' + (err && err.message || err) + (err && err.stack ? ' ' + String(err.stack).split('\n')[1] : '');
    if (errosTela[errosTela.length - 1] !== txt) errosTela.push(txt);
    if (errosTela.length > 10) errosTela.shift();
  }

  // ---------- Touch 150: infrared touch (mockup 2026-12-21-maquete-hp150.html): two beams cross where the console is pressed ----------
  // Only drawing, for 700 ms: the layer does not take the click, which goes on to the button below it.
  document.addEventListener('pointerdown', e => {
    if (document.body.dataset.cyber !== 'touch') return;
    const W = window.innerWidth, H = window.innerHeight, x = e.clientX, y = e.clientY, el = document.createElement('div');
    el.className = 'tq-toque'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<i class="x" style="left:' + x + 'px"></i><i class="y" style="top:' + y + 'px"></i><b style="left:' + Math.max(0, Math.min(x + 12, W - 150)) + 'px;top:' + Math.max(y - 32, 0) + 'px">Touch ' + Math.min(40, Math.floor(x / W * 41)) + ' x ' + Math.min(26, Math.floor(y / H * 27)) + '</b>';
    document.body.appendChild(el); setTimeout(() => el.remove(), 700);
  }, true);

  // ---------- DV/X Workstation menu (mockup .code/prototipos/2026-12-13-maquete-desqview-x.html): tapping Alt opens it ----------
  // The windows of the console (1 Map ... A About), Help and Quit; the number or letter on the right picks the item.
  const MENU_DVX = ABAS.map(([id, , nome], i) => [JANELA_N[i], nome, id]).concat([['-'], ['?', 'Help', 'ajuda'], ['Q', 'Quit', '']]);
  document.body.insertAdjacentHTML('beforeend', '<div class="dvx-menu" id="dvx-menu" role="menu" aria-label="M80 DV/X Workstation menu" hidden><div class="t">M80 DV/X Workstation</div>' +
    MENU_DVX.map(([k, nome, id]) => k === '-' ? '<hr>' : '<div role="menuitem" tabindex="-1" data-mk="' + k + '" data-mid="' + id + '"><span>' + (/^[1-9A]$/.test(k) ? k + ' ' : '') + esc(nome) + '</span><span>' + k + '</span></div>').join('') + '</div>');
  const elMenuDvx = document.getElementById('dvx-menu');
  let soAlt = false;
  function menuDvx(abrir) {
    elMenuDvx.hidden = !abrir;
    if (abrir) { const it = elMenuDvx.querySelector('[data-mid="' + ui.aba + '"]') || elMenuDvx.querySelector('[data-mk]'); if (it) it.focus(); }
  }
  function escolherMenuDvx(it) {
    menuDvx(false);
    if (it && it.dataset.mid) { ui.aba = it.dataset.mid; guardar(); desenhar(true); }
  }
  elMenuDvx.addEventListener('click', e => { const it = e.target.closest('[data-mk]'); if (it) escolherMenuDvx(it); });
  document.addEventListener('keyup', e => {
    if (e.key === 'Alt' && soAlt && document.body.dataset.cyber === 'dvx' && veu.hidden) { e.preventDefault(); menuDvx(elMenuDvx.hidden); }
    soAlt = false;
  });
  document.addEventListener('keydown', e => {
    soAlt = e.key === 'Alt';
    // DV/X menu open: it takes the keys (Esc closes, arrows move, Enter or the item key picks)
    if (!elMenuDvx.hidden) {
      if (e.key === 'Alt') return;
      e.preventDefault(); e.stopPropagation();
      const its = [...elMenuDvx.querySelectorAll('[data-mk]')], i = its.indexOf(document.activeElement);
      if (e.key === 'Escape') menuDvx(false);
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const n = its[(i + (e.key === 'ArrowDown' ? 1 : its.length - 1)) % its.length]; if (n) n.focus(); }
      else if (e.key === 'Enter') escolherMenuDvx(its[i]);
      else { const it = its.find(x => x.dataset.mk === e.key.toUpperCase()); if (it) escolherMenuDvx(it); }
      return;
    }
    // DV/X: the number of a window switches to it (A, the About, already is the About key)
    if (document.body.dataset.cyber === 'dvx' && /^[1-9]$/.test(e.key) && !e.ctrlKey && !e.altKey && veu.hidden && !(e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))) {
      ui.aba = ABAS[Number(e.key) - 1][0]; guardar(); desenhar(true); return;
    }
    // help open: Esc and Enter close it (as in the mockup); other keys do not touch the screen behind
    if (!veu.hidden) { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); fecharAjuda(); } return; }
    if (e.target && e.target.id === 'si') return;
    const k = e.key.toUpperCase();
    // DOS PC looks, Scripts tab: the underlined letter picks the script (the letters never repeat a tab key)
    if (ui.aba === 'scripts' && peleDos() && !e.ctrlKey && !e.altKey && k.length === 1) {
      const L = letrasScripts((d && d.scripts) || []), n = Object.keys(L).find(x => L[x] === k);
      if (n) { ui.script = n; ui.exec = null; guardar(); atualizarScripts(); return; }
    }
    const atalho = ABAS.find(a => a[1] === k);
    if (atalho && !e.ctrlKey && !e.altKey) { ui.aba = atalho[0]; guardar(); desenhar(true); return; }
    if (ui.aba === 'sobre' && !e.ctrlKey && !e.altKey && !e.shiftKey) {
      if (DOC_TECLA[e.key]) { e.preventDefault(); e.stopPropagation(); vs.postMessage({ tipo: 'abrirDoc', qual: DOC_TECLA[e.key] }); return; }
      if (e.key === 'F10') { e.preventDefault(); e.stopPropagation(); irConfig(); return; }
    }
    if (ui.aba === 'jobs') {
      const n = linhasJobs().length;
      if (e.key === 'ArrowDown') { ui.selJob = Math.min(n - 1, ui.selJob + 1); desenhar(true); }
      if (e.key === 'ArrowUp') { ui.selJob = Math.max(0, ui.selJob - 1); desenhar(true); }
      if (e.key === 'F8') {
        e.preventDefault();
        const l = linhasJobs()[ui.selJob];
        if (l && l.exec) vs.postMessage({ tipo: 'parar', id: l.exec });
        else vs.postMessage({ tipo: 'parar', id: -1 });
      }
    }
  });

  // local animation: spinner and timers every 250 ms; the recorder moves along
  setInterval(() => {
    quadro++;
    document.querySelectorAll('[data-giro]').forEach(el => { el.textContent = GIRO[quadro % 4]; });
    const boca = document.getElementById('boca');
    if (boca && podeAnimar()) boca.textContent = quadro % 2 ? '◄' : '■';
    document.querySelectorAll('[data-desde]').forEach(el => { el.textContent = tempo(agora() - Number(el.dataset.desde)); });
    if (ui.aba === 'gravador' && quadro % 2 === 0) desenhar();
    if (ui.aba === 'scripts' && quadro % 4 === 0) atualizarScripts();
  }, 250);

  desenhar();
})();
