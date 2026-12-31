<script lang="ts">
  import { ArrowUpRight, Menu } from 'lucide-svelte';
  import {
    M3Drawer,
    ThemeToggle,
    SegmentedList,
    SegmentedRow,
    isActive
  } from '@frc2064/ui';
  import { theme } from '../lib/theme';

  let { pathname, docsUrl }: { pathname: string; docsUrl: string } = $props();

  let drawerOpen = $state(false);

  const links = $derived([
    { href: '/robots/', label: 'Robots', external: false },
    { href: '/events/', label: 'Events', external: false },
    { href: '/sponsors/', label: 'Sponsors', external: false },
    { href: docsUrl, label: 'Docs', external: true }
  ]);
</script>

<header class="site-nav-bar">
  <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
    <a href="/" class="inline-flex shrink-0 items-center no-underline" aria-label="2064 The Panther Project home">
      <img
        src="/brand/wordmark.png"
        alt="Panther Project 2064"
        class="h-8 w-auto object-contain sm:h-9"
        height="36"
      />
    </a>

    <nav class="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
      {#each links as link (link.href)}
        {@const active = !link.external && isActive(pathname, link.href)}
        <a
          href={link.href}
          class="site-nav-link"
          aria-current={active ? 'page' : undefined}
        >
          <span>{link.label}</span>
          {#if link.external}
            <ArrowUpRight size={14} aria-hidden="true" style="opacity: 0.7" />
          {/if}
        </a>
      {/each}
    </nav>

    <div class="flex shrink-0 items-center gap-2">
      <a
        href="/sponsors/"
        class="btn btn-tonal btn-sm hidden no-underline sm:inline-flex"
      >
        Support 2064
      </a>
      <ThemeToggle {theme} />
      <button
        type="button"
        class="icon-btn md:hidden"
        title="Open menu"
        aria-label="Open menu"
        aria-expanded={drawerOpen}
        onclick={() => (drawerOpen = true)}
      >
        <Menu size={20} aria-hidden="true" />
      </button>
    </div>
  </div>
</header>

<M3Drawer
  open={drawerOpen}
  title="2064 · Menu"
  mobileBottom
  onclose={() => (drawerOpen = false)}
>
  <nav aria-label="Mobile navigation">
    <SegmentedList ariaLabel="Site pages">
      <SegmentedRow
        title="Home"
        href="/"
        selected={isActive(pathname, '/')}
        onclick={() => (drawerOpen = false)}
      />
      {#each links as link (link.href)}
        <SegmentedRow
          title={link.label}
          href={link.href}
          selected={!link.external && isActive(pathname, link.href)}
          onclick={() => (drawerOpen = false)}
        />
      {/each}
    </SegmentedList>
  </nav>

  {#snippet footer()}
    <a
      href="/sponsors/"
      class="btn btn-tonal w-full no-underline"
      onclick={() => (drawerOpen = false)}
    >
      Support 2064
    </a>
  {/snippet}
</M3Drawer>
