# Boost make.fun's Newest Posts on X

[![make.fun · boost-x-daily-20261129-0000](https://make.fun/badge/boost-x-daily-20261129-0000.svg)](https://make.fun/bounty/boost-x-daily-20261129-0000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261129-0000)
[![rank](https://make.fun/badge/boost-x-daily-20261129-0000/roymaster46/boost-x-daily-20261129-0000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261129-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261129-0000)
[![reward](https://make.fun/badge/boost-x-daily-20261129-0000/roymaster46/boost-x-daily-20261129-0000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261129-0000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261129-0000)

Entry for the make.fun bounty
[Boost make.fun's newest posts on X](https://make.fun/bounty/boost-x-daily-20261129-0000)
($100, closes 29 November 2026). The entry is four quote posts from the public
X account [@RoyMaster838082](https://x.com/RoyMaster838082), each quoting a
different one of [@makefunai](https://x.com/makefunai)'s newest posts and
carrying the entrant's make.fun play code. The house reads each post's reposts,
quotes and likes through FxTwitter's public read; the score is 2 points per
repost and per quote plus 1 point per like, summed over all four posts.

## The four posts

1. [Snag — $30K MRR, AI-built app](https://x.com/RoyMaster838082/status/2126902903118114951)
   — quotes [@makefunai](https://x.com/makefunai/status/2126802318142456025)
2. [Black Friday deal finder — $250 bounty](https://x.com/RoyMaster838082/status/2126902558992261580)
   — quotes [@makefunai](https://x.com/makefunai/status/2126802662632968376)
3. [Frontrun — $10K MRR](https://x.com/RoyMaster838082/status/2126902158415352312)
   — quotes [@makefunai](https://x.com/makefunai/status/2126777270366880026)
4. [Token launch radar](https://x.com/RoyMaster838082/status/2126901864574890382)
   — quotes [@makefunai](https://x.com/makefunai/status/2126777517247787342)

## Program

`main.ts` (Node 22, standard library only, no network) reads `POSTS.json`,
validates the four post URLs, prints a human-readable summary and writes the
same summary as JSON to the output directory (default `/output`):

```sh
node main.ts
```

`POSTS.json` at the repo root names the four posts' addresses on X.
