// Desenho da barra de status M80 (faixa acima da caixa de mensagem).
// Pure function: receives the surface elements, the panel and the width.
// Raw CGA colors (not from the theme), like the Clipper systems of the time.
import type { Estilo, Painel } from '../types'

const CGA = {
  preto: '#000000', azul: '#0000AA', verde: '#00AA00', ciano: '#00AAAA', vermelho: '#AA0000', magenta: '#AA00AA', marrom: '#AA5500', cinza: '#AAAAAA',
  cinzaEsc: '#555555', azulB: '#5555FF', verdeB: '#55FF55', cianoB: '#55FFFF', vermelhoB: '#FF5555', magentaB: '#FF55FF', amarelo: '#FFFF55', branco: '#FFFFFF',
}

const GIRO = ['|', '/', '-', '\\']

type Peca = { t: string; cor?: string; fundo?: string; negrito?: boolean }

function ocupado(p: Painel): boolean {
  return p.estado !== 'pronto'
}

function tempo(p: Painel): string {
  if (!p.inicio) return '00:00'
  const s = Math.max(0, Math.floor((p.agora - p.inicio) / 1000))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

function palavra(p: Painel): Peca {
  const pisca = p.quadro % 2 === 0
  switch (p.estado) {
    case 'pronto': return { t: ' READY  ', cor: CGA.preto, fundo: CGA.verdeB, negrito: true }
    case 'pensando': return { t: ` THINK ${GIRO[p.quadro % 4]} `, cor: CGA.preto, fundo: pisca ? CGA.amarelo : CGA.branco, negrito: true }
    case 'ferramenta': return { t: ` EXEC  ${GIRO[p.quadro % 4]} `, cor: CGA.preto, fundo: pisca ? CGA.cianoB : CGA.branco, negrito: true }
    case 'compactando': return { t: ` CALC  ${GIRO[p.quadro % 4]} `, cor: CGA.branco, fundo: CGA.magenta, negrito: true }
    case 'erro': return { t: ' ERROR! ', cor: CGA.branco, fundo: pisca ? CGA.vermelho : CGA.vermelhoB, negrito: true }
  }
}

function modelo(p: Painel): string {
  const m = p.modelo.toLowerCase()
  if (m.includes('opus')) return 'OPUS'
  if (m.includes('sonnet')) return 'SONNET'
  if (m.includes('haiku')) return 'HAIKU'
  if (m.includes('fable')) return 'FABLE'
  return (p.modelo || '----').slice(0, 4).toUpperCase()
}

// effort como degraus coloridos: verde, amarelo, vermelho
function degraus(p: Painel): Peca[] {
  const nivel = ({ low: 1, medium: 2, high: 3, xhigh: 4, max: 5 } as Record<string, number>)[p.effort] ?? 0
  const cores = [CGA.verdeB, CGA.verdeB, CGA.amarelo, CGA.vermelhoB, CGA.magentaB]
  const pecas: Peca[] = []
  // same blocks as the CTX ruler (█ full, ░ empty), so both bars have the same height and style
  for (let i = 0; i < 5; i++) pecas.push({ t: i < nivel ? '█' : '░', cor: i < nivel ? cores[i] : CGA.cinzaEsc })
  return pecas
}

// context ruler: fills in green, yellow and red; while Claude
// works, a bright block sweeps the ruler (like the SuperLib/PROGDISP bars)
function regua(p: Painel, largura: number): Peca[] {
  const pct = Math.max(0, Math.min(100, p.ctx ?? 0))
  const cheios = Math.round((pct / 100) * largura)
  const varre = ocupado(p) ? p.quadro % largura : -1
  const pecas: Peca[] = []
  for (let i = 0; i < largura; i++) {
    const frac = i / largura
    const cor = frac < 0.5 ? CGA.verdeB : frac < 0.8 ? CGA.amarelo : CGA.vermelhoB
    if (i === varre) pecas.push({ t: i < cheios ? '█' : '▒', cor: CGA.branco })
    else pecas.push(i < cheios ? { t: '█', cor } : { t: '░', cor: CGA.cinzaEsc })
  }
  return pecas
}

function custo(p: Painel, contador = false): string {
  if (p.custo === null) return contador ? '000.00' : '-.--'
  const v = p.custo.toFixed(2)
  return contador ? v.padStart(6, '0') : v
}

function acao(p: Painel, max: number): string {
  let t = ''
  if (p.estado === 'ferramenta') t = `${p.ferramenta}${p.detalhe ? ': ' + p.detalhe : ''}`
  else if (p.estado === 'pensando') t = 'thinking...'
  else if (p.estado === 'compactando') t = 'compacting the conversation...'
  else if (p.estado === 'erro') t = p.detalhe || 'failed'
  else t = p.ferramentas ? `${p.ferramentas} ${p.ferramentas === 1 ? 'action' : 'actions'} this turn` : 'waiting'
  return t.length > max ? t.slice(0, Math.max(0, max - 1)) + '…' : t
}

const SEP = (fundo: string, cor: string): Peca => ({ t: '║', cor, fundo })

function estiloDbase(p: Painel, colunas: number): Peca[] {
  const f = CGA.ciano
  const ctxCor = (p.ctx ?? 0) >= 80 ? { cor: CGA.branco, fundo: CGA.vermelho } : { cor: CGA.preto, fundo: f }
  const base: Peca[] = [
    palavra(p),
    SEP(f, CGA.preto),
    { t: ` ${modelo(p)} `, cor: CGA.amarelo, fundo: CGA.azul, negrito: true },
    SEP(f, CGA.preto),
    { t: 'EFF ', cor: CGA.preto, fundo: f }, ...degraus(p).map(d => ({ ...d, fundo: CGA.preto })),
    SEP(f, CGA.preto),
    { t: `CTX ${String(p.ctx ?? '--').padStart(3)}% `, ...ctxCor }, ...regua(p, 10).map(d => ({ ...d, fundo: CGA.preto })),
    SEP(f, CGA.preto),
    { t: ` US$ ${custo(p)} `, cor: CGA.amarelo, fundo: CGA.preto },
    SEP(f, CGA.preto),
    { t: ` ${tempo(p)} `, cor: CGA.preto, fundo: f },
    SEP(f, CGA.preto),
  ]
  const usado = base.reduce((n, x) => n + x.t.length, 0)
  const sobra = Math.floor(colunas * 0.8) - usado - 2
  if (sobra >= 8) base.push({ t: ' ' + acao(p, sobra) + ' ', cor: CGA.preto, fundo: f })
  return base
}

function estiloScoreboard(p: Painel, colunas: number): Peca[] {
  const msg = p.estado === 'pronto' ? 'Auto' : p.estado === 'erro' ? 'ERR!' : `Exec ${GIRO[p.quadro % 4]}`
  const t = `${modelo(p)}·${p.effort.toUpperCase()}   CTX:${p.ctx ?? '--'}%   $${custo(p)}   `
  const pad = Math.max(0, Math.floor(colunas * 0.85) - t.length - msg.length)
  return [
    { t: ' '.repeat(pad) },
    { t, cor: CGA.cinza },
    { t: msg, cor: p.estado === 'erro' ? CGA.vermelhoB : p.estado === 'pronto' ? CGA.verdeB : CGA.amarelo, negrito: true },
  ]
}

function estiloLotus(p: Painel, colunas: number): Peca[] {
  const w = palavra(p)
  const t = `${modelo(p)}/${p.effort.toUpperCase()}  CTX ${p.ctx ?? '--'}%  US$ ${custo(p)}  ${acao(p, Math.max(8, Math.floor(colunas * 0.8) - 45))}`
  const pad = Math.max(1, Math.floor(colunas * 0.85) - t.length - w.t.length)
  return [{ t: t + ' '.repeat(pad), cor: CGA.cinza }, w]
}

function estiloTurbo(p: Painel, colunas: number): Peca[] {
  const f = CGA.cinza
  const tecla = (k: string, a: string): Peca[] => [{ t: ` ${k}`, cor: CGA.vermelho, fundo: f, negrito: true }, { t: ` ${a} `, cor: CGA.preto, fundo: f }]
  const pecas: Peca[] = [
    ...tecla('F2', '/m80-mode'), ...tecla('F3', '/m80-status'), ...tecla('F4', '/m80-bar'), ...tecla('^T', 'Tasks'), ...tecla('F9', 'Visual'),
  ]
  const resumo = ` ${modelo(p)}·${p.effort.toUpperCase()} │ ${p.ctx ?? '--'}% ${ocupado(p) ? GIRO[p.quadro % 4] : '■'} `
  const usado = pecas.reduce((n, x) => n + x.t.length, 0)
  pecas.push({ t: ' '.repeat(Math.max(1, Math.floor(colunas * 0.85) - usado - resumo.length)), fundo: f })
  pecas.push({ t: resumo, cor: ocupado(p) ? CGA.amarelo : CGA.cianoB, fundo: CGA.preto, negrito: true })
  return pecas
}

function estiloMedidor(p: Painel, colunas: number): Peca[] {
  const onda = '░▒▓█▓▒░'
  const sep: Peca = { t: ' │ ', cor: CGA.cinzaEsc }
  const atividade: Peca[] = []
  for (let i = 0; i < 6; i++) {
    const ch = ocupado(p) ? onda[(i + p.quadro) % onda.length] ?? '░' : '·'
    atividade.push({ t: ch, cor: ocupado(p) ? (p.estado === 'erro' ? CGA.vermelhoB : CGA.cianoB) : CGA.cinzaEsc })
  }
  const pecas: Peca[] = [
    { t: ` ${modelo(p)} `, cor: CGA.preto, fundo: modelo(p) === 'OPUS' ? CGA.magentaB : CGA.cianoB, negrito: true },
    sep, { t: 'EFF ', cor: CGA.cianoB }, ...degraus(p),
    sep, { t: 'CTX ', cor: CGA.cianoB }, ...regua(p, 12), { t: ` ${String(p.ctx ?? '--').padStart(2)}%`, cor: CGA.branco },
    sep, { t: 'US$ ', cor: CGA.cianoB }, { t: custo(p, true), cor: CGA.amarelo, negrito: true },
    sep, ...atividade, { t: ` ${tempo(p)}`, cor: CGA.branco },
  ]
  const usado = pecas.reduce((n, x) => n + x.t.length, 0)
  const sobra = Math.floor(colunas * 0.8) - usado - 3
  if (sobra >= 10) pecas.push(sep, { t: acao(p, sobra), cor: CGA.cinza })
  return pecas
}

// current style: only Claude theme keys (success, claude, warning...), so the bar follows the active theme
function estiloModerna(p: Painel, colunas: number): Peca[] {
  const sep: Peca = { t: '  ', cor: 'subtle' }
  const estado = p.estado === 'erro' ? { t: ' ERROR ', cor: 'inverseText', fundo: 'error' }
    : p.estado === 'pronto' ? { t: ' READY ', cor: 'inverseText', fundo: 'success' }
    : { t: ` ${p.estado === 'pensando' ? 'THINK' : p.estado === 'compactando' ? 'CALC' : 'EXEC'} ${GIRO[p.quadro % 4]} `, cor: 'inverseText', fundo: 'warning' }
  const nivel = ({ low: 1, medium: 2, high: 3, xhigh: 4, max: 5 } as Record<string, number>)[p.effort] ?? 0
  const pct = Math.max(0, Math.min(100, p.ctx ?? 0))
  const cheios = Math.round((pct / 100) * 10)
  const corCtx = pct >= 80 ? 'error' : pct >= 50 ? 'warning' : 'success'
  const pecas: Peca[] = [
    { ...estado, negrito: true }, sep,
    { t: ` ${modelo(p)} `, cor: 'inverseText', fundo: 'claude', negrito: true }, sep,
    { t: 'EFF ', cor: 'subtle' }, { t: '█'.repeat(nivel), cor: 'claude' }, { t: '░'.repeat(5 - nivel), cor: 'inactive' }, sep,
    { t: `CTX ${String(p.ctx ?? '--').padStart(3)}% `, cor: 'subtle' }, { t: '█'.repeat(cheios), cor: corCtx }, { t: '░'.repeat(10 - cheios), cor: 'inactive' }, sep,
    { t: `US$ ${custo(p)}`, cor: 'warning' }, sep,
    { t: tempo(p), cor: 'subtle' },
  ]
  const usado = pecas.reduce((n, x) => n + x.t.length, 0)
  const sobra = Math.floor(colunas * 0.8) - usado - 3
  if (sobra >= 8) pecas.push(sep, { t: acao(p, sobra), cor: 'inactive' })
  return pecas
}

// ---------- bars of the new looks (approved on 2026-11-29, mockup .code/prototipos/2026-11-29-barra-motor-temas.html) ----------
const blocos = (n: number, tot: number, cheio: string, vazio: string, cores: [string, string]): Peca[] =>
  [{ t: cheio.repeat(n), cor: cores[0] }, { t: vazio.repeat(Math.max(0, tot - n)), cor: cores[1] }]
const cheiosCtx = (p: Painel) => Math.round((Math.max(0, Math.min(100, p.ctx ?? 0)) / 100) * 10)
const pct = (p: Painel) => String(p.ctx ?? '--')
const est3 = (p: Painel, pronto: string, pensando: string, trabalhando: string, erro = 'ERROR') =>
  p.estado === 'pronto' ? pronto : p.estado === 'pensando' ? pensando : p.estado === 'erro' ? erro : trabalhando
// what it is doing, at the end of the bar, cut to what is left of the width
function cauda(base: Peca[], p: Painel, colunas: number, cor: string, prefixo = '', maiusc = false): Peca[] {
  const usado = base.reduce((n, x) => n + x.t.length, 0)
  const sobra = Math.floor(colunas * 0.8) - usado - prefixo.length - 2
  if (sobra >= 8) { const a = acao(p, sobra); base.push({ t: prefixo + (maiusc ? a.toUpperCase() : a), cor }) }
  return base
}

// phosphor / amber: one color with a dim tone, like the monochrome monitors
function estiloMono(p: Painel, colunas: number, cor: string, dim: string): Peca[] {
  const base: Peca[] = [
    { t: '[' + est3(p, 'READY', 'THINK', 'EXEC', 'ERROR').padEnd(5) + '] ', cor, negrito: true },
    { t: `${modelo(p)}·${p.effort.toUpperCase()}  `, cor }, { t: 'CTX ', cor: dim }, ...blocos(cheiosCtx(p), 10, '█', '░', [cor, dim]),
    { t: ` ${pct(p)}%  `, cor }, { t: `$${custo(p)}  `, cor }, { t: `${tempo(p)}  `, cor: dim },
  ]
  return cauda(base, p, colunas, cor, '', true)
}
// LapLink: blue ink on white paper
function estiloPapel(p: Painel, colunas: number): Peca[] {
  const azul = '#0000AA'
  const base: Peca[] = [
    { t: ' ' + est3(p, 'READY', 'THINK', 'EXEC') + ' ', cor: '#FFFFFF', fundo: azul, negrito: true },
    { t: `  ${modelo(p)} · ${p.effort}   CTX ${pct(p)}% `, cor: azul }, ...blocos(cheiosCtx(p), 10, '■', '□', [azul, '#8888CC']),
    { t: `   US$ ${custo(p)}   `, cor: azul }, { t: `${tempo(p)}   `, cor: '#555577' },
  ]
  return cauda(base, p, colunas, '#555577')
}
// z/OS SDSF: the session as a job (priority, CPU time, cost)
function estiloSdsf(p: Painel, colunas: number): Peca[] {
  const base: Peca[] = [
    { t: est3(p, 'READY', 'THINK', 'EXEC ', 'ABEND') + ' ', cor: '#000000', fundo: p.estado === 'erro' ? '#FF4040' : '#3CF53C' },
    { t: ' JOB M80 ', cor: '#3BE6E6' }, { t: modelo(p) + ' ', cor: '#F4F4F4' }, { t: `PRTY ${p.effort.toUpperCase()} `, cor: '#3BE6E6' },
    { t: 'CTX ', cor: '#3BE6E6' }, ...blocos(cheiosCtx(p), 10, '█', '░', ['#3CF53C', '#0E4A0E']), { t: ` ${pct(p)}% `, cor: '#FFE64D' },
    { t: `CPU ${tempo(p)} `, cor: '#3BE6E6' }, { t: `COST $${custo(p)} `, cor: '#FF72D0' },
  ]
  return cauda(base, p, colunas, '#3CF53C', '====> ', true)
}
function estiloNeon(p: Painel, colunas: number): Peca[] {
  const base: Peca[] = [
    { t: '◢ ' + est3(p, 'READY', 'THINK', 'EXEC') + ' ◣', cor: '#120018', fundo: '#FF2BD6', negrito: true },
    { t: `  ${modelo(p)} `, cor: '#00E5FF', negrito: true }, { t: `⟨${p.effort.toUpperCase()}⟩  CTX `, cor: '#9D8CC9' },
    ...blocos(cheiosCtx(p), 10, '▰', '▱', ['#FF2BD6', '#3A2466']), { t: ` ${pct(p)}%  `, cor: '#ECE6FF' },
    { t: `¤${custo(p)}  `, cor: '#F5FF3B' }, { t: `${tempo(p)}  `, cor: '#00E5FF' },
  ]
  return cauda(base, p, colunas, '#9D8CC9', '» ')
}
function estiloSoc(p: Painel, colunas: number): Peca[] {
  const base: Peca[] = [
    { t: ' ' + est3(p, 'NOMINAL', 'ANALYZING', 'ACTIVE', 'ALERT') + ' ', cor: '#07111F', fundo: p.estado === 'pronto' ? '#2FD27A' : p.estado === 'erro' ? '#FF4D5E' : '#FFB020', negrito: true },
    { t: `  ${modelo(p)} `, cor: '#FFFFFF', fundo: '#3D8BFF' }, { t: '  LOAD ', cor: '#7F93B3' },
    ...blocos(cheiosCtx(p), 10, '▮', '▯', ['#19D3C5', '#1E3556']), { t: ` ${pct(p)}%  `, cor: '#D6E2F5' },
    { t: `COST $${custo(p)}  `, cor: '#FFB020' }, { t: `T+${tempo(p)}  `, cor: '#7F93B3' },
  ]
  return cauda(base, p, colunas, '#D6E2F5', 'EVT ')
}
function estiloRed(p: Painel, colunas: number): Peca[] {
  const base: Peca[] = [
    { t: '■ ' + est3(p, 'STANDBY', 'PLANNING', 'ENGAGED', 'BURNED'), cor: '#E0262F', negrito: true },
    { t: `  OP ${modelo(p)}/${p.effort.toUpperCase()}  `, cor: '#E9E4D8' }, { t: 'CTX [', cor: '#9C948A' },
    ...blocos(cheiosCtx(p), 10, '■', '□', ['#E0262F', '#3A3232']), { t: `] ${pct(p)}%  `, cor: '#9C948A' },
    { t: `BUDGET $${custo(p)}  `, cor: '#FF7A1A' }, { t: `${tempo(p)}  `, cor: '#9C948A' },
  ]
  return cauda(base, p, colunas, '#E9E4D8')
}
function estiloZero(p: Painel, colunas: number): Peca[] {
  const base: Peca[] = [
    { t: ' ' + est3(p, '✓ Ready', '● Verifying', '● Working', '✗ Denied') + ' ', cor: '#FFFFFF', fundo: p.estado === 'pronto' ? '#0F8A5F' : p.estado === 'erro' ? '#C93030' : '#2F62E8', negrito: true },
    { t: `  ${modelo(p)} · ${p.effort}  `, cor: '#14202E' }, { t: 'Context ', cor: '#5D6B7C' },
    ...blocos(cheiosCtx(p), 10, '━', '━', ['#2F62E8', '#CFD8E3']), { t: ` ${pct(p)}%  `, cor: '#14202E' },
    { t: `US$ ${custo(p)}  `, cor: '#A35F00' }, { t: `${tempo(p)}  `, cor: '#5D6B7C' },
  ]
  return cauda(base, p, colunas, '#5D6B7C')
}
function estiloCipher(p: Painel, colunas: number): Peca[] {
  const base: Peca[] = [
    { t: est3(p, '◆ SEALED', '◇ HASHING', '◈ SIGNING', '✕ REJECTED') + '  ', cor: '#E8B54A', negrito: true },
    { t: `${modelo(p)}:${p.effort.toUpperCase()}  `, cor: '#E6E9EC' }, { t: 'CTX ', cor: '#8B95A1' },
    ...blocos(cheiosCtx(p), 10, '▰', '▱', ['#4FD1C5', '#2B3338']), { t: ` ${pct(p)}%  `, cor: '#E6E9EC' },
    { t: `Ξ ${custo(p)}  `, cor: '#E8B54A' }, { t: `#${812400 + p.ferramentas}  `, cor: '#8B95A1' },
  ]
  return cauda(base, p, colunas, '#8B95A1')
}

// ---- C64 looks (approved on 2026-12-05, mockup .code/prototipos/2026-12-05-tema-c64-5-propostas.dc.html): the bottom bar of the
// C64 utility screen ("READY  JOB M80  SONNET  PRTY LOW  CTX ████  COST"), one color set per look ----
type CoresC64 = { chip: string; chipT: string; nome: string; tx: string; mu: string; cheio: string; vazio: string; custo: string; extra: (p: Painel) => string; txt: [string, string, string, string] }
const C64: Record<string, CoresC64> = {
  dicopy: { chip: '#EDF171', chipT: '#000000', nome: '#E08A8F', tx: '#B2B2B2', mu: '#8F8F8F', cheio: '#A9FF9F', vazio: '#2E2C9B', custo: '#C88AE0', extra: () => 'DRIVE 08>11', txt: ['READY', 'LOADING', 'COPYING', '?ERROR'] },
  machmon: { chip: '#706DEB', chipT: '#000000', nome: '#FFFFFF', tx: '#C9C6FF', mu: '#A9A6F0', cheio: '#FFFFFF', vazio: '#4A47C0', custo: '#EDF171', extra: p => '.PC C' + (p.ferramentas * 3 % 4096).toString(16).toUpperCase().padStart(3, '0'), txt: ['READY.', 'LOAD', 'RUN', '?SYNTAX ERROR'] },
  sector: { chip: '#75CEC8', chipT: '#000000', nome: '#EDF171', tx: '#B2B2B2', mu: '#8F8F8F', cheio: '#75CEC8', vazio: '#3A3A3A', custo: '#E08A8F', extra: p => 'TRK 18 SEC ' + String(p.ferramentas % 21).padStart(2, '0'), txt: ['00, OK', 'SEEK', 'WRITE', '23,ERROR'] },
  raster: { chip: '#8E3C97', chipT: '#FFFFFF', nome: '#75CEC8', tx: '#FFFFFF', mu: '#B2B2B2', cheio: '#EDF171', vazio: '#3A1A40', custo: '#A9FF9F', extra: () => 'M80 PRESENTS', txt: ['READY', 'SYNC', 'DEMO', 'CRASH'] },
  drive1541: { chip: '#813338', chipT: '#FFFFFF', nome: '#2E2C9B', tx: '#2A2418', mu: '#5E5644', cheio: '#2F6B2A', vazio: '#BFB596', custo: '#813338', extra: p => 'DRIVE 8 ' + (p.estado === 'erro' ? '● ERR' : '●'), txt: ['READY', 'SPIN UP', 'READING', '23,READ ERROR'] },
}
function estiloC64(id: string, p: Painel, colunas: number): Peca[] {
  const k = C64[id]
  const base: Peca[] = [
    { t: ' ' + est3(p, k.txt[0], k.txt[1], k.txt[2], k.txt[3]) + ' ', cor: k.chipT, fundo: k.chip, negrito: true },
    { t: ' JOB M80 ', cor: k.tx }, { t: modelo(p).toUpperCase() + ' ', cor: k.nome }, { t: 'PRTY ' + p.effort.toUpperCase() + ' ', cor: k.mu },
    { t: 'CTX ', cor: k.tx }, ...blocos(cheiosCtx(p), 10, '█', '░', [k.cheio, k.vazio]), { t: ` ${pct(p)}% `, cor: k.tx },
    { t: `COST $${custo(p)} `, cor: k.custo },
  ]
  return cauda(base, p, colunas, k.mu, '', true)
}

// ---- DOS PC looks (approved on 2026-12-13) ----
// DV/X Workstation (mockup .code/prototipos/2026-12-13-maquete-desqview-x.html): the bar is a numbered window title bar: the gray
// number box "5", then the petrol bar with model, effort, context, cost and time, and what it is doing; red on an error.
function estiloDvx(p: Painel, colunas: number): Peca[] {
  const fundo = p.estado === 'erro' ? '#AD0000' : '#006B8C'
  const base: Peca[] = [
    { t: ' 5 ', cor: '#000000', fundo: '#ADADAD', negrito: true },
    { t: ` ${modelo(p)} · ${p.effort || '--'} · ctx ${pct(p)}% · US$ ${custo(p)} · T+${tempo(p)} `, cor: '#FFFFFF', fundo, negrito: true },
  ]
  const usado = base.reduce((n, x) => n + x.t.length, 0)
  const sobra = Math.floor(colunas * 0.8) - usado - 8
  if (sobra >= 8) { const a = '· ' + acao(p, sobra - 2); base.push({ t: a + ' '.repeat(Math.max(1, sobra - a.length + 1)), cor: '#52FFFF', fundo }) }
  base.push({ t: '□ ◇ ', cor: '#FFFFFF', fundo })
  return base
}
// Disk Cockpit 486 (mockup .code/prototipos/2026-12-13-maquete-vga-copy.html): the bar is the orange LED marquee (model, effort,
// context, cost and what it is doing) and the green counter of the actions of this turn; an error blinks in the marquee.
function estiloCockpit(p: Painel, colunas: number): Peca[] {
  const led = p.estado === 'erro' && p.quadro % 2 ? '#7A4A20' : '#FFAA55'
  const t = ` ${p.estado === 'erro' ? '! ' : ''}${modelo(p)} · ${p.effort || '--'} · ctx ${pct(p)}% · US$ ${custo(p)} `
  const sobra = Math.floor(colunas * 0.8) - t.length - 8
  const a = sobra >= 8 ? '· ' + acao(p, sobra - 2) + ' ' : ''
  return [
    { t: t + a, cor: led, fundo: '#000000' },
    { t: ' ', fundo: '#AAB296' },
    { t: ' ' + String(p.ferramentas % 100).padStart(2, '0') + ' ', cor: '#AAFF00', fundo: '#000000', negrito: true },
  ]
}

// "auto": the bar that goes with each M80 look (approved on 2026-11-29); the 10 current looks and any other theme use "moderna"/"dbase"
const BARRA_DO_TEMA: Record<string, Estilo> = {
  clipper: 'dbase', turbo: 'turbo', norton: 'medidor', fosforo: 'fosforo', ambar: 'ambar', laplink: 'papel', manifest: 'dbase', sdsf: 'sdsf',
  neon: 'neon', soc: 'soc', red: 'red', zero: 'zero', cipher: 'cipher',
  dicopy: 'dicopy', machmon: 'machmon', sector: 'sector', raster: 'raster', drive1541: 'drive1541',
  dvx: 'dvx', cockpit: 'cockpit',
}
export function estiloDoTema(id: string, moderno: boolean): Estilo {
  return BARRA_DO_TEMA[id] ?? (moderno ? 'moderna' : 'dbase')
}

export function pecasDaBarra(estilo: Estilo, p: Painel, colunas: number): Peca[] {
  switch (estilo) {
    case 'fosforo': return estiloMono(p, colunas, '#33FF33', '#1A8C1A')
    case 'ambar': return estiloMono(p, colunas, '#FFB000', '#7A5400')
    case 'papel': return estiloPapel(p, colunas)
    case 'sdsf': return estiloSdsf(p, colunas)
    case 'neon': return estiloNeon(p, colunas)
    case 'soc': return estiloSoc(p, colunas)
    case 'red': return estiloRed(p, colunas)
    case 'zero': return estiloZero(p, colunas)
    case 'cipher': return estiloCipher(p, colunas)
    case 'dicopy': case 'machmon': case 'sector': case 'raster': case 'drive1541': return estiloC64(estilo, p, colunas)
    case 'dvx': return estiloDvx(p, colunas)
    case 'cockpit': return estiloCockpit(p, colunas)
    case 'scoreboard': return estiloScoreboard(p, colunas)
    case 'lotus': return estiloLotus(p, colunas)
    case 'turbo': return estiloTurbo(p, colunas)
    case 'medidor': return estiloMedidor(p, colunas)
    case 'moderna': return estiloModerna(p, colunas)
    default: return estiloDbase(p, colunas)
  }
}

// merges neighboring pieces of the same color to draw fewer elements
export function agrupar(pecas: Peca[]): Peca[] {
  const out: Peca[] = []
  for (const x of pecas) {
    const u = out[out.length - 1]
    if (u && u.cor === x.cor && u.fundo === x.fundo && !!u.negrito === !!x.negrito) u.t += x.t
    else out.push({ ...x })
  }
  return out
}

// ---- two-panel setup progress (option A, approved on 2026-12-12, mockup .code/prototipos/2026-12-12-barra-montagem.html):
// while the M80 extension builds the INPUT/OUTPUT panels, the bar becomes "MOUNTING  SETUP ▮▮▮▯▯  55%  step…  T+2.3s";
// the extension writes .sessions/m80-montagem.json { inicio, pct, passo, erro?, fim?, em } at each real step ----
export type Montagem = { inicio: number; pct: number; passo: string; erro?: string; fim?: number; em: number }

// the progress shows while the setup runs (file touched in the last 45 s, no end) and a failure stays 60 s
export function montagemAtiva(m: Montagem | null, agora: number): boolean {
  if (!m || !Number.isFinite(m.inicio) || m.fim) return false
  return m.erro ? agora - m.em < 60000 : agora - m.em < 45000
}

// colunas = width of the panel (bodyColumns). The approved line is ~75 columns; in a narrower panel (the INPUT panel is
// 30% of the editor, ~50 columns) the same pieces are kept, in the same colours and order, and shortened in this order
// until the line fits in one row: step text cut with "…", bar 20 -> 10 cells, "SETUP" label dropped, step text dropped.
// (2026-12-13: the full line in a 50-column panel wrapped piece by piece into an unreadable block.)
// colors of the MOUNTING line: the approved one (default) and the DOS PC looks (2026-12-13): DV/X as a petrol title bar with the
// orange selection bar; Disk Cockpit 486 as the LED marquee, where MOUNTING shows "Formfill NN%" (the copier's word for the fill)
type CoresMontagem = { chipT: string; chip: string; rotulo: string; rot: string; cheio: string; vazio: string; pct: string; passo: string; tempo: string }
const MONTAGEM: Record<string, CoresMontagem> = {
  padrao: { chipT: '#07111F', chip: '#FFB020', rotulo: '  SETUP ', rot: '#7F93B3', cheio: '#19D3C5', vazio: '#1E3556', pct: '#FFFFFF', passo: '#D6E2F5', tempo: '#7F93B3' },
  dvx: { chipT: '#FFFFFF', chip: '#006B8C', rotulo: '  SETUP ', rot: '#ADADAD', cheio: '#FF9C31', vazio: '#848484', pct: '#FFFFFF', passo: '#E2E2E2', tempo: '#ADADAD' },
  cockpit: { chipT: '#000000', chip: '#FFAA55', rotulo: ' Formfill', rot: '#FFAA55', cheio: '#FFAA55', vazio: '#3A2A1A', pct: '#FFAA55', passo: '#AAB296', tempo: '#7A8070' },
}
export function pecasDaMontagem(m: Montagem, agora: number, colunas = 0, estilo = ''): Peca[] {
  const k = MONTAGEM[estilo] ?? MONTAGEM.padrao, formfill = estilo === 'cockpit'
  const pct = Math.max(0, Math.min(100, Math.round(m.pct)))
  const seg = Math.max(0, (agora - m.inicio) / 1000)
  const montar = (celulas: number, rotulo: boolean, passo: string | null): Peca[] => montarPecas(celulas, rotulo, passo).filter(p => p.t !== '')
  const montarPecas = (celulas: number, rotulo: boolean, passo: string | null): Peca[] => {
    const cheios = Math.round((pct / 100) * celulas)
    if (m.erro) {
      return [
        { t: ' FAILED ', cor: '#07111F', fundo: '#FF4D5E', negrito: true }, ...(rotulo ? [{ t: '  SETUP ', cor: '#7F93B3' }] : [{ t: ' ', cor: '#7F93B3' }]),
        { t: '▮'.repeat(cheios), cor: '#FF4D5E' }, { t: '▯'.repeat(celulas - cheios), cor: '#1E3556' },
        { t: ` ${pct}%  `, cor: '#D6E2F5' }, ...(passo === null ? [] : [{ t: '✕ ' + passo, cor: '#FF4D5E' }]),
      ]
    }
    // Disk Cockpit 486: "MOUNTING Formfill 55% ▮▮▮▯▯ step…  T+2.3s" (the percentage next to the word, before the bar)
    if (formfill) {
      return [
        { t: ' MOUNTING ', cor: k.chipT, fundo: k.chip, negrito: true }, ...(rotulo ? [{ t: k.rotulo, cor: k.rot }] : []),
        { t: ` ${String(pct).padStart(3)}% `, cor: k.pct, negrito: true },
        { t: '▮'.repeat(cheios), cor: k.cheio }, { t: '▯'.repeat(celulas - cheios), cor: k.vazio }, { t: '  ', cor: k.rot },
        ...(passo === null ? [] : [{ t: passo + '…  ', cor: k.passo }]),
        { t: 'T+' + seg.toFixed(1) + 's', cor: k.tempo },
      ]
    }
    return [
      { t: ' MOUNTING ', cor: k.chipT, fundo: k.chip, negrito: true }, ...(rotulo ? [{ t: k.rotulo, cor: k.rot }] : [{ t: ' ', cor: k.rot }]),
      { t: '▮'.repeat(cheios), cor: k.cheio }, { t: '▯'.repeat(celulas - cheios), cor: k.vazio },
      { t: ` ${String(pct).padStart(3)}%  `, cor: k.pct, negrito: true }, ...(passo === null ? [] : [{ t: passo + '…  ', cor: k.passo }]),
      { t: 'T+' + seg.toFixed(1) + 's', cor: k.tempo },
    ]
  }
  const texto = m.erro || m.passo
  const largura = (p: Peca[]) => p.reduce((n, x) => n + [...x.t].length, 0)
  const cheia = montar(20, true, texto)
  // no width known (tests, older engine) or room enough: the approved line as it is
  if (!(colunas > 0) || largura(cheia) <= colunas - 1) return cheia
  const max = colunas - 1
  const cortado = (celulas: number, rotulo: boolean): Peca[] | null => {
    const sem = largura(montar(celulas, rotulo, ''))
    const cabe = max - sem
    if (cabe < 6) return null
    const t = [...texto]
    // the step piece already ends in "…"; a cut error text gets its own
    if (t.length <= cabe) return montar(celulas, rotulo, texto)
    return montar(celulas, rotulo, m.erro ? t.slice(0, cabe - 1).join('') + '…' : t.slice(0, cabe).join('').trimEnd())
  }
  const curta = cortado(20, true) ?? cortado(10, true) ?? cortado(10, false)
  if (curta) return curta
  // very narrow (the Claude side bar, ~26 columns): no step text, then a smaller bar, then no bar;
  // the label, the percentage and the time always stay
  for (const celulas of [10, 5]) {
    const p = montar(celulas, false, null)
    if (largura(p) <= max) return p
  }
  return montar(0, false, null)
}
