# 2064.team

We have two websites for FRC Team 2064, The Panther Project. If you wanted to see what our robot looked like in 2026, you could go to [2064.team](https://2064.team). If you wanted to learn how to make a part for it, you'd go to [docs.2064.team](https://docs.2064.team).

Both sites use Astro. Which folder you work in depends on what you're adding.

- [main-site](main-site/README.md) has our robots, events, sponsors and information about the team.
- [docs-site](docs-site/README.md) has the lessons, quizzes and other resources we use to teach new members. We use Starlight for this one.

## Running both sites

Install Bun and Node.js 22.12 or newer. From the root of this repo, run

```sh
bun install
bun run dev
```

Open [the main site](http://localhost:4321) or [the docs](http://localhost:4322). The link to the docs on the main site points to port 4322 while you're working locally, so it's handy to have both running.

Before you push, run these from the same directory to check and build both sites.

```sh
bun run check
bun run build
```

## Deployment

We use two Vercel projects for this repo. Set the root directory to `main-site` for `2064.team` and `docs-site` for `docs.2064.team`. Each project builds its own site, so there's no need to set up a rewrite at the root of the repo.
