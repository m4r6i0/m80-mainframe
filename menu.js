// M80 menu: side panel in the Quarterdeck Manifest style.
// Colored buttons with shadow, highlighted shortcut letter, real counts from the project.
const vscode = require('vscode');
const { TODOS: VISUAIS } = require('./visuais');
const fs = require('fs');
const path = require('path');

function raiz() {
  const f = vscode.workspace.workspaceFolders;
  return f && f.length ? f[0].uri.fsPath : undefined;
}

function contar(pasta, filtro) {
  try { return fs.readdirSync(pasta).filter(filtro).length; } catch { return 0; }
}

function arquivos(pasta, filtro) {
  try { return fs.readdirSync(pasta).filter(filtro).sort().reverse(); } catch { return []; }
}

async function escolherEAbrir(pasta, filtro, titulo) {
  const lista = arquivos(pasta, filtro);
  if (!lista.length) { vscode.window.showInformationMessage(`M80: nothing in ${path.basename(pasta)}.`); return; }
  const item = await vscode.window.showQuickPick(lista, { title: titulo });
  if (item) await vscode.window.showTextDocument(vscode.Uri.file(path.join(pasta, item)));
}

async function rodarScript() {
  const r = raiz(); if (!r) return;
  // Restricted Mode: the looks and the console work, but running code from an untrusted folder waits for trust
  if (!vscode.workspace.isTrusted) { vscode.window.showWarningMessage('M80: this folder is in Restricted Mode. Trust it (Manage Workspace Trust) to run its scripts.'); return; }
  const pasta = path.join(r, '.scripts');
  const lista = arquivos(pasta, f => /\.(js|sh|ps1)$/.test(f)).reverse();
  if (!lista.length) { vscode.window.showInformationMessage('M80: no scripts in .scripts.'); return; }
  const item = await vscode.window.showQuickPick(lista, { title: 'M80: run script' });
  if (!item) return;
  const rel = path.join('.scripts', item).split(path.sep).join('/');
  const cmd = item.endsWith('.js') ? `node ${rel}` : item.endsWith('.sh') ? `bash ${rel}` : `${process.platform === 'win32' ? 'powershell' : 'pwsh'} -File ${rel}`;
  const term = vscode.window.createTerminal({ name: `M80 ${item}`, cwd: r });
  term.show();
  term.sendText(cmd);
}

function botoes() {
  const r = raiz();
  const md = f => f.endsWith('.md') && f !== '00-INDICE.md';
  const nAn = r ? contar(path.join(r, '.analisys'), md) : 0;
  const nRe = r ? contar(path.join(r, '.report'), md) : 0;
  const nSc = r ? contar(path.join(r, '.scripts'), f => /\.(js|sh|ps1)$/.test(f)) : 0;
  const nAr = r ? contar(path.join(r, '.files'), () => true) : 0;
  const tema = vscode.workspace.getConfiguration('workbench').get('colorTheme') || '';
  // the theme name is a pt-BR identifier; the screen shows the look's English name
  const vis = VISUAIS.find(v => v.nome === tema);
  const nomeTela = vis ? vis.exibir.replace(/ Soft$/, '') : tema;
  return [
    { id: 'visual', tecla: 'V', rotulo: 'Visual', info: nomeTela.replace(/^M80 /, '').replace('Quarterdeck ', '').split(' ').slice(0, 2).join(' '), cor: 'laranja' },
    { id: 'suave', tecla: 'S', rotulo: 'Soft', info: / (Suave|Soft)$/.test(tema) ? 'on' : 'off', cor: 'azul' },
    { id: 'analises', tecla: 'A', rotulo: 'Analyses', info: String(nAn), cor: 'azul' },
    { id: 'relatorios', tecla: 'R', rotulo: 'Reports', info: String(nRe), cor: 'azul' },
    { id: 'scripts', tecla: 'C', rotulo: 'sCripts', info: String(nSc), cor: 'laranja' },
    { id: 'anexos', tecla: 'X', rotulo: 'inboX', info: String(nAr), cor: 'azul' },
    { id: 'claudemd', tecla: 'I', rotulo: 'Instructions', info: 'CLAUDE.md', cor: 'vermelho' },
    { id: 'explorador', tecla: 'E', rotulo: 'Explorer', info: '', cor: 'magenta' },
  ];
}

const ACOES = {
  visual: () => vscode.commands.executeCommand('m80.trocarVisual'),
  suave: () => vscode.commands.executeCommand('m80.alternarSuave'),
  analises: () => { const r = raiz(); if (r) return escolherEAbrir(path.join(r, '.analisys'), f => f.endsWith('.md'), 'M80: analyses'); },
  relatorios: () => { const r = raiz(); if (r) return escolherEAbrir(path.join(r, '.report'), f => f.endsWith('.md'), 'M80: reports'); },
  scripts: rodarScript,
  anexos: () => { const r = raiz(); if (r) return vscode.commands.executeCommand('revealInExplorer', vscode.Uri.file(path.join(r, '.files'))); },
  claudemd: () => { const r = raiz(); if (r) return vscode.window.showTextDocument(vscode.Uri.file(path.join(r, 'CLAUDE.md'))); },
  explorador: () => vscode.commands.executeCommand('workbench.view.explorer'),
  // C64 menu only: "I) QUIT" closes the side bar
  sair: () => vscode.commands.executeCommand('workbench.action.closeSidebar'),
};

// look active now (normal or Soft), to know whether the panel takes a C64 menu
function visualAtivo() {
  const tema = vscode.workspace.getConfiguration('workbench').get('colorTheme') || '';
  return VISUAIS.find(v => v.nome === tema);
}

// C64 looks (mockup .code/prototipos/2026-12-05-tema-c64-5-propostas.dc.html, approved on 2026-12-05): the panel is the
// disk utility menu. Frame with small squares in the corners, "* PROJECT *" title, keys A) to I) in a box, ">" and the
// selection bar, "CHOOSE YOUR WEAPON (A-I): _" prompt. Colors from the look's c64ui (visuais.js); same actions as the buttons.
function htmlC64(webview, vis, nome, nonce) {
  const u = vis.c64ui;
  const itens = [...botoes(), { id: 'sair', rotulo: 'Quit', info: '' }];
  const lista = itens.map((b, i) => {
    const k = String.fromCharCode(65 + i);
    return `<button class="m" data-id="${b.id}" data-k="${k}" ${i === 0 ? 'autofocus' : ''}><span class="kb">${k}</span><span class="gt">&gt;</span><span class="nm">${esc(b.rotulo.toUpperCase())}</span><span class="vl">${esc(String(b.info).toUpperCase())}</span></button>`;
  }).join('');
  const ult = String.fromCharCode(64 + itens.length);
  return `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<style>
  body { margin: 0; padding: 14px 12px; background: var(--vscode-sideBar-background); color: ${u.name};
         font-family: var(--vscode-editor-font-family); font-size: var(--vscode-editor-font-size); }
  .cab { color: ${u.desc}; margin-bottom: 10px; }
  .moldura { position: relative; border: 2px solid ${u.frame}; padding: 10px 10px 8px; display: flex; flex-direction: column; gap: 4px; }
  .cn { position: absolute; width: 10px; height: 10px; border: 2px solid ${u.frame}; background: var(--vscode-sideBar-background); }
  .cn.a { left: -7px; top: -7px; } .cn.b { right: -7px; top: -7px; } .cn.c { left: -7px; bottom: -7px; } .cn.d { right: -7px; bottom: -7px; }
  .titulo { color: ${u.title}; padding: 2px 0 8px; text-transform: uppercase; }
  .m { display: flex; align-items: center; gap: 6px; width: 100%; padding: 0 4px 0 0; border: 0; background: transparent; color: ${u.name};
       font: inherit; cursor: pointer; text-align: left; }
  .m .kb { background: ${u.keyBg}; color: ${u.keyTx}; padding: 0 4px; }
  .m .gt { color: ${u.title}; }
  .m .nm { flex: 1; }
  .m .vl { color: ${u.desc}; }
  .m:hover, .m:focus { background: ${u.bar}; color: ${u.barTx}; outline: none; }
  .m:hover .vl, .m:focus .vl, .m:hover .gt, .m:focus .gt { color: ${u.barTx}; }
  .prompt { color: ${u.prompt}; padding-top: 6px; }
  .cur { color: var(--vscode-sideBar-foreground, ${u.name}); animation: pisca 1s steps(1) infinite; }
  @keyframes pisca { 50% { opacity: 0; } }
  .rodape { margin-top: 10px; color: ${u.desc}; white-space: pre; }
</style></head><body>
<div class="cab">M80 MANIFEST: MENU</div>
<div class="moldura"><span class="cn a"></span><span class="cn b"></span><span class="cn c"></span><span class="cn d"></span>
  <div class="titulo">* ${esc(nome)} *</div>
  ${lista}
  <div class="prompt">CHOOSE YOUR WEAPON (A-${ult}): <span class="cur">_</span></div>
</div>
<div class="rodape">F5=REFRESH  A-${ult}=CHOOSE</div>
<script nonce="${nonce}">
  const vs = acquireVsCodeApi();
  const itens = () => [...document.querySelectorAll('.m')];
  itens().forEach(b => b.addEventListener('click', () => vs.postMessage({ id: b.dataset.id })));
  document.addEventListener('keydown', e => {
    if (e.key === 'F5') { e.preventDefault(); vs.postMessage({ id: 'atualizar' }); return; }
    const b = itens().find(x => x.dataset.k === e.key.toUpperCase());
    if (b && !e.ctrlKey && !e.altKey) { e.preventDefault(); b.focus(); vs.postMessage({ id: b.dataset.id }); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const t = itens(); const i = t.indexOf(document.activeElement);
      const n = t[(i + (e.key === 'ArrowDown' ? 1 : t.length - 1)) % t.length]; if (n) { e.preventDefault(); n.focus(); }
    }
    if (e.key === 'Enter' && document.activeElement && document.activeElement.dataset.id) { e.preventDefault(); vs.postMessage({ id: document.activeElement.dataset.id }); }
  });
</script></body></html>`;
}

// shortcut letter underlined in the button label (same rule as the Manifest buttons)
function rotuloComTecla(b) {
  const k = b.rotulo.indexOf(b.tecla) >= 0 ? b.rotulo.indexOf(b.tecla) : b.rotulo.toUpperCase().indexOf(b.tecla);
  return k >= 0 ? `${esc(b.rotulo.slice(0, k))}<u>${esc(b.rotulo[k])}</u>${esc(b.rotulo.slice(k + 1))}` : esc(b.rotulo);
}
// keyboard of the DOS PC panels: letter = shortcut, arrows move, Enter runs, F5 refreshes (same keys as the Manifest panel)
const TECLADO_DOS = `
  const vs = acquireVsCodeApi();
  const itens = () => [...document.querySelectorAll('.b')];
  itens().forEach(b => b.addEventListener('click', () => vs.postMessage({ id: b.dataset.id })));
  document.addEventListener('keydown', e => {
    if (e.key === 'F5') { e.preventDefault(); vs.postMessage({ id: 'atualizar' }); return; }
    const b = itens().find(x => x.dataset.k === e.key.toUpperCase());
    if (b && !e.ctrlKey && !e.altKey) { e.preventDefault(); b.focus(); vs.postMessage({ id: b.dataset.id }); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const t = itens(); const i = t.indexOf(document.activeElement);
      const n = t[(i + (e.key === 'ArrowDown' ? 1 : t.length - 1)) % t.length]; if (n) { e.preventDefault(); n.focus(); }
    }
    if (e.key === 'Enter' && document.activeElement && document.activeElement.dataset.id) { e.preventDefault(); vs.postMessage({ id: document.activeElement.dataset.id }); }
  });`;

// DV/X Workstation (mockup .code/prototipos/2026-12-13-maquete-desqview-x.html, approved on 2026-12-13): the panel is the
// Application Manager "Main": a numbered window with the petrol title bar, gray embossed buttons over the speckled cyan backdrop,
// each button with the name, the value and a colored strip. Colors from the look's dosui (visuais.js); same actions as the Manifest.
function htmlDvx(webview, vis, nome, nonce) {
  const u = vis.dosui;
  const lista = botoes().map((b, i) => `<button class="b" data-id="${b.id}" data-k="${b.tecla}" ${i === 0 ? 'autofocus' : ''}><span class="l"><span class="r">${rotuloComTecla(b)}</span><span class="i">${esc(b.info)}</span></span><span class="fx" style="background:${(u.faixas && u.faixas[b.id]) || u.sombra}"></span></button>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<style>
  body { margin: 0; padding: 8px; background: var(--vscode-sideBar-background); color: ${u.tx};
         font-family: var(--vscode-editor-font-family); font-size: var(--vscode-editor-font-size); }
  .w { background: ${u.face}; border: 3px solid ${u.moldura}; box-shadow: 3px 3px 0 rgba(0, 0, 0, .45); }
  .tb { display: flex; align-items: center; gap: 6px; background: ${u.titulo}; color: #fff; padding: 2px 4px; white-space: nowrap; overflow: hidden; font-weight: bold; }
  .tb b { display: inline-grid; place-items: center; min-width: 18px; height: 16px; padding: 0 3px; background: ${u.face}; color: #000;
          box-shadow: inset 1px 1px 0 ${u.luz}, inset -1px -1px 0 ${u.sombra}; flex: none; }
  .tb .t { overflow: hidden; text-overflow: ellipsis; }
  .tb .bt { margin-left: auto; display: flex; gap: 4px; flex: none; }
  .tb .bt i { width: 11px; height: 11px; border: 2px solid #fff; display: block; }
  .tb .bt i + i { transform: rotate(45deg) scale(.8); }
  .fundo { background: radial-gradient(${u.ponto} 1px, transparent 1.4px) 0 0 / 5px 5px, ${u.fundo}; padding: 6px 8px; display: grid; gap: 4px; }
  .b { display: block; width: 100%; padding: 3px 5px 4px; border: 0; background: ${u.face}; color: ${u.tx}; font: inherit; cursor: pointer; text-align: left;
       box-shadow: inset 2px 2px 0 ${u.luz}, inset -2px -2px 0 ${u.sombra}; }
  .b .l { display: flex; justify-content: space-between; gap: 8px; }
  .b .i { color: #333; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .b u { text-decoration: underline; text-underline-offset: 2px; }
  .b .fx { display: block; height: 12px; margin-top: 3px; box-shadow: inset 2px 2px 0 rgba(0, 0, 0, .3); }
  .b:hover, .b:focus { outline: 2px solid ${u.sel}; outline-offset: -2px; }
  .b:active { box-shadow: inset 2px 2px 0 ${u.sombra}, inset -2px -2px 0 ${u.luz}; }
  .rodape { color: ${u.tx}; padding: 2px 0 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style></head><body>
<div class="w">
  <div class="tb"><b>4</b><span class="t">Main · ${esc(nome)}</span><span class="bt"><i></i><i></i></span></div>
  <div class="fundo">
    ${lista}
    <div class="rodape">F5 Refresh · Letter = Shortcut</div>
  </div>
</div>
<script nonce="${nonce}">${TECLADO_DOS}</script></body></html>`;
}

// Disk Cockpit 486 (mockup .code/prototipos/2026-12-13-maquete-vga-copy.html, approved on 2026-12-13): an embossed khaki panel with
// the engraved title over the navy lattice and a column of khaki buttons with the underlined letter; Visual has the red switch and the
// lamp, the counts are green counters on black. Colors from the look's dosui (visuais.js); same actions as the Manifest buttons.
function htmlCockpit(webview, vis, nome, nonce) {
  const u = vis.dosui;
  const CONTA = ['analises', 'relatorios', 'scripts', 'anexos'];
  const lado = b => b.id === 'visual' ? '<span class="sw"><span class="knob"></span><span class="lamp"></span></span>'
    : CONTA.includes(b.id) ? `<span class="cnt">${esc(String(b.info).padStart(2, '0'))}</span>`
    : b.id === 'suave' ? `<span class="sw"><span class="v">${esc(String(b.info).toUpperCase())}</span><span class="lamp${b.info === 'on' ? '' : ' off'}"></span></span>`
    : `<span class="v">${esc(b.info)}</span>`;
  const lista = botoes().map((b, i) => `<button class="b" data-id="${b.id}" data-k="${b.tecla}" ${i === 0 ? 'autofocus' : ''}><span class="r">${rotuloComTecla(b)}</span>${lado(b)}</button>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<style>
  body { margin: 0; padding: 8px; color: ${u.tx}; font-family: var(--vscode-editor-font-family); font-size: var(--vscode-editor-font-size);
         background: repeating-linear-gradient(45deg, transparent 0 5px, ${u.trelica} 5px 6px), repeating-linear-gradient(-45deg, transparent 0 5px, ${u.trelica} 5px 6px), #000; }
  .p { background: ${u.face}; border: 1px solid #000; box-shadow: inset 2px 2px 0 ${u.luz}, inset -2px -2px 0 ${u.sombra}; padding: 6px; display: grid; gap: 5px; }
  .eng { color: #000; text-shadow: 1px 1px 0 ${u.luz}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 3px; }
  .b { display: flex; justify-content: space-between; align-items: center; gap: 6px; width: 100%; min-height: 34px; padding: 3px 7px; border: 1px solid #000;
       background: ${u.face}; color: #000; text-shadow: 1px 1px 0 ${u.luz}; font: inherit; cursor: pointer; text-align: left; white-space: nowrap; overflow: hidden;
       box-shadow: inset 2px 2px 0 ${u.luz}, inset -2px -2px 0 ${u.sombra}; }
  /* underline drawn with the text (a bottom border was clipped by the overflow of .r and did not show) */
  .b u { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 2px; text-decoration-color: ${u.sombra}; }
  .b .r { overflow: hidden; text-overflow: ellipsis; }
  .b .v { font-size: .9em; overflow: hidden; text-overflow: ellipsis; }
  .b:focus, .b:active { box-shadow: inset 2px 2px 0 ${u.sombra}, inset -2px -2px 0 ${u.luz}; outline: none; }
  .sw { display: flex; gap: 5px; align-items: center; flex: none; }
  .lamp { display: inline-block; width: 22px; height: 9px; background: ${u.lampada}; box-shadow: inset 1px 1px 0 ${u.sombra}; flex: none; }
  .lamp.off { background: ${u.apagada}; }
  .knob { display: inline-block; width: 7px; height: 14px; background: ${u.chave}; border: 1px solid #000; flex: none; }
  .cnt { background: #000; color: ${u.lampada}; padding: 0 5px; box-shadow: inset 1px 1px 0 ${u.sombra}; flex: none; text-shadow: none; }
</style></head><body>
<div class="p">
  <div class="eng">M80 Manifest · ${esc(nome)}</div>
  ${lista}
  <div class="eng">F5 Refresh · letter = shortcut</div>
</div>
<script nonce="${nonce}">${TECLADO_DOS}</script></body></html>`;
}

// Touch 150 (approved on 2026-12-21, mockup .code/prototipos/2026-12-21-maquete-hp150.html): the panel is the application manager of the
// Map M1: two-line boxes in half brightness, the focused one inverse with the arrow above it. Colors from the look's theme; same actions as the Manifest.
// Color palettes 1 to 5 (approved on 2026-12-21): title bar, boxes at rest (soft keys) and the focused box ("now") in the colors of their roles.
function cssPapeisTouch(vis) {
  const p = vis && vis.touchui && vis.touchui.papeis; if (!p) return '';
  return `  .cab { background: ${p.hd[0]}; color: ${p.hd[1]}; }
  .b .cx { background: ${p.ky[0]}; color: ${p.ky[1]}; }
  .b:hover .cx, .b:focus .cx { background: ${p.on[0]}; color: ${p.on[1]};${p.on[2] ? ' outline: 2px solid ' + p.on[2] + ';' : ''} }
`;
}
function htmlTouch(webview, vis, nome, nonce) {
  const lista = botoes().map((b, i) => `<button class="b" data-id="${b.id}" data-k="${b.tecla}" ${i === 0 ? 'autofocus' : ''}><span class="s">↓</span><span class="cx"><span class="r">${rotuloComTecla(b)}</span><span class="r">${esc(b.info) || '&nbsp;'}</span></span></button>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<style>
  body { --bg: var(--vscode-editor-background); --fg: var(--vscode-editor-foreground); --dim: var(--vscode-editorLineNumber-foreground);
         margin: 0; padding: 8px; background: var(--bg); color: var(--fg); font: 16px/20px var(--vscode-editor-font-family), monospace; }
  .cab { display: flex; justify-content: space-between; gap: 8px; background: var(--fg); color: var(--bg); padding: 0 8px; white-space: nowrap; overflow: hidden; }
  .pj { border: 1px solid var(--fg); text-align: center; line-height: 26px; margin-top: 4px; padding: 0 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .g { display: grid; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 6px 12px; padding: 4px 0 8px; }
  .b { display: block; width: 100%; min-width: 0; padding: 0; border: 0; background: transparent; color: var(--fg); font: inherit; cursor: pointer; text-align: left; outline: none; }
  .b .s { display: block; height: 20px; line-height: 18px; visibility: hidden; }
  .b .cx { display: block; padding: 0 4px; background: var(--dim); color: var(--bg); }
  .b .r { display: block; height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .b u { text-decoration: underline; text-underline-offset: 2px; }
  .b:hover .cx, .b:focus .cx { background: var(--fg); } .b:focus .s { visibility: visible; }
  .rodape { text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
${cssPapeisTouch(vis)}</style></head><body>
<div class="cab"><span>M80 TOUCH</span><span>MENU</span></div>
<div class="pj">${esc(nome)}</div>
<div class="g">${lista}</div>
<div class="rodape">F5 Refresh · letter = shortcut</div>
<script nonce="${nonce}">${TECLADO_DOS}</script></body></html>`;
}

function html(webview) {
  const r = raiz();
  const nome = r ? path.basename(r) : 'no project';
  const nonce = Math.random().toString(36).slice(2);
  const vis = visualAtivo();
  if (vis && vis.c64ui) return htmlC64(webview, vis, nome, nonce);
  if (vis && vis.touchui) return htmlTouch(webview, vis, nome, nonce);
  if (vis && vis.dosui) return (vis.dosui.estilo === 'cockpit' ? htmlCockpit : htmlDvx)(webview, vis, nome, nonce);
  const lista = botoes().map((b, i) => {
    const k = b.rotulo.indexOf(b.tecla) >= 0 ? b.rotulo.indexOf(b.tecla) : b.rotulo.toUpperCase().indexOf(b.tecla);
    const rot = k >= 0 ? `${esc(b.rotulo.slice(0, k))}<u>${esc(b.rotulo[k])}</u>${esc(b.rotulo.slice(k + 1))}` : esc(b.rotulo);
    return `<button class="b ${b.cor}" data-id="${b.id}" data-k="${b.tecla}" ${i === 0 ? 'autofocus' : ''}><span class="r">${rot}</span><span class="i">${esc(b.info)}</span></button>`;
  }).join('');
  return `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}';">
<style>
  body { margin: 0; padding: 12px 10px; background: var(--vscode-sideBar-background); color: var(--vscode-sideBar-foreground, var(--vscode-foreground));
         font-family: var(--vscode-editor-font-family); font-size: var(--vscode-editor-font-size); }
  .moldura { border: 3px double var(--vscode-sideBar-foreground, #000); padding: 12px 12px 8px; }
  .titulo { display: inline-block; background: #ff0000; color: #ffff55; padding: 2px 10px; margin-bottom: 14px; box-shadow: 6px 5px 0 #555; }
  .b { display: flex; justify-content: space-between; gap: 8px; width: calc(100% - 8px); margin: 0 8px 10px 0; padding: 1px 8px;
       border: 0; font: inherit; cursor: pointer; box-shadow: 6px 5px 0 #000000; text-align: left; }
  .b u { text-decoration: none; color: #ffff55; }
  .b .i { opacity: .9; }
  .laranja { background: #ffaa00; color: #000; } .laranja u { color: #fff; }
  .azul { background: #0000aa; color: #fff; }
  .vermelho { background: #ff0000; color: #fff; }
  .magenta { background: #ff00ff; color: #fff; }
  .b:hover, .b:focus { background: #00aaff; color: #000; outline: none; }
  .b:focus::before { content: '\\25BA'; color: #fff; margin-left: -6px; }
  .b:active { transform: translate(3px, 3px); box-shadow: 3px 2px 0 #000; }
  .rodape { margin-top: 10px; white-space: pre; }
</style></head><body>
<div class="moldura">
  <span class="titulo">${esc(nome)}</span>
  ${lista}
  <div class="rodape">F5=Refresh  Letter=Shortcut</div>
</div>
<script nonce="${nonce}">
  const vs = acquireVsCodeApi();
  document.querySelectorAll('.b').forEach(b => b.addEventListener('click', () => vs.postMessage({ id: b.dataset.id })));
  document.addEventListener('keydown', e => {
    if (e.key === 'F5') { e.preventDefault(); vs.postMessage({ id: 'atualizar' }); return; }
    const b = [...document.querySelectorAll('.b')].find(x => x.dataset.k === e.key.toUpperCase());
    if (b && !e.ctrlKey && !e.altKey) { e.preventDefault(); b.focus(); vs.postMessage({ id: b.dataset.id }); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const t = [...document.querySelectorAll('.b')]; const i = t.indexOf(document.activeElement);
      const n = t[(i + (e.key === 'ArrowDown' ? 1 : t.length - 1)) % t.length]; if (n) { e.preventDefault(); n.focus(); }
    }
  });
</script></body></html>`;
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

class MenuM80 {
  resolveWebviewView(view) {
    this.view = view;
    view.webview.options = { enableScripts: true };
    view.webview.html = html(view.webview);
    view.webview.onDidReceiveMessage(async m => {
      if (m.id === 'atualizar') { this.atualizar(); return; }
      const acao = ACOES[m.id];
      if (acao) { await acao(); this.atualizar(); }
    });
    view.onDidChangeVisibility(() => { if (view.visible) this.atualizar(); });
  }
  atualizar() {
    if (this.view) this.view.webview.html = html(this.view.webview);
  }
}

function registrarMenu(context) {
  const menu = new MenuM80();
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('m80.menu', menu),
    vscode.workspace.onDidChangeConfiguration(e => { if (e.affectsConfiguration('workbench.colorTheme')) menu.atualizar(); }),
    vscode.commands.registerCommand('m80.abrirMenu', () => vscode.commands.executeCommand('m80.menu.focus'))
  );
}

module.exports = { registrarMenu, botoes, html, htmlC64, htmlDvx, htmlCockpit, htmlTouch };
