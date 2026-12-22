export type Estilo = 'dbase' | 'scoreboard' | 'lotus' | 'turbo' | 'medidor' | 'moderna' | 'fosforo' | 'ambar' | 'papel' | 'sdsf' | 'neon' | 'soc' | 'red' | 'zero' | 'cipher' | 'dicopy' | 'machmon' | 'sector' | 'raster' | 'drive1541' | 'dvx' | 'cockpit' | 'touch' | 'auto'

export type Estado = 'pronto' | 'pensando' | 'ferramenta' | 'compactando' | 'erro'

export type Painel = {
  estado: Estado
  modo: string
  modelo: string
  effort: string
  ctx: number | null
  custo: number | null
  ferramenta: string
  detalhe: string
  inicio: number
  agora: number
  quadro: number
  ferramentas: number
  pergunta?: string // tool waiting for the person's permission ('' when none)
}

export type Layout = 'inverted' | 'motorPanel'

// ▶ ⏸ ⏹ (hooks/controle.ts)
export type Controle = {
  estado: 'livre' | 'pausado' | 'parando'
  relatorio: { tipo: 'pause' | 'stop'; em: number; linhas: string[]; grave: boolean } | null
  rodando: boolean
  fundo: number
}

declare module 'claude-code' {
  interface PluginState {
    'm80-motor': { painel: Painel; estilo: Estilo; base: string; layout: Layout; controle: Controle; salto: boolean; tema: string }
  }
}
