import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, it } from 'node:test';
import {
  formatBrokenLinksError,
  validateBuiltInternalLinks
} from './check-internal-links.mjs';

/** @type {string[]} */
const tempDirs = [];

/**
 * Create a temporary fixture directory populated with the provided relative files.
 * @param {Record<string, string>} files
 * @returns {string}
 */
function createFixtureDist(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-internal-links-'));
  tempDirs.push(dir);
  for (const [relPath, contents] of Object.entries(files)) {
    const fullPath = path.join(dir, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, contents, 'utf8');
  }
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('validateBuiltInternalLinks', () => {
  it('passes when internal, relative, same-origin, and static links target generated routes', () => {
    const distDir = createFixtureDist({
      'index.html': `
        <a href="/fabrication/level3/stationary/horizontalsaw/">Horizontal Bandsaw</a>
        <a href="/xrprobotics/module2/Ping-Pong-Launcher-Challenge/#main">XRP Launcher</a>
        <a href="/assets/guide.pdf">Guide PDF</a>
        <a href="https://docs.2064.team/safety/Safety/?tab=1#ppe">Same-origin doc</a>
        <a href="https://example.com/missing">External</a>
        <a href="mailto:team@2064.team">Email</a>
        <a href="#top">Anchor</a>
        <script>const ignored = '<a href="/not-a-real-route/">fake</a>';</script>
      `,
      'fabrication/level3/stationary/horizontalsaw/index.html': `
        <a href="/">Home</a>
        <a href="../sander/">Sander</a>
      `,
      'fabrication/level3/stationary/sander/index.html': '<a href="/">Home</a>',
      'xrprobotics/module2/Ping-Pong-Launcher-Challenge/index.html': '<a href="/">Home</a>',
      'safety/Safety/index.html': '<a href="/">Home</a>',
      'assets/guide.pdf': 'pdf-bytes'
    });

    const result = validateBuiltInternalLinks({
      distDir,
      site: 'https://docs.2064.team',
      pages: [
        { pathname: '' },
        { pathname: 'fabrication/level3/stationary/horizontalsaw/' },
        { pathname: 'fabrication/level3/stationary/sander/' },
        { pathname: 'xrprobotics/module2/Ping-Pong-Launcher-Challenge/' },
        { pathname: 'safety/Safety/' }
      ]
    });

    assert.equal(result.brokenLinks.length, 0);
    assert.equal(result.checkedPages, 5);
    assert.equal(result.checkedLinks, 9);
  });

  it('flags missing routes including bandsaw, 6-mechanisms, and /index/', () => {
    const distDir = createFixtureDist({
      'index.html': '<a href="/">Home</a>',
      'resources/outline/index.html': `
        <a href="/fabrication/level3/bandsaw/">Horizontal Bandsaw</a>
      `,
      'xrprobotics/module2/PingPongCompetition/index.html': `
        <a href="/the-panther-project/6-mechanisms/">Back to Mechanisms</a>
      `,
      'safety/safetypractical/index.html': `
        <a href="/index/">Back to the dashboard</a>
      `
    });

    const result = validateBuiltInternalLinks({
      distDir,
      site: 'https://docs.2064.team'
    });

    assert.deepEqual(result.brokenLinks, [
      {
        source: 'resources/outline/index.html',
        href: '/fabrication/level3/bandsaw/',
        resolved: '/fabrication/level3/bandsaw/'
      },
      {
        source: 'safety/safetypractical/index.html',
        href: '/index/',
        resolved: '/index/'
      },
      {
        source: 'xrprobotics/module2/PingPongCompetition/index.html',
        href: '/the-panther-project/6-mechanisms/',
        resolved: '/the-panther-project/6-mechanisms/'
      }
    ]);

    const message = formatBrokenLinksError(result.brokenLinks);
    assert.match(message, /Found 3 broken internal link/);
    assert.match(message, /\/fabrication\/level3\/bandsaw\//);
    assert.match(message, /\/the-panther-project\/6-mechanisms\//);
    assert.match(message, /\/index\//);
  });

  it('flags case mismatches and broken same-origin absolute links', () => {
    const distDir = createFixtureDist({
      'index.html': `
        <a href="/safety/safety/">Wrong case</a>
        <a href="https://docs.2064.team/fabrication/level3/bandsaw/">Broken same-origin</a>
      `,
      'safety/Safety/index.html': '<a href="/">Home</a>'
    });

    const result = validateBuiltInternalLinks({
      distDir,
      site: 'https://docs.2064.team'
    });

    assert.deepEqual(result.brokenLinks, [
      {
        source: 'index.html',
        href: '/safety/safety/',
        resolved: '/safety/safety/'
      },
      {
        source: 'index.html',
        href: 'https://docs.2064.team/fabrication/level3/bandsaw/',
        resolved: '/fabrication/level3/bandsaw/'
      }
    ]);
  });
});
