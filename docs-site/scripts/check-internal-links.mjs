import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKIPPED_SCHEMES = /^(?:mailto:|tel:|javascript:|data:|blob:)/i;
const PROTOCOL_PREFIX = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

/**
 * Recursively collect all files inside a directory.
 * @param {string} rootDir
 * @returns {string[]}
 */
function walkFiles(rootDir) {
  /** @type {string[]} */
  const results = [];
  if (!fs.existsSync(rootDir)) return results;

  /** @param {string} currentDir */
  function visit(currentDir) {
    for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        visit(fullPath);
      } else if (entry.isFile()) {
        results.push(fullPath);
      }
    }
  }

  visit(rootDir);
  return results;
}

/**
 * Decode common HTML entities found in href attributes.
 * @param {string} value
 * @returns {string}
 */
function decodeHtmlEntities(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

/**
 * Safely percent-decode a URL pathname without crashing on malformed escapes.
 * @param {string} pathname
 * @returns {string}
 */
function safeDecodePathname(pathname) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

/**
 * Normalize a generated Astro page pathname (e.g. "" or "frc/FIRST/") into route keys.
 * @param {string} pathname
 * @returns {string[]}
 */
function routeKeysForPathname(pathname) {
  const trimmed = pathname.replace(/^\/+|\/+$/g, '');
  if (!trimmed) return ['/'];
  return [`/${trimmed}/`, `/${trimmed}`];
}

/**
 * Collect valid routes and static asset paths from the built output directory
 * and optional Astro `pages` list.
 * @param {string} distDir
 * @param {{ pathname: string }[]} [pages]
 * @returns {{ routes: Set<string>, staticPaths: Set<string>, htmlFiles: string[] }}
 */
export function collectGeneratedRoutes(distDir, pages = []) {
  const allFiles = walkFiles(distDir);
  /** @type {Set<string>} */
  const routes = new Set();
  /** @type {Set<string>} */
  const staticPaths = new Set();
  /** @type {string[]} */
  const htmlFiles = [];

  for (const file of allFiles) {
    const relPosix = `/${path.relative(distDir, file).split(path.sep).join('/')}`;
    staticPaths.add(relPosix);

    if (relPosix.endsWith('.html')) {
      htmlFiles.push(file);
    }

    if (relPosix === '/index.html') {
      routes.add('/');
    } else if (relPosix.endsWith('/index.html')) {
      const routeBase = relPosix.slice(0, -'/index.html'.length);
      routes.add(`${routeBase}/`);
      routes.add(routeBase);
    }
  }

  for (const page of pages) {
    if (!page || typeof page.pathname !== 'string') continue;
    if (page.pathname === '404' || page.pathname === '404/' || page.pathname === '/404/') {
      continue;
    }
    for (const key of routeKeysForPathname(page.pathname)) {
      routes.add(key);
    }
  }

  return { routes, staticPaths, htmlFiles };
}

/**
 * Extract internal `<a href="...">` links from an HTML document.
 * @param {string} html
 * @param {{ pageRoute: string, siteOrigin?: string | null }} options
 * @returns {{ href: string, resolved: string }[]}
 */
export function extractInternalLinks(html, { pageRoute, siteOrigin = null }) {
  const stripped = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

  /** @type {{ href: string, resolved: string }[]} */
  const links = [];
  const anchorHrefRegex = /<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;

  let match;
  while ((match = anchorHrefRegex.exec(stripped)) !== null) {
    const rawHref = decodeHtmlEntities((match[1] ?? match[2] ?? '').trim());
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('//') || SKIPPED_SCHEMES.test(rawHref)) {
      continue;
    }

    let candidatePath = rawHref;
    if (PROTOCOL_PREFIX.test(rawHref)) {
      if (!siteOrigin) continue;
      let parsed;
      try {
        parsed = new URL(rawHref);
      } catch {
        continue;
      }
      if (parsed.origin !== siteOrigin) continue;
      candidatePath = parsed.pathname;
    } else {
      candidatePath = rawHref.split('#')[0].split('?')[0];
    }

    if (!candidatePath) continue;

    const decodedPath = safeDecodePathname(candidatePath);
    let resolved;
    if (decodedPath.startsWith('/')) {
      const normalized = path.posix.normalize(decodedPath);
      resolved =
        decodedPath.endsWith('/') && normalized !== '/' && !normalized.endsWith('/')
          ? `${normalized}/`
          : normalized;
    } else {
      const baseDir = pageRoute.endsWith('/') ? pageRoute : path.posix.dirname(pageRoute);
      const joined = path.posix.resolve(baseDir || '/', decodedPath);
      resolved =
        decodedPath.endsWith('/') && joined !== '/' && !joined.endsWith('/')
          ? `${joined}/`
          : joined;
    }

    links.push({ href: rawHref, resolved });
  }

  return links;
}

/**
 * Validate all internal links in built HTML files against generated routes and static files.
 * @param {{ distDir: string, pages?: { pathname: string }[], site?: string }} options
 * @returns {{ checkedPages: number, checkedLinks: number, brokenLinks: { source: string, href: string, resolved: string }[] }}
 */
export function validateBuiltInternalLinks({ distDir, pages = [], site }) {
  const { routes, staticPaths, htmlFiles } = collectGeneratedRoutes(distDir, pages);
  const siteOrigin = site ? new URL(site).origin : null;

  let checkedPages = 0;
  let checkedLinks = 0;
  /** @type {{ source: string, href: string, resolved: string }[]} */
  const brokenLinks = [];

  for (const file of htmlFiles) {
    const relPath = path.relative(distDir, file).split(path.sep).join('/');
    if (relPath === '404.html') continue;

    checkedPages += 1;
    const html = fs.readFileSync(file, 'utf8');
    const pageRoute =
      relPath === 'index.html'
        ? '/'
        : relPath.endsWith('/index.html')
          ? `/${relPath.slice(0, -'index.html'.length)}`
          : `/${relPath}`;

    for (const link of extractInternalLinks(html, { pageRoute, siteOrigin })) {
      checkedLinks += 1;
      if (!routes.has(link.resolved) && !staticPaths.has(link.resolved)) {
        brokenLinks.push({
          source: relPath,
          href: link.href,
          resolved: link.resolved
        });
      }
    }
  }

  return { checkedPages, checkedLinks, brokenLinks };
}

/**
 * Format broken internal links into a readable error message.
 * @param {{ source: string, href: string, resolved: string }[]} brokenLinks
 * @returns {string}
 */
export function formatBrokenLinksError(brokenLinks) {
  const details = brokenLinks
    .map((item) => `  - ${item.source} -> ${item.href} (resolved: ${item.resolved})`)
    .join('\n');
  return `Found ${brokenLinks.length} broken internal link(s) in built docs:\n${details}`;
}

/**
 * Astro integration that validates all internal links against the generated route list
 * at the end of `astro build`.
 * @returns {import('astro').AstroIntegration}
 */
export function checkInternalLinksIntegration() {
  /** @type {string | undefined} */
  let site;

  return {
    name: 'check-internal-links',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site;
      },
      'astro:build:done': ({ dir, pages, logger }) => {
        const distDir = fileURLToPath(dir);
        const result = validateBuiltInternalLinks({ distDir, pages, site });
        if (result.brokenLinks.length > 0) {
          throw new Error(formatBrokenLinksError(result.brokenLinks));
        }
        logger.info(
          `Verified ${result.checkedLinks} internal links across ${result.checkedPages} pages.`
        );
      }
    }
  };
}
