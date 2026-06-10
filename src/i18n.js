import { makeFormatters } from './format';

export const MESSAGES = {
  en: {
    'toolbar.spin': '▶ spin',
    'toolbar.pause': '❚❚ pause',
    'toolbar.new': '↺ new simulation',
    'toolbar.restart': 'restart',
    'toolbar.speed': 'speed',
    'toolbar.turbo': 'turbo',
    'toolbar.spinsPerSec': '{n} spins/s',
    'toolbar.progress': 'spin {a} of {b}',

    'score.rounds': 'rounds (spins)',
    'score.scheduled': 'of {n} scheduled',
    'score.won': 'bets won',
    'score.lost': 'bets lost',
    'score.ofAll': '{p} of all bets',
    'score.profit': 'casino profit',
    'score.across': 'across all strategies',

    'ribbon.label': 'last spins',
    'ribbon.empty': "the wheel hasn't spun yet",

    'gauge.label': "player's real odds",
    'gauge.ref': 'ref.: {name}',
    'gauge.empty': 'select at least one strategy',
    'gauge.vsFair': '{d} pp vs. fair',
    'gauge.mark': 'unrigged wheel',

    'sb.simulation': 'The simulation',
    'sb.spins': 'number of spins',
    'sb.bankroll': 'starting bankroll ({c})',
    'sb.baseBet': 'base bet ({c})',
    'sb.wheel': 'The wheel',
    'sb.zeros': 'house zeros',
    'sb.fair': 'fair wheel: house edge of 0%',
    'sb.edge': 'house edge: {p} per bet',
    'sb.rig': 'addiction rigging',
    'sb.rigHint':
      'Above 0%, the house secretly raises the odds of whoever is losing (the bait) and lowers the odds of whoever is in profit (the squeeze).',
    'sb.player': 'The player',
    'sb.credit': 'credit',
    'sb.limited': 'limited',
    'sb.infinite': 'infinite',
    'sb.creditLimited': 'Out of money, the player goes bust, rebuys the starting bankroll and keeps playing.',
    'sb.creditInfinite': 'The bankroll can go negative: the player "borrows" without limit.',
    'sb.strategies': 'strategies at the table',
    'sb.note':
      'Changing spins, bankroll, bet, credit or strategies restarts the simulation. Zeros and rigging apply instantly, mid-game.',

    'card.bankroll': 'bankroll',
    'card.lastBet': 'last bet',
    'card.result': 'result',
    'card.wins': 'wins',
    'card.losses': 'losses',
    'card.streak': 'worst streak',
    'card.streakVal': '{n} losses',
    'card.odds': 'current odds',
    'card.busts': 'busts · {n}',

    'chart.houseWins': 'THE HOUSE WINS ↑',
    'chart.playerWins': 'THE PLAYER WINS ↓',
    'chart.expected': 'expected (flat bet)',
    'chart.bust': 'bust',
    'chart.select': 'select at least one strategy in the sidebar',
    'chart.press': 'press  ▶ spin  to begin',

    'conv.caption':
      'Convergence chart: average house profit per dollar wagered (logarithmic spin scale).',
    'conv.edge': 'theoretical edge {p}',
    'conv.appears': 'the average appears after spin 10',

    'lln.title': 'The law of large numbers',
    'lln.body':
      "Each individual bet is unpredictable, and that is exactly what keeps the player in the chair. But the average has no imagination: as the spins pile up, the casino's profit per dollar wagered abandons chaos and converges, without exception, to the mathematical edge built into the wheel. Chance rules every spin; the house rules the sum.",
    footer:
      'An educational simulation. No betting progression beats a negative expectation: in the long run, whoever plays against the house funds the house.',

    'strategy.flat.name': 'Flat bet',
    'strategy.flat.desc': 'Always bets the base amount, no matter what.',
    'strategy.martingale.name': 'Martingale',
    'strategy.martingale.desc': 'Doubles the bet after every loss; returns to base after a win.',
    'strategy.fibonacci.name': 'Fibonacci',
    'strategy.fibonacci.desc': 'Steps forward in the sequence on a loss, two steps back on a win.',
    'strategy.dalembert.name': "D'Alembert",
    'strategy.dalembert.desc': 'Adds one unit to the bet on a loss, subtracts one on a win.',
    'strategy.percent.name': '% of bankroll',
    'strategy.percent.desc': 'Always bets 5% of the current bankroll, recalculated every spin.',
  },

  pt: {
    'toolbar.spin': '▶ girar',
    'toolbar.pause': '❚❚ pausar',
    'toolbar.new': '↺ nova simulação',
    'toolbar.restart': 'reiniciar',
    'toolbar.speed': 'velocidade',
    'toolbar.turbo': 'turbo',
    'toolbar.spinsPerSec': '{n} giros/s',
    'toolbar.progress': 'giro {a} de {b}',

    'score.rounds': 'rodadas (giros)',
    'score.scheduled': 'de {n} previstos',
    'score.won': 'apostas ganhas',
    'score.lost': 'apostas perdidas',
    'score.ofAll': '{p} de todas as apostas',
    'score.profit': 'lucro do cassino',
    'score.across': 'somando todas as estratégias',

    'ribbon.label': 'últimos giros',
    'ribbon.empty': 'a roleta ainda não girou',

    'gauge.label': 'probabilidade real do jogador',
    'gauge.ref': 'ref.: {name}',
    'gauge.empty': 'selecione ao menos uma estratégia',
    'gauge.vsFair': '{d} pp vs. justa',
    'gauge.mark': 'roleta sem manipulação',

    'sb.simulation': 'A simulação',
    'sb.spins': 'número de giros',
    'sb.bankroll': 'banca inicial ({c})',
    'sb.baseBet': 'aposta base ({c})',
    'sb.wheel': 'A roleta',
    'sb.zeros': 'zeros da casa',
    'sb.fair': 'roleta justa: vantagem da casa de 0%',
    'sb.edge': 'vantagem da casa: {p} por aposta',
    'sb.rig': 'manipulação de vício',
    'sb.rigHint':
      'Acima de 0%, a casa aumenta secretamente a probabilidade de quem está perdendo (a isca) e reduz a de quem está no lucro (o aperto).',
    'sb.player': 'O jogador',
    'sb.credit': 'crédito',
    'sb.limited': 'limitado',
    'sb.infinite': 'infinito',
    'sb.creditLimited': 'Sem dinheiro, o jogador quebra, recompra a banca inicial e segue jogando.',
    'sb.creditInfinite': 'A banca pode ficar negativa: o jogador "empresta" sem limite.',
    'sb.strategies': 'estratégias na mesa',
    'sb.note':
      'Alterar giros, banca, aposta, crédito ou estratégias reinicia a simulação. Zeros e manipulação valem na hora, no meio do jogo.',

    'card.bankroll': 'banca',
    'card.lastBet': 'última aposta',
    'card.result': 'resultado',
    'card.wins': 'vitórias',
    'card.losses': 'derrotas',
    'card.streak': 'pior sequência',
    'card.streakVal': '{n} derrotas',
    'card.odds': 'probabilidade atual',
    'card.busts': 'quebras · {n}',

    'chart.houseWins': 'A CASA GANHA ↑',
    'chart.playerWins': 'O JOGADOR GANHA ↓',
    'chart.expected': 'esperado (aposta fixa)',
    'chart.bust': 'quebra',
    'chart.select': 'selecione ao menos uma estratégia na barra lateral',
    'chart.press': 'pressione  ▶ girar  para começar',

    'conv.caption':
      'Gráfico de convergência: lucro médio da casa por real apostado (escala logarítmica de giros).',
    'conv.edge': 'vantagem teórica {p}',
    'conv.appears': 'a média aparece a partir do giro 10',

    'lln.title': 'A lei dos grandes números',
    'lln.body':
      'Cada aposta individual é imprevisível, e é exatamente isso que mantém o jogador na cadeira. Mas a média não tem imaginação: conforme os giros se acumulam, o lucro do cassino por real apostado abandona o caos e converge, sem exceção, para a vantagem matemática embutida na roleta. O acaso governa cada giro; a casa governa a soma.',
    footer:
      'Uma simulação educativa. Nenhuma progressão de apostas vence uma expectativa negativa: no longo prazo, quem joga contra a casa financia a casa.',

    'strategy.flat.name': 'Aposta fixa',
    'strategy.flat.desc': 'Sempre aposta o valor base, não importa o que aconteça.',
    'strategy.martingale.name': 'Martingale',
    'strategy.martingale.desc': 'Dobra a aposta após cada derrota; volta à base após uma vitória.',
    'strategy.fibonacci.name': 'Fibonacci',
    'strategy.fibonacci.desc': 'Avança um passo na sequência ao perder, volta dois ao ganhar.',
    'strategy.dalembert.name': "D'Alembert",
    'strategy.dalembert.desc': 'Soma uma unidade à aposta ao perder, subtrai uma ao ganhar.',
    'strategy.percent.name': '% da banca',
    'strategy.percent.desc': 'Sempre aposta 5% da banca atual, recalculado a cada giro.',
  },
};

export const LANGS = [
  { id: 'en', label: 'EN', title: 'English' },
  { id: 'pt', label: 'PT', title: 'Português (Brasil)' },
];

export function makeI18n(lang) {
  const msgs = MESSAGES[lang] || MESSAGES.en;
  const t = (key, vars) => {
    let s = msgs[key] ?? MESSAGES.en[key] ?? key;
    if (vars) for (const k of Object.keys(vars)) s = s.replaceAll(`{${k}}`, vars[k]);
    return s;
  };
  return { lang, t, ...makeFormatters(lang) };
}
