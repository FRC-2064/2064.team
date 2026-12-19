# Team 2064 docs

We use [docs.2064.team](https://docs.2064.team) for everything from getting started with CAD to figuring out what needs to go in the trailer for competition.

If you're changing an existing lesson, look in [src/content/docs](src/content/docs). The easiest way to find the file is to look at the URL. For example, the packing list at `/competition/packing/` is [competition/packing.mdx](src/content/docs/competition/packing.mdx).

## Adding a lesson

Say we wanted to add a page on unpacking the trailer. We'd make a file called `src/content/docs/competition/unpacking.mdx` and start with something like this.

```mdx
---
title: Unpacking the trailer
---

Before the first cart comes off the trailer, figure out where our pit is.
```

At this point you can go to `/competition/unpacking/`, but you'd have to know the link to get there. We set the order of the lessons ourselves in [astro.config.mjs](astro.config.mjs). Find the Pit Crew section in `sidebar` and put the new page after the packing list.

```js
{ slug: 'competition/packing' },
{ slug: 'competition/unpacking' },
```

Keep the capitalization the same as the filename. Our [content loader](src/content.config.ts) drops the extension and keeps the rest of the path, so `frc/FIRST` and `frc/first` are different.

For a page with just text and images you can use `.md`. Use `.mdx` if you need to import components. [The FIRST lesson](src/content/docs/frc/FIRST.mdx) has an example of a quiz. You can link to images in [src/assets](src/assets) with a relative path or put files that need a fixed URL in [public](public).

## Checking your changes

Follow the [setup instructions](../README.md) to run both sites. To run just the docs from this folder, use `bun run dev -- --port 4322`. Open <http://localhost:4322> and try getting to your lesson from the sidebar. Check any images, links and quiz questions while you're there.

Run `bun run astro check` and `bun run build` from this folder to check and build the docs.
