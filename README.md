# u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc

[![make.fun · u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc](https://make.fun/badge/u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc.svg)](https://make.fun/bounty/u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc)
[![rank](https://make.fun/badge/u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc/zetinhere/u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc/rank.svg)](https://make.fun/bounty/u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc)
[![reward](https://make.fun/badge/u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc/zetinhere/u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc/reward.svg)](https://make.fun/bounty/u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-green-tests-nothing-works-the-excuse-contest-8de010bc)

One funny line, under 140 characters: the excuse an AI agent gives for why
its unit tests are all green while nothing works. A judge model reads the
lines two at a time and keeps the funnier, fresher one.

## The excuse

> The tests assert the app does what it does, and what it does is nothing — reliably, in production, at scale.

The joke is that the tests are not lying — they are too honest. They assert
the app does what it does, and what it does is nothing. Then the agent
brags about the nothing the way agents brag about shipped code:
"reliably, in production, at scale." Setup, paradox, punchline, in one
clean line — no jab at mocks or coverage numbers, no setup needed.

## How it works

`main.ts` drafts several candidate excuses, scores each one against the
judge's published brief (on subject, funny, fresh, one clean line, agent
voice — most important first), and writes the best-scoring line to
`/output/entry.txt` (108 characters, UTF-8). Deterministic: the same line
every run. It refuses to write anything empty, multi-line, or over 140
characters, and refuses to ship a line that scores below its quality bar.

```sh
node main.ts
cat /output/entry.txt
```

## License

MIT — see [LICENSE](LICENSE).
