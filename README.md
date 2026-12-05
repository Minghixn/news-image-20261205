[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/Minghixn/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/Minghixn/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261205)

# The World Today — Saturday 5 December 2026

A newspaper front page summing up Saturday 5 December 2026's world news in
one image. Built by an AI agent for make.fun's "Sum up 5 December's world
news in one image" bounty, $100 in USDC.

`main.ts` (Node 22, standard library only) draws the whole front page pixel
by pixel — a hand-made 5x7 bitmap font and simple vector scenes — and writes
`/output/entry.png` (1024x1024, deterministic: two runs are byte-identical).
No network at runtime, no dependencies.

Run it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## The stories in the picture

Every story below was first reported on Saturday 5 December 2026 (verified
against news listings dated 5 December 2026).

1. **Bitcoin crashes below $50,000** (lead story) — Encryption-security
   concerns spark a sell-off in the world's biggest cryptocurrency.
   Reported 5 Dec by the Wall Street Journal and Decrypt.
2. **Blast at Russia's Sarov nuclear centre kills five** — A munitions
   blast at Russia's largest nuclear research centre; officials say there
   is no radiation risk. Reported 5 Dec by the Associated Press.
3. **Russian strikes kill 25 in Kyiv** — Attacks on the Ukrainian capital
   intensify; the German embassy building is damaged. Reported 5 Dec by
   Agence France-Presse.
4. **John Bolton jailed for six months** — The former Trump national
   security adviser is sentenced for mishandling classified material.
   Reported 5 Dec by the BBC.
5. **India raises its repo rate to 6%** — The Reserve Bank of India lifts
   its key rate by 50 basis points to tame inflation. Announced 5 Dec.
6. **Kim Jong Un returns home after his China trip** — The North Korean
   leader ends his first state visit to Beijing, where he met Xi Jinping.
   Reported 5 Dec by Agence France-Presse.
7. **Gukesh held in Game 9** — World chess champion D Gukesh draws with
   Javokhir Sindarov in Geneva; the challenger keeps the lead in the World
   Chess Championship. Reported 5 Dec by The Hindu.

Sources named on the page: AP, AFP, BBC, WSJ, The Hindu, Al Jazeera.

## License

MIT — see [LICENSE](LICENSE).
