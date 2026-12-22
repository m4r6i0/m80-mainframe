// Single source of truth for the seven retro M80 looks plus the modern themes. Used by the theme
// generator (gerar-temas.js) and by the extension (extension.js) to switch font, cursor and terminal.
// Palettes: real CGA/EGA. F1-F5 follow the 2026-11-20 research (JSON of the reference themes);
// F6 was sampled from the pixels of the reference LapLink screenshot.

const CGA_ANSI = {
  'terminal.ansiBlack': '#000000', 'terminal.ansiBlue': '#0000AA',
  'terminal.ansiGreen': '#00AA00', 'terminal.ansiCyan': '#00AAAA',
  'terminal.ansiRed': '#AA0000', 'terminal.ansiMagenta': '#AA00AA',
  'terminal.ansiYellow': '#AA5500', 'terminal.ansiWhite': '#AAAAAA',
  'terminal.ansiBrightBlack': '#555555', 'terminal.ansiBrightBlue': '#5555FF',
  'terminal.ansiBrightGreen': '#55FF55', 'terminal.ansiBrightCyan': '#55FFFF',
  'terminal.ansiBrightRed': '#FF5555', 'terminal.ansiBrightMagenta': '#FF55FF',
  'terminal.ansiBrightYellow': '#FFFF55', 'terminal.ansiBrightWhite': '#FFFFFF'
};

// C64 palette (Colodore) for the terminal of the C64 looks; the light one (1541) uses darker inks
const C64_ANSI = {
  'terminal.ansiBlack': '#000000', 'terminal.ansiRed': '#C46C71', 'terminal.ansiGreen': '#56AC4D', 'terminal.ansiYellow': '#EDF171',
  'terminal.ansiBlue': '#706DEB', 'terminal.ansiMagenta': '#B76FD0', 'terminal.ansiCyan': '#75CEC8', 'terminal.ansiWhite': '#B2B2B2',
  'terminal.ansiBrightBlack': '#7B7B7B', 'terminal.ansiBrightRed': '#E08A8F', 'terminal.ansiBrightGreen': '#A9FF9F', 'terminal.ansiBrightYellow': '#F5F7A8',
  'terminal.ansiBrightBlue': '#A5A2FF', 'terminal.ansiBrightMagenta': '#D49AE8', 'terminal.ansiBrightCyan': '#A8EAE5', 'terminal.ansiBrightWhite': '#FFFFFF'
};
const C64_ANSI_CLARO = {
  'terminal.ansiBlack': '#2A2418', 'terminal.ansiRed': '#813338', 'terminal.ansiGreen': '#2F6B2A', 'terminal.ansiYellow': '#6B5200',
  'terminal.ansiBlue': '#2E2C9B', 'terminal.ansiMagenta': '#6E2F78', 'terminal.ansiCyan': '#1F6B66', 'terminal.ansiWhite': '#5A5140',
  'terminal.ansiBrightBlack': '#4A4232', 'terminal.ansiBrightRed': '#9A3A40', 'terminal.ansiBrightGreen': '#3A7A33', 'terminal.ansiBrightYellow': '#7A5E00',
  'terminal.ansiBrightBlue': '#3D3AB8', 'terminal.ansiBrightMagenta': '#80388C', 'terminal.ansiBrightCyan': '#24807A', 'terminal.ansiBrightWhite': '#1A160E'
};

const VISUAIS = [
  {
    id: 'clipper', tecla: 'F1', rotulo: 'CLIPPER', nome: 'M80 Clipper Summer 87', exibir: 'M80 Clipper Summer 87',
    descricao: 'Gray text on CGA blue, cyan bars (SET COLOR TO W/B,N/BG)',
    tipo: 'dark', fonte: 'PxPlus IBM VGA 8x16', cursor: 'underline', piscar: 'blink',
    c: {
      bg: '#0000AA', fg: '#AAAAAA', kw: '#FFFFFF', str: '#FFFF55', num: '#55FF55', cm: '#00AAAA', fn: '#55FFFF', type: '#FFFFFF',
      sel: '#00AAAA', cur: '#FFFFFF', lineNo: '#00AAAA',
      title: ['#00AAAA', '#000000'], menu: ['#AAAAAA', '#000000'], menuSel: ['#000000', '#FFFFFF'],
      status: ['#00AAAA', '#000000'], side: ['#0000AA', '#AAAAAA'], sideHead: ['#00AAAA', '#000000'],
      listSel: ['#00AAAA', '#000000'], listIn: ['#000080', '#FFFFFF'], hover: '#000080',
      tabs: '#0000AA', tabAct: ['#0000AA', '#FFFFFF'], tabIn: ['#000080', '#AAAAAA'],
      border: '#00AAAA', focus: '#FFFF55', input: ['#000000', '#FFFF55'], widget: ['#000080', '#FFFFFF'],
      panel: '#0000AA', term: ['#0000AA', '#AAAAAA'], activity: ['#000080', '#FFFF55']
    }
  },
  {
    id: 'turbo', tecla: 'F2', rotulo: 'TURBO', nome: 'M80 Turbo Pascal 7', exibir: 'M80 Turbo Pascal 7',
    descricao: 'Yellow on blue, gray menus, cyan dialogs',
    tipo: 'dark', fonte: 'PxPlus IBM VGA 9x16', cursor: 'underline', piscar: 'blink',
    c: {
      bg: '#0000AA', fg: '#FFFF55', kw: '#FFFFFF', str: '#55FFFF', num: '#55FFFF', cm: '#AAAAAA', fn: '#FFFF55', type: '#FFFFFF',
      sel: '#00AAAA', cur: '#FFFF55', lineNo: '#AAAAAA',
      title: ['#AAAAAA', '#000000'], menu: ['#AAAAAA', '#000000'], menuSel: ['#00AA00', '#000000'],
      status: ['#AAAAAA', '#000000'], side: ['#0000AA', '#FFFF55'], sideHead: ['#AAAAAA', '#000000'],
      listSel: ['#00AAAA', '#000000'], listIn: ['#000080', '#FFFF55'], hover: '#000080',
      tabs: '#0000AA', tabAct: ['#0000AA', '#FFFFFF'], tabIn: ['#000080', '#AAAAAA'],
      border: '#AAAAAA', focus: '#FFFFFF', input: ['#00AAAA', '#000000'], widget: ['#AAAAAA', '#000000'],
      panel: '#0000AA', term: ['#0000AA', '#FFFF55'], activity: ['#AAAAAA', '#000000']
    }
  },
  {
    id: 'norton', tecla: 'F3', rotulo: 'NORTON', nome: 'M80 Norton Commander 5', exibir: 'M80 Norton Commander 5',
    descricao: 'Cyan on blue, cyan borders, black footer',
    tipo: 'dark', fonte: 'PxPlus IBM VGA 8x16', cursor: 'underline', piscar: 'blink',
    c: {
      bg: '#0000AA', fg: '#55FFFF', kw: '#FFFF55', str: '#FFFFFF', num: '#FFFFFF', cm: '#00AAAA', fn: '#FFFFFF', type: '#FFFF55',
      sel: '#00AAAA', cur: '#55FFFF', lineNo: '#00AAAA',
      title: ['#00AAAA', '#000000'], menu: ['#00AAAA', '#000000'], menuSel: ['#000000', '#55FFFF'],
      status: ['#000000', '#00AAAA'], side: ['#0000AA', '#55FFFF'], sideHead: ['#0000AA', '#FFFF55'],
      listSel: ['#00AAAA', '#000000'], listIn: ['#000080', '#55FFFF'], hover: '#000080',
      tabs: '#0000AA', tabAct: ['#00AAAA', '#000000'], tabIn: ['#0000AA', '#55FFFF'],
      border: '#55FFFF', focus: '#FFFF55', input: ['#000000', '#55FFFF'], widget: ['#00AAAA', '#000000'],
      panel: '#000000', term: ['#000000', '#AAAAAA'], activity: ['#000000', '#00AAAA']
    }
  },
  {
    id: 'fosforo', tecla: 'F4', rotulo: 'PHOSPHOR', nome: 'M80 Green Phosphor 5151', exibir: 'M80 Green Phosphor 5151',
    descricao: 'Green monochrome monitor, status bar in reverse video',
    tipo: 'dark', fonte: 'PxPlus IBM MDA', cursor: 'block', piscar: 'solid',
    c: {
      bg: '#050A05', fg: '#33FF33', kw: '#AAFFAA', str: '#66FF66', num: '#66FF66', cm: '#1A8C1A', fn: '#AAFFAA', type: '#AAFFAA',
      sel: '#1F5F1F', cur: '#33FF33', lineNo: '#1A8C1A',
      title: ['#050A05', '#33FF33'], menu: ['#050A05', '#33FF33'], menuSel: ['#33FF33', '#000000'],
      status: ['#33FF33', '#000000'], side: ['#050A05', '#2ED22E'], sideHead: ['#0A1A0A', '#33FF33'],
      listSel: ['#33FF33', '#000000'], listIn: ['#1F5F1F', '#AAFFAA'], hover: '#0F2A0F',
      tabs: '#050A05', tabAct: ['#0A1A0A', '#33FF33'], tabIn: ['#050A05', '#1A8C1A'],
      border: '#1A8C1A', focus: '#33FF33', input: ['#000000', '#33FF33'], widget: ['#0A1A0A', '#33FF33'],
      panel: '#050A05', term: ['#050A05', '#33FF33'], activity: ['#050A05', '#33FF33']
    }
  },
  {
    id: 'ambar', tecla: 'F5', rotulo: 'AMBER', nome: 'M80 dBase III Amber', exibir: 'M80 dBase III Amber',
    descricao: 'Amber monitor, the easiest on the eyes at night',
    tipo: 'dark', fonte: 'PxPlus IBM EGA 8x14', cursor: 'block', piscar: 'blink',
    c: {
      bg: '#100A00', fg: '#FFB000', kw: '#FFD966', str: '#FFCC33', num: '#FFCC33', cm: '#A06A00', fn: '#FFD966', type: '#FFD966',
      sel: '#5A3C00', cur: '#FFB000', lineNo: '#A06A00',
      title: ['#100A00', '#FFB000'], menu: ['#100A00', '#FFB000'], menuSel: ['#FFB000', '#000000'],
      status: ['#FFB000', '#000000'], side: ['#100A00', '#E0A000'], sideHead: ['#1A1000', '#FFB000'],
      listSel: ['#FFB000', '#000000'], listIn: ['#5A3C00', '#FFD966'], hover: '#2A1C00',
      tabs: '#100A00', tabAct: ['#1A1000', '#FFB000'], tabIn: ['#100A00', '#A06A00'],
      border: '#A06A00', focus: '#FFB000', input: ['#000000', '#FFB000'], widget: ['#1A1000', '#FFB000'],
      panel: '#100A00', term: ['#100A00', '#FFB000'], activity: ['#100A00', '#FFB000']
    }
  },
  {
    id: 'laplink', tecla: 'F6', rotulo: 'LAPLINK', nome: 'M80 LapLink White Paper', exibir: 'M80 LapLink White Paper',
    descricao: 'White panels, cyan menu, blue header (from the reference screenshot)',
    tipo: 'light', fonte: 'PxPlus IBM VGA 8x16', cursor: 'underline', piscar: 'blink',
    c: {
      bg: '#FFFFFF', fg: '#000000', kw: '#0000AA', str: '#AA0000', num: '#AA00AA', cm: '#555555', fn: '#AA5500', type: '#0000AA',
      sel: '#00AAAA', cur: '#000000', lineNo: '#555555',
      title: ['#00AAAA', '#FFFFFF'], menu: ['#00AAAA', '#FFFFFF'], menuSel: ['#000000', '#FFFFFF'],
      status: ['#00AAAA', '#000000'], side: ['#FFFFFF', '#000000'], sideHead: ['#0000AA', '#FFFFFF'],
      listSel: ['#000000', '#FFFFFF'], listIn: ['#C8C8C8', '#000000'], hover: '#AAAAAA',
      tabs: '#555555', tabAct: ['#0000AA', '#FFFFFF'], tabIn: ['#000000', '#FFFFFF'],
      border: '#0000AA', focus: '#0000AA', input: ['#FFFFFF', '#000000'], widget: ['#FFFFFF', '#000000'],
      panel: '#FFFFFF', term: ['#FFFFFF', '#000000'], activity: ['#555555', '#FFFFFF']
    }
  },
  {
    id: 'manifest', tecla: 'F7', rotulo: 'MANIFEST', nome: 'M80 Quarterdeck Manifest', exibir: 'M80 Quarterdeck Manifest',
    descricao: 'Blue data box, gray panel, sky-blue area and tabs with a green highlight (from the reference screenshot)',
    tipo: 'dark', fonte: 'PxPlus IBM VGA 8x16', cursor: 'underline', piscar: 'blink',
    c: {
      bg: '#00AAFF', fg: '#000000', kw: '#0000AA', str: '#5A0000', num: '#550055', cm: '#0A3A66', fn: '#003A00', type: '#0000AA',
      sel: '#FFAA00', cur: '#000000', lineNo: '#0000AA',
      title: ['#000000', '#AAAAAA'], menu: ['#AAAAAA', '#000000'], menuSel: ['#FFAA00', '#000000'],
      status: ['#AAAAAA', '#000000'], side: ['#AAAAAA', '#000000'], sideHead: ['#0000AA', '#FFFFFF'],
      listSel: ['#FFAA00', '#000000'], listIn: ['#FFD27F', '#000000'], hover: '#C8C8C8',
      tabs: '#0000AA', tabAct: ['#55FF55', '#000000'], tabIn: ['#0000AA', '#FFFFFF'],
      border: '#000000', focus: '#FFAA00', input: ['#FFFFFF', '#000000'], widget: ['#0000AA', '#FFFFFF'],
      panel: '#0000AA', term: ['#0000AA', '#FFFFFF'], activity: ['#000000', '#AAAAAA']
    }
  },
  {
    // 2026-11-28: z/OS SDSF on an IBM 3270 terminal (mockup .code/prototipos/2026-11-28-tema-sdsf-3270.html, based on .files/2026-11-27-tema-novo-sdsf-3270.png).
    // The 7 colors of the 3270: green = data, turquoise = titles, yellow = highlight, red = alert, pink = value, blue = support, white = input.
    id: 'sdsf', tecla: 'F8', rotulo: 'SDSF 3270', nome: 'M80 z/OS SDSF 3270', exibir: 'M80 z/OS SDSF 3270', mainframe: true,
    descricao: 'IBM 3270 terminal running SDSF: black, green data, turquoise titles, action bar and COMMAND INPUT ===>',
    tipo: 'dark', fonte: 'Cascadia Mono', cursor: 'block', piscar: 'blink',
    neutroSuave: '#0C140C',
    ansi: {
      'terminal.ansiBlack': '#000000', 'terminal.ansiBlue': '#6F8CFF', 'terminal.ansiGreen': '#3CF53C', 'terminal.ansiCyan': '#3BE6E6',
      'terminal.ansiRed': '#FF4040', 'terminal.ansiMagenta': '#FF72D0', 'terminal.ansiYellow': '#FFE64D', 'terminal.ansiWhite': '#F4F4F4',
      'terminal.ansiBrightBlack': '#4A5A4A', 'terminal.ansiBrightBlue': '#9CB0FF', 'terminal.ansiBrightGreen': '#7DFF7D', 'terminal.ansiBrightCyan': '#7DF2F2',
      'terminal.ansiBrightRed': '#FF7A7A', 'terminal.ansiBrightMagenta': '#FF9CE0', 'terminal.ansiBrightYellow': '#FFF08A', 'terminal.ansiBrightWhite': '#FFFFFF'
    },
    c: {
      bg: '#000000', fg: '#3CF53C', kw: '#3BE6E6', str: '#FFE64D', num: '#FF72D0', cm: '#6F8CFF', fn: '#F4F4F4', type: '#3BE6E6',
      sel: '#0E4A0E', cur: '#3CF53C', lineNo: '#3BE6E6',
      title: ['#000000', '#3BE6E6'], menu: ['#000000', '#3BE6E6'], menuSel: ['#3BE6E6', '#000000'],
      status: ['#1D2A1D', '#9BC79B'], side: ['#000000', '#3CF53C'], sideHead: ['#000000', '#3BE6E6'],
      listSel: ['#3CF53C', '#000000'], listIn: ['#0A2A0A', '#F4F4F4'], hover: '#0A2A0A',
      tabs: '#000000', tabAct: ['#000000', '#3BE6E6'], tabIn: ['#000000', '#3CF53C'],
      border: '#1F8A8A', focus: '#FFE64D', input: ['#000000', '#F4F4F4'], widget: ['#000000', '#3BE6E6'],
      panel: '#000000', term: ['#000000', '#3CF53C'], activity: ['#000000', '#3BE6E6']
    }
  },
  {
    // 2026-11-28: Cyber theme 1, approved in the mockup .code/prototipos/2026-11-28-temas-cyber.html (neon city at night).
    id: 'neon', tecla: '', rotulo: 'NEON', nome: 'M80 Neon District', exibir: 'M80 Neon District', cyber: true,
    descricao: 'Cyberpunk city at night: magenta and cyan neon on deep violet, rain and signal glitches',
    tipo: 'dark', fonte: 'Cascadia Code', cursor: 'line', piscar: 'phase',
    neutroSuave: '#120B24',
    ansi: {
      'terminal.ansiBlack': '#07040F', 'terminal.ansiRed': '#FF4D6D', 'terminal.ansiGreen': '#3DFFB0', 'terminal.ansiYellow': '#F5FF3B',
      'terminal.ansiBlue': '#7A5CFF', 'terminal.ansiMagenta': '#FF2BD6', 'terminal.ansiCyan': '#00E5FF', 'terminal.ansiWhite': '#ECE6FF',
      'terminal.ansiBrightBlack': '#6B5A99', 'terminal.ansiBrightRed': '#FF7A93', 'terminal.ansiBrightGreen': '#7DFFCB', 'terminal.ansiBrightYellow': '#FAFF8A',
      'terminal.ansiBrightBlue': '#A08BFF', 'terminal.ansiBrightMagenta': '#FF72E3', 'terminal.ansiBrightCyan': '#6CF0FF', 'terminal.ansiBrightWhite': '#FFFFFF'
    },
    c: {
      bg: '#0B0716', fg: '#ECE6FF', kw: '#00E5FF', str: '#F5FF3B', num: '#FF2BD6', cm: '#9D8CC9', fn: '#FFFFFF', type: '#FF2BD6',
      sel: '#3A1F66', cur: '#FF2BD6', lineNo: '#6B5A99',
      title: ['#1A0F33', '#ECE6FF'], menu: ['#1A0F33', '#ECE6FF'], menuSel: ['#FF2BD6', '#120018'],
      status: ['#FF2BD6', '#120018'], side: ['#120B24', '#ECE6FF'], sideHead: ['#120B24', '#9D8CC9'],
      listSel: ['#3A1F66', '#FFFFFF'], listIn: ['#24164A', '#ECE6FF'], hover: '#24164A',
      tabs: '#120B24', tabAct: ['#0B0716', '#FF2BD6'], tabIn: ['#120B24', '#9D8CC9'],
      border: '#3A2466', focus: '#00E5FF', input: ['#07040F', '#ECE6FF'], widget: ['#120B24', '#ECE6FF'],
      panel: '#0B0716', term: ['#07040F', '#ECE6FF'], activity: ['#1A0F33', '#9D8CC9']
    }
  },
  {
    // 2026-11-29: Cyber theme 2, approved in the mockup .code/prototipos/2026-11-28-temas-cyber.html (security operations center, blue team).
    id: 'soc', tecla: '', rotulo: 'SOC', nome: 'M80 SOC Watch', exibir: 'M80 SOC Watch', cyber: true,
    descricao: 'Security operations center: night blue, telemetry and alerts by severity',
    tipo: 'dark', fonte: 'Cascadia Code', cursor: 'line', piscar: 'smooth',
    neutroSuave: '#0C1A2D',
    ansi: {
      'terminal.ansiBlack': '#050D18', 'terminal.ansiRed': '#FF4D5E', 'terminal.ansiGreen': '#2FD27A', 'terminal.ansiYellow': '#FFB020',
      'terminal.ansiBlue': '#3D8BFF', 'terminal.ansiMagenta': '#B48CFF', 'terminal.ansiCyan': '#19D3C5', 'terminal.ansiWhite': '#D6E2F5',
      'terminal.ansiBrightBlack': '#4A5F80', 'terminal.ansiBrightRed': '#FF7A87', 'terminal.ansiBrightGreen': '#6BE3A2', 'terminal.ansiBrightYellow': '#FFC95C',
      'terminal.ansiBrightBlue': '#7DB0FF', 'terminal.ansiBrightMagenta': '#CFB3FF', 'terminal.ansiBrightCyan': '#5DE6DB', 'terminal.ansiBrightWhite': '#FFFFFF'
    },
    c: {
      bg: '#07111F', fg: '#D6E2F5', kw: '#3D8BFF', str: '#2FD27A', num: '#FFB020', cm: '#7F93B3', fn: '#19D3C5', type: '#8FB8FF',
      sel: '#1A3355', cur: '#19D3C5', lineNo: '#4A5F80',
      title: ['#10223A', '#D6E2F5'], menu: ['#10223A', '#D6E2F5'], menuSel: ['#3D8BFF', '#FFFFFF'],
      status: ['#3D8BFF', '#FFFFFF'], side: ['#0C1A2D', '#D6E2F5'], sideHead: ['#0C1A2D', '#7F93B3'],
      listSel: ['#1A3355', '#FFFFFF'], listIn: ['#132845', '#D6E2F5'], hover: '#132845',
      tabs: '#0C1A2D', tabAct: ['#07111F', '#FFFFFF'], tabIn: ['#0C1A2D', '#7F93B3'],
      border: '#1E3556', focus: '#19D3C5', input: ['#050D18', '#D6E2F5'], widget: ['#0C1A2D', '#D6E2F5'],
      panel: '#07111F', term: ['#050D18', '#D6E2F5'], activity: ['#10223A', '#7F93B3']
    }
  },
  {
    // 2026-11-30: Cyber theme 3, approved in the mockup .code/prototipos/2026-11-28-temas-cyber.html (pentest and red team, operation dossier).
    id: 'red', tecla: '', rotulo: 'RED CELL', nome: 'M80 Red Cell', exibir: 'M80 Red Cell', cyber: true,
    descricao: 'Pentest and red team: operation dossier, red on graphite, the attack chain step by step',
    tipo: 'dark', fonte: 'Cascadia Code', cursor: 'block', piscar: 'blink',
    neutroSuave: '#161414',
    ansi: {
      'terminal.ansiBlack': '#0A0909', 'terminal.ansiRed': '#FF3B3B', 'terminal.ansiGreen': '#7FD08A', 'terminal.ansiYellow': '#FF7A1A',
      'terminal.ansiBlue': '#8A9BB0', 'terminal.ansiMagenta': '#D9576B', 'terminal.ansiCyan': '#A8C4C0', 'terminal.ansiWhite': '#E9E4D8',
      'terminal.ansiBrightBlack': '#5A524C', 'terminal.ansiBrightRed': '#FF6B6B', 'terminal.ansiBrightGreen': '#A6E3AE', 'terminal.ansiBrightYellow': '#FFA45C',
      'terminal.ansiBrightBlue': '#B3C0D0', 'terminal.ansiBrightMagenta': '#E88A99', 'terminal.ansiBrightCyan': '#CFE0DD', 'terminal.ansiBrightWhite': '#FFFFFF'
    },
    c: {
      bg: '#0F0E0E', fg: '#E9E4D8', kw: '#E0262F', str: '#7FD08A', num: '#FF7A1A', cm: '#9C948A', fn: '#FFFFFF', type: '#FF7A1A',
      sel: '#3A1E1E', cur: '#E0262F', lineNo: '#5A524C',
      title: ['#1D1A1A', '#E9E4D8'], menu: ['#1D1A1A', '#E9E4D8'], menuSel: ['#E0262F', '#FFFFFF'],
      status: ['#E0262F', '#FFFFFF'], side: ['#161414', '#E9E4D8'], sideHead: ['#161414', '#9C948A'],
      listSel: ['#3A1E1E', '#FFFFFF'], listIn: ['#241C1C', '#E9E4D8'], hover: '#241C1C',
      tabs: '#161414', tabAct: ['#0F0E0E', '#FFFFFF'], tabIn: ['#161414', '#9C948A'],
      border: '#3A3232', focus: '#FF7A1A', input: ['#0A0909', '#E9E4D8'], widget: ['#161414', '#E9E4D8'],
      panel: '#0F0E0E', term: ['#0A0909', '#E9E4D8'], activity: ['#1D1A1A', '#9C948A']
    }
  },
  {
    // 2026-11-30: Cyber theme 4, approved in the mockup .code/prototipos/2026-11-28-temas-cyber.html (zero trust; the only light Cyber theme).
    id: 'zero', tecla: '', rotulo: 'ZERO TRUST', nome: 'M80 Zero Trust', exibir: 'M80 Zero Trust', cyber: true,
    descricao: 'Modern, clean security: light theme, every step verified, identity and policy',
    tipo: 'light', fonte: 'Cascadia Code', cursor: 'line', piscar: 'smooth',
    neutroSuave: '#EEF2F6',
    ansi: {
      'terminal.ansiBlack': '#14202E', 'terminal.ansiRed': '#C93030', 'terminal.ansiGreen': '#0F8A5F', 'terminal.ansiYellow': '#A35F00',
      'terminal.ansiBlue': '#2F62E8', 'terminal.ansiMagenta': '#7A3FC4', 'terminal.ansiCyan': '#0B6F8A', 'terminal.ansiWhite': '#5D6B7C',
      'terminal.ansiBrightBlack': '#3A4A5E', 'terminal.ansiBrightRed': '#B02525', 'terminal.ansiBrightGreen': '#0C7752', 'terminal.ansiBrightYellow': '#8A5000',
      'terminal.ansiBrightBlue': '#2453CC', 'terminal.ansiBrightMagenta': '#6A33AE', 'terminal.ansiBrightCyan': '#095E75', 'terminal.ansiBrightWhite': '#0B1520'
    },
    c: {
      bg: '#FFFFFF', fg: '#14202E', kw: '#2F62E8', str: '#0F8A5F', num: '#A35F00', cm: '#5D6B7C', fn: '#0B1520', type: '#0F8A5F',
      sel: '#D6E2FB', cur: '#2F62E8', lineNo: '#8A97A8',
      title: ['#E3E9F0', '#14202E'], menu: ['#E3E9F0', '#14202E'], menuSel: ['#2F62E8', '#FFFFFF'],
      status: ['#2F62E8', '#FFFFFF'], side: ['#EEF2F6', '#14202E'], sideHead: ['#EEF2F6', '#5D6B7C'],
      listSel: ['#D6E2FB', '#0B1520'], listIn: ['#E3E9F0', '#14202E'], hover: '#E3E9F0',
      tabs: '#EEF2F6', tabAct: ['#FFFFFF', '#2F62E8'], tabIn: ['#EEF2F6', '#5D6B7C'],
      border: '#CFD8E3', focus: '#2F62E8', input: ['#FFFFFF', '#14202E'], widget: ['#FFFFFF', '#14202E'],
      panel: '#F7F9FB', term: ['#F7F9FB', '#14202E'], activity: ['#E3E9F0', '#5D6B7C']
    }
  },
  {
    // 2026-12-01: Cyber theme 5, approved in the mockup .code/prototipos/2026-11-28-temas-cyber.html (cryptography and ledger).
    id: 'cipher', tecla: '', rotulo: 'CIPHER', nome: 'M80 Cipher Ledger', exibir: 'M80 Cipher Ledger', cyber: true,
    descricao: 'Cryptography and ledger: graphite, gold and teal, hashes and chained blocks',
    tipo: 'dark', fonte: 'Cascadia Code', cursor: 'line', piscar: 'smooth',
    neutroSuave: '#15191C',
    ansi: {
      'terminal.ansiBlack': '#0C0F11', 'terminal.ansiRed': '#FF6B6B', 'terminal.ansiGreen': '#4FD1C5', 'terminal.ansiYellow': '#E8B54A',
      'terminal.ansiBlue': '#7AA2D6', 'terminal.ansiMagenta': '#C9A7FF', 'terminal.ansiCyan': '#4FD1C5', 'terminal.ansiWhite': '#E6E9EC',
      'terminal.ansiBrightBlack': '#5A646E', 'terminal.ansiBrightRed': '#FF8F8F', 'terminal.ansiBrightGreen': '#7FE0D6', 'terminal.ansiBrightYellow': '#F2CC7A',
      'terminal.ansiBrightBlue': '#A3C0E6', 'terminal.ansiBrightMagenta': '#DCC5FF', 'terminal.ansiBrightCyan': '#7FE0D6', 'terminal.ansiBrightWhite': '#FFFFFF'
    },
    c: {
      bg: '#101315', fg: '#E6E9EC', kw: '#E8B54A', str: '#4FD1C5', num: '#C9A7FF', cm: '#8B95A1', fn: '#FFFFFF', type: '#4FD1C5',
      sel: '#2B3338', cur: '#E8B54A', lineNo: '#5A646E',
      title: ['#1B2024', '#E6E9EC'], menu: ['#1B2024', '#E6E9EC'], menuSel: ['#E8B54A', '#151005'],
      status: ['#E8B54A', '#151005'], side: ['#15191C', '#E6E9EC'], sideHead: ['#15191C', '#8B95A1'],
      listSel: ['#2B3338', '#FFFFFF'], listIn: ['#1B2024', '#E6E9EC'], hover: '#1B2024',
      tabs: '#15191C', tabAct: ['#101315', '#E8B54A'], tabIn: ['#15191C', '#8B95A1'],
      border: '#2B3338', focus: '#4FD1C5', input: ['#0C0F11', '#E6E9EC'], widget: ['#15191C', '#E6E9EC'],
      panel: '#101315', term: ['#0C0F11', '#E6E9EC'], activity: ['#1B2024', '#8B95A1']
    }
  },
  // ---------- C64 looks (Commodore 64 disk utility) ----------
  // 2026-12-05: the 5 proposals of the mockup .code/prototipos/2026-12-05-tema-c64-5-propostas.dc.html, all approved by the user.
  // c64ui: the side menu (menu.js), the Explorer in the "tema" appearance (aparencia.js) and the About footer (monitor-tela.js).
  // Colors: C64 palette (black, light blue frame, light green titles, light red names, yellow bar). Font: IBM VGA (no C64 font is bundled).
  {
    id: 'dicopy', tecla: '', rotulo: 'DI-COPY', nome: 'M80 C64 Di-Copy', exibir: 'M80 C64 Di-Copy', c64: true,
    // menu and Explorer of the approved mockup (TEMAS in the .dc.html); Explorer folders in the mockup order
    c64ui: { frame: '#706DEB', title: '#A9FF9F', bar: '#EDF171', barTx: '#000000', keyBg: '#EDF171', keyTx: '#000000', name: '#C46C71', desc: '#9A9A9A', prompt: '#C88AE0', sombra: '#2E2C9B', pastas: ['#2E2C9B', '#813338', '#8E3C97', '#813338', '#8E5029', '#2F6B2A', '#553800', '#4A4A4A'], pTx: '#FFFFFF', prefixo: '', rodape: 'COPY FROM DISK DRIVE 08 TO 11' },
    descricao: 'Commodore 64 disk utility menu: black, light blue frame, green titles, letter keys and the yellow bar',
    tipo: 'dark', fonte: 'PxPlus IBM VGA 8x16', cursor: 'underline', piscar: 'blink',
    neutroSuave: '#0A0A14',
    ansi: C64_ANSI,
    c: {
      bg: '#000000', fg: '#B2B2B2', kw: '#706DEB', str: '#A9FF9F', num: '#EDF171', cm: '#7B7B7B', fn: '#E08A8F', type: '#75CEC8',
      sel: '#2E2C9B', cur: '#EDF171', lineNo: '#7B7B7B',
      title: ['#0A0A14', '#A9FF9F'], menu: ['#0A0A14', '#B2B2B2'], menuSel: ['#EDF171', '#000000'],
      status: ['#EDF171', '#000000'], side: ['#000000', '#B2B2B2'], sideHead: ['#000000', '#8E8BF0'],
      listSel: ['#2E2C9B', '#FFFFFF'], listIn: ['#1A1850', '#B2B2B2'], hover: '#14123D',
      tabs: '#0A0A14', tabAct: ['#000000', '#A9FF9F'], tabIn: ['#0A0A14', '#8F8F8F'],
      border: '#706DEB', focus: '#EDF171', input: ['#0A0A14', '#B2B2B2'], widget: ['#0A0A14', '#B2B2B2'],
      panel: '#000000', term: ['#000000', '#B2B2B2'], activity: ['#0A0A14', '#8E8BF0']
    }
  },
  {
    id: 'machmon', tecla: '', rotulo: 'MACH MON', nome: 'M80 C64 Mach Monitor', exibir: 'M80 C64 Mach Monitor', c64: true,
    // menu and Explorer of the approved mockup (TEMAS in the .dc.html); Explorer folders in the mockup order
    c64ui: { frame: '#706DEB', title: '#FFFFFF', bar: '#706DEB', barTx: '#000000', keyBg: '#C9C6FF', keyTx: '#2E2C9B', name: '#FFFFFF', desc: '#B4B0FF', prompt: '#EDF171', sombra: '#151360', pastas: ['#706DEB', '#C46C71', '#8E3C97', '#C46C71', '#EDF171', '#56AC4D', '#8E5029', '#7B7B7B'], pTx: '#000000', prefixo: 'endereco', rodape: '**** COMMODORE 64 BASIC V2 ****  64K RAM SYSTEM  38911 BASIC BYTES FREE' },
    descricao: 'Commodore 64 boot screen and machine language monitor: light blue on blue, addresses, bytes and registers',
    tipo: 'dark', fonte: 'PxPlus IBM VGA 8x16', cursor: 'block', piscar: 'blink',
    neutroSuave: '#24227A',
    ansi: C64_ANSI,
    c: {
      bg: '#2E2C9B', fg: '#C9C6FF', kw: '#FFFFFF', str: '#A9FF9F', num: '#EDF171', cm: '#A9A6F0', fn: '#75CEC8', type: '#EDF171',
      sel: '#4A47C0', cur: '#C9C6FF', lineNo: '#A9A6F0',
      title: ['#24227A', '#FFFFFF'], menu: ['#24227A', '#C9C6FF'], menuSel: ['#706DEB', '#000000'],
      status: ['#706DEB', '#000000'], side: ['#24227A', '#C9C6FF'], sideHead: ['#24227A', '#B4B0FF'],
      listSel: ['#4A47C0', '#FFFFFF'], listIn: ['#3A37A8', '#C9C6FF'], hover: '#3A37A8',
      tabs: '#24227A', tabAct: ['#2E2C9B', '#FFFFFF'], tabIn: ['#24227A', '#B4B0FF'],
      border: '#706DEB', focus: '#EDF171', input: ['#24227A', '#C9C6FF'], widget: ['#24227A', '#C9C6FF'],
      panel: '#2E2C9B', term: ['#2E2C9B', '#C9C6FF'], activity: ['#24227A', '#B4B0FF']
    }
  },
  {
    id: 'sector', tecla: '', rotulo: 'SECTOR', nome: 'M80 C64 Sector Editor', exibir: 'M80 C64 Sector Editor', c64: true,
    // menu and Explorer of the approved mockup (TEMAS in the .dc.html); Explorer folders in the mockup order
    c64ui: { frame: '#7B7B7B', title: '#75CEC8', bar: '#75CEC8', barTx: '#000000', keyBg: '#75CEC8', keyTx: '#000000', name: '#EDF171', desc: '#8F8F8F', prompt: '#E08A8F', sombra: '#000000', pastas: ['#75CEC8', '#E08A8F', '#B08AE0', '#E08A8F', '#EDF171', '#7BD06F', '#C48A50', '#8F8F8F'], pTx: '#000000', prefixo: 'DIR ', rodape: '00, OK,00,00' },
    descricao: 'Commodore 64 sector editor: graphite, cyan and yellow, the project read as a disk in hexadecimal',
    tipo: 'dark', fonte: 'PxPlus IBM VGA 8x16', cursor: 'block', piscar: 'blink',
    neutroSuave: '#1A1A1A',
    ansi: C64_ANSI,
    c: {
      bg: '#141414', fg: '#B2B2B2', kw: '#75CEC8', str: '#EDF171', num: '#E08A8F', cm: '#858585', fn: '#FFFFFF', type: '#A9FF9F',
      sel: '#2E3A3A', cur: '#E08A8F', lineNo: '#7B7B7B',
      title: ['#1F1F1F', '#75CEC8'], menu: ['#1F1F1F', '#B2B2B2'], menuSel: ['#75CEC8', '#000000'],
      status: ['#75CEC8', '#000000'], side: ['#1A1A1A', '#B2B2B2'], sideHead: ['#1A1A1A', '#8F8F8F'],
      listSel: ['#2E3A3A', '#FFFFFF'], listIn: ['#242424', '#B2B2B2'], hover: '#242424',
      tabs: '#1A1A1A', tabAct: ['#141414', '#75CEC8'], tabIn: ['#1A1A1A', '#8F8F8F'],
      border: '#3A3A3A', focus: '#E08A8F', input: ['#0E0E0E', '#B2B2B2'], widget: ['#1F1F1F', '#B2B2B2'],
      panel: '#141414', term: ['#0E0E0E', '#B2B2B2'], activity: ['#1F1F1F', '#8F8F8F']
    }
  },
  {
    id: 'raster', tecla: '', rotulo: 'RASTER', nome: 'M80 C64 Raster Demo', exibir: 'M80 C64 Raster Demo', c64: true,
    // menu and Explorer of the approved mockup (TEMAS in the .dc.html); Explorer folders in the mockup order
    c64ui: { frame: '#8E3C97', title: '#EDF171', bar: '#8E3C97', barTx: '#FFFFFF', keyBg: '#75CEC8', keyTx: '#000000', name: '#75CEC8', desc: '#B2B2B2', prompt: '#A9FF9F', sombra: '#813338', pastas: ['#2E2C9B', '#813338', '#8E3C97', '#8E5029', '#EDF171', '#56AC4D', '#75CEC8', '#7B7B7B'], pTx: '#FFFFFF', prefixo: '', rodape: 'M80 PRESENTS ... MAINFRAME ... CODE BY CLAUDE ... MUSIC BY SID ...' },
    descricao: 'Commodore 64 demo scene intro: raster bars, logo and the scroller, purple and yellow on black',
    tipo: 'dark', fonte: 'PxPlus IBM VGA 8x16', cursor: 'underline', piscar: 'phase',
    neutroSuave: '#0D0D0D',
    ansi: C64_ANSI,
    c: {
      bg: '#000000', fg: '#FFFFFF', kw: '#75CEC8', str: '#A9FF9F', num: '#EDF171', cm: '#8F8F8F', fn: '#E08A8F', type: '#D49AE8',
      sel: '#3A1A40', cur: '#EDF171', lineNo: '#7B7B7B',
      title: ['#0D0D0D', '#EDF171'], menu: ['#0D0D0D', '#FFFFFF'], menuSel: ['#8E3C97', '#FFFFFF'],
      status: ['#8E3C97', '#FFFFFF'], side: ['#0D0D0D', '#FFFFFF'], sideHead: ['#0D0D0D', '#B2B2B2'],
      listSel: ['#3A1A40', '#FFFFFF'], listIn: ['#1F0F24', '#FFFFFF'], hover: '#1F0F24',
      tabs: '#0D0D0D', tabAct: ['#000000', '#EDF171'], tabIn: ['#0D0D0D', '#B2B2B2'],
      border: '#8E3C97', focus: '#75CEC8', input: ['#0D0D0D', '#FFFFFF'], widget: ['#0D0D0D', '#FFFFFF'],
      panel: '#000000', term: ['#000000', '#FFFFFF'], activity: ['#0D0D0D', '#B2B2B2']
    }
  },
  {
    id: 'drive1541', tecla: '', rotulo: 'DRIVE 1541', nome: 'M80 C64 Drive 1541', exibir: 'M80 C64 Drive 1541', c64: true,
    // menu and Explorer of the approved mockup (TEMAS in the .dc.html); Explorer folders in the mockup order
    c64ui: { frame: '#553800', title: '#553800', bar: '#813338', barTx: '#FFFFFF', keyBg: '#553800', keyTx: '#FFFFFF', name: '#813338', desc: '#5A5140', prompt: '#2E2C9B', sombra: '#8A8068', pastas: ['#2E2C9B', '#813338', '#8E3C97', '#813338', '#8E5029', '#2F6B2A', '#553800', '#4A4A4A'], pTx: '#FFFFFF', prefixo: '', rodape: '73, CBM DOS V2.6 1541,00,00' },
    descricao: 'Commodore 1541 disk drive: beige case, brown frame, red bar, the read head moving across the tracks',
    tipo: 'light', fonte: 'PxPlus IBM VGA 8x16', cursor: 'underline', piscar: 'blink',
    neutroSuave: '#C9C1A3',
    ansi: C64_ANSI_CLARO,
    c: {
      bg: '#D9D2B8', fg: '#2A2418', kw: '#2E2C9B', str: '#2F6B2A', num: '#813338', cm: '#5E5644', fn: '#6E2F78', type: '#553800',
      sel: '#BFB596', cur: '#813338', lineNo: '#5E5644',
      title: ['#C9C1A3', '#2A2418'], menu: ['#C9C1A3', '#2A2418'], menuSel: ['#813338', '#FFFFFF'],
      status: ['#813338', '#FFFFFF'], side: ['#CFC7AA', '#2A2418'], sideHead: ['#CFC7AA', '#553800'],
      listSel: ['#BFB596', '#000000'], listIn: ['#C9C1A3', '#2A2418'], hover: '#C9C1A3',
      tabs: '#C9C1A3', tabAct: ['#D9D2B8', '#2A2418'], tabIn: ['#C9C1A3', '#5A5140'],
      border: '#553800', focus: '#813338', input: ['#E6E0CA', '#2A2418'], widget: ['#CFC7AA', '#2A2418'],
      panel: '#D9D2B8', term: ['#D9D2B8', '#2A2418'], activity: ['#C9C1A3', '#553800']
    }
  },
  // ---------- DOS PC looks ----------
  // 2026-12-13: approved by the user. dos: true marks them (menu group "DOS PC").
  // DV/X Workstation: palette B (DWM 2.x, measured), mockups .code/prototipos/2026-12-13-tema-desqview-x.html and -maquete-desqview-x.html.
  {
    id: 'dvx', tecla: '', rotulo: 'DV/X', nome: 'M80 DV/X Workstation', exibir: 'M80 DV/X Workstation', dos: true,
    // dosui: the side menu (menu.js) and the Explorer in the "tema" appearance (aparencia.js), colors of the mockup
    // .code/prototipos/2026-12-13-maquete-desqview-x.html: embossed gray face, petrol title, speckled cyan backdrop, orange selection
    dosui: {
      estilo: 'dvx', face: '#ADADAD', luz: '#E2E2E2', sombra: '#848484', titulo: '#006B8C', moldura: '#00ADAD', fundo: '#5FA9B6', ponto: '#3C8C9A', sel: '#FF9C31', tx: '#000000',
      faixas: { visual: '#006B8C', suave: '#848484', analises: '#0000AD', relatorios: '#0000AD', scripts: '#AD00AD', anexos: '#848484', claudemd: '#AD0000', explorador: '#00AD00' }
    },
    descricao: 'X Window desktop of the early 90s: gray root window, numbered windows, petrol title bars and a DOS window editor',
    tipo: 'dark', fonte: 'PxPlus IBM VGA 8x16', cursor: 'block', piscar: 'blink',
    neutroSuave: '#3A3A40',
    ansi: CGA_ANSI,
    c: {
      bg: '#0000AD', fg: '#FFFFFF', kw: '#FFFF52', str: '#52FFFF', num: '#FF9C31', cm: '#9A9AD8', fn: '#FFFFFF', type: '#52FFFF',
      sel: '#3A3AD8', cur: '#FFFF52', lineNo: '#9A9AD8',
      title: ['#006B8C', '#FFFFFF'], menu: ['#ADADAD', '#000000'], menuSel: ['#FF9C31', '#000000'],
      status: ['#006B8C', '#FFFFFF'], side: ['#525252', '#FFFFFF'], sideHead: ['#525252', '#E2E2E2'],
      listSel: ['#00ADAD', '#000000'], listIn: ['#848484', '#000000'], hover: '#6A6A6A',
      tabs: '#848484', tabAct: ['#0000AD', '#FFFFFF'], tabIn: ['#848484', '#000000'],
      border: '#00ADAD', focus: '#FF9C31', input: ['#FFFFFF', '#000000'], widget: ['#ADADAD', '#000000'],
      panel: '#000000', term: ['#000000', '#CFCFCF'], activity: ['#ADADAD', '#000000']
    }
  },
  // Disk Cockpit 486: palette A (16 colors measured on the 6.25 screenshot), mockups .code/prototipos/2026-12-13-tema-vga-copy.html and -maquete-vga-copy.html.
  {
    id: 'cockpit', tecla: '', rotulo: 'COCKPIT', nome: 'M80 Disk Cockpit 486', exibir: 'M80 Disk Cockpit 486', dos: true,
    // dosui: colors of the mockup .code/prototipos/2026-12-13-maquete-vga-copy.html: khaki embossed buttons, lamps, counters, LED marquee
    dosui: { estilo: 'cockpit', face: '#AAB296', luz: '#FFFFFF', sombra: '#555555', lampada: '#AAFF00', apagada: '#2A3315', chave: '#FF0055', letreiro: '#FFAA55', tx: '#000000', trelica: '#000079' },
    descricao: 'DOS floppy copier cockpit: khaki embossed buttons, orange LED marquee, colored track map on black',
    tipo: 'dark', fonte: 'PxPlus IBM VGA 8x16', cursor: 'block', piscar: 'blink',
    neutroSuave: '#14160F',
    ansi: {
      'terminal.ansiBlack': '#000000', 'terminal.ansiRed': '#CB0000', 'terminal.ansiGreen': '#00AA00', 'terminal.ansiYellow': '#AAAA00',
      'terminal.ansiBlue': '#0000CB', 'terminal.ansiMagenta': '#AA00AA', 'terminal.ansiCyan': '#00AAAA', 'terminal.ansiWhite': '#AAB296',
      'terminal.ansiBrightBlack': '#555555', 'terminal.ansiBrightRed': '#FF5555', 'terminal.ansiBrightGreen': '#AAFF00', 'terminal.ansiBrightYellow': '#FFFF00',
      'terminal.ansiBrightBlue': '#5555FF', 'terminal.ansiBrightMagenta': '#FF0055', 'terminal.ansiBrightCyan': '#AAFFFF', 'terminal.ansiBrightWhite': '#FFFFFF'
    },
    c: {
      bg: '#000000', fg: '#AAB296', kw: '#AAFF00', str: '#AAFFFF', num: '#FFAA55', cm: '#AAAA00', fn: '#FFFFFF', type: '#AAFFFF',
      sel: '#1A1A7A', cur: '#AAFF00', lineNo: '#7A8070',
      title: ['#AAB296', '#000000'], menu: ['#AAB296', '#000000'], menuSel: ['#000000', '#AAFF00'],
      status: ['#AAB296', '#000000'], side: ['#000000', '#AAB296'], sideHead: ['#000000', '#FFAA55'],
      listSel: ['#AAB296', '#000000'], listIn: ['#2A2D24', '#AAB296'], hover: '#14160F',
      tabs: '#AAB296', tabAct: ['#000000', '#AAFF00'], tabIn: ['#AAB296', '#000000'],
      border: '#555555', focus: '#FFAA55', input: ['#000000', '#AAB296'], widget: ['#AAB296', '#000000'],
      panel: '#000000', term: ['#000000', '#AAB296'], activity: ['#AAB296', '#000000']
    }
  }
];

// ---------- Touch 150: one look, three phosphor palettes (the five color palettes come right after) ----------
// 2026-12-21: approved by the user, mockup .code/prototipos/2026-12-21-maquete-hp150.html (the palettes A, B and C are picked in the look).
// Two brightness levels of the green phosphor, as on the machine of 1983: fg = full brightness, dim = half brightness, soft = the glow
// behind a hover or a selection. touchui marks the look (Map, console, menu); everything else is derived from those four colors.
const TOUCH = [
  { l: 'A', id: 'touch-a', nome: 'Emulator', info: 'pure green on black, the exact colors of the emulator', bg: '#000000', fg: '#34FF33', dim: '#21A420', soft: '#0A2A0A' },
  { l: 'B', id: 'touch-b', nome: 'P31 Phosphor', info: 'the green of the real tube, a little softer', bg: '#050A06', fg: '#33FF66', dim: '#21A442', soft: '#0C2413' },
  { l: 'C', id: 'touch-c', nome: 'Real Photo', info: 'the sea green of the photo of the machine, gray glass', bg: '#10181C', fg: '#5CF2A8', dim: '#3FA878', soft: '#1A2C2C' }
];
const ansiFosforo = p => Object.fromEntries(['Black', 'Red', 'Green', 'Yellow', 'Blue', 'Magenta', 'Cyan', 'White'].flatMap(n => [
  ['terminal.ansi' + n, n === 'Black' ? p.bg : n === 'White' ? p.fg : p.dim], ['terminal.ansiBright' + n, n === 'Black' ? p.dim : p.fg]]));
VISUAIS.push(...TOUCH.map(p => ({
  id: p.id, tecla: '', rotulo: 'TOUCH 150', nome: 'M80 Touch 150 ' + p.l + ' ' + p.nome, exibir: 'M80 Touch 150 · Palette ' + p.l + ' · ' + p.nome, dos: true,
  touchui: { bg: p.bg, fg: p.fg, dim: p.dim, soft: p.soft },
  descricao: 'Green phosphor touchscreen of 1983, application boxes and soft keys: ' + p.info,
  tipo: 'dark', fonte: 'PxPlus IBM VGA 8x16', cursor: 'underline', piscar: 'blink', neutroSuave: p.soft, ansi: ansiFosforo(p),
  c: {
    bg: p.bg, fg: p.fg, kw: p.fg, str: p.fg, num: p.fg, cm: p.dim, fn: p.fg, type: p.fg, sel: p.soft, cur: p.fg, lineNo: p.dim,
    title: [p.dim, p.bg], menu: [p.dim, p.bg], menuSel: [p.fg, p.bg], status: [p.dim, p.bg], side: [p.bg, p.fg], sideHead: [p.bg, p.dim],
    listSel: [p.fg, p.bg], listIn: [p.dim, p.bg], hover: p.soft, tabs: p.bg, tabAct: [p.fg, p.bg], tabIn: [p.bg, p.dim],
    border: p.dim, focus: p.fg, input: [p.bg, p.fg], widget: [p.bg, p.fg], panel: p.bg, term: [p.bg, p.fg], activity: [p.bg, p.fg]
  }
})));

// ---------- Touch 150: five color palettes (1 to 5) ----------
// 2026-12-21: all five approved by the user, mockup .code/prototipos/2026-12-21-touch150-5-cores.html (the colors come from its logica.js).
// The look is the same; what changes is that each role has its own color, so that a color-blind person finds their way on the Map.
// Roles in p, each pair is [background, text]: ag = agents, tl = tools (third value = the tool name written on the screen),
// on = what runs now and the open tab (third value = outline, for the light palette), me = what you type, er = error,
// ky = soft keys, hd = title bars, tab = tabs at rest, ch = VS Code title and status bars, ln = frames, pie = slices of the context pie,
// ft (palette 2 only) = one color per tool. Checked in .scripts/testar-temas.js: contrast and distance under the three kinds of color blindness.
const TOUCH_CORES = [
  { l: '1', id: 'touch-1', nome: 'Blue and Orange', tipo: 'dark', info: 'agents in orange, tools in blue, white for what runs now, light blue for what you type',
    bg: '#0F151C', fg: '#E8EEF4', dim: '#9BA9B8', soft: '#1D2733',
    p: { ln: '#4A5868', hd: ['#4A5868', '#FFFFFF'], tab: ['#2B3847', '#E8EEF4'], ag: ['#FFA62B', '#1A1000'], tl: ['#2D6CC0', '#FFFFFF', '#8CBFFF'], on: ['#FFFFFF', '#000000', ''],
      ky: ['#2B3847', '#E8EEF4'], me: ['#16202B', '#7FD4FF'], er: ['#FF5FA2', '#1A0010'], ch: ['#1D2733', '#C9D4DF'], pie: ['#2D6CC0', '#FFA62B', '#7FD4FF', '#E8EEF4', '#9BA9B8', '#B36B00'] } },
  { l: '2', id: 'touch-2', nome: 'One Color per Tool', tipo: 'dark', info: 'each tool always in the same color, agents in gray, white for what runs now',
    bg: '#0D0D0D', fg: '#BEBEBE', dim: '#A3A3A3', soft: '#262626',
    p: { ln: '#555555', hd: ['#444444', '#FFFFFF'], tab: ['#2E2E2E', '#EDEDED'], ag: ['#585858', '#FFFFFF'], tl: ['#1F4FA3', '#FFFFFF', '#7FA6E8'], on: ['#FFFFFF', '#000000', ''],
      ky: ['#262626', '#EDEDED'], me: ['#2A2A2A', '#FFFFFF'], er: ['#D6002F', '#FFFFFF'], ch: ['#1F1F1F', '#BDBDBD'], pie: ['#8FD0FF', '#E08E00', '#F0E442', '#2F8FE0', '#1F4FA3', '#585858'],
      ft: { Bash: ['#E08E00', '#000000', '#E08E00'], Read: ['#8FD0FF', '#000000', '#8FD0FF'], Grep: ['#2F8FE0', '#000000', '#2F8FE0'], PowerShell: ['#F0E442', '#000000', '#F0E442'] } } },
  { l: '3', id: 'touch-3', nome: 'Phosphor and Blue', tipo: 'dark', info: 'the green phosphor stays, tools in blue, white for what runs now, light blue for what you type, yellow for errors',
    bg: '#10181C', fg: '#5CF2A8', dim: '#3FA878', soft: '#1A2C2C',
    p: { ln: '#3FA878', hd: ['#5CF2A8', '#10181C'], tab: ['#1F3A34', '#5CF2A8'], ag: ['#3FA878', '#10181C'], tl: ['#2563EB', '#FFFFFF', '#8CB4FF'], on: ['#FFFFFF', '#10181C', ''],
      ky: ['#1F3A34', '#5CF2A8'], me: ['#10181C', '#A5D8FF'], er: ['#FFE066', '#10181C'], ch: ['#3FA878', '#10181C'], pie: ['#5CF2A8', '#2563EB', '#FFFFFF', '#A5D8FF', '#3FA878', '#8CB4FF'] } },
  { l: '4', id: 'touch-4', nome: 'Blue Screen', tipo: 'dark', info: 'blue background, yellow for what runs now and for what you type, agents in white, tools in cyan, errors in orange',
    bg: '#0B1F7A', fg: '#FFFFFF', dim: '#B4C6FF', soft: '#1B3399',
    p: { ln: '#6D86E0', hd: ['#06134F', '#FFFFFF'], tab: ['#2A46B8', '#FFFFFF'], ag: ['#FFFFFF', '#0B1F7A'], tl: ['#35B8E8', '#00131F', '#7FDBFF'], on: ['#FFD000', '#000000', ''],
      ky: ['#2A46B8', '#FFFFFF'], me: ['#06134F', '#FFD000'], er: ['#FF5A1F', '#000000'], ch: ['#06134F', '#B4C6FF'], pie: ['#35B8E8', '#FFD000', '#FFFFFF', '#B4C6FF', '#2A46B8', '#6D86E0'] } },
  { l: '5', id: 'touch-5', nome: 'Paper', tipo: 'light', info: 'light background and dark ink, agents in orange, tools in blue, yellow marker with a black outline for what runs now, blue ink for what you type',
    bg: '#F3EFE2', fg: '#1A1A1A', dim: '#5A5A5A', soft: '#DAD4C2',
    // band of Claude's answer in the Claude panel [ground, frame]: on the light paper the soft ground alone stood 1.29:1 from the screen
    // (validator, 2026-12-22); a darker ground and a 1 px frame in the frames color (3.17:1) set it apart
    resp: ['#D2CAB2', '#8A8676'],
    p: { ln: '#8A8676', hd: ['#1A1A1A', '#F3EFE2'], tab: ['#DAD4C2', '#1A1A1A'], ag: ['#E07B00', '#000000'], tl: ['#1F5FA8', '#FFFFFF', '#1F5FA8'], on: ['#FFE500', '#000000', '#000000'],
      ky: ['#B4AD96', '#1A1A1A'], me: ['#FFFFFF', '#0B4FB3'], er: ['#B00058', '#FFFFFF'], ch: ['#DAD4C2', '#1A1A1A'], pie: ['#1F5FA8', '#E07B00', '#1A1A1A', '#7FB2E5', '#8A8676', '#F2B866'] } }
];
VISUAIS.push(...TOUCH_CORES.map(q => {
  const p = q.p;
  return {
    id: q.id, tecla: '', rotulo: 'TOUCH 150', nome: 'M80 Touch 150 ' + q.l + ' ' + q.nome, exibir: 'M80 Touch 150 · Palette ' + q.l + ' · ' + q.nome, dos: true,
    touchui: { bg: q.bg, fg: q.fg, dim: q.dim, soft: q.soft, papeis: p, resp: q.resp || [q.soft, 'transparent'] },
    descricao: 'Touchscreen of 1983 with one color per role, made for color-blind eyes: ' + q.info,
    tipo: q.tipo, fonte: 'PxPlus IBM VGA 8x16', cursor: 'underline', piscar: 'blink', neutroSuave: q.tipo === 'light' ? '#F2EEE3' : q.soft,
    ansi: ansiFosforo(q),
    c: {
      bg: q.bg, fg: q.fg, kw: q.fg, str: q.fg, num: q.fg, cm: q.dim, fn: q.fg, type: q.fg, sel: q.soft, cur: p.me[1], lineNo: q.dim,
      title: p.ch, menu: p.tab, menuSel: [p.on[0], p.on[1]], status: p.ch, side: [q.bg, q.fg], sideHead: [q.bg, q.dim],
      listSel: [p.on[0], p.on[1]], listIn: p.tab, hover: q.soft, tabs: q.bg, tabAct: [p.on[0], p.on[1]], tabIn: [q.bg, q.dim],
      border: p.ln, focus: p.me[1], input: [p.me[0], q.fg], widget: [q.bg, q.fg], panel: q.bg, term: [q.bg, q.fg], activity: [q.bg, q.fg]
    }
  };
}));

// ---------- modern themes (no 80s reference) ----------
// Mockup approved on 2026-11-22. Each theme is defined by a few base colors and converted to the same
// structure as the retro looks (v.c), so the generator, the soft variant and the menu treat them all alike.
// t: dark|light. bg=editor, s1=sidebar, s2=title bar and activity bar, bd=border, fg=text, mu=muted text, ac=accent,
// sel=selection, k/s/n/f/ty=keyword/string/number/function/type, tm=terminal background.
const ANSI_ESCURO = {
  'terminal.ansiBlack': '#3B3F46', 'terminal.ansiRed': '#FF6B6B', 'terminal.ansiGreen': '#7BD88F', 'terminal.ansiYellow': '#F3C677',
  'terminal.ansiBlue': '#6AA6FF', 'terminal.ansiMagenta': '#C792EA', 'terminal.ansiCyan': '#5FD0D6', 'terminal.ansiWhite': '#D9DDE3',
  'terminal.ansiBrightBlack': '#6B7280', 'terminal.ansiBrightRed': '#FF8F8F', 'terminal.ansiBrightGreen': '#9BE7AC', 'terminal.ansiBrightYellow': '#FFD88F',
  'terminal.ansiBrightBlue': '#8FBAFF', 'terminal.ansiBrightMagenta': '#DCB0FF', 'terminal.ansiBrightCyan': '#86E3E8', 'terminal.ansiBrightWhite': '#FFFFFF'
};
const ANSI_CLARO = {
  'terminal.ansiBlack': '#1F2433', 'terminal.ansiRed': '#B3261E', 'terminal.ansiGreen': '#1C7A45', 'terminal.ansiYellow': '#8A5A00',
  'terminal.ansiBlue': '#1D5FD6', 'terminal.ansiMagenta': '#8E3FB0', 'terminal.ansiCyan': '#0B6F8A', 'terminal.ansiWhite': '#596273',
  'terminal.ansiBrightBlack': '#3A4256', 'terminal.ansiBrightRed': '#C93027', 'terminal.ansiBrightGreen': '#20884F', 'terminal.ansiBrightYellow': '#946000',
  'terminal.ansiBrightBlue': '#2A6DE3', 'terminal.ansiBrightMagenta': '#9C4BBF', 'terminal.ansiBrightCyan': '#0E7C99', 'terminal.ansiBrightWhite': '#2D3342'
};
const MODERNOS = [
  { id: 'graphite', nome: 'Graphite', t: 'dark', info: 'Neutral gray, blue accent', bg: '#1e2024', s1: '#181a1d', s2: '#131416', bd: '#2d3036', fg: '#dadde3', mu: '#9199a6', ac: '#6aa6ff', sel: '#2b3a52', k: '#7fb4ff', s: '#a5d6a7', n: '#f3c677', f: '#e5c07b', ty: '#c9a7ff', tm: '#16171a' },
  { id: 'midnight', nome: 'Midnight', t: 'dark', info: 'Deep navy, teal accent', bg: '#0f1626', s1: '#0b111f', s2: '#080d18', bd: '#1f2a42', fg: '#d5deef', mu: '#8d9bb8', ac: '#3fd2c4', sel: '#1c2d4a', k: '#6fb5ff', s: '#8fe0b0', n: '#ffc979', f: '#7ee0d6', ty: '#b9a4ff', tm: '#0a101c' },
  { id: 'daylight', nome: 'Daylight', t: 'light', info: 'Clean light, blue accent', bg: '#ffffff', s1: '#f3f5f8', s2: '#e8ecf1', bd: '#d3d9e2', fg: '#1d2430', mu: '#5c6778', ac: '#1d5fd6', sel: '#d5e3fb', k: '#1d5fd6', s: '#1c7a45', n: '#a35a00', f: '#7b3fc4', ty: '#0d7a7a', tm: '#f3f5f8' },
  { id: 'porcelain', nome: 'Porcelain', t: 'light', info: 'Cool light, teal accent', bg: '#f7f9fa', s1: '#eef2f3', s2: '#e1e8ea', bd: '#ccd6d9', fg: '#1b2a2e', mu: '#566a70', ac: '#0b7a73', sel: '#cfe8e5', k: '#0b6a8f', s: '#2c7d3c', n: '#9a5a00', f: '#6a3fb0', ty: '#0b7a73', tm: '#eef2f3' },
  { id: 'forest', nome: 'Forest', t: 'dark', info: 'Dark moss, mint accent', bg: '#15201b', s1: '#111a16', s2: '#0d1511', bd: '#25362d', fg: '#d6e3da', mu: '#8fa699', ac: '#6fdc9b', sel: '#23402f', k: '#7dd3a8', s: '#e6d48a', n: '#f0a97a', f: '#9ad1ff', ty: '#c7b6ff', tm: '#0f1713' },
  { id: 'dusk', nome: 'Dusk', t: 'dark', info: 'Grayish violet, lavender accent', bg: '#1c1a2a', s1: '#171524', s2: '#110f1c', bd: '#2f2b45', fg: '#e0dcf0', mu: '#a29cc0', ac: '#b79cff', sel: '#352f57', k: '#c4a8ff', s: '#9ee0b8', n: '#ffb88a', f: '#8fc7ff', ty: '#ff9fc7', tm: '#131120' },
  { id: 'ember', nome: 'Ember', t: 'dark', info: 'Warm charcoal, orange accent', bg: '#201c1a', s1: '#1a1716', s2: '#141211', bd: '#352f2b', fg: '#e6dfd9', mu: '#a89c93', ac: '#ff8c4a', sel: '#4a3326', k: '#ffa268', s: '#b7da8a', n: '#f6d067', f: '#8bc7e8', ty: '#e0a8ff', tm: '#161312' },
  { id: 'ocean', nome: 'Ocean', t: 'dark', info: 'Petrol blue, cyan accent', bg: '#0c2530', s1: '#091d26', s2: '#06161d', bd: '#1b3a48', fg: '#d3e6ee', mu: '#86a7b6', ac: '#52c7ff', sel: '#17415a', k: '#6fd6ff', s: '#9fe3b8', n: '#ffcf86', f: '#a8c7ff', ty: '#ffa8d0', tm: '#081b23' },
  { id: 'contrast', nome: 'Contrast', t: 'dark', info: 'High contrast, black and yellow', bg: '#000000', s1: '#0a0a0a', s2: '#000000', bd: '#6b6b6b', fg: '#ffffff', mu: '#c8c8c8', ac: '#ffd60a', sel: '#1f3a8a', k: '#6cc0ff', s: '#7dff9a', n: '#ffd60a', f: '#ff9ee8', ty: '#7dffe6', tm: '#000000' },
  { id: 'mist', nome: 'Mist', t: 'light', info: 'Light blue-gray, indigo accent', bg: '#eef1f6', s1: '#e4e8f0', s2: '#d8deea', bd: '#c3cbdb', fg: '#1f2433', mu: '#586079', ac: '#4f46d8', sel: '#cfd5f5', k: '#4f46d8', s: '#1f7a4a', n: '#a05a00', f: '#9b2fa6', ty: '#0b6f8a', tm: '#e4e8f0' }
];
function aoMisturar(a, b, t) { const x = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), y = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16)); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase(); }
function aoLuz(h) { const l = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; }
// text on top of the accent: black or white, whichever has more contrast
const sobreAcento = h => (aoLuz(h) + 0.05) / 0.05 >= 1.05 / (aoLuz(h) + 0.05) ? '#000000' : '#FFFFFF';
VISUAIS.push(...MODERNOS.map(t => ({
  id: t.id, tecla: '', rotulo: t.nome.toUpperCase(), nome: 'M80 ' + t.nome, exibir: 'M80 ' + t.nome, descricao: t.info,
  tipo: t.t, fonte: 'Cascadia Code', cursor: 'line', piscar: 'smooth', moderno: true, ansi: t.t === 'light' ? ANSI_CLARO : ANSI_ESCURO,
  neutroSuave: t.t === 'light' ? '#E4E8EE' : '#1E2128', claude: t,
  c: {
    bg: t.bg, fg: t.fg, kw: t.k, str: t.s, num: t.n, cm: t.mu, fn: t.f, type: t.ty, sel: t.sel, cur: t.ac, lineNo: t.mu,
    title: [t.s2, t.fg], menu: [t.s2, t.fg], menuSel: [t.ac, sobreAcento(t.ac)], status: [t.ac, sobreAcento(t.ac)], side: [t.s1, t.fg], sideHead: [t.s1, t.mu],
    listSel: [t.sel, t.fg], listIn: [aoMisturar(t.s1, t.sel, 0.5), t.fg], hover: aoMisturar(t.bg, t.sel, 0.5),
    tabs: t.s1, tabAct: [t.bg, t.fg], tabIn: [t.s1, t.mu], border: t.bd, focus: t.ac, input: [t.s1, t.fg], widget: [t.s1, t.fg],
    panel: t.bg, term: [t.tm, t.fg], activity: [t.s2, t.mu]
  }
})));

module.exports = { VISUAIS, CGA_ANSI };

// ---------- soft variants ----------
// Same color identity, less brightness and saturation: light colors move toward
// the background and dark colors rise a little (pure black and pure blue tire the eyes).
function hex2rgb(h) { const n = parseInt(h.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgb2hex(r) { return '#' + r.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('').toUpperCase(); }
function misturar(a, b, t) { const x = hex2rgb(a), y = hex2rgb(b); return rgb2hex(x.map((v, i) => v + (y[i] - v) * t)); }
function luz(h) { const [r, g, b] = hex2rgb(h); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; }

function suavizarCor(cor, v) {
  if (typeof cor !== 'string' || !/^#[0-9A-Fa-f]{6}$/.test(cor)) return cor;
  const fundo = v.c.bg, texto = v.c.fg;
  const neutro = v.neutroSuave || (v.tipo === 'light' ? '#F2EEE3' : '#1C1C24');
  if (v.tipo === 'light') {
    return luz(cor) > 0.6 ? misturar(cor, neutro, 0.85) : misturar(cor, fundo, 0.12);
  }
  // dark: light colors lose brightness toward the background; dark colors gain body
  return luz(cor) > 0.3 ? misturar(cor, misturar(fundo, neutro, 0.5), 0.12) : misturar(cor, neutro, 0.38);
}

function suavizar(v) {
  const c = {};
  for (const [k, val] of Object.entries(v.c)) c[k] = Array.isArray(val) ? val.map(x => suavizarCor(x, v)) : suavizarCor(val, v);
  if (v.moderno) { c.status = [c.status[0], sobreAcento(c.status[0])]; c.menuSel = [c.menuSel[0], sobreAcento(c.menuSel[0])]; }
  return { ...v, id: v.id + '-suave', rotulo: v.rotulo + '~', nome: v.nome + ' Soft', exibir: v.exibir + ' Soft', descricao: v.descricao + ' (soft)', suave: true, original: v.id, c };
}

const SUAVES = VISUAIS.map(suavizar);
module.exports.SUAVES = SUAVES;
module.exports.TODOS = [...VISUAIS, ...SUAVES];
