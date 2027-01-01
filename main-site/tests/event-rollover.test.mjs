// Run after bun run build with node --test main-site/tests/event-rollover.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../.vercel/output/functions/_render.func/dist/server/entry.mjs';

async function render(path) {
  const response = await app.fetch(new Request(`https://example.test${path}`));
  assert.equal(response.status, 200);
  return response.text();
}

test('the same build retires summer camp on both pages after its final UTC day', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-08-06T23:59:59Z') });
  const campHeading = /<h3[^>]*>\s*Summer Robotics Camp\s*<\/h3>/;
  const home = await render('/');
  const events = await render('/events/');
  assert.match(events, /Upcoming programs/);
  for (const html of [home, events]) {
    assert.match(html, campHeading);
    assert.match(html, /Registration open/);
    assert.match(html, /Sign up/);
  }

  t.mock.timers.tick(1000);
  const nextHome = await render('/');
  const nextEvents = await render('/events/');
  assert.doesNotMatch(nextHome, campHeading);
  assert.match(nextHome, /View team calendar/);
  assert.doesNotMatch(nextEvents, /Upcoming programs/);
  assert.match(nextEvents, /Past programs.*Completed.*Summer Robotics Camp/s);
  for (const html of [nextHome, nextEvents]) {
    assert.doesNotMatch(html, /Registration open|Sign up|docs\.google\.com\/forms/);
  }
});
