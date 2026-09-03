<script lang="ts">
  import { Menu } from 'lucide-svelte';
  import { SiteHeader, M3Drawer, ThemeToggle, isActive, type NavItem } from '@frc2064/ui';
  import { theme } from '../lib/theme';

  let { pathname, docsUrl }: { pathname: string; docsUrl: string } = $props();

  let drawerOpen = $state(false);

  const items: NavItem[] = $derived([
    { href: '/', label: 'Home' },
    { href: '/robots/', label: 'Robots' },
    { href: '/events/', label: 'Events' },
    { href: '/sponsors/', label: 'Sponsors' },
    { href: docsUrl, label: 'Docs' }
  ]);
</script>

{#snippet brand()}
  <a href="/" aria-label="2064 The Panther Project home">
    <img
      src="/brand/wordmark.png"
      alt="Panther Project 2064"
      class="h-9 object-contain sm:h-10"
      height="40"
    />
  </a>
{/snippet}

{#snippet actions()}
  <ThemeToggle {theme} />
  <!-- The library header hides its nav below `md`, so this is the only way
       to reach the site's pages on a phone. -->
  <button
    type="button"
    class="icon-btn md:hidden"
    title="Open menu"
    aria-label="Open menu"
    aria-expanded={drawerOpen}
    onclick={() => (drawerOpen = true)}
  >
    <Menu size={20} />
  </button>
{/snippet}

<SiteHeader {items} {pathname} {brand} {actions} />

<M3Drawer open={drawerOpen} title="Menu" onclose={() => (drawerOpen = false)}>
  <nav class="flex flex-col gap-1" aria-label="Mobile navigation">
    {#each items as item (item.href)}
      <a
        href={item.href}
        class="list-row type-body"
        aria-current={isActive(pathname, item.href) ? 'page' : undefined}
      >
        {item.label}
      </a>
    {/each}
  </nav>
</M3Drawer>
