// "Working" line of Claude in each M80 look: replaces "✻ Spinning… (14s · esc to interrupt)".
// Approved on 2026-11-29 in the mockup .code/prototipos/2026-11-29-indicador-progresso-v2.html: A (clear sentence) + B (activity bar)
// + D (trail of actions), in English. The bar shows that it is working, never a percentage (nobody knows how much is left).
// Pure function: receives the look id, the panel and the tools already finished in this turn; returns colored text pieces.
import type { Painel } from '../types'
import { fosforoDe } from './barra'

export type Peca = { t: string; cor?: string; fundo?: string; negrito?: boolean }

// accent of each look = the "claude" color of its Claude theme (.claude/global/temas-claude)
const ACENTO: Record<string, string> = {
  clipper: '#FFFF55', turbo: '#FFFF55', norton: '#55FFFF', fosforo: '#33FF33', ambar: '#FFB000', laplink: '#0000AA', manifest: '#FFAA00',
  sdsf: '#3CF53C', neon: '#FF2BD6', soc: '#3D8BFF', red: '#E0262F', zero: '#2F62E8', cipher: '#E8B54A',
  dicopy: '#EDF171', machmon: '#FFFFFF', sector: '#75CEC8', raster: '#EDF171', drive1541: '#813338',
  dvx: '#52FFFF', cockpit: '#FFAA55', 'touch-a': '#34FF33', 'touch-b': '#33FF66', 'touch-c': '#5CF2A8', 'touch-1': '#FFFFFF', 'touch-2': '#FFFFFF', 'touch-3': '#FFFFFF', 'touch-4': '#FFD000', 'touch-5': '#0B4FB3',
  graphite: '#6AA6FF', midnight: '#3FD2C4', daylight: '#1D5FD6', porcelain: '#0B7A73', forest: '#6FDC9B', dusk: '#B79CFF', ember: '#FF8C4A', ocean: '#52C7FF', contrast: '#FFD60A', mist: '#4F46D8',
}
const MODERNOS = ['graphite', 'midnight', 'daylight', 'porcelain', 'forest', 'dusk', 'ember', 'ocean', 'contrast', 'mist']
export const temIndicador = (id: string) => id in ACENTO

const CGA: Record<string, string> = { Read: '#FFAA00', Grep: '#FF55FF', Glob: '#FF55FF', Edit: '#55FF55', Write: '#55FF55', NotebookEdit: '#55FF55', Bash: '#5555FF', PowerShell: '#5555FF', WebFetch: '#55FFFF', WebSearch: '#55FFFF', Agent: '#FF5555', Task: '#FF5555' }
const T3270: Record<string, string> = { Read: '#FFE64D', Grep: '#FF72D0', Glob: '#FF72D0', Edit: '#3CF53C', Write: '#3CF53C', NotebookEdit: '#3CF53C', Bash: '#F4F4F4', PowerShell: '#F4F4F4', WebFetch: '#3BE6E6', WebSearch: '#3BE6E6', Agent: '#FF4040', Task: '#FF4040' }
const MOD: Record<string, string> = { Read: '#F3C677', Grep: '#C792EA', Glob: '#C792EA', Edit: '#7BD88F', Write: '#7BD88F', NotebookEdit: '#7BD88F', Bash: '#6AA6FF', PowerShell: '#6AA6FF', WebFetch: '#5FD0D6', WebSearch: '#5FD0D6', Agent: '#FF6B6B', Task: '#FF6B6B' }
const VERBO: Record<string, string> = { Read: 'Reading', Grep: 'Searching for', Glob: 'Listing', Edit: 'Editing', Write: 'Writing', NotebookEdit: 'Editing', Bash: 'Running', PowerShell: 'Running', WebFetch: 'Fetching', WebSearch: 'Searching the web for', Agent: 'Delegating', Task: 'Delegating' }
const cor = (m: Record<string, string>, f: string) => m[f] ?? '#AAAAAA'

function mmss(p: Painel): string {
  if (!p.inicio) return '00:00'
  const s = Math.max(0, Math.floor((p.agora - p.inicio) / 1000))
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')
}
const corta = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s)
// a shell command in plain words: the program and the first file it touches ("node testar-temas.js"), never the raw command line.
// Skips "cd ...", variable assignments ($d = ...) and "Set-Location"; with nothing readable left, "a command".
export function comandoLegivel(cmd: string): string {
  const partes = String(cmd || '').split(/;|&&|\|\||\||\{|\}/).map(s => s.trim()).filter(Boolean)
  for (const p of partes) {
    if (/^(cd|Set-Location|pushd|popd|foreach|for|if|elseif|else|while|do|try|catch|finally)\b/i.test(p) || /^\$\w+\s*=/.test(p)) continue
    const toks = (p.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(t => t.replace(/^["']|["']$/g, ''))
    const prog = (toks[0] || '').replace(/^.*[\\/]/, '').replace(/\.(exe|cmd|bat)$/i, '')
    if (!prog || /^[$&@.]/.test(prog)) continue
    // only a word ending in an extension counts as a file: the command arrives cut at 120 characters, and a path cut in the
    // middle ("C:\source\m80-mainframe-de") would show up as the file
    const arq = toks.slice(1).find(t => !t.startsWith('-') && !/^\$/.test(t) && /\.[A-Za-z0-9]{1,6}$/.test(t))
    return prog + (arq ? ' ' + arq.replace(/^.*[\\/]/, '') : '')
  }
  return 'a command'
}
// what it is doing, in plain words (the tool argument cut to fit)
function frase(p: Painel, max = 46): { verbo: string; alvo: string; tudo: string } {
  if (p.estado === 'ferramenta') {
    const verbo = VERBO[p.ferramenta] ?? p.ferramenta
    const alvo = corta(/^(Bash|PowerShell)$/.test(p.ferramenta) ? comandoLegivel(p.detalhe) : (p.detalhe || ''), max)
    return { verbo, alvo, tudo: verbo + (alvo ? ' ' + alvo : '') + '…' }
  }
  if (p.estado === 'compactando') return { verbo: 'Compacting', alvo: '', tudo: 'Compacting the conversation…' }
  if (p.estado === 'erro') return { verbo: 'Error', alvo: '', tudo: 'Something failed, checking…' }
  return { verbo: 'Thinking', alvo: '', tudo: 'Thinking…' }
}
// bar that comes and goes (marquee) with the glyphs of each program
function marquee(q: number, w: number, cheio: string, vazio: string, blk: number): string {
  const per = 2 * (w - blk), pos = q % per, x = pos < w - blk ? pos : per - pos
  return vazio.repeat(x) + cheio.repeat(blk) + vazio.repeat(w - blk - x)
}
const ESP: Peca = { t: ' ' }
function trilha(feitas: string[], rodando: string | null, ch: string, cores: Record<string, string>, q: number): Peca[] {
  const r: Peca[] = feitas.slice(-14).map(f => ({ t: ch, cor: cor(cores, f) }))
  if (rodando) r.push({ t: ch, cor: q % 4 < 2 ? cor(cores, rodando) : '#555555' })
  return r
}

export function pecasDoIndicador(id: string, p: Painel, feitas: string[]): Peca[] {
  const ac = ACENTO[id] ?? '#D97757', q = p.quadro, n = feitas.length, rodando = p.estado === 'ferramenta' ? p.ferramenta : null
  const f = frase(p), tp: Peca = { t: mmss(p), cor: '#888888' }
  const est = MODERNOS.includes(id) ? 'moderno' : id
  switch (est) {
    // ---- 80s: character progress bars, like the copy, compile and transfer screens of the time ----
    case 'clipper': return [{ t: '▐' + marquee(q, 12, '▓', '░', 4) + '▌', cor: ac }, ESP, { t: f.tudo, negrito: true }, ESP, tp, ESP, ...trilha(feitas, rodando, '■', CGA, q)]
    case 'turbo': return [{ t: p.estado === 'pensando' ? ' Compiling ' : ' Working ', cor: '#000000', fundo: '#00AAAA' }, { t: ' [', cor: ac }, { t: marquee(q, 14, '█', '·', 5), cor: ac }, { t: '] ', cor: ac }, { t: f.tudo }, ESP, tp, { t: '  Actions: ' + n, cor: '#AAAAAA' }]
    case 'norton': return [{ t: '║' + marquee(q, 16, '█', '░', 3) + '║', cor: ac }, ESP, ...(f.alvo ? [{ t: f.verbo + ' ', cor: '#AAAAAA' }, { t: f.alvo, cor: ac, negrito: true }] : [{ t: f.tudo }]), ESP, tp, ESP, ...trilha(feitas, rodando, '▪', CGA, q)]
    case 'fosforo': { const k = q % 13; return [{ t: '[' + ('='.repeat(k) + '>' + ' '.repeat(12)).slice(0, 12) + ']', cor: ac }, ESP, { t: f.tudo.toUpperCase(), cor: ac }, ESP, tp, { t: ' ' + '*'.repeat(Math.min(n, 20)) + (rodando && q % 4 < 2 ? '_' : ''), cor: ac }] }
    case 'ambar': return [{ t: marquee(q, 12, '█', '▒', 3), cor: ac }, ESP, { t: f.tudo, cor: ac }, ESP, tp, { t: '  Rec ' + String(n).padStart(3, '0'), cor: ac }]
    case 'laplink': { const o = q % 4; return [{ t: '»»»  '.repeat(4).slice(o, o + 12), cor: ac, negrito: true }, ESP, { t: f.tudo }, ESP, tp, { t: '  ' + n + ' sent', cor: '#555555' }] }
    case 'manifest': {
      const blocos: Peca[] = feitas.slice(-10).map(x => ({ t: '█', cor: cor(CGA, x) }))
      if (rodando) blocos.push({ t: '█', cor: q % 4 < 2 ? cor(CGA, rodando) : '#555555' })
      return [{ t: '[' }, ...blocos, { t: '·'.repeat(Math.max(0, 8 - blocos.length)), cor: '#555555' }, { t: '] ' }, { t: f.tudo }, ESP, tp, { t: '  ' + n + ' blocks', cor: ac }]
    }
    // ---- mainframe ----
    case 'sdsf': return [{ t: 'STEP ' + String(n + 1).padStart(2, '0') + ' ', cor: '#3BE6E6' }, { t: f.tudo.toUpperCase(), cor: '#3CF53C' }, { t: ' ====>' + '>'.repeat(q % 4).padEnd(3), cor: '#3BE6E6' }, ESP, tp, ESP, ...trilha(feitas, rodando, '█', T3270, q)]
    // ---- cyber ----
    case 'neon': { const pos = q % 12; const barra: Peca[] = Array.from({ length: 12 }, (_, i) => ({ t: '━', cor: Math.abs(i - pos) <= 1 ? ac : '#3A2466' }));
      return [...barra, ESP, { t: f.tudo, cor: ac, negrito: true }, ESP, tp, ESP, ...feitas.slice(-12).map(() => ({ t: '◆', cor: ac })), ...(rodando ? [{ t: '◇', cor: '#00E5FF' }] : [])] }
    case 'soc': { const onda = '▁▁▁▁▁▁▂▅█▃▁▁▁▁▁▁'; const o = q % onda.length;
      return [{ t: (onda.slice(o) + onda.slice(0, o)).slice(0, 14), cor: ac }, ESP, { t: ' ACTIVE ', cor: '#07111F', fundo: '#FFB020' }, ESP, { t: f.tudo }, ESP, tp, { t: '  ' + n + ' events', cor: '#7F93B3' }] }
    case 'red': {
      const r: Peca[] = [{ t: '[' }, ...feitas.slice(-7).map(() => ({ t: '■', cor: ac }))]
      if (rodando) r.push({ t: '■', cor: q % 4 < 2 ? ac : '#3A3232' })
      r.push({ t: '□'.repeat(Math.max(0, 7 - Math.min(7, n) - (rodando ? 1 : 0))), cor: '#3A3232' }, { t: '] ' })
      if (f.alvo) { const k = Math.min(f.alvo.length, q % (f.alvo.length + 8)); r.push({ t: f.verbo + ' ' }, { t: f.alvo.slice(0, k) }, { t: '█'.repeat(f.alvo.length - k), cor: '#3A3232' }) }
      else r.push({ t: f.tudo })
      return [...r, ESP, tp, { t: '  OP-' + String(n).padStart(2, '0'), cor: ac }]
    }
    case 'zero': {
      const passos = ['Request', 'Verify', 'Policy', 'Granted'], k = p.estado === 'pensando' ? 0 : q % 12 < 6 ? 1 : 2
      const r: Peca[] = []
      passos.forEach((s, i) => { if (i) r.push({ t: ' › ', cor: '#8A94A3' }); r.push({ t: (i < k ? '✓ ' : i === k ? '● ' : '') + s, cor: i < k ? '#0F8A5F' : i === k ? ac : '#8A94A3', negrito: i === k }) })
      return [...r, { t: '  ' }, { t: f.tudo }, ESP, tp]
    }
    case 'cipher': { const hx = '0123456789abcdef'; const h = Array.from({ length: 10 }, (_, i) => hx[(q * 7 + i * 13 + n * 3) % 16]).join('');
      return [{ t: '0x' + h, cor: ac }, ESP, { t: f.tudo }, ESP, tp, { t: '  block #' + (812400 + n), cor: '#8B95A1' }, ESP, ...feitas.slice(-12).map(() => ({ t: '▰', cor: ac })), ...(rodando ? [{ t: '▱', cor: '#8B95A1' }] : [])] }
    // ---- C64 (approved on 2026-12-05) ----
    case 'dicopy': { const tr = String((n % 35) + 1).padStart(2, '0');
      return [{ t: 'TRACK ' + tr + ' ', cor: '#A9FF9F' }, ...feitas.slice(-10).map(() => ({ t: '■', cor: '#A9FF9F' })), ...(rodando ? [{ t: '▓', cor: q % 2 ? ac : '#E08A8F' }] : []), ESP, { t: f.tudo.toUpperCase() }, ESP, tp, { t: '  ' + n + ' sectors', cor: '#8F8F8F' }] }
    case 'machmon': return [{ t: '>C:C' + (n * 8 % 4096).toString(16).toUpperCase().padStart(3, '0') + ' ', cor: '#EDF171' }, { t: (f.verbo.split(' ')[0] || 'RUN').toUpperCase().slice(0, 3) + ' ', cor: ac, negrito: true }, { t: f.alvo || f.tudo }, ESP, tp, { t: q % 2 ? '  █' : '   ', cor: '#C9C6FF' }]
    case 'sector': { const hx = '0123456789ABCDEF'; const b = Array.from({ length: 8 }, (_, i) => hx[(q + i * 5 + n) % 16] + hx[(q * 3 + i * 7) % 16]);
      return [{ t: 'SEC ' + String(n % 21).padStart(2, '0') + ' ', cor: ac }, ...b.map((x, i) => ({ t: x + ' ', cor: i === q % 8 ? '#E08A8F' : '#8F8F8F' })), ESP, { t: f.tudo }, ESP, tp] }
    case 'raster': { const CR = ['#2E2C9B', '#706DEB', '#75CEC8', '#FFFFFF', '#EDF171', '#C46C71', '#813338', '#8E3C97'];
      return [...Array.from({ length: 12 }, (_, i) => ({ t: '▀', cor: CR[(i + q) % CR.length] })), ESP, { t: f.tudo.toUpperCase(), cor: ac, negrito: true }, ESP, tp, { t: '  ' + n + ' tools', cor: '#B2B2B2' }] }
    case 'drive1541': { const pos = q % 12;
      return [{ t: '●', cor: p.estado === 'erro' ? '#813338' : '#2F6B2A' }, { t: ' [' }, ...Array.from({ length: 12 }, (_, i) => ({ t: i === pos ? 'Ø' : '·', cor: i === pos ? ac : '#5E5644' })), { t: '] ' }, { t: f.tudo }, ESP, tp, { t: '  ' + Math.max(0, 664 - n) + ' blocks free', cor: '#5E5644' }] }
    // ---- DOS PC (approved on 2026-12-13) ----
    // DV/X Workstation: the numbered window box, an outline that zooms (grows step by step), what it is doing, T+ time and one small
    // window per finished action (the running one blinks in the orange selection color)
    case 'dvx': { const z = ['·', '▫', '□', '▣'][q % 4];
      return [{ t: ' 5 ', cor: '#000000', fundo: '#ADADAD', negrito: true }, { t: ' ' + z + ' ', cor: ac }, { t: f.tudo }, ESP, { t: 'T+' + mmss(p), cor: '#888888' }, ESP,
        ...feitas.slice(-12).map(() => ({ t: '▪', cor: ac })), ...(rodando ? [{ t: '▪', cor: q % 2 ? '#FF9C31' : '#848484' }] : [])] }
    // Disk Cockpit 486: a strip of track blocks in the legend colors (Read green, Write red, Format magenta, Verify blue, Analyse olive),
    // the current block blinks; then what it is doing, the time and the track number
    case 'cockpit': { const TR: Record<string, string> = { Read: '#00AA00', Grep: '#00AA00', Glob: '#00AA00', Edit: '#CB0000', Write: '#CB0000', NotebookEdit: '#CB0000', Bash: '#AA00AA', PowerShell: '#AA00AA', Agent: '#0000CB', Task: '#0000CB' };
      const bl = feitas.slice(-12).map(x => ({ t: '█', cor: TR[x] ?? '#AAAA00' }));
      return [{ t: '▐', cor: '#555555' }, ...bl, ...(rodando ? [{ t: '█', cor: q % 2 ? (TR[rodando] ?? '#AAAA00') : '#005500' }] : []), ...Array.from({ length: Math.max(0, 12 - bl.length - (rodando ? 1 : 0)) }, () => ({ t: '█', cor: '#005500' })), { t: '▌', cor: '#555555' },
        ESP, { t: f.tudo, cor: ac }, ESP, tp, { t: '  track ' + String(n % 40).padStart(2, '0'), cor: '#AAFF00' }] }
    // ---- Touch 150 (approved on 2026-12-21): thirteen cells swept by the beam, the word of the machine (RUNNING <tool>, TOUCH TO SELECT
    // when it waits for a permission, REREAD DISCS on an error), then what it is doing, the time and the number of actions
    // color palettes 1 to 5: the cell under the beam in the "now" color, the others in the color of the frames
    case 'touch-a': case 'touch-b': case 'touch-c': case 'touch-1': case 'touch-2': case 'touch-3': case 'touch-4': case 'touch-5': { const k = fosforoDe(id), pos = q % 13
      const palavra = p.estado === 'erro' ? 'REREAD DISCS' : p.pergunta ? 'TOUCH TO SELECT' : p.estado === 'ferramenta' ? 'RUNNING ' + p.ferramenta.toUpperCase() : p.estado === 'compactando' ? 'COMPACTING' : 'THINKING'
      return [...Array.from({ length: 13 }, (_, i) => ({ t: '▌', cor: i === pos ? k.luz ?? k.fg : k.ln ?? k.dim })), { t: ' ' + palavra, cor: k.fg }, ...(f.alvo ? [{ t: ' ' + f.alvo, cor: k.dim }] : []),
        { t: ' ' + mmss(p), cor: k.dim }, { t: '  ' + n + ' action' + (n === 1 ? '' : 's'), cor: k.dim }] }
    // ---- current themes: thin track with a moving shine, action chip and a trail of dots ----
    default: {
      const pos = q % 14
      const trilho: Peca[] = Array.from({ length: 12 }, (_, i) => ({ t: '━', cor: i === pos || i === pos - 1 ? ac : '#555B66' }))
      const chip = p.estado === 'pensando' ? 'Thinking' : p.estado === 'ferramenta' ? f.verbo.split(' ')[0] : f.verbo
      return [...trilho, { t: '  ' }, { t: (q % 4 < 2 ? '●' : '○') + ' ' + chip, cor: ac, negrito: true }, ESP, { t: f.alvo }, ESP, tp, ESP, ...trilha(feitas, rodando, '●', MOD, q)]
    }
  }
}
