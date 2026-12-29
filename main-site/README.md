# The Panther Project

This is the public site for [FRC Team 2064](https://2064.team). For most of the changes we make throughout the season, you can get away with editing a Markdown file. For example, the picture of Bandit on the home page and the one on the Robots page both come from [robot2026.md](src/content/robots/robot2026.md).

## Adding a robot

Copy an entry in [src/content/robots](src/content/robots) and give it a new filename. The only fields you need are `name`, `season` and `summary`. Here's what a short version of Bandit's entry would look like.

```yaml
---
name: Bandit
season: 2026
game: Rebuilt
image: /images/robot2026.JPG
summary: Bandit has an extendable intake and a turret that uses PhotonVision to track the target.
featured: true
order: 1
---
```

Images go in [public/images](public/images). Leave `public` out of the path and match the capitalization of the file extension. Add `awards`, `techBinderUrl`, `onshapeUrl`, `codeUrl`, `videoUrl`, and `tbaUrl` as they're available.

The home page shows up to two featured robots. If none are featured, it shows the first two in the list. Lower `order` numbers come first, and we use the newer season to break a tie. On the Robots page, recent seasons (2023 and newer, plus any `featured: true` robot) render in the visual card grid while earlier seasons appear in the chronological Legacy archive (showing a photo thumbnail whenever `image` is set). If you add a third featured robot and it only shows up on the Robots page, check the order on the other two.

## Adding an event

Start with [summer-camp.md](src/content/events/summer-camp.md) in [src/content/events](src/content/events). An event needs a `title`, a `date` in `YYYY-MM-DD` format and a `summary`. You can also add the location and a `signupUrl`.

Summer camp runs for several weeks. If we only put the first day in the file, the next time we build the site after that day it'll show up under past events. Setting `endDate` keeps it listed as upcoming through the last day. The home page picks the first featured upcoming event, or the first upcoming event if none are featured.

Both collections accept Markdown and MDX. The cards read the fields between the `---` lines, so put the description in `summary`. Text below the second `---` won't show up on the card. [The collection definitions](src/content.config.ts) list all the fields and valid event categories.

## Other changes

- [src/data/site.ts](src/data/site.ts) has the sponsor list, sponsorship levels, team information and calendar link.
- [src/pages](src/pages) has the individual pages. [src/components](src/components) has the cards, navigation and footer.

Follow the [setup instructions](../README.md) once. To work on just this site, run `bun run dev` from this folder and open <http://localhost:4321>. Run `bun run astro check` to check the site and `bun run build` to build it.
