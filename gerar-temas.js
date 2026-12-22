// Generates themes/*.json from visuais.js. Run: node gerar-temas.js
const fs = require('fs');
const path = require('path');
const { TODOS: VISUAIS, CGA_ANSI } = require('./visuais');
const { SPINNER } = require('./spinner');
function lin(h) { return [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); }
function luz(h) { const [r, g2, b] = lin(h); return 0.2126 * r + 0.7152 * g2 + 0.0722 * b; }
function contraste(a, b) { const x = luz(a), y = luz(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
// the Claude panel uses the sidebar background with the editor text and the general text
const falhas = [];
for (const v of VISUAIS) {
  for (const [nome, fundo, texto] of [['editor', v.c.bg, v.c.fg], ['sidebar', v.c.side[0], v.c.side[1]], ['Claude panel', v.c.side[0], v.c.fg], ['terminal', v.c.term[0], v.c.term[1]]]) {
    const cr = contraste(fundo, texto);
    if (cr < 4.5) falhas.push(`${v.nome}: ${nome} ${texto} on ${fundo} = ${cr.toFixed(1)}`);
  }
}
if (falhas.length) { console.error('CONTRAST BELOW 4.5: ' + falhas.join(' ; ')); process.exit(1); }
console.log('contrast ok in', VISUAIS.length, 'themes (editor, sidebar, Claude panel and terminal)');

// a readable text color on bg: the first of the candidates with contrast of at least 4.5:1, or the best of them
function legivel(bg, ...cands) { const b = bg.slice(0, 7); const ok = cands.find(x => contraste(x.slice(0, 7), b) >= 4.5); return ok || cands.reduce((m, x) => contraste(x.slice(0, 7), b) > contraste(m.slice(0, 7), b) ? x : m); }

function cores(v) {
  const c = v.c;
  const claro = v.tipo === 'light' || luz(c.side[0]) > 0.25;
  return {
    'foreground': c.side[1],
    'focusBorder': c.focus,
    'contrastBorder': c.border,
    'widget.shadow': '#00000000',
    'selection.background': c.sel,
    'editor.background': c.bg,
    'editor.foreground': c.fg,
    'editorCursor.foreground': c.cur,
    'editor.selectionBackground': c.sel,
    'editor.inactiveSelectionBackground': c.sel + '80',
    'editor.selectionHighlightBackground': c.sel + '55',
    'editor.wordHighlightBackground': c.sel + '40',
    'editor.findMatchBackground': c.status[0],
    'editor.findMatchHighlightBackground': c.sel + '66',
    'editor.lineHighlightBackground': c.bg,
    'editor.lineHighlightBorder': '#00000000',
    'editorLineNumber.foreground': c.lineNo,
    'editorLineNumber.activeForeground': c.fg,
    'editorIndentGuide.background1': '#00000000',
    'editorWhitespace.foreground': c.lineNo + '80',
    'editorGutter.background': c.bg,
    'editorWidget.background': c.widget[0],
    'editorWidget.foreground': c.widget[1],
    'editorWidget.border': c.border,
    'editorSuggestWidget.background': c.widget[0],
    'editorSuggestWidget.foreground': c.widget[1],
    'editorSuggestWidget.selectedBackground': c.listSel[0],
    'editorSuggestWidget.selectedForeground': c.listSel[1],
    'editorHoverWidget.background': c.widget[0],
    'editorHoverWidget.foreground': c.widget[1],
    'editorHoverWidget.border': c.border,
    'editorHoverWidget.statusBarBackground': c.widget[0],
    'widget.border': c.border,
    'editorSuggestWidget.border': c.border,
    'editorGroup.border': c.border,
    'editorGroupHeader.tabsBackground': c.tabs,
    'editorGroupHeader.noTabsBackground': c.tabs,
    'breadcrumb.background': c.tabs,
    'breadcrumb.foreground': c.tabIn[1],
    'tab.activeBackground': c.tabAct[0],
    'tab.activeForeground': c.tabAct[1],
    'tab.inactiveBackground': c.tabIn[0],
    'tab.inactiveForeground': c.tabIn[1],
    'tab.border': c.tabs,
    'tab.activeBorder': c.focus,
    'titleBar.activeBackground': c.title[0],
    'titleBar.activeForeground': c.title[1],
    'titleBar.inactiveBackground': c.title[0],
    'titleBar.inactiveForeground': c.title[1],
    'titleBar.border': c.border,
    'menubar.selectionBackground': c.menuSel[0],
    'menubar.selectionForeground': c.menuSel[1],
    'menu.background': c.menu[0],
    'menu.foreground': c.menu[1],
    'menu.selectionBackground': c.menuSel[0],
    'menu.selectionForeground': c.menuSel[1],
    'menu.border': c.border,
    'activityBar.background': c.activity[0],
    'activityBar.foreground': c.activity[1],
    'activityBar.inactiveForeground': c.activity[1] + '99',
    'activityBarBadge.background': c.status[0],
    'activityBarBadge.foreground': c.status[1],
    'sideBar.background': c.side[0],
    'sideBar.foreground': c.side[1],
    'sideBar.border': c.border,
    'sideBarTitle.foreground': c.side[1],
    'sideBarSectionHeader.background': c.sideHead[0],
    'sideBarSectionHeader.foreground': c.sideHead[1],
    'list.activeSelectionBackground': c.listSel[0],
    'list.activeSelectionForeground': c.listSel[1],
    'list.inactiveSelectionBackground': c.listIn[0],
    'list.inactiveSelectionForeground': c.listIn[1],
    'list.focusBackground': c.listSel[0],
    'list.focusForeground': c.listSel[1],
    'list.focusOutline': c.focus,
    'list.hoverBackground': c.hover,
    'list.highlightForeground': c.focus,
    'statusBar.background': c.status[0],
    'statusBar.foreground': c.status[1],
    'statusBar.noFolderBackground': c.status[0],
    'statusBar.noFolderForeground': c.status[1],
    'statusBar.debuggingBackground': '#AA0000',
    'statusBar.debuggingForeground': '#FFFFFF',
    'statusBar.border': c.status[0],
    'statusBarItem.hoverBackground': c.sel,
    'statusBarItem.remoteBackground': c.status[0],
    'statusBarItem.remoteForeground': c.status[1],
    'panel.background': c.bg,
    'panel.border': c.border,
    'panelTitle.activeForeground': c.fg,
    'panelTitle.activeBorder': c.focus,
    // DOS PC looks: the inactive panel tabs sit on the tab bar color (c.tabs); the line number color had 2.4:1 there
    'panelTitle.inactiveForeground': v.dos ? legivel(c.tabs, c.lineNo, c.tabIn[1], '#000000', '#FFFFFF') : c.lineNo,
    // VS Code "modern UI" (1.150) paints the active editor and panel tab text with modernTab/modernEditorTab.activeForeground, which falls
    // back to list.inactiveSelectionForeground. Written for every theme with that same value (no change), except the DOS PC looks, where
    // it is black on the DOS blue: there the text of the active tab (editor) and of the panel title (panel) is used.
    'modernTab.activeForeground': v.dos ? legivel(c.bg, c.listIn[1], c.fg) : c.listIn[1],
    'modernEditorTab.activeForeground': v.dos ? legivel(c.tabAct[0], c.listIn[1], c.tabAct[1]) : c.listIn[1],
    'terminal.background': c.term[0],
    'terminal.foreground': c.term[1],
    'terminalCursor.foreground': c.cur,
    'terminal.selectionBackground': c.sel + '99',
    'input.background': c.input[0],
    'input.foreground': c.input[1],
    'input.border': c.border,
    'dropdown.background': c.input[0],
    'dropdown.foreground': c.input[1],
    'dropdown.border': c.border,
    'quickInput.background': c.widget[0],
    'quickInput.foreground': c.widget[1],
    'quickInputList.focusBackground': c.listSel[0],
    'quickInputList.focusForeground': c.listSel[1],
    'button.background': c.status[0],
    'button.foreground': c.status[1],
    'button.hoverBackground': c.sel,
    'badge.background': c.status[0],
    'badge.foreground': c.status[1],
    'scrollbarSlider.background': c.sel + '80',
    'scrollbarSlider.hoverBackground': c.sel + 'AA',
    'scrollbarSlider.activeBackground': c.sel,
    'textPreformat.foreground': claro ? c.kw : c.str,
    'textPreformat.background': claro ? '#0000001F' : '#FFFFFF1A',
    'textCodeBlock.background': claro ? '#0000001A' : '#00000040',
    'textBlockQuote.background': claro ? '#0000000F' : '#FFFFFF0F',
    'textLink.foreground': c.kw,
    'textLink.activeForeground': c.focus,
    'notifications.background': c.widget[0],
    'notifications.foreground': c.widget[1],
    'notifications.border': c.border,
    'peekView.border': c.border,
    'gitDecoration.modifiedResourceForeground': claro ? '#5A2D00' : '#FFFF55',
    'gitDecoration.untrackedResourceForeground': claro ? '#004D00' : '#55FF55',
    'gitDecoration.deletedResourceForeground': claro ? '#7A0000' : '#FF5555',
    'errorForeground': claro ? '#AA0000' : '#FF5555',
    'editorError.foreground': claro ? '#AA0000' : '#FF5555',
    'editorWarning.foreground': claro ? '#5A2D00' : '#FFFF55',
    'editorInfo.foreground': claro ? '#0000AA' : '#55FFFF',
    'minimap.background': c.bg,
    ...(v.ansi || CGA_ANSI),
    ...(v.touchui ? (v.touchui.papeis ? coresPapeis(v) : coresFosforo(c)) : {})
  };
}

// Touch 150: everything in the two levels of the phosphor. Inverse video for what is active (tab, panel, icon), half brightness for the
// rest; no red, yellow or blue anywhere. c.status[0] = half brightness, c.fg = full brightness, c.sel = glow, c.bg = screen.
function coresFosforo(c) {
  const fg = c.fg, bg = c.bg, dim = c.status[0], soft = c.sel;
  return {
    'statusBarItem.hoverBackground': fg, 'statusBarItem.hoverForeground': bg, 'button.hoverBackground': fg,
    'statusBar.debuggingBackground': fg, 'statusBar.debuggingForeground': bg,
    'activityBar.foreground': bg, 'activityBar.activeBackground': fg, 'activityBar.inactiveForeground': dim, 'activityBarTop.foreground': bg, 'activityBarTop.activeBackground': fg, 'activityBarTop.inactiveForeground': dim,
    'modernActivityBar.activeBackground': fg, 'modernActivityBar.activeForeground': bg, 'modernActivityBarItem.activeBackground': fg, 'modernActivityBarItem.activeForeground': bg,
    'modernActivityBar.hoverBackground': soft, 'modernActivityBar.hoverForeground': fg, 'modernActivityBarItem.hoverBackground': soft, 'modernActivityBarItem.hoverForeground': fg,
    // VS Code with connected tabs paints the active panel tab with the panel background: the text must stay readable there
    'modernTab.activeBackground': soft, 'modernTab.activeForeground': fg, 'list.focusHighlightForeground': bg, 'modernTab.hoverBackground': soft, 'modernTab.hoverForeground': fg,
    // with "showTabs": "single" the title takes tab.activeForeground over the editor background
    'tab.activeBackground': soft, 'tab.activeForeground': fg,
    'modernEditorTab.activeBackground': soft, 'modernEditorTab.activeForeground': fg, 'modernEditorTab.activeHoverBackground': soft,
    'modernEditorTab.hoverBackground': soft, 'modernEditorTab.hoverForeground': fg,
    'editor.findMatchBackground': dim, 'editor.selectionBackground': soft, 'editor.lineHighlightBackground': bg,
    'gitDecoration.modifiedResourceForeground': fg, 'gitDecoration.untrackedResourceForeground': dim, 'gitDecoration.deletedResourceForeground': dim,
    'gitDecoration.addedResourceForeground': fg, 'gitDecoration.ignoredResourceForeground': dim, 'gitDecoration.stageModifiedResourceForeground': fg, 'gitDecoration.conflictingResourceForeground': fg,
    'errorForeground': fg, 'editorError.foreground': fg, 'editorWarning.foreground': dim, 'editorInfo.foreground': dim, 'list.errorForeground': fg, 'list.warningForeground': dim,
    'problemsErrorIcon.foreground': fg, 'problemsWarningIcon.foreground': dim, 'problemsInfoIcon.foreground': dim, 'descriptionForeground': dim, 'icon.foreground': fg,
    'editorGutter.addedBackground': fg, 'editorGutter.modifiedBackground': dim, 'editorGutter.deletedBackground': dim,
    'diffEditor.insertedTextBackground': dim + '55', 'diffEditor.removedTextBackground': soft, 'diffEditor.insertedLineBackground': soft, 'diffEditor.removedLineBackground': bg,
    'progressBar.background': fg, 'charts.foreground': fg, 'textPreformat.background': soft, 'textCodeBlock.background': bg, 'textBlockQuote.background': soft
  };
}

// Touch 150, color palettes 1 to 5 (mockup 2026-12-21-touch150-5-cores.html): the same rules as the phosphor, with the text color and the
// dim text color in place of the two brightness levels, and the "now" colors on what is active. The active tab keeps a readable
// pair of its own (the custom CSS of aparencia.js paints it with the "now" colors, read from activityBar.activeBackground/foreground).
function coresPapeis(v) {
  const c = v.c, p = v.touchui.papeis, on = p.on;
  return {
    ...coresFosforo({ fg: c.fg, bg: c.bg, status: [v.touchui.dim], sel: c.sel }),
    'statusBarItem.hoverBackground': on[0], 'statusBarItem.hoverForeground': on[1],
    'statusBar.debuggingBackground': p.er[0], 'statusBar.debuggingForeground': p.er[1],
    'activityBar.foreground': on[1], 'activityBar.activeBackground': on[0], 'activityBarTop.foreground': on[1], 'activityBarTop.activeBackground': on[0],
    'modernActivityBar.activeBackground': on[0], 'modernActivityBar.activeForeground': on[1], 'modernActivityBarItem.activeBackground': on[0], 'modernActivityBarItem.activeForeground': on[1],
    'list.focusHighlightForeground': on[1],
    'button.background': p.ky[0], 'button.foreground': p.ky[1], 'button.hoverBackground': c.sel,
    'editor.findMatchBackground': on[0] + '40'
  };
}

function tokens(v) {
  const c = v.c;
  return [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.cm, fontStyle: '' } },
    { scope: ['keyword', 'keyword.control', 'storage', 'storage.type', 'storage.modifier'], settings: { foreground: c.kw, fontStyle: '' } },
    { scope: ['string', 'string.quoted', 'punctuation.definition.string'], settings: { foreground: c.str } },
    { scope: ['constant.numeric', 'constant.language', 'constant.character'], settings: { foreground: c.num } },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call'], settings: { foreground: c.fn } },
    { scope: ['entity.name.type', 'entity.name.class', 'support.type', 'support.class'], settings: { foreground: c.type } },
    { scope: ['variable', 'meta', 'punctuation', 'source'], settings: { foreground: c.fg } },
    { scope: ['entity.name.tag', 'markup.heading'], settings: { foreground: c.kw, fontStyle: '' } },
    { scope: ['entity.other.attribute-name'], settings: { foreground: c.fn } },
    { scope: ['markup.bold'], settings: { fontStyle: 'bold' } },
    { scope: ['markup.italic', 'emphasis'], settings: { fontStyle: '' } },
    { scope: ['markup.inserted'], settings: { foreground: v.touchui ? c.fg : v.tipo === 'light' ? '#00AA00' : '#55FF55' } },
    { scope: ['markup.deleted', 'invalid'], settings: { foreground: v.touchui ? c.cm : v.tipo === 'light' ? '#AA0000' : '#FF5555' } }
  ];
}

const dir = path.join(__dirname, 'themes');
fs.mkdirSync(dir, { recursive: true });
for (const v of VISUAIS) {
  const tema = {
    $schema: 'vscode://schemas/color-theme',
    name: v.nome,
    type: v.tipo,
    semanticHighlighting: false,
    colors: cores(v),
    tokenColors: tokens(v)
  };
  fs.writeFileSync(path.join(dir, v.id + '.json'), JSON.stringify(tema, null, 2) + '\n');
  console.log('theme generated:', v.id, '-', Object.keys(tema.colors).length, 'colors');
}

// ---------- Claude (terminal) themes for the modern themes ----------
// The retro looks have a hand-written Claude theme in .claude/global/temas-claude/; the modern ones come from the same VS Code colors.
const dirClaude = path.join(__dirname, '..', '..', '.claude', 'global', 'temas-claude');
fs.mkdirSync(dirClaude, { recursive: true });
for (const v of VISUAIS.filter(x => x.moderno && !x.suave)) {
  const t = v.claude, escuro = t.t === 'dark';
  const claude = {
    name: t.nome, base: escuro ? 'dark' : 'light',
    overrides: {
      claude: t.ac, claudeShimmer: SPINNER[v.id].brilho, text: t.fg, inactive: t.mu, subtle: t.mu, promptBorder: t.ac, permission: t.ac, suggestion: t.k,
      success: escuro ? '#7BD88F' : '#1C7A45', error: escuro ? '#FF6B6B' : '#B3261E', warning: t.n,
      diffAdded: escuro ? '#1F4D2E' : '#C8E6D0', diffRemoved: escuro ? '#5A2328' : '#F5CDCD', userMessageBackground: t.s1
    }
  };
  fs.writeFileSync(path.join(dirClaude, v.id + '.json'), JSON.stringify(claude, null, 2) + '\n');
}
console.log('Claude themes generated:', VISUAIS.filter(x => x.moderno && !x.suave).length);
// Touch 150, color palettes 1 to 5: the Claude (terminal) theme comes from the roles of the palette. The text of the answers is the text of
// the screen, what you type and what asks for you takes the "you" color, the error takes the error color where it reads on the background.
{
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('').toUpperCase();
  const lista = VISUAIS.filter(x => x.touchui && x.touchui.papeis && !x.suave);
  for (const v of lista) {
    const u = v.touchui, p = u.papeis, escuro = v.tipo !== 'light';
    const claude = {
      name: v.nome.replace(/^M80 /, ''), base: escuro ? 'dark' : 'light',
      overrides: {
        claude: u.fg, claudeShimmer: SPINNER[v.id].brilho, text: u.fg, inactive: u.dim, subtle: u.dim, promptBorder: p.me[1], permission: p.me[1], suggestion: p.me[1],
        success: escuro ? '#22C55E' : '#1C7A45', error: contraste(p.er[0], u.bg) >= 4.5 ? p.er[0] : escuro ? '#EF4444' : '#B3261E', warning: escuro ? '#FACC15' : '#8A5A00',
        diffAdded: mix(u.bg, escuro ? '#22C55E' : '#1C7A45', 0.28), diffRemoved: mix(u.bg, p.er[0], 0.28), userMessageBackground: p.me[0]
      }
    };
    fs.writeFileSync(path.join(dirClaude, v.id + '.json'), JSON.stringify(claude, null, 2) + '\n');
  }
  console.log('Claude themes generated for the Touch 150 color palettes:', lista.length);
}

const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
pkg.contributes.themes = VISUAIS.map(v => ({ label: v.nome, uiTheme: v.tipo === 'light' ? 'vs' : 'vs-dark', path: './themes/' + v.id + '.json' }));
fs.writeFileSync(path.join(__dirname, 'package.json'), JSON.stringify(pkg, null, 2) + String.fromCharCode(10));
console.log('package.json:', pkg.contributes.themes.length, 'themes');
