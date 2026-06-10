# law-of-large-bets

## What it is

An interactive roulette simulator that demonstrates the law of large numbers. Five classic betting strategies (Flat bet, Martingale, Fibonacci, D'Alembert, % of bankroll) play the exact same spins against a European wheel with an adjustable house edge, while live canvas charts show the casino's cumulative profit and the convergence of the average result toward the theoretical edge. A rigging slider simulates how predatory gambling apps dose wins to keep players hooked: consecutive losses secretly raise the player's odds, profit lowers them, and the casino still wins in the long run.

## Key features

- Two custom canvas charts: cumulative house profit per strategy (above the center line the house wins, below it the player wins) and a convergence chart on a logarithmic spin scale
- Up to 200,000 spins with play, pause, restart and speed control, from 5 spins per second to turbo
- Adjustable parameters: number of spins, bankroll, base bet, house zeros (0 to 4), rigging intensity, limited or infinite credit, active strategies
- Live metrics: rounds, bets won and lost with percentages, casino profit, a ribbon of recent spins, a real odds gauge and a stats card for each strategy
- Fair comparison: every strategy shares the same random number each spin, so differences between lines come from strategy, not luck

## Quick start

Run locally:

```bash
git clone https://github.com/natansalvadorligabo/law-of-large-bets.git
cd law-of-large-bets
npm install
npm run dev
```

Or grab the source via curl and build:

```bash
curl -L https://github.com/natansalvadorligabo/law-of-large-bets/archive/refs/heads/main.tar.gz | tar -xzf -
cd law-of-large-bets-main
npm install
npm run build
npx serve dist
```

## Reference

This project was motivated by this video: https://www.youtube.com/watch?v=2jQuuCMRpZk

## License

[MIT](LICENSE)
